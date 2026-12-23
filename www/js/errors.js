/* Вкладка «Ошибки»: справочник кодов из руководства (сообщения терминала), поиск по номеру, словам и фразам, объяснение с ИИ.
   Руководство CRP описывает ошибки не таблицей, а записями: «214 НАЗВАНИЕ ЗАГЛАВНЫМИ» и под ним пояснение. Запись находится эвристикой:
   строка, начинающаяся с номера и названия ЗАГЛАВНЫМИ буквами; текст до следующего названия — пояснение. Названия без своего текста
   (подряд идущие) делят общее пояснение, которое в руководстве стоит после последнего из них. Если списка записей нет, берутся
   строки таблиц вида «код | описание» (RC.Codes). Результат нужно сверять со страницей документа. Ничего не придумывается: показан только текст документа. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc;
  var E = RC.Errors = {};
  var HEAD = /^(\d{1,4})(?:\s(\d{1,3}))?\s+(\S.*)$/;
  var UP = 'A-ZА-ЯЁÀ-ÞÄÖÜ';

  function lettersOf(s) { return s.replace(/[^A-Za-zА-Яа-яЁёÀ-ÿ]/g, ''); }
  function upRatio(s) { var l = lettersOf(s); if (l.length < 3) return 0; return l.replace(new RegExp('[^' + UP + ']', 'g'), '').length / l.length; }
  function isTitle(s) {
    s = s.trim();
    if (s.length < 6 || s.length > 170 || s.indexOf(' | ') >= 0 || lettersOf(s).length < 6) return false;
    if (!new RegExp('^[' + UP + '*"\'«(‘“]').test(s)) return false;
    return upRatio(s) >= 0.8;
  }
  // {num, alt?, title}; alt — номер, склеенный из двух частей («301 5 НАЗВАНИЕ» → 3015), если PDF разорвал его пробелом
  function headerOf(ln) {
    var m = HEAD.exec(ln.trim()); if (!m) return null;
    if (m[2] !== undefined) return isTitle(m[3]) ? { num: +m[1], alt: +(m[1] + m[2]), title: m[3] } : null;
    return isTitle(m[3]) ? { num: +m[1], title: m[3] } : null;
  }
  E._headerOf = headerOf;

  // убрать колонтитулы (строки, повторяющиеся на многих страницах диапазона) и номера страниц
  function cleanPages(pages) {
    var cnt = {}, lim = Math.max(3, Math.floor(pages.length * 0.25));
    pages.forEach(function (p) {
      var seen = {};
      String(p.text || '').split('\n').forEach(function (l) { l = l.trim(); if (l && !seen[l]) { seen[l] = 1; cnt[l] = (cnt[l] || 0) + 1; } });
    });
    return pages.map(function (p) {
      return { n: p.n, lines: String(p.text || '').split('\n').map(function (l) { return l.trim(); }).filter(function (l) {
        if (!l) return false;
        if (cnt[l] >= lim && l.length < 120) return false;
        return !(/^\d{1,3}\/\d{1,2}\/\d{2,4}$/.test(l) || /^\d{1,4}$/.test(l));
      }) };
    });
  }

  // страницы [{n,text}] -> записи [{code,title,body[],page,pageEnd,dupOf?}]
  function parseRange(clean) { // clean: страницы после cleanPages
    var ents = [], cur = null, last = 0;
    clean.forEach(function (p) {
      for (var i = 0; i < p.lines.length; i++) {
        var ln = p.lines[i], h = headerOf(ln), num, take = false;
        if (h) {
          num = h.num;
          if (h.alt !== undefined && h.alt >= last - 5 && h.alt <= last + 400) num = h.alt;
          take = !(num < last - 60 && ents.length > 3); // сильный откат назад — не заголовок, а пункт списка
        }
        if (take) {
          cur = { code: String(num), title: h.title, body: [], page: p.n, pageEnd: p.n };
          while (i + 1 < p.lines.length && isTitle(p.lines[i + 1]) && !headerOf(p.lines[i + 1]) && upRatio(p.lines[i + 1]) >= 0.95 && cur.title.length < 140) cur.title += ' ' + p.lines[++i];
          ents.push(cur); last = num;
        } else if (cur) { cur.body.push(ln); cur.pageEnd = p.n; }
      }
    });
    return ents;
  }

  // общее пояснение для подряд идущих названий без своего текста
  function shareBodies(ents) {
    var seen = {};
    ents.forEach(function (e, i) {
      e.text = e.body.join('\n').trim();
      if (seen[e.code]) e.dup = true; seen[e.code] = 1;
      e.key = RC.Codes.norm(e.code);
      e.id = i;
    });
    for (var i = 0; i < ents.length; i++) {
      if (ents[i].text) continue;
      var j = i; while (j < ents.length && !ents[j].text) j++;
      if (j >= ents.length) break;
      if (j < ents.length && j - i <= 40) {
        for (var k = i; k < j; k++) { ents[k].shared = { from: ents[i].code, to: ents[j].code, ref: j }; ents[k].text = ents[j].text; }
      }
    }
    return ents;
  }

  // автоопределение диапазона: подряд идущие страницы, где есть записи, с растущими номерами
  function detectRange(pages) {
    var sc = pages.map(function (p) { var c = 0, first = 0; String(p.text || '').split('\n').forEach(function (l) { var h = headerOf(l); if (h) { c++; if (!first) first = h.num; } }); return { n: p.n, c: c, first: first }; });
    var best = null, cur = null, gap = 0;
    sc.forEach(function (s, i) {
      if (s.c >= 2) {
        if (cur && gap <= 2) { cur.to = i; cur.sum += s.c; } else { cur = { from: i, to: i, sum: s.c }; }
        gap = 0; if (!best || cur.sum > best.sum) best = cur;
      } else gap++;
    });
    if (!best || best.sum < 8) return null;
    var to = best.to; // продолжение последней записи на следующих страницах без заголовков
    while (to + 1 < pages.length && to - best.to < 2 && sc[to + 1].c === 0 && String(pages[to + 1].text || '').length > 120) to++;
    return { from: pages[best.from].n, to: pages[to].n };
  }
  E._detectRange = detectRange; E._parseRange = function (pg) { return parseRange(cleanPages(pg)); }; E._share = shareBodies;

  // список записей правдоподобен: номера в основном растут и у записей есть обычный (не заглавный) текст
  function plausible(ents) {
    var inc = 0, withText = 0;
    ents.forEach(function (e, i) { if (i && +e.code >= +ents[i - 1].code) inc++; if (e.body.some(function (l) { return /[a-zа-яё]{3}/.test(l); })) withText++; });
    return inc / (ents.length - 1) >= 0.8 && withText / ents.length >= 0.2;
  }

  // {ents, from, to, mode:'list'|'table'|'none', manual}
  E.build = function (Sx, range) {
    var pages = Sx.index.pages, manual = !!range, r = range || detectRange(pages);
    if (r) {
      var ents = parseRange(cleanPages(pages).filter(function (p) { return p.n >= r.from && p.n <= r.to; }));
      if (ents.length >= (manual ? 1 : 8) && (manual || plausible(ents))) return { ents: shareBodies(ents), from: r.from, to: r.to, mode: 'list', manual: manual };
    }
    var rows = RC.Codes.extract(Sx);
    if (rows.length) return { ents: shareBodies(rows.map(function (x) { return { code: x.code, title: x.desc, body: [], page: x.page, pageEnd: x.page }; })), from: null, to: null, mode: 'table', manual: false };
    return { ents: [], from: null, to: null, mode: 'none', manual: manual };
  };
  E.get = function (Sx, docId) {
    if (Sx._errs) return Promise.resolve(Sx._errs);
    return RC.DB.kvGet('errrange:' + docId, null).then(function (rg) { return (Sx._errs = E.build(Sx, rg && rg.from ? rg : null)); });
  };

  /* ---------- Поиск ---------- */
  function stem(w) { return w.length >= 6 ? w.slice(0, w.length - 2) : w.length >= 5 ? w.slice(0, w.length - 1) : w; }
  function norm(s) { return String(s).toLowerCase().replace(/ё/g, 'е'); }
  function toks(s) { return RC.tokenize(norm(s)); }
  function hasStem(tokens, st) { for (var i = 0; i < tokens.length; i++) if (tokens[i].indexOf(st) === 0) return true; return false; }
  function prep(e) { if (!e._t) { e._t = toks(e.title); e._b = toks(e.text); e._lt = norm(e.title); e._lb = norm(e.text); } }

  // запрос: «214», «21-23», слова, «"точная фраза"». Возвращает [{e, score, kind}]
  E.search = function (list, q, exact) {
    q = String(q || '').trim();
    if (!q) return [];
    if (exact && RC.Exact) { // 1.68: точное совпадение — номер целиком или фраза целиком в названии/пояснении
      var qc = RC.Exact.clean(q), kq = RC.Codes.norm(qc), ox = [];
      list.forEach(function (e) {
        if (kq && /^\d+$/.test(qc) ? (e.key === kq) : RC.Exact.test(e.code + ' \u2022 ' + e.title, qc)) ox.push({ e: e, score: 1000, kind: 'точно в названии' });
        else if (RC.Exact.test(e.text, qc)) ox.push({ e: e, score: 500, kind: 'точно в пояснении' });
      });
      return ox.sort(function (a, b) { return b.score - a.score; }).slice(0, 200);
    }
    var out = [], phrase = null, m = /"([^"]{2,})"/.exec(q) || /«([^»]{2,})»/.exec(q);
    if (m) { phrase = norm(m[1]).replace(/\s+/g, ' ').trim(); q = q.replace(m[0], ' ').trim(); }
    var key = RC.Codes.norm(q), numOnly = /^\d{1,4}$/.test(key), range = /^(\d{1,4})\s*[-–—]\s*(\d{1,4})$/.exec(q);
    if (range) {
      var a = +range[1], b = +range[2];
      list.forEach(function (e) { var n = +e.code; if (/^\d+$/.test(e.code) && n >= a && n <= b) out.push({ e: e, score: 1000 - n / 10000, kind: 'код' }); });
      return out.slice(0, 200);
    }
    var ws = toks(q), stems = ws.map(stem);
    list.forEach(function (e) {
      prep(e);
      var s = 0, kind = '';
      if (key && e.key === key) { s = 1000; kind = 'номер'; }
      else if (numOnly && key.length >= 2 && e.key.indexOf(key) === 0) { s = 900 - e.key.length; kind = 'номер начинается так'; }
      if (!s && phrase) {
        if (e._lt.indexOf(phrase) >= 0) { s = 500; kind = 'фраза в названии'; }
        else if (e._lb.replace(/\s+/g, ' ').indexOf(phrase) >= 0) { s = 300; kind = 'фраза в пояснении'; }
        if (s && stems.length && !stems.every(function (st) { return hasStem(e._t, st) || hasStem(e._b, st); })) s = 0;
      } else if (!s && stems.length) {
        var inT = stems.filter(function (st) { return hasStem(e._t, st); }).length, inAny = stems.filter(function (st) { return hasStem(e._t, st) || hasStem(e._b, st); }).length;
        if (inAny === stems.length) {
          var qn = norm(q).replace(/\s+/g, ' ').trim();
          if (stems.length > 1 && e._lt.indexOf(qn) >= 0) { s = 450; kind = 'фраза в названии'; }
          else if (inT === stems.length) { s = 400 + inT; kind = 'все слова в названии'; }
          else { s = 100 + inT * 20; kind = 'слова в названии и пояснении'; }
        } else if (stems.length >= 3 && inAny >= Math.ceil(stems.length * 0.6)) { s = 20 + inAny; kind = 'часть слов'; }
      }
      if (s) out.push({ e: e, score: s - e.id / 100000, kind: kind });
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, 200);
  };

  /* ---------- Вопрос к ИИ и шаги журнала ---------- */
  E.askText = function (e) {
    var body = e.text ? e.text.replace(/\s+/g, ' ').slice(0, 1000) : '(в руководстве у этой записи нет собственного пояснения)';
    return 'Код ошибки ' + e.code + ': ' + e.title + '. Пояснение из руководства: ' + body;
  };
  E.question = function (e) {
    return 'Объясни по-русски, что означает ошибка ' + e.code + ' («' + e.title + '»): причина, что проверить и в каком порядке. Опирайся только на текст руководства (стр. ' + e.page + '), не выдумывай; если пояснения недостаточно — так и скажи. Что из этого можно проверить по электросхеме?';
  };
  E.steps = function (e) {
    var st = [{ page: e.page, text: 'Код ' + e.code + ': ' + e.title }];
    String(e.text || '').split('\n').forEach(function (l) { var m = /^[-–•]\s+(.{6,})$/.exec(l.trim()); if (m && st.length < 9) st.push({ page: e.page, text: m[1].slice(0, 240) }); });
    return st;
  };

  /* ---------- Экран ---------- */
  var ES = E.state = { docId: null, q: '', open: {}, more: 60, src: '' };
  function pagesText(e) { return e.pageEnd && e.pageEnd !== e.page ? 'стр. ' + e.page + '–' + e.pageEnd : 'стр. ' + e.page; }

  var STOP = {};
  RC.tabs.errs = function (view) {
    var docs = S.docs.filter(function (d) { return d.status === 'ready' && d.kind !== 'image'; });
    if (RC.ErrorsBuiltin && (ES.src === 'builtin' || (!docs.length && ES.src !== 'doc'))) { RC.ErrorsBuiltin.draw(view, docs.length > 0); return; }
    if (!docs.length) { view.innerHTML = '<div class="empty"><div class="big">⚠️</div><h3>Нет готовых документов</h3><p>Добавьте руководство со списком кодов ошибок (например, руководство оператора терминала) — коды появятся здесь.</p><button class="pri" id="n-go">К документам</button>' + RC.DocAdd.gbtn() + '</div>'; $('#n-go', view).onclick = function () { RC.go('docs'); }; return; }
    var doc = RC.getDoc(ES.docId); if (!doc || doc.status !== 'ready') { doc = null; }
    view.innerHTML = '<div class="status">Ищу список кодов…</div>';
    var pick = doc ? Promise.resolve(doc) : Promise.all(docs.map(function (d) { return RC.getSearcher(d.id).then(function (Sx) { return Sx ? E.get(Sx, d.id).then(function (r) { return r.mode === 'list' ? r.ents.length : 0; }) : 0; }); })).then(function (cnt) {
      var bi = 0; cnt.forEach(function (c, i) { if (c > cnt[bi]) bi = i; });
      // 1.72.0: ни в одном документе нет списка кодов (только схемы) — открываем встроенный каталог, а не случайные строки таблиц
      if (!cnt[bi] && RC.ErrorsBuiltin && ES.src !== 'doc') return null;
      return docs[bi];
    });
    pick.then(function (d) {
      if (!d) { if (S.tab === 'errs') RC.ErrorsBuiltin.draw(view, true); throw STOP; }
      doc = d; ES.docId = d.id;
      return RC.getSearcher(d.id);
    }).then(function (Sx) {
      if (S.tab !== 'errs') return;
      if (!Sx) { view.innerHTML = '<div class="warnbox">Документ не проиндексирован.</div>'; return; }
      return E.get(Sx, doc.id).then(function (R) { if (S.tab === 'errs') draw(view, doc, docs, Sx, R); });
    }).catch(function (e) { if (e !== STOP) throw e; });
  };

  function draw(view, doc, docs, Sx, R) {
    var exq = RC.Exact.on() && !!String(ES.q || '').trim(), res = ES.q ? E.search(R.ents, ES.q, exq) : R.ents.map(function (e) { return { e: e, score: 0, kind: '' }; });
    var h = '<div class="card">' +
      (docs.length > 1 ? '<select id="e-doc">' + docs.map(function (d) { return '<option value="' + d.id + '"' + (d.id === doc.id ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') + '</select><div class="row" style="margin-top:4px">' + RC.DocAdd.gbtn('➕ Добавить документы') + '</div>' : '<b>' + esc(doc.name) + '</b>') +
      '<div class="small muted" style="margin-top:4px">' + (R.mode === 'list' ? 'Найдено записей: <b>' + R.ents.length + '</b> · стр. ' + R.from + '–' + R.to + (R.manual ? ' (диапазон задан вручную)' : ' (определено автоматически)') :
        R.mode === 'table' ? 'Списка записей нет, взяты строки таблиц «код | описание»: <b>' + R.ents.length + '</b>' : 'Список кодов в документе не найден') + '</div>' +
      '<div class="row" style="margin-top:8px"><input type="search" id="e-q" placeholder="Номер (214), слова (датчик утка) или «точная фраза»" value="' + esc(ES.q) + '" style="flex:1">' + (RC.Attach ? RC.Attach.btn('e-pic') : '') + '<button class="pri" id="e-go">Найти</button></div>' +
      '<div class="row wrap" style="margin-top:6px"><button id="e-rng">Диапазон страниц…</button>' + (RC.ErrorsBuiltin ? '<button id="e-bi">📚 Встроенный справочник</button>' : '') + (ES.q ? '<button id="e-clr">Сбросить</button>' : '') + '</div></div>';
    if (R.mode === 'none') h += '<div class="warnbox">В документе не найдено ни списка записей («214 НАЗВАНИЕ» + пояснение), ни таблицы «код | описание». Если список есть, но не распознан, задайте диапазон страниц вручную. Если это отсканированные страницы — сначала распознайте текст (OCR) в свойствах документа.</div>';
    else {
      var shown = res.slice(0, ES.more);
      if (exq) h += RC.Exact.note(ES.q);
      h += '<div class="small muted" style="margin:4px 2px">' + (ES.q ? 'Найдено: <b>' + res.length + '</b>' + (res.length >= 200 ? ' (показаны первые 200)' : '') : 'Все записи по порядку номеров') + '</div>';
      if (ES.q && !res.length) h += '<div class="card"><div class="small">Ничего не найдено в списке кодов. Это не значит, что кода нет в оборудовании: проверьте номер на экране терминала, попробуйте другие слова или поищите по тексту документа.</div><div class="row" style="margin-top:8px"><button id="e-txt">Искать по тексту документа</button></div></div>';
      shown.forEach(function (x, i) {
        var e = x.e, open = !!ES.open[e.id], body = e.text || '';
        h += '<div class="card err" data-id="' + e.id + '"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip' + (x.kind === 'номер' ? ' ok' : '') + '" style="flex:0 0 auto">' + esc(e.code) + '</span><div style="flex:1;min-width:0"><b style="overflow-wrap:anywhere">' + esc(e.title) + '</b>' +
          '<div class="small muted">' + pagesText(e) + (x.kind ? ' · совпадение: ' + esc(x.kind) : '') + (e.dup ? ' · номер повторяется в руководстве' : '') + '</div></div></div>';
        if (e.shared) h += '<div class="small muted" style="margin-top:4px">Общее пояснение для кодов ' + esc(e.shared.from) + '–' + esc(e.shared.to) + ' (в руководстве стоит после последнего названия группы)</div>';
        if (body) h += '<div class="small errb' + (open ? ' open' : '') + '" style="margin-top:6px;white-space:pre-wrap;overflow-wrap:anywhere">' + esc(open ? body : body.slice(0, 110) + (body.length > 110 ? '…' : '')) + '</div>' + (body.length > 110 ? '<a class="pg" data-a="more" style="font-size:12px">' + (open ? 'Свернуть' : 'Показать полностью') + '</a>' : '');
        else h += '<div class="small muted" style="margin-top:6px">Собственного пояснения в руководстве нет.</div>';
        h += '<div class="acts" style="margin-top:6px"><button data-a="ai" class="pri">🤖 Объяснить с ИИ</button><button data-a="pg">📄 Страница</button><button data-a="diag">🩺 В журнал</button></div></div>';
      });
      if (res.length > shown.length) h += '<div class="row" style="margin:8px 0"><button id="e-more" style="flex:1">Показать ещё (' + (res.length - shown.length) + ')</button></div>';
      h += '<div class="small muted" style="margin:10px 2px">Записи выделены из текста автоматически — сверяйте номер и пояснение со страницей. «Объяснить с ИИ» отправит ИИ текст записи; ответ ИИ — не документ.</div>';
    }
    view.innerHTML = h;
    var ds = $('#e-doc', view); if (ds) ds.onchange = function () { ES.docId = this.value; ES.more = 60; ES.open = {}; RC.go('errs'); };
    var qi = $('#e-q', view); function go() { ES.q = qi.value; ES.more = 60; ES.open = {}; RC.go('errs', true); }
    var ep = $('#e-pic', view); if (ep) ep.onclick = function () { RC.Attach.ocrInto(qi, 'codes', go, 'Номер сообщения с фото'); };
    $('#e-go', view).onclick = go; qi.onkeydown = function (ev) { if (ev.key === 'Enter') go(); };
    var bi = $('#e-bi', view); if (bi) bi.onclick = function () { ES.src = 'builtin'; RC.go('errs', true); };
    var cl = $('#e-clr', view); if (cl) cl.onclick = function () { ES.q = ''; ES.more = 60; RC.go('errs', true); };
    var mo = $('#e-more', view); if (mo) mo.onclick = function () { ES.more += 60; RC.go('errs', true); };
    var tx = $('#e-txt', view); if (tx) tx.onclick = function () { RC.Codes.state.docId = doc.id; RC.Codes.state.q = ES.q; RC.go('codes'); };
    $('#e-rng', view).onclick = function () {
      RC.prompt('Страницы со списком кодов (с какой по какую, например 177-288). Пусто — определить автоматически.', R.from ? R.from + '-' + R.to : '', '177-288').then(function (v) {
        if (v === null) return;
        var m = /^\s*(\d+)\s*[-–—]\s*(\d+)\s*$/.exec(v), n = Sx.index.pages.length;
        var p = v.trim() === '' ? RC.DB.kvSet('errrange:' + doc.id, null) : m && +m[1] >= 1 && +m[2] >= +m[1] && +m[2] <= n ? RC.DB.kvSet('errrange:' + doc.id, { from: +m[1], to: +m[2] }) : null;
        if (!p) { RC.toast('Нужно два номера страниц через дефис, не больше ' + n); return; }
        p.then(function () { delete Sx._errs; RC.go('errs', true); });
      });
    };
    view.onclick = function (ev) {
      var card = ev.target.closest('.err'); if (!card) return;
      var e = R.ents[+card.getAttribute('data-id')]; if (!e) return;
      var b = ev.target.closest('[data-a]'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'more') { ES.open[e.id] = !ES.open[e.id]; RC.go('errs', true); }
      else if (a === 'pg') RC.openPage(doc.id, e.page, [e.code]);
      else if (a === 'diag') RC.Diag.addSteps(doc.id, E.steps(e), 'Код ' + e.code);
      else if (a === 'ai') RC.askAbout(E.askText(e), doc.id, doc.name, e.page, E.question(e));
    };
  }
})(window);
