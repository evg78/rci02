/* Коды неисправностей и разделы руководств: поиск по коду, по описанию и по названию раздела (оглавление PDF) — на устройстве, без ИИ.
   Коды извлекаются эвристикой: строка таблицы, где первая ячейка похожа на код (214, E214, F-12), а дальше есть описание.
   Страница считается таблицей кодов, если таких строк на ней не меньше трёх. Результат нужно сверять со страницей документа. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc;
  var C = RC.Codes = {};
  var CODE = /^(?:[A-Za-zА-Яа-я]{1,3}[-\s]?)?\d{1,4}[A-Za-z]?$/;
  var INLINE = /^(?:Error|Fault|Alarm|Warning|Fehler|Störung|Code|Ошибка|Авария|Код)?[\s:#№-]*([A-Za-zА-Яа-я]{0,2}\d{2,4}[A-Za-z]?)\s*[:\-–—]\s+(\S.{3,})$/i;
  var MINROWS = 3;

  // описание должно быть похоже на текст: не меньше двух слов из букв и в основном буквы (отсекает списки клемм, кабелей и артикулов)
  function wordy(d) {
    var w = d.match(/[A-Za-zА-Яа-яÀ-ÿ]{3,}/g) || [], nonsp = d.replace(/[\s·|]/g, ''), letters = (d.match(/[A-Za-zА-Яа-яÀ-ÿ]/g) || []).length;
    var u = {}; w.forEach(function (x) { u[x.toLowerCase()] = 1; });
    return Object.keys(u).length >= 2 && nonsp.length > 0 && letters / nonsp.length >= 0.6;
  }
  function normCode(s) { return RC.fixLook(String(s)).toUpperCase().replace(/[\s\-_.:#№]+/g, ''); }
  C.norm = normCode;

  // [{code, key, desc, page}] по всему документу; кэш в поисковом объекте
  C.extract = function (Sx) {
    if (Sx._codes) return Sx._codes;
    var out = [];
    Sx.index.pages.forEach(function (pg) {
      var local = [];
      String(pg.text || '').split('\n').forEach(function (ln) {
        ln = ln.trim(); if (!ln || ln.length > 600) return;
        var cells = ln.split(' | '), first = cells[0].trim(), m;
        if (cells.length >= 2 && CODE.test(first) && /\d/.test(first)) {
          var desc = cells.slice(1).join(' · ').trim();
          if (cells.length <= 4 && wordy(desc)) local.push({ code: first, desc: desc.slice(0, 300), page: pg.n });
        } else if ((m = INLINE.exec(ln)) && /[A-Za-zА-Яа-я]{3}/.test(m[2])) local.push({ code: m[1], desc: m[2].slice(0, 300), page: pg.n });
      });
      if (local.length >= MINROWS) local.forEach(function (e) { e.key = normCode(e.code); out.push(e); });
    });
    return (Sx._codes = out);
  };

  function words(q) { return RC.tokenize(q).filter(function (w) { return w.length >= 2; }); }

  // {codes:[], sections:[], text:[], tables: число страниц с таблицами}
  C.search = function (Sx, q, exact) {
    q = String(q || '').trim();
    var res = { codes: [], sections: [], text: [], tables: 0 };
    var all = C.extract(Sx), pagesWith = {}; all.forEach(function (e) { pagesWith[e.page] = 1; }); res.tables = Object.keys(pagesWith).length;
    if (!q) return res;
    var key = normCode(q), ws = words(q);
    if (exact && RC.Exact) { // 1.68: точное совпадение
      var qc = RC.Exact.clean(q), num = /^[A-Za-z]?\d+$/.test(qc);
      all.forEach(function (e) { if ((key && e.key === key) || (!num && RC.Exact.test(e.code + ' \u2022 ' + e.desc, qc))) res.codes.push({ code: e.code, desc: e.desc, page: e.page, exact: e.key === key }); });
      res.codes = res.codes.slice(0, 200);
      (function walk(items, d0) { (items || []).forEach(function (it) { if (it.p && RC.Exact.test(it.t || '', qc)) res.sections.push({ t: it.t || '', p: it.p, d: d0 || 0 }); if (it.c) walk(it.c, (d0 || 0) + 1); }); })(Sx.index.toc, 0);
      res.sections = res.sections.slice(0, 80);
      res.text = RC.Search.search(Sx, qc, { limit: 40, exact: true }).results;
      res.exact = true;
      return res;
    }
    all.forEach(function (e) {
      var r = -1;
      if (key && e.key === key) r = 0;
      else if (key.length >= 2 && /\d/.test(key) && e.key.indexOf(key) === 0) r = 1;
      else if (ws.length && ws.every(function (w) { return e.desc.toLowerCase().indexOf(w) >= 0; })) r = 2;
      if (r >= 0) res.codes.push({ e: e, r: r });
    });
    res.codes.sort(function (a, b) { return a.r - b.r || a.e.page - b.e.page; });
    res.codes = res.codes.slice(0, 60).map(function (x) { return { code: x.e.code, desc: x.e.desc, page: x.e.page, exact: x.r === 0 }; });
    // разделы: оглавление PDF; все слова запроса должны входить в название
    var flat = []; (function walk(items, depth) { (items || []).forEach(function (it) { flat.push({ t: it.t || '', p: it.p || null, d: depth }); if (it.c) walk(it.c, depth + 1); }); })(Sx.index.toc, 0);
    if (ws.length) flat.forEach(function (it) { var low = String(it.t).toLowerCase(); if (it.p && ws.every(function (w) { return low.indexOf(w) >= 0; })) res.sections.push(it); });
    res.sections = res.sections.slice(0, 40);
    // по тексту (общий поиск), если ничего точного
    if (!res.codes.length || !res.sections.length) res.text = RC.Search.search(Sx, q, { limit: 8 }).results;
    return res;
  };

  /* ---------- Экран ---------- */
  var CS = { docId: null, q: '' };
  C.state = CS;
  RC.tabs.codes = function (view) {
    var docs = S.docs.filter(function (d) { return d.status === 'ready'; });
    if (!docs.length) { view.innerHTML = '<div class="empty"><div class="big">🔢</div><h3>Нет готовых документов</h3><button class="pri" id="n-go">К документам</button>' + RC.DocAdd.gbtn() + '</div>'; $('#n-go', view).onclick = function () { RC.go('docs'); }; return; }
    var doc = RC.getDoc(CS.docId); if (!doc || doc.status !== 'ready') { doc = docs[0]; CS.docId = doc.id; }
    view.innerHTML = '<div class="status">Ищу таблицы кодов…</div>';
    RC.getSearcher(doc.id).then(function (Sx) {
      if (S.tab !== 'codes') return;
      if (!Sx) { view.innerHTML = '<div class="warnbox">Документ не проиндексирован.</div>'; return; }
      var r = C.search(Sx, CS.q, RC.Exact.on() && !!String(CS.q || '').trim()), docP = RC.Profiles.of(doc);
      var h = '<div class="row" style="margin-bottom:8px"><button id="k-back">← Поиск</button><span class="sp"></span></div><div class="card">' +
        (docs.length > 1 ? '<select id="k-doc">' + docs.map(function (d) { return '<option value="' + d.id + '"' + (d.id === doc.id ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') + '</select><div class="row" style="margin-top:4px">' + RC.DocAdd.gbtn('➕ Добавить документы (насовсем / временно)') + '</div>' : '<b>' + esc(doc.name) + '</b>') +
        '<div class="small muted" style="margin-top:4px">Страниц, похожих на таблицы кодов: <b>' + r.tables + '</b> · тип документа: ' + esc(RC.Profiles.TYPES[docP.type] || docP.type) + '</div>' +
        '<div class="row" style="margin-top:8px"><input type="search" id="k-q" placeholder="Код ошибки (214, E214) или слова: датчик утка, раздел" value="' + esc(CS.q) + '" style="flex:1"><button class="pri" id="k-go">Найти</button></div></div>';
      if (!r.tables) h += '<div class="warnbox">В этом документе не найдено страниц, похожих на таблицы кодов (строки вида «214 | описание»). Поиск по разделам и тексту работает.</div>';
      if (CS.q) {
        if (r.exact) h += RC.Exact.note(CS.q);
        h += '<div class="card"><b>Коды (' + r.codes.length + ')</b>' + (r.codes.length ? r.codes.map(function (c, i) {
          return '<div class="item" data-i="' + i + '" style="align-items:flex-start"><div style="flex:1;min-width:0"><span class="chip' + (c.exact ? ' ok' : '') + '">' + esc(c.code) + '</span> <a class="pg" data-p="' + c.page + '">стр. ' + c.page + '</a><div class="small" style="overflow-wrap:anywhere">' + esc(c.desc) + '</div>' +
            '<div class="acts"><button data-a="ai">Спросить ИИ</button><button data-a="diag">🩺 В журнал</button></div></div></div>';
        }).join('') : '<div class="small muted">Не найдено</div>') + '</div>';
        h += '<div class="card"><b>Разделы оглавления (' + r.sections.length + ')</b>' + (r.sections.length ? r.sections.map(function (s) { return '<div class="item" style="padding-left:' + Math.min(s.d, 4) * 10 + 'px"><a class="pg" data-p="' + s.p + '">стр. ' + s.p + '</a> <span style="margin-left:6px;overflow-wrap:anywhere">' + esc(s.t) + '</span></div>'; }).join('') : '<div class="small muted">Не найдено (или в PDF нет оглавления)</div>') + '</div>';
        if (r.text.length) h += '<div class="card"><b>По тексту страниц</b>' + r.text.map(function (x) { return '<div class="item"><div style="flex:1;min-width:0"><a class="pg" data-p="' + x.page + '">стр. ' + x.page + '</a>' + (x.title ? ' <span class="small">' + esc(x.title) + '</span>' : '') + '<div class="small muted" style="overflow-wrap:anywhere">' + esc(x.snippet) + '</div></div></div>'; }).join('') + '</div>';
      } else h += '<div class="empty"><p>Введите код ошибки или слова из описания. Коды берутся из таблиц документа эвристикой — сверяйте результат со страницей.</p></div>';
      view.innerHTML = h;
      $('#k-back', view).onclick = function () { RC.go('search'); };
      var ds = $('#k-doc', view); if (ds) ds.onchange = function () { CS.docId = this.value; RC.go('codes'); };
      var qi = $('#k-q', view); function go() { CS.q = qi.value; RC.go('codes', true); }
      $('#k-go', view).onclick = go; qi.onkeydown = function (e) { if (e.key === 'Enter') go(); };
      view.onclick = function (e) {
        var a = e.target.closest('a.pg[data-p]'); if (a) { RC.openPage(doc.id, +a.getAttribute('data-p'), CS.q ? [CS.q] : []); return; }
        var b = e.target.closest('button[data-a]'); if (!b) return;
        var it = b.closest('.item'), c = r.codes[+it.getAttribute('data-i')]; if (!c) return;
        if (b.getAttribute('data-a') === 'diag') RC.Diag.addSteps(doc.id, [{ page: c.page, text: 'Код ' + c.code + ': ' + c.desc }], 'Код ' + c.code);
        else RC.askAbout('Что означает код неисправности ' + c.code + ' («' + c.desc + '») и какие проверки или действия по нему указаны в документе?', doc.id, doc.name, c.page);
      };
    });
  };
})(window);
