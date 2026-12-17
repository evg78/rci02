/* Фото шкафа / клеммника / шильдика → распознавание обозначений → страницы документа.
   Текст фото распознаётся на устройстве (OCR Tesseract). С 1.53.0 — ещё и предметы: ИИ со зрением (cabai.js, только с согласием) определяет шкаф, зону и элементы. Распознавание фото ненадёжно (блики, угол, мелкий шрифт),
   поэтому текст можно поправить вручную, а «похожие» обозначения помечаются как предположение. Найденное — только указатель на страницы документа. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc;
  var C = RC.Cabinet = {};
  var A = g.Android || null;
  var ST = C.state = { docId: null, mode: '', docIds: [], lang: 'eng+rus', text: '', photo: false, busy: '', err: '', t: 0 };

  C.available = function () { return !!(A && A.cameraShoot); };
  function photoUrl() { if (ST.imgSrc) return ST.imgSrc; return String(RC.native.docBase || '').replace(/docs\/$/, '') + 'cam/last.jpg?t=' + Date.now(); }

  // [{raw,key,count}] — обозначения в тексте по нотации документа
  C.designators = function (text, doc) {
    var nt = RC.Profiles.notationOf(doc), ex = RC.Notation.extractCounts(text, nt), out = [];
    Object.keys(ex).forEach(function (k) { out.push({ raw: ex[k].raw, key: RC.compKey(ex[k].raw), count: ex[k].c }); });
    var seen = {}; out = out.filter(function (d) { if (seen[d.key]) { seen[d.key].count += d.count; return false; } seen[d.key] = d; return true; });
    out.sort(function (a, b) { return RC.Notation.cmp(a.key, b.key); });
    return out.slice(0, 80);
  };

  // типичные путаницы распознавания: O/0, I/1, B/8, S/5, Z/2, G/6
  var SWAP = { 'O': '0', '0': 'O', 'I': '1', '1': 'I', 'L': '1', 'B': '8', '8': 'B', 'S': '5', '5': 'S', 'Z': '2', '2': 'Z', 'G': '6', '6': 'G', 'Q': '0' };
  function variants(key) {
    var out = [];
    for (var i = 0; i < key.length; i++) { var c = SWAP[key.charAt(i)]; if (c) { var v = key.slice(0, i) + c + key.slice(i + 1); if (out.indexOf(v) < 0) out.push(v); } }
    return out;
  }

  // сопоставление с документом: {pages, how:'device'|'text'|null, guess:{key,label,pages}|null}
  C.match = function (Sx, d) {
    var gr = RC.Trace.graph(Sx), pages = gr.devPages[d.key];
    if (pages && pages.length) { var comp = Sx.index.components[d.key]; return { pages: pages.slice(0, 12), total: pages.length, how: 'device', name: comp && comp[0] && comp[0].d || d.raw }; }
    // обозначения нет в перечне устройств: ищем как слово в тексте страниц (страница засчитывается, только если обозначение стоит в ней отдельным словом)
    var want = RC.tokenize(d.raw), r = d.key.length >= 3 && want.length === 1 ? RC.Search.search(Sx, d.raw, { limit: 20 }).results : [];
    var hit = r.filter(function (x) { var pg = Sx.index.pages[x.page - 1]; return pg && RC.tokenize(pg.text || '').indexOf(want[0]) >= 0; }).map(function (x) { return x.page; });
    if (hit.length) return { pages: hit.slice(0, 6), total: hit.length, how: 'text', name: d.raw };
    var guess = null; variants(d.key).forEach(function (v) { if (!guess && gr.devPages[v] && gr.devPages[v].length) { var c = Sx.index.components[v]; guess = { key: v, label: c && c[0] && c[0].d || v, pages: gr.devPages[v].slice(0, 6) }; } });
    return { pages: [], how: null, guess: guess };
  };

  /* ---------- Получение фото и распознавание ---------- */
  function setBusy(t) { ST.busy = t; if (S.tab === 'cab') RC.go('cab', true); }

  function shoot(fnName) {
    return RC.native.bk.call(function (id) { A[fnName](id); }).then(function (r) {
      if (!r || r.cancel) return null; return r;
    });
  }
  function recognize() {
    var img = new Image();
    return new Promise(function (res, rej) { img.onload = res; img.onerror = function () { rej(new Error('Не удалось открыть снимок')); }; img.src = photoUrl(); }).then(function () {
      var c = document.createElement('canvas'), k = Math.min(1, 2600 / Math.max(img.naturalWidth, img.naturalHeight));
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      var x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
      // цветная копия для ИИ (до 1600 px) — до перевода в серый
      var k2 = Math.min(1, 1600 / Math.max(c.width, c.height)), cv = document.createElement('canvas'); cv.width = Math.round(c.width * k2); cv.height = Math.round(c.height * k2); cv.getContext('2d').drawImage(c, 0, 0, cv.width, cv.height); ST.cv = cv;
      if (C.mode() === 'on') return '';
      // серый + растяжение контраста: помогает при бликах и тусклом освещении
      var d = x.getImageData(0, 0, c.width, c.height), a = d.data, lo = 255, hi = 0, i, v;
      for (i = 0; i < a.length; i += 4) { v = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) | 0; a[i] = a[i + 1] = a[i + 2] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
      var sp = Math.max(40, hi - lo);
      for (i = 0; i < a.length; i += 4) { v = Math.max(0, Math.min(255, ((a[i] - lo) * 255 / sp) | 0)); a[i] = a[i + 1] = a[i + 2] = v; }
      x.putImageData(d, 0, 0);
      return RC.OCR.image(c, ST.lang);
    });
  }
  function run(fnName) {
    if (!C.available()) { RC.toast('Камера и выбор фото доступны только в приложении на телефоне', 3600); return; }
    ST.err = ''; setBusy('Жду снимок…');
    shoot(fnName).then(function (r) {
      if (!r) { setBusy(''); return; }
      ST.photo = true; ST.t = Date.now(); ST.text = ''; ST.cv = null; ST.imgSrc = null; ST.found = null; if (RC.CabAI) RC.CabAI.reset();
      var md = C.mode(); setBusy(md === 'on' ? 'Готовлю фото…' : 'Распознаю текст на фото (может занять до минуты)…');
      return recognize().then(function (t) {
        ST.text = (t || '').trim(); setBusy('');
        if (RC.CabAI && ST.cv) { RC.CabAI.state.cv = ST.cv; if (md !== 'off') RC.CabAI.run(ST.cv); else RC.CabAI.saveHist(); }
      });
    }).catch(function (e) { ST.err = String(e && e.message || e); setBusy(''); });
  }

  C.mode = function () { return RC.CabAI ? RC.CabAI.mode() : 'off'; };
  /* ---------- Выбор документов: один, несколько или все ---------- */
  function saveSel() { S.settings.cabSel = { mode: ST.mode, docId: ST.docId, docIds: ST.docIds }; RC.saveSettings(); }
  // документы, по которым идёт поиск (только готовые)
  C.selected = function (docs) {
    var ids = {}; docs.forEach(function (d) { ids[d.id] = d; });
    if (ST.mode === 'all') return docs.slice();
    if (ST.mode === 'many') return (ST.docIds || []).filter(function (i) { return ids[i]; }).map(function (i) { return ids[i]; });
    return ids[ST.docId] ? [ids[ST.docId]] : [];
  };

  /* ---------- Экран ---------- */
  RC.tabs.cab = function (view) {
    var docs = S.docs.filter(function (d) { return d.status === 'ready' && d.kind !== 'image'; });
    if (!docs.length) { view.innerHTML = '<div class="empty"><div class="big">📷</div><h3>Нет готовых документов</h3><p>Сначала добавьте схему и дождитесь индексации.</p><button class="pri" id="n-go">К документам</button>' + RC.DocAdd.gbtn() + '</div>'; $('#n-go', view).onclick = function () { RC.go('docs'); }; return; }
    if (!ST.mode) { var sv = S.settings.cabSel || {}; ST.mode = sv.mode || 'one'; ST.docId = ST.docId || sv.docId || null; ST.docIds = ST.docIds || sv.docIds || []; }
    var doc = RC.getDoc(ST.docId); if (!doc || doc.status !== 'ready') { doc = RC.activeDoc() && RC.activeDoc().status === 'ready' ? RC.activeDoc() : docs[0]; ST.docId = doc.id; }
    var sel = C.selected(docs), val = ST.mode === 'all' ? '*all' : ST.mode === 'many' ? '*many' : doc.id;
    var h = '<div class="row" style="margin-bottom:8px"><button id="k-back">← Поиск</button><span class="sp"></span></div>' +
      '<div class="card"><label class="small">Документ для поиска</label><select id="k-doc">' + docs.map(function (d) { return '<option value="' + d.id + '"' + (d.id === val ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') +
      (docs.length > 1 ? '<option value="*many"' + (val === '*many' ? ' selected' : '') + '>☑ Выбрать несколько…</option><option value="*all"' + (val === '*all' ? ' selected' : '') + '>📚 Все документы (' + docs.length + ')</option>' : '') + '</select><div class="row" style="margin-top:4px">' + RC.DocAdd.gbtn('➕ Добавить документы (насовсем / временно)') + '</div>';
    if (ST.mode === 'many') h += '<div id="k-multi" style="margin-top:6px">' + docs.map(function (d) { return '<label class="row" style="gap:8px;padding:4px 0;align-items:flex-start"><input type="checkbox" data-id="' + d.id + '"' + ((ST.docIds || []).indexOf(d.id) >= 0 ? ' checked' : '') + ' style="width:auto;flex:0 0 auto;margin-top:3px"><span style="flex:1;min-width:0;overflow-wrap:anywhere">' + esc(d.name) + '</span></label>'; }).join('') + '<div class="small muted">Отмечено документов: ' + sel.length + '</div></div>';
    else if (ST.mode === 'all') h += '<div class="small muted" style="margin-top:4px">Поиск по всем готовым документам (' + docs.length + ').</div>';
    h += '<label class="small" style="margin-top:8px;display:block">Языки надписей на фото</label><select id="k-lang">' + [['eng+rus', 'Английский + русский'], ['eng', 'Английский'], ['deu+eng', 'Немецкий + английский'], ['fra+eng', 'Французский + английский'], ['nld+eng', 'Нидерландский + английский']].map(function (l) { return '<option value="' + l[0] + '"' + (ST.lang === l[0] ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('') + '</select>' +
      '<label class="small" style="margin-top:8px;display:block">Как распознавать</label><div class="row wrap" id="k-mode" style="gap:4px">' + [['off', '📴 Текст (на устройстве)'], ['on', '🌐 Предметы (ИИ)'], ['both', '⚡ Текст + предметы']].map(function (m) { return '<button class="small' + (C.mode() === m[0] ? ' pri' : '') + '" data-m="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      (C.mode() !== 'off' ? '<label class="small" style="margin-top:8px;display:block">Станок (если известен — точнее)</label><select id="k-mach"><option value="">🔎 Определить по фото</option>' + [['rci02', 'RCi02'], ['crx82', 'CRX82'], ['crp92', 'CRP92'], ['rce2s', 'RCE2+']].map(function (m) { return '<option value="' + m[0] + '"' + (RC.CabAI.mach() === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select><div class="small muted" style="margin-top:4px">' + (function () { var l = RC.CabAI.ais(); return l.length ? 'ИИ: ' + l.map(function (c) { return esc((RC.AI.PROVIDERS[c.p] || {}).name || c.p); }).join(', ') + ' (выбор — в «📷 Распознать» → «Сколько ИИ»)' : '<span style="color:var(--warn,#d9480f)">ИИ со зрением не настроен — нужен ключ в Настройках; работает только поиск по тексту</span>'; })() + '</div>' : '') +
      '<div class="row wrap" style="margin-top:10px"><button class="pri" id="k-shoot"' + (ST.busy ? ' disabled' : '') + '>📷 Снять</button><button id="k-pick"' + (ST.busy ? ' disabled' : '') + '>🖼 Выбрать фото</button>' + (RC.CabAI ? '<button id="k-hist">🕘 Предыдущие</button>' : '') + '</div>' +
      '<div class="small muted" style="margin-top:6px">Снимайте ровно, без бликов: для текста — обозначения крупно; для предметов — сначала шкаф целиком, потом нужную зону. ' + (C.mode() === 'off' ? 'Фото обрабатывается на устройстве и никуда не отправляется.' : 'Текст распознаётся на устройстве; для предметов уменьшенное фото отправляется выбранному ИИ — только с вашего согласия.') + ' Приложение лишь находит элементы в документах — оно не определяет, что на фото исправно или неисправно.</div></div>';
    if (ST.busy) h += '<div class="status">' + esc(ST.busy) + '</div>';
    if (ST.err) h += '<div class="warnbox">' + esc(ST.err) + '</div>';
    if (ST.photo) h += '<div class="card"><img id="k-img" alt="Снимок" style="max-width:100%;max-height:200px;border-radius:8px;display:block;margin:0 auto" src="' + photoUrl() + '"></div>';
    if (RC.CabAI && C.mode() !== 'off') { h += '<div id="k-ai">' + RC.CabAI.html(sel) + '</div>'; if (ST.cv && !RC.CabAI.state.busy) h += '<div class="row" style="margin-bottom:8px"><button id="k-ai-go">🧩 ' + (RC.CabAI.state.a ? 'Определить предметы заново' : 'Определить предметы (ИИ)') + '</button></div>'; }
    if ((ST.photo || ST.text) && C.mode() !== 'on') h += '<div class="card"><div class="row" style="align-items:center;gap:6px"><b style="flex:1">Распознанный текст</b>' + (RC.Share && RC.CabAI ? RC.Share.btn(RC.CabAI.exportDoc, '📤 Экспорт', 'small') : '') + '</div><div class="small muted" style="margin:4px 0">Исправьте ошибки распознавания (например, «О» вместо «0») и нажмите «Найти».</div><textarea id="k-txt" rows="5" style="font-family:monospace;font-size:12px">' + esc(ST.text) + '</textarea><div class="row" style="margin-top:6px"><button id="k-find" class="pri">Найти в документе</button></div></div><div id="k-res"></div>';
    view.innerHTML = h;
    $('#k-back', view).onclick = function () { RC.go('search'); };
    $('#k-doc', view).onchange = function () {
      if (this.value === '*all') ST.mode = 'all'; else if (this.value === '*many') { ST.mode = 'many'; if (!(ST.docIds || []).length) ST.docIds = [ST.docId]; } else { ST.mode = 'one'; ST.docId = this.value; }
      saveSel(); RC.go('cab', true);
    };
    var mu = $('#k-multi', view);
    if (mu) mu.onchange = function (e) {
      var cb = e.target; if (!cb || !cb.getAttribute('data-id')) return;
      var id = cb.getAttribute('data-id'), i = (ST.docIds || []).indexOf(id);
      if (cb.checked && i < 0) ST.docIds.push(id); else if (!cb.checked && i >= 0) ST.docIds.splice(i, 1);
      saveSel(); RC.go('cab', true);
    };
    $('#k-lang', view).onchange = function () { ST.lang = this.value; };
    [].forEach.call(view.querySelectorAll('#k-mode [data-m]'), function (b) { b.onclick = function () { S.settings.cabMode = b.getAttribute('data-m'); RC.saveSettings(); RC.go('cab', true); }; });
    var km = $('#k-mach', view); if (km) km.onchange = function () { S.settings.cabMach = this.value; RC.saveSettings(); };
    var kh = $('#k-hist', view); if (kh) kh.onclick = function () { RC.CabAI.histModal(); };
    var ag = $('#k-ai-go', view); if (ag) ag.onclick = function () { RC.CabAI.run(ST.cv); };
    if (RC.CabAI && C.mode() !== 'off') { RC.CabAI.docs = sel; RC.CabAI.wire(view); }
    $('#k-shoot', view).onclick = function () { run('cameraShoot'); };
    $('#k-pick', view).onclick = function () { run('cameraPick'); };
    var f = $('#k-find', view);
    if (f) { f.onclick = function () { ST.text = $('#k-txt', view).value; results(view, sel); }; if (ST.text) results(view, sel); }
  };

  function results(view, sel) {
    var out = $('#k-res', view); if (!out) return;
    if (!sel.length) { out.innerHTML = '<div class="warnbox">Не выбран ни один документ. Отметьте документы для поиска выше.</div>'; return; }
    var multi = sel.length > 1, ents = {}, order = [];
    sel.forEach(function (doc) { C.designators(ST.text, doc).forEach(function (d) { if (!ents[d.key]) { ents[d.key] = { d: { raw: d.raw, key: d.key, count: d.count }, hits: [], guesses: [] }; order.push(d.key); } else ents[d.key].d.count = Math.max(ents[d.key].d.count, d.count); }); });
    if (!order.length) { out.innerHTML = '<div class="card"><div class="small muted">Обозначений в тексте не найдено (нотация документа: ' + sel.map(function (d) { return esc(RC.Profiles.notationOf(d).name); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(', ') + '). Поправьте текст выше или смените нотацию в свойствах документа.</div></div>'; return; }
    out.innerHTML = '<div class="status">Ищу по документам (' + sel.length + ')…</div>';
    Promise.all(sel.map(function (doc) { return RC.getSearcher(doc.id).then(function (Sx) { return { doc: doc, Sx: Sx }; }); })).then(function (list) {
      var noIdx = list.filter(function (x) { return !x.Sx; });
      list.forEach(function (x) {
        if (!x.Sx) return;
        order.forEach(function (k) {
          var e = ents[k], m = C.match(x.Sx, e.d);
          if (m.how) e.hits.push({ doc: x.doc, m: m }); else if (m.guess) e.guesses.push({ doc: x.doc, g: m.guess });
        });
      });
      var rows = order.map(function (k) { return ents[k]; });
      rows.sort(function (a, b) { return RC.Notation.cmp(a.d.key, b.d.key); });
      var found = rows.filter(function (r) { return r.hits.length; }); ST.found = found.map(function (r) { return r.d.raw + ': ' + r.hits.map(function (x) { return (multi ? x.doc.name + ' ' : '') + 'стр. ' + x.m.pages.join(', '); }).join('; '); });
      var guess = rows.filter(function (r) { return !r.hits.length && r.guesses.length; }), none = rows.filter(function (r) { return !r.hits.length && !r.guesses.length; });
      var h = '';
      if (noIdx.length) h += '<div class="warnbox">Не проиндексированы и пропущены: ' + noIdx.map(function (x) { return esc(x.doc.name); }).join(', ') + '.</div>';
      h += '<div class="card"><b>Найдено' + (multi ? ' в документах' : ' в документе') + ' (' + found.length + ')</b>' + (found.length ? found.map(function (r, i) {
        return '<div class="item" data-i="' + i + '" style="align-items:flex-start"><div style="flex:1;min-width:0"><span class="chip ok">' + esc(r.d.raw) + '</span>' + (r.d.count > 1 ? ' <span class="small muted">на фото ×' + r.d.count + '</span>' : '') +
          r.hits.map(function (x) {
            return '<div class="small" style="margin-top:3px">' + (multi ? '<span class="muted" style="overflow-wrap:anywhere">' + esc(x.doc.name) + '</span> · ' : '') + '<span class="muted">' + (x.m.how === 'text' ? 'по тексту страниц' : 'в перечне устройств') + ':</span> ' +
              x.m.pages.map(function (p) { return '<a class="pg" data-d="' + x.doc.id + '" data-p="' + p + '" data-t="' + esc(r.d.raw) + '">стр. ' + p + '</a>'; }).join(' · ') + (x.m.total > x.m.pages.length ? ' …ещё ' + (x.m.total - x.m.pages.length) : '') + '</div>';
          }).join('') +
          '<div class="acts"><button data-a="trace">🧭 Трассировка</button><button data-a="diag">🩺 В журнал</button></div></div></div>';
      }).join('') : '<div class="small muted">Ничего</div>') + '</div>';
      if (guess.length) h += '<div class="card"><b>Похожие обозначения (предположение)</b><div class="small muted" style="margin:4px 0">Распознанного обозначения в документе нет, но есть похожее с заменой символа. Сверьте с фото.</div>' + guess.map(function (r) {
        return '<div class="item" style="align-items:flex-start"><div style="flex:1;min-width:0"><span class="chip warn">' + esc(r.d.raw) + '</span>' + r.guesses.map(function (x) {
          return '<div class="small">→ <b>' + esc(x.g.label) + '</b>' + (multi ? ' <span class="muted">(' + esc(x.doc.name) + ')</span>' : '') + ': ' + x.g.pages.map(function (p) { return '<a class="pg" data-d="' + x.doc.id + '" data-p="' + p + '" data-t="' + esc(x.g.label) + '">стр. ' + p + '</a>'; }).join(' · ') + '</div>';
        }).join('') + '</div></div>';
      }).join('') + '</div>';
      if (none.length) h += '<div class="card"><b>Не найдено ' + (multi ? 'ни в одном из выбранных документов' : 'в документе') + ' (' + none.length + ')</b><div class="small" style="overflow-wrap:anywhere">' + none.map(function (r) { return esc(r.d.raw); }).join(', ') + '</div><div class="small muted" style="margin-top:4px">Возможно, это не обозначения из схемы (артикулы, надписи) или текст распознан с ошибкой.</div></div>';
      out.innerHTML = h;
      out.onclick = function (e) {
        var a = e.target.closest('a.pg[data-p]'); if (a) { RC.openPage(a.getAttribute('data-d'), +a.getAttribute('data-p'), [a.getAttribute('data-t')]); return; }
        var b = e.target.closest('button[data-a]'); if (!b) return;
        var r = found[+b.closest('.item').getAttribute('data-i')]; if (!r) return;
        var x = r.hits[0];
        if (b.getAttribute('data-a') === 'trace') RC.Trace.openAt(x.doc.id, x.m.pages[0]);
        else RC.Diag.addSteps(x.doc.id, [{ page: x.m.pages[0], text: 'Проверить ' + r.d.raw + ' (по фото; ' + (multi ? x.doc.name + ', ' : '') + 'стр. ' + x.m.pages.slice(0, 4).join(', ') + ')' }], 'Фото шкафа');
      };
    });
  }
})(window);
