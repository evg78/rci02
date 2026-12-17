/* Раздел «Ткач»: вопросы простыми словами по руководствам (терминал, эксплуатация станка).
   Два пути: «🔎 Найти в документах» — офлайн-поиск по тексту (ничего не отправляется), «🤖 Спросить ИИ» — вопрос уходит в отдельную
   беседу «🧵» чата с найденными страницами. Поиск — указатель на текст руководства, а не готовый ответ. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, esc = RC.esc, $ = RC.$, W = RC.Weaver;
  var MAXAI = 6;
  var WS = RC.WeaverState = { q: '', mode: '', ids: null, res: null, more: 8, filt: '', busy: false, gen: 0 };

  var EXAMPLES = [
    'Хочу поменять скорость станка, как это сделать',
    'Включить маслонасос',
    'Где находится клапан воздуха',
    'Как задать плотность по утку',
    'Как почистить датчик утка',
    'Станок остановился, на экране ошибка'
  ];

  function readyDocs() { return S.docs.filter(function (d) { return d.status === 'ready' && d.kind !== 'image'; }); }
  function loadSel() {
    if (WS.mode) return;
    var sv = S.settings.weaverSel || {};
    WS.mode = sv.mode === 'many' ? 'many' : 'all'; WS.ids = sv.ids || [];
  }
  function saveSel() { S.settings.weaverSel = { mode: WS.mode, ids: WS.ids }; RC.saveSettings(); }
  // документы раздела: все готовые или отмеченные
  W.selected = function (docs) {
    if (WS.mode === 'many') { var m = {}; docs.forEach(function (d) { m[d.id] = d; }); return (WS.ids || []).filter(function (i) { return m[i]; }).map(function (i) { return m[i]; }); }
    return docs.slice();
  };

  function hist() { return S.settings.weaverHist || []; }
  function pushHist(q) {
    var h = hist().filter(function (x) { return x !== q; }); h.unshift(q); S.settings.weaverHist = h.slice(0, 10); RC.saveSettings();
  }
  function shortName(n) { n = String(n || ''); return n.length > 34 ? n.slice(0, 33) + '…' : n; }


  /* ---------- Перевод через ИИ: вопрос → английские термины для поиска; английские фрагменты → русский ---------- */
  var TR = W.Tr = { mem: null, busy: {}, note: '', noConsent: false };
  function trOn() { return S.settings.weaverTr !== false; }
  function aiConf() {
    var prov = S.settings.provider;
    if (!prov || prov === 'manual') return { err: 'для перевода нужен ИИ с ключом API (режим «через приложения» не подходит)' };
    var model = (S.settings.model || {})[prov], key = RC.getKey(prov);
    if (!key || !model) return { err: 'для перевода нужны ключ API и модель (Настройки)' };
    return { prov: prov, model: model, key: key };
  }
  function consent(cfg) {
    if (TR.noConsent) return Promise.resolve(false);
    return RC.ensureConsent(cfg.prov, 'текст вашего вопроса (для перевода на английский термины поиска) и найденные фрагменты руководств — по несколько строк (для перевода на русский).').then(function (ok) { if (!ok) TR.noConsent = true; return ok; });
  }
  TR.needs = function (text) {
    var l = (String(text).match(/[A-Za-z]/g) || []).length, c = (String(text).match(/[А-Яа-яЁё]/g) || []).length;
    return l >= 20 && c < l * 0.3;
  };
  function hashS(t) { var h = 5381; for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  TR.key = function (x) { return x.doc.id + '|' + x.page + '|' + hashS(x.passage.text); };
  TR.load = function () {
    if (TR.mem) return Promise.resolve(TR.mem);
    return RC.DB.kvGet('wvtr', null).then(function (v) { TR.mem = v && typeof v === 'object' ? v : {}; return TR.mem; }, function () { TR.mem = {}; return TR.mem; });
  };
  TR.save = function () {
    var ks = Object.keys(TR.mem);
    if (ks.length > 400) ks.sort(function (a, b) { return (TR.mem[a].d || 0) - (TR.mem[b].d || 0); }).slice(0, ks.length - 400).forEach(function (k) { delete TR.mem[k]; });
    return RC.DB.kvSet('wvtr', TR.mem);
  };
  function jsonOf(text) {
    var t = String(text || '').replace(/```json|```/g, ''), a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b < a) return null;
    try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { return null; }
  }
  var SYS_Q = 'Ты переводчик поисковых запросов для технической документации ткацких станков (Van de Wiele, ковровые станки; терминалы RCE, RCE2+, CRX, CRP). Вопрос задан по-русски простыми словами ткача. Верни ТОЛЬКО JSON вида {"en":"вопрос по-английски","keywords":["…"]}. keywords — от 3 до 8 элементов, каждый — одно понятие вопроса: его основной английский термин так, как он мог бы называться в руководстве или на экране терминала, и 1–3 синонима через пробел (например "speed rpm", "lubrication oil pump", "change adjust set"). Не добавляй понятий, которых нет в вопросе. Без пояснений.';
  // вопрос → английские термины (кэш W.trCache, учитывается поиском)
  TR.query = function (q) {
    var k = W.normQ(q);
    if (W.trCache[k]) return Promise.resolve(W.trCache[k]);
    if (!/[а-яё]/i.test(q)) return Promise.resolve(null);
    var cfg = aiConf(); if (cfg.err) { TR.note = cfg.err; return Promise.resolve(null); }
    return consent(cfg).then(function (ok) {
      if (!ok) { TR.note = 'нет согласия на передачу данных ИИ'; return null; }
      return RC.AI.generate({ provider: cfg.prov, model: cfg.model, key: cfg.key, system: SYS_Q, json: true, messages: [{ role: 'user', text: q }] }).promise.then(function (r) {
        var j = jsonOf(r.text), kw = j && j.keywords instanceof Array ? j.keywords.map(String).filter(function (x) { return x.trim(); }).slice(0, 10) : [];
        if (!kw.length) { TR.note = 'ИИ не вернул английские термины'; return null; }
        return (W.trCache[k] = { kw: kw, en: j.en ? String(j.en).slice(0, 200) : '' });
      });
    }).catch(function (e) { TR.note = 'перевод вопроса не удался: ' + String(e && e.message || e).slice(0, 100); return null; });
  };
  var SYS_P = 'Ты технический переводчик руководств по эксплуатации ткацких станков (Van de Wiele). Переведи фрагменты на русский язык точно и грамотно, как в русскоязычном руководстве. Правила: 1) переводи только то, что написано: ничего не добавляй и не пропускай, включая предупреждения (WARNING → «Внимание», CAUTION → «Осторожно»); 2) числа, единицы, коды, обозначения (K36, X10), значения параметров, клавиши не меняй; 3) названия экранов, кнопок и пунктов меню переводи и при первом упоминании давай английский оригинал в скобках, например «Экран скорости (Speed screen)»; 4) сохраняй нумерацию, порядок шагов и переносы строк; 5) если не уверен в значении термина, оставь его английским в скобках, ничего не выдумывай; 6) никаких пояснений от себя. Формат ответа для каждого фрагмента: строка «### N», затем строка «РАЗДЕЛ: <перевод названия раздела>», затем строка «ТЕКСТ:» и перевод текста.';
  function parsePass(text, n) {
    var parts = String(text || '').split(/^###\s*(\d+)\s*$/m), out = {};
    for (var i = 1; i + 1 < parts.length; i += 2) {
      var body = parts[i + 1], m = /РАЗДЕЛ:\s*(.*)/.exec(body), ti = body.search(/ТЕКСТ:\s*\n?/);
      var t = ti >= 0 ? body.slice(ti).replace(/^ТЕКСТ:\s*\n?/, '').trim() : '';
      if (t) out[+parts[i]] = { s: m ? m[1].trim() : '', t: t };
    }
    if (n === 1 && !out[1]) { var plain = String(text || '').replace(/^###.*$/m, '').replace(/^РАЗДЕЛ:.*$/m, '').replace(/^ТЕКСТ:\s*/m, '').trim(); if (plain && /[А-Яа-я]/.test(plain)) out[1] = { s: '', t: plain }; }
    return out;
  }
  // фрагменты (hits) → перевод на русский, по несколько штук за запрос; результат хранится на устройстве
  TR.passages = function (hits, progress) {
    var cfg = aiConf(); if (cfg.err) { TR.note = cfg.err; return Promise.resolve(false); }
    return TR.load().then(function () {
      var todo = [], seen = {}, blocked = 0;
      hits.forEach(function (x) {
        var k = TR.key(x);
        if (seen[k] || TR.mem[k] || TR.busy[k] || !TR.needs(x.passage.text)) return;
        seen[k] = 1;
        if (x.doc.noCloud && !RC.Usage.isLocal(cfg.prov)) { blocked++; return; }
        todo.push(x);
      });
      if (blocked) TR.note = '🔒 ' + blocked + ' фрагм. из документов «не отправлять в облако» не переведены';
      if (!todo.length) return false;
      return consent(cfg).then(function (ok) {
        if (!ok) { TR.note = 'нет согласия на передачу данных ИИ'; return false; }
        var chunks = []; for (var i = 0; i < todo.length; i += 4) chunks.push(todo.slice(i, i + 4));
        todo.forEach(function (x) { TR.busy[TR.key(x)] = 1; });
        var chain = Promise.resolve();
        chunks.forEach(function (ch) {
          chain = chain.then(function () {
            if (progress) progress('Перевожу фрагменты на русский…');
            var txt = ch.map(function (x, i) { return '### ' + (i + 1) + '\nДокумент: ' + x.doc.name + ', стр. ' + x.page + '\nРАЗДЕЛ: ' + ((x.section || []).slice(-2).join(' › ') || x.title || '-') + '\nТЕКСТ:\n' + x.passage.text; }).join('\n\n');
            return RC.AI.generate({ provider: cfg.prov, model: cfg.model, key: cfg.key, system: SYS_P, messages: [{ role: 'user', text: txt }] }).promise.then(function (r) {
              var pr = parsePass(r.text, ch.length), got = 0;
              ch.forEach(function (x, i) { var o = pr[i + 1]; if (o) { TR.mem[TR.key(x)] = { t: o.t, s: o.s, d: Date.now(), m: cfg.model }; got++; } });
              if (got < ch.length) TR.note = 'часть фрагментов не удалось перевести (ответ ИИ не распознан)';
              return TR.save();
            }).catch(function (e) { TR.note = 'перевод фрагментов не удался: ' + String(e && e.message || e).slice(0, 100); }).then(function () {
              ch.forEach(function (x) { delete TR.busy[TR.key(x)]; });
              if (progress) progress('');
            });
          });
        });
        return chain.then(function () { return true; });
      });
    });
  };

  /* ---------- Поиск ---------- */
  function search(q, sel) {
    return Promise.all(sel.map(function (d) { return RC.getSearcher(d.id).then(function (Sx) { return { doc: d, Sx: Sx }; }); })).then(function (list) {
      var ok = list.filter(function (x) { return x.Sx && x.Sx.index && x.Sx.index.pages; });
      var noIdx = list.filter(function (x) { return !x.Sx || !x.Sx.index; }).map(function (x) { return x.doc.name; });
      var ex = RC.Exact.on(), r = W.search(ok, q, ex ? { limit: 400, min: 0, spread: 999, perDoc: 400 } : { limit: 40 });
      if (ex) { // 1.68: точное совпадение — только страницы, где вопрос/фраза встречается целиком
        r.hits = r.hits.filter(function (h) { var pg = h.Sx.index.pages[h.i] || {}; return RC.Exact.test((pg.text || '') + ' \u2022 ' + (pg.title || '') + ' \u2022 ' + (pg.printed || ''), q); }).slice(0, 60);
        r.hits.forEach(function (h) { h.sure = true; }); r.exact = true;
      }
      r.noIdx = noIdx; r.list = ok; r.q = q;
      return r;
    });
  }
  // вопрос → ИИ-беседа: сначала (если включён перевод) английские термины для отбора страниц, не дольше 20 с
  function toChat(q, sel, pics) {
    var p = Promise.resolve();
    if (trOn() && !W.trCache[W.normQ(q)] && !aiConf().err && /[а-яё]/i.test(q)) {
      RC.toast('🌐 Перевожу вопрос на английский для поиска по руководствам…', 2600);
      p = TR.load().then(function () { return Promise.race([TR.query(q), new Promise(function (res) { setTimeout(function () { res(null); }, 20000); })]); });
    }
    return p.then(function () { return aiDocs(q, sel); }).then(function (ids) {
      if (sel.length > MAXAI) RC.toast('ИИ получит ' + MAXAI + ' наиболее подходящих документов из ' + sel.length, 3600);
      return RC.chatWeaver(q, ids, pics);
    });
  }
  // для ИИ: если документов больше предела, берутся те, где найдено лучше всего
  function aiDocs(q, sel) {
    if (sel.length <= MAXAI) return Promise.resolve(sel.map(function (d) { return d.id; }));
    return search(q, sel).then(function (r) {
      var sc = sel.map(function (d) { return { id: d.id, top: (r.perDoc[d.id] || {}).top || 0 }; });
      sc.sort(function (a, b) { return b.top - a.top; });
      return sc.slice(0, MAXAI).map(function (x) { return x.id; });
    });
  }

  /* ---------- Экран ---------- */
  RC.tabs.weaver = function (view) {
    var docs = readyDocs();
    if (!docs.length) {
      view.innerHTML = '<div class="empty"><div class="big">🧵</div><h3>Нет готовых документов</h3><p>Добавьте руководства по терминалу и станку (вкладка «Документы», в том числе папкой) и дождитесь индексации — затем здесь можно задавать вопросы простыми словами.</p><button class="pri" id="w-go">К документам</button>' + RC.DocAdd.gbtn() + '</div>';
      $('#w-go', view).onclick = function () { RC.go('docs'); }; return;
    }
    loadSel();
    var sel = W.selected(docs);
    var mic = RC.Voice && RC.Voice.enabled() && RC.Voice.available();
    var h = '<div class="card"><b>🧵 Вопрос ткача</b>' +
      '<div class="small muted" style="margin:2px 0 6px">Спросите, как на терминале или станке: «хочу поменять скорость», «включить маслонасос», «где клапан воздуха».</div>' +
      '<div class="row" style="align-items:flex-start;gap:6px"><textarea id="w-q" data-exq-go="w-find" rows="2" placeholder="Ваш вопрос (или прикрепите фото 📷)…" style="flex:1;resize:vertical;min-height:44px">' + esc(WS.q) + '</textarea><button id="w-pic" title="Прикрепить фото: экран, пульт, узел" aria-label="Прикрепить фото">📷</button>' + (mic ? '<button id="w-mic" title="Голосовой ввод" aria-label="Голосовой ввод">🎤</button>' : '') + '</div>' +
      (RC.Attach ? RC.Attach.strip(WS.pics || [], 'w-pics') + (WS.pics && WS.pics.length ? '<div class="small muted" style="margin-top:2px">📷 «Спросить ИИ» отправит фото ИИ вместе с вопросом. Для «Найти» без интернета: <a href="#" id="w-ocr">🔤 текст с фото в вопрос</a></div>' : '') : '') +
      '<div class="row wrap" style="margin-top:8px"><button class="pri" id="w-find">🔎 Найти в документах</button><button id="w-ai">🤖 Спросить ИИ</button>' + (WS.q || WS.res ? '<button id="w-clr">Сбросить</button>' : '') + '</div>' +
      '<label class="row small" style="gap:8px;margin-top:8px;align-items:flex-start"><input type="checkbox" id="w-tr"' + (trOn() ? ' checked' : '') + '> <span>🌐 Переводить через ИИ: вопрос → английские термины для поиска, английский текст руководств → русский</span></label>' +
      '<div class="small muted" style="margin-top:6px">Без галочки «Найти» работает только на устройстве и ничего не отправляет (поиск по словарю станка). С галочкой выбранному ИИ уходят текст вашего вопроса и несколько строк найденных английских фрагментов — с вашего согласия, как в чате. «Спросить ИИ» передаёт вопрос и найденные страницы.</div></div>';
    // документы
    var val = WS.mode === 'many' ? '*many' : '*all';
    h += '<div class="card"><label class="small">Документы для вопросов</label><select id="w-doc"><option value="*all"' + (val === '*all' ? ' selected' : '') + '>📚 Все документы (' + docs.length + ')</option><option value="*many"' + (val === '*many' ? ' selected' : '') + '>☑ Выбрать несколько…</option></select><div class="row" style="margin-top:4px">' + RC.DocAdd.gbtn('➕ Добавить документы (насовсем / временно)') + '</div>';
    if (WS.mode === 'many') h += '<div id="w-multi" style="margin-top:6px">' + docs.map(function (d) { return '<label class="row" style="gap:8px;padding:4px 0;align-items:flex-start"><input type="checkbox" data-id="' + d.id + '"' + ((WS.ids || []).indexOf(d.id) >= 0 ? ' checked' : '') + '> <span style="overflow-wrap:anywhere">' + esc(d.name) + (d.pages ? ' <span class="muted small">· ' + d.pages + ' стр.</span>' : '') + '</span></label>'; }).join('') + '</div>';
    else h += '<div class="small muted" style="margin-top:4px;overflow-wrap:anywhere">' + docs.map(function (d) { return esc(shortName(d.name)); }).join(' · ') + '</div>';
    h += '</div>';
    // примеры и история
    if (!WS.res && !WS.busy) {
      h += '<div class="card"><div class="small muted" style="margin-bottom:6px">Примеры вопросов (нажмите, чтобы подставить):</div><div class="row wrap" style="gap:6px">' + EXAMPLES.map(function (x, i) { return '<button class="chipbtn" data-ex="' + i + '" style="text-align:left">' + esc(x) + '</button>'; }).join('') + '</div>' +
        (hist().length ? '<div class="small muted" style="margin:10px 0 6px">Недавние вопросы: <a href="#" id="w-hclr">очистить</a></div><div class="row wrap" style="gap:6px">' + hist().map(function (x, i) { return '<button class="chipbtn" data-hi="' + i + '" style="text-align:left">' + esc(x) + '</button>'; }).join('') + '</div>' : '') + '</div>';
    }
    h += '<div id="w-res"></div>';
    var notMan = sel.filter(function (d) { return RC.Profiles.of(d).type !== 'manual'; });
    var hintHtml = notMan.length && !S.settings.weaverHintOff ?  '<div class="warnbox" style="margin:10px 0"><div class="small">У ' + (notMan.length === 1 ? 'документа «' + esc(shortName(notMan[0].name)) + '»' : notMan.length + ' документов') + ' тип не «Руководство по эксплуатации». Для вопросов ткача ИИ точнее отвечает по руководствам.</div><div class="acts"><button id="w-man">Пометить как руководства</button><button id="w-hoff">Не напоминать</button></div></div>' : '';
    h += hintHtml;
    view.innerHTML = h;
    bind(view, docs, sel);
    if (WS.res) drawRes(view, sel); else if (WS.busy) $('#w-res', view).innerHTML = '<div class="status">Ищу по документам…</div>';
  };

  function bind(view, docs, sel) {
    var ta = $('#w-q', view);
    function cur() { WS.q = ta.value.trim(); return WS.q; }
    function find() { var q = cur(); if (!q) { RC.toast(WS.pics && WS.pics.length ? 'Введите вопрос, возьмите текст с фото (🔤) или нажмите «Спросить ИИ»' : 'Введите вопрос', 2600); return; } if (!sel.length) { RC.toast('Не выбран ни один документ', 2600); return; } run(view, q, sel); }
    ta.oninput = function () { WS.q = ta.value; };
    ta.onkeydown = function (ev) { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); find(); } };
    $('#w-find', view).onclick = find;
    $('#w-tr', view).onchange = function () { S.settings.weaverTr = this.checked; TR.noConsent = false; RC.saveSettings(); };
    $('#w-ai', view).onclick = function () {
      var q = cur(), pics = (WS.pics || []).slice();
      if (!q && pics.length) q = 'Что на фото и что с этим делать ткачу? Объясни простыми словами по документам.';
      if (!q) { RC.toast('Введите вопрос', 2200); return; } if (!sel.length) { RC.toast('Не выбран ни один документ', 2600); return; }
      pushHist(q); WS.pics = []; toChat(q, sel, pics);
    };
    var cl = $('#w-clr', view); if (cl) cl.onclick = function () { WS.q = ''; WS.res = null; WS.filt = ''; WS.more = 8; RC.go('weaver'); };
    var wp = $('#w-pic', view);
    if (wp) wp.onclick = function () {
      WS.q = ta.value;
      if ((WS.pics || []).length >= RC.Attach.MAX) { RC.toast('Не больше ' + RC.Attach.MAX + ' фото', 2400); return; }
      RC.Attach.ask('Фото к вопросу ткача', 'Снимите экран терминала, пульт или узел станка. «Спросить ИИ» отправит фото ИИ; «Найти» ищет по тексту с фото без интернета.').then(function (p) {
        if (!p) return; WS.pics = (WS.pics || []).concat([p]); RC.go('weaver', true);
      });
    };
    var wo = $('#w-ocr', view);
    if (wo) wo.onclick = function (e) {
      e.preventDefault(); WS.q = ta.value; var p = WS.pics[WS.pics.length - 1];
      RC.Attach.ocrCrop(p, 'Какой текст взять с фото?').then(function (t) {
        if (t === null) return; var q = RC.Attach.queryFrom(t, '');
        if (!q) { RC.toast('Текст на фото не распознан — выделите строку ближе', 3600); return; }
        WS.q = (WS.q.trim() ? WS.q.trim() + ' ' : '') + q; RC.go('weaver', true); RC.toast('С фото: ' + q, 3000);
      });
    };
        [].forEach.call(view.querySelectorAll('#w-pics [data-atx]'), function (x) { x.onclick = function (e) { e.stopPropagation(); WS.pics.splice(+x.getAttribute('data-atx'), 1); WS.q = ta.value; RC.go('weaver', true); }; });
    var mic = $('#w-mic', view);
    if (mic) mic.onclick = function () { RC.Voice.listen().then(function (r) { if (!r || !r.text) return; ta.value = ta.value.trim() ? ta.value.trim() + ' ' + r.text : r.text; WS.q = ta.value; ta.focus(); }); };
    $('#w-doc', view).onchange = function () {
      if (this.value === '*many') { WS.mode = 'many'; if (!(WS.ids || []).length) WS.ids = docs.map(function (d) { return d.id; }); } else WS.mode = 'all';
      saveSel(); WS.q = ta.value; WS.res = null; RC.go('weaver', true);
    };
    var mu = $('#w-multi', view);
    if (mu) mu.onchange = function (e) {
      var cb = e.target; if (!cb || !cb.getAttribute('data-id')) return;
      var id = cb.getAttribute('data-id'), i = (WS.ids || []).indexOf(id);
      if (cb.checked && i < 0) WS.ids.push(id); else if (!cb.checked && i >= 0) WS.ids.splice(i, 1);
      saveSel(); WS.q = ta.value; WS.res = null; RC.go('weaver', true);
    };
    var mn = $('#w-man', view);
    if (mn) mn.onclick = function () {
      sel.forEach(function (d) { if (RC.Profiles.of(d).type !== 'manual') { d.profile = 'manual'; RC.saveDoc(d); } });
      RC.toast('Профиль «Руководство по эксплуатации» назначен', 2800); RC.go('weaver', true);
    };
    var ho = $('#w-hoff', view); if (ho) ho.onclick = function () { S.settings.weaverHintOff = true; RC.saveSettings(); RC.go('weaver', true); };
    view.onclick = function (ev) {
      var t = ev.target, b;
      if ((b = t.closest('[data-ex]'))) { ta.value = EXAMPLES[+b.getAttribute('data-ex')]; WS.q = ta.value; find(); return; }
      if ((b = t.closest('[data-hi]'))) { ta.value = hist()[+b.getAttribute('data-hi')] || ''; WS.q = ta.value; find(); return; }
      if (t.id === 'w-hclr') { ev.preventDefault(); S.settings.weaverHist = []; RC.saveSettings(); RC.go('weaver', true); return; }
      resClick(ev, view, sel);
    };
  }

  function run(view, q, sel) {
    var my = ++WS.gen; WS.busy = true; WS.res = null; WS.more = 8; WS.filt = '';
    pushHist(q);
    var out = $('#w-res', view); if (out) out.innerHTML = '<div class="status">Ищу по документам (' + sel.length + ')…</div>';
    var ex = view.querySelector('.card .chipbtn'); if (ex) { var c = ex.closest('.card'); if (c) c.style.display = 'none'; }
    TR.load().then(function () { return search(q, sel); }).then(function (r) {
      if (my !== WS.gen) return;
      WS.busy = false; WS.res = r; WS.codes = null;
      if (S.tab === 'weaver') { drawRes(view, sel); loadCodes(view, r, sel, my); enhance(view, q, sel, my); }
    }, function (e) { WS.busy = false; if (S.tab === 'weaver' && out) out.innerHTML = '<div class="warnbox">Ошибка поиска: ' + esc(e && e.message || e) + '</div>'; });
  }

  // перевод: вопрос → английские термины (поиск повторяется), затем фрагменты на английском → русский
  function shownHits() { var r = WS.res; return r ? r.hits.filter(function (x) { return !WS.filt || x.doc.id === WS.filt; }).slice(0, Math.min(WS.more, 8)) : []; }
  function autoTr(view, sel, my) {
    if (!trOn() || TR.noConsent || !WS.res) return Promise.resolve();
    var hs = shownHits().filter(function (x) { return TR.needs(x.passage.text); });
    if (!hs.length) return Promise.resolve();
    return TR.passages(hs, function (st) { WS.stat = st; if (my === WS.gen && S.tab === 'weaver') drawRes(view, sel); }).then(function () { if (my === WS.gen && S.tab === 'weaver') { WS.stat = ''; drawRes(view, sel); } });
  }
  function enhance(view, q, sel, my) {
    if (!trOn()) return;
    TR.note = '';
    var cyr = /[а-яё]/i.test(q) && !W.trCache[W.normQ(q)] && !aiConf().err;
    if (cyr) { WS.stat = 'Перевожу вопрос на английский…'; drawRes(view, sel); }
    TR.load().then(function () { return TR.query(q); }).then(function (o) {
      if (my !== WS.gen) return;
      WS.stat = '';
      if (!o) { if (S.tab === 'weaver') drawRes(view, sel); return; }
      return search(q, sel).then(function (r) { if (my !== WS.gen) return; WS.res = r; WS.more = 8; if (S.tab === 'weaver') drawRes(view, sel); });
    }).then(function () { return autoTr(view, sel, my); }).catch(function () { WS.stat = ''; });
  }

  function drawRes(view, sel) {
    var out = $('#w-res', view), r = WS.res; if (!out || !r) return;
    var pq = r.pq, hits = r.hits.filter(function (x) { return !WS.filt || x.doc.id === WS.filt; });
    var h = '', tq = W.trCache[W.normQ(r.q || WS.q)];
    if (WS.stat) h += '<div class="status">🌐 ' + esc(WS.stat) + '</div>';
    if (r.exact) h += RC.Exact.note(r.q || WS.q);
    if (tq) h += '<div class="small muted" style="margin-bottom:6px;overflow-wrap:anywhere">🌐 Вопрос переведён для поиска по английским руководствам' + (tq.en ? ': «' + esc(tq.en) + '»' : '') + ' · термины: ' + tq.kw.map(esc).join(' · ') + '</div>';
    if (TR.note && trOn() && r.hits.some(function (x) { return TR.needs(x.passage.text); })) h += '<div class="small muted" style="margin-bottom:6px">🌐 Перевод через ИИ недоступен или неполный: ' + esc(TR.note) + '. Работает офлайн-словарь станка.</div>';
    if (r.noIdx && r.noIdx.length) h += '<div class="warnbox" style="margin-bottom:8px">Не проиндексированы (в поиске не участвуют): ' + r.noIdx.map(esc).join(', ') + '</div>';
    if (!pq.slots.length) { out.innerHTML = h + '<div class="card"><div class="small">В вопросе нет слов для поиска. Опишите действие или узел: «сменить скорость», «маслонасос», «датчик утка».</div></div>'; return; }
    if (!r.hits.length) {
      out.innerHTML = h + '<div class="card"><b>Ничего не найдено</b><div class="small muted" style="margin-top:4px">В выбранных документах нет страниц с этими словами. Попробуйте другие слова (как называется на экране или в руководстве), уберите уточнения или спросите ИИ — он увидит вопрос целиком.</div><div class="acts"><button class="pri" data-a="aiq">🤖 Спросить ИИ</button></div></div>'; return;
    }
    if (pq.intent === 'where') h += '<div class="warnbox" style="margin-bottom:8px"><div class="small"><b>Вопрос про расположение.</b> Руководства по терминалу и эксплуатации обычно не описывают, где на станке стоит тот или иной узел. Ниже страницы, где эти слова встречаются; если расположение там не указано, ответа в документах нет. Узлы станка надёжнее уточнить у механика или по чертежу/схеме станка.</div></div>';
    var sure = r.hits.some(function (x) { return x.sure; });
    if (!sure) h += '<div class="warnbox" style="margin-bottom:8px"><div class="small"><b>Точного совпадения нет.</b> Показаны ближайшие по смыслу страницы — на них нет всех слов вопроса, поэтому прочитайте текст сами и не считайте это ответом.</div></div>';
    // фильтр по документам
    var counts = {}; r.hits.forEach(function (x) { counts[x.doc.id] = (counts[x.doc.id] || 0) + 1; });
    var ids = Object.keys(counts);
    if (ids.length > 1) h += '<div class="row wrap" style="gap:6px;margin-bottom:8px"><button class="chipbtn' + (!WS.filt ? ' on' : '') + '" data-f="">Все (' + r.hits.length + ')</button>' + ids.map(function (id) { var d = RC.getDoc(id); return '<button class="chipbtn' + (WS.filt === id ? ' on' : '') + '" data-f="' + id + '">' + esc(shortName(d && d.name)) + ' (' + counts[id] + ')</button>'; }).join('') + '</div>';
    h += '<div class="small muted" style="margin:0 2px 6px">Найдено страниц: <b>' + hits.length + '</b>. Это указатели на текст руководства; для готового пошагового ответа нажмите «🤖 Спросить ИИ».</div>';
    hits.slice(0, WS.more).forEach(function (x, i) {
      var sec = (x.section || []).slice(-2).join(' › '), need = TR.mem && TR.needs(x.passage.text), tk = need ? TR.key(x) : '', tr = need ? TR.mem[tk] : null;
      var orig = '<div class="small" style="margin-top:4px;white-space:pre-wrap;overflow-wrap:anywhere">' + W.highlight(x.passage.text, pq) + '</div>';
      h += '<div class="card hit" data-i="' + r.hits.indexOf(x) + '"><div class="row wrap" style="gap:6px;align-items:center"><span class="chip" style="max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(shortName(x.doc.name)) + '</span><span class="chip ok">стр. ' + x.page + '</span>' + (x.sure ? '' : '<span class="chip warn">не все слова</span>') + (x.err ? '<span class="chip bad">сообщения об ошибках</span>' : '') + '</div>' +
        (sec || x.title ? '<div class="small" style="margin-top:6px;font-weight:600;overflow-wrap:anywhere">' + esc(tr && tr.s ? tr.s : sec || x.title) + (tr && tr.s && sec ? '<div class="muted" style="font-weight:400">' + esc(sec) + '</div>' : '') + '</div>' : '') +
        (tr ? '<div class="small" style="margin-top:4px"><span class="chip">🌐 перевод ИИ</span></div><div class="small" style="margin-top:4px;white-space:pre-wrap;overflow-wrap:anywhere">' + esc(tr.t) + '</div><details style="margin-top:4px"><summary class="small muted">Оригинал</summary>' + orig + '</details><div class="small muted" style="margin-top:2px">Перевод сделан ИИ: значения, единицы и предупреждения сверяйте с оригиналом и страницей.</div>' : orig +
          (need ? (TR.busy[tk] ? '<div class="small muted">🌐 Перевожу…</div>' : '<div class="acts"><button data-a="tr">🌐 Перевести на русский</button></div>') : '')) +
        (x.passage.ok ? '' : '<div class="small muted">Слова вопроса в тексте страницы не найдены; показано начало страницы.</div>') +
        '<div class="acts"><button class="pri" data-a="pg">📄 Страница</button><button data-a="ai">🤖 ИИ по странице</button></div></div>';
    });
    if (hits.length > WS.more) h += '<div class="row" style="margin:8px 0"><button id="w-more" style="flex:1">Показать ещё (' + (hits.length - WS.more) + ')</button></div>';
    h += '<div class="small muted" style="margin:10px 2px">Поиск идёт по словам с учётом форм слов и словаря станка (например, «скорость» ↔ «speed»). Он не понимает смысл вопроса и не видит рисунков: если нужной страницы нет, перефразируйте вопрос или спросите ИИ.</div>';
    h += '<div id="w-codes"></div>';
    out.innerHTML = h;
    if (WS.codes) drawCodes(view);
  }

  function resClick(ev, view, sel) {
    var t = ev.target, r = WS.res, b;
    if ((b = t.closest('[data-f]'))) { WS.filt = b.getAttribute('data-f'); WS.more = 8; drawRes(view, sel); autoTr(view, sel, WS.gen); return; }
    if (t.id === 'w-more') { WS.more += 10; drawRes(view, sel); autoTr(view, sel, WS.gen); return; }
    var codeCard = t.closest('.wcode');
    if (codeCard && WS.codes && (b = t.closest('[data-a]'))) {
      var c = WS.codes[+codeCard.getAttribute('data-k')], a = b.getAttribute('data-a'); if (!c) return;
      if (a === 'cpg') RC.openPage(c.doc.id, c.e.page, [c.e.code]);
      else if (a === 'cai') RC.askAbout(RC.Errors.askText(c.e), c.doc.id, c.doc.name, c.e.page, RC.Errors.question(c.e));
      else if (a === 'call') { RC.Errors.state.docId = c.doc.id; RC.Errors.state.q = WS.q; RC.go('errs'); }
      return;
    }
    if (!r) return;
    var card = t.closest('.hit'), act = (t.closest('[data-a]') || {}).getAttribute ? t.closest('[data-a]').getAttribute('data-a') : '';
    if (act === 'aiq') { toChat(WS.q, sel); return; }
    if (!card) return;
    var x = r.hits[+card.getAttribute('data-i')]; if (!x) return;
    if (act === 'pg') RC.openPage(x.doc.id, x.page, r.pq.terms);
    else if (act === 'tr') { var my = WS.gen; TR.noConsent = false; TR.note = ''; TR.passages([x], function (st) { WS.stat = st; if (my === WS.gen && S.tab === 'weaver') drawRes(view, sel); }).then(function () { WS.stat = ''; if (my === WS.gen && S.tab === 'weaver') drawRes(view, sel); }); }
    else if (act === 'ai') RC.askAbout(x.passage.text, x.doc.id, x.doc.name, x.page, 'Вопрос ткача: «' + WS.q + '». Ответь по-русски, по шагам, опираясь на эту страницу и соседние. Если текст английский — переведи нужное точно и полностью (названия экранов и кнопок — по-русски, оригинал в скобках; числа и единицы без изменений). Если ответа в тексте нет — так и скажи.');
  }

  /* ---------- Коды ошибок: если вопрос про ошибку/код — показать подходящие записи из списков кодов ---------- */
  function loadCodes(view, r, sel, my) {
    if (!r.pq.errIntent || !RC.Errors) return;
    var hasNum = /\b\d{2,4}\b/.test(r.pq.low), hasWord = /ошибк|авари|сообщен|код|error|alarm|fault/.test(r.pq.low);
    if (!hasNum && !hasWord) return;
    var q = r.q.replace(/ошибк\S*|код\S*|сообщен\S*|аварий\S*/gi, ' ').replace(/\s+/g, ' ').trim() || r.q;
    Promise.all(r.list.map(function (x) {
      return RC.Errors.get(x.Sx, x.doc.id).then(function (R) {
        if (!R || R.mode !== 'list') return [];
        return RC.Errors.search(R.ents, q).slice(0, 3).filter(function (m) { return m.kind === 'номер' || m.score > 0; }).map(function (m) { return { doc: x.doc, e: m.e, kind: m.kind }; });
      }).catch(function () { return []; });
    })).then(function (arr) {
      if (my !== WS.gen) return;
      var all = []; arr.forEach(function (a) { all = all.concat(a); });
      WS.codes = all.slice(0, 6);
      if (S.tab === 'weaver') drawCodes(view);
    });
  }
  function drawCodes(view) {
    var box = $('#w-codes', view); if (!box || !WS.codes) return;
    if (!WS.codes.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<div class="small" style="margin:12px 2px 6px"><b>⚠️ Похожие записи в списках кодов ошибок</b></div>' + WS.codes.map(function (c, k) {
      var body = String(c.e.text || '').replace(/\s+/g, ' ');
      return '<div class="card wcode" data-k="' + k + '"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip' + (c.kind === 'номер' ? ' ok' : '') + '" style="flex:0 0 auto">' + esc(c.e.code) + '</span><div style="min-width:0"><b style="overflow-wrap:anywhere">' + esc(c.e.title || '') + '</b><div class="small muted">' + esc(shortName(c.doc.name)) + ' · стр. ' + c.e.page + (c.kind && c.kind !== 'номер' ? ' · ' + esc(c.kind) : '') + '</div></div></div>' +
        (body ? '<div class="small" style="margin-top:6px;overflow-wrap:anywhere">' + esc(body.slice(0, 160) + (body.length > 160 ? '…' : '')) + '</div>' : '') +
        '<div class="acts"><button data-a="cai" class="pri">🤖 Объяснить с ИИ</button><button data-a="cpg">📄 Страница</button><button data-a="call">Вкладка «Ошибки»</button></div></div>';
    }).join('') + '<div class="small muted" style="margin:4px 2px">Записи выделены из текста автоматически — сверяйте номер со страницей.</div>';
  }
})(window);
