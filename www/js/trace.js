/* Трассировка по документу без ИИ: переходы между страницами по перекрёстным ссылкам (=03/1.7) и по обозначениям из индекса «Device tree».
   ВАЖНО: это путь по ссылкам и упоминаниям в тексте документа, а не проверка электрического соединения. Цепь подтверждается по самой схеме. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc;
  var T = RC.Trace = {};
  var HUB = 8; // устройство, встречающееся на большем числе страниц (шины 24V, PE и т. п.), в поиске пути не используется

  function ctxAround(text, idx, len) {
    var a = Math.max(0, idx - 55), b = Math.min(text.length, idx + len + 55);
    return (a > 0 ? '…' : '') + text.slice(a, b).replace(/\s+/g, ' ').trim() + (b < text.length ? '…' : '');
  }

  // Граф страниц документа; кэшируется в поисковом объекте
  T.graph = function (Sx) {
    if (Sx._tg) return Sx._tg;
    var N = Sx.index.numPages || Sx.index.pages.length, out = {}, inn = {}, re = new RegExp(RC.Search.REFRE.source, 'g');
    Sx.index.pages.forEach(function (pg) {
      var txt = pg.text || '', m, n = 0;
      re.lastIndex = 0;
      while ((m = re.exec(txt)) && n++ < 400) {
        var ref = m[0].replace(/\.\d$/, ''), p = Sx.index.printedToPage[ref] || Sx.index.printedToPage[m[0]];
        if (!p || p === pg.n) continue;
        var o = out[pg.n] || (out[pg.n] = {}), e = o[p] || (o[p] = { refs: [], count: 0, ctx: ctxAround(txt, m.index, m[0].length) });
        e.count++; if (e.refs.indexOf(ref) < 0 && e.refs.length < 6) e.refs.push(ref);
        var i2 = inn[p] || (inn[p] = {}); i2[pg.n] = (i2[pg.n] || 0) + 1;
      }
    });
    var devOn = {}, devPages = {}, comps = Sx.index.components || {};
    Object.keys(comps).forEach(function (k) {
      comps[k].forEach(function (e) {
        (e.refs || []).forEach(function (r) {
          var p = r[0]; if (!p) return;
          var list = devOn[p] || (devOn[p] = {}), it = list[k] || (list[k] = { k: k, d: e.d, loc: e.loc, pins: [] });
          if (r[2] && it.pins.indexOf(r[2]) < 0 && it.pins.length < 24) it.pins.push(r[2]);
          var dp = devPages[k] || (devPages[k] = []); if (dp.indexOf(p) < 0) dp.push(p);
        });
      });
    });
    Object.keys(devPages).forEach(function (k) { devPages[k].sort(function (a, b) { return a - b; }); });
    return (Sx._tg = { N: N, out: out, inn: inn, devOn: devOn, devPages: devPages });
  };

  T.pageDevices = function (Sx, n) {
    var l = T.graph(Sx).devOn[n]; if (!l) return [];
    return Object.keys(l).map(function (k) { return l[k]; }).sort(function (a, b) { return RC.Notation.cmp(a.k, b.k); });
  };
  // куда ведут ссылки со страницы n / откуда ведут на n: [{page, count, refs, ctx}]
  T.outgoing = function (Sx, n) {
    var o = T.graph(Sx).out[n] || {};
    return Object.keys(o).map(function (p) { return { page: +p, count: o[p].count, refs: o[p].refs, ctx: o[p].ctx }; }).sort(function (a, b) { return b.count - a.count || a.page - b.page; });
  };
  T.incoming = function (Sx, n) {
    var gr = T.graph(Sx), i = gr.inn[n] || {};
    return Object.keys(i).map(function (p) { var e = (gr.out[p] || {})[n] || {}; return { page: +p, count: i[p], refs: e.refs || [], ctx: e.ctx || '' }; }).sort(function (a, b) { return b.count - a.count || a.page - b.page; });
  };

  // «K36», «стр. 76», «76», «=03/1.7» → {pages:[...], label, kind} или null
  T.resolve = function (Sx, s) {
    s = String(s || '').trim(); if (!s) return null;
    var N = T.graph(Sx).N, m;
    if ((m = /^(?:стр(?:аниц\w*)?\.?\s*)?(\d{1,4})$/i.exec(s))) { var n = +m[1]; return n >= 1 && n <= N ? { pages: [n], label: 'стр. ' + n, kind: 'page' } : null; }
    var ref = s.toUpperCase().replace(/\s+/g, ''), p = Sx.index.printedToPage[ref] || Sx.index.printedToPage[ref.replace(/\.\d$/, '')];
    if (p) return { pages: [p], label: 'лист ' + ref + ' (стр. ' + p + ')', kind: 'sheet' };
    var k = RC.compKey(s), dp = T.graph(Sx).devPages[k];
    if (dp && dp.length) return { pages: dp.slice(), label: 'обозначение ' + s.replace(/^[-+=]+/, ''), kind: 'device', key: k };
    return null;
  };

  // Кратчайший путь между наборами страниц. Рёбра: перекрёстная ссылка (вес 1, в обе стороны) и общее устройство (вес 1.6).
  // opts.noDev — только ссылки. Возвращает {pages:[{page, via}], cost} или null.
  T.path = function (Sx, from, to, opts) {
    opts = opts || {};
    var gr = T.graph(Sx), N = gr.N, adj = {};
    function add(a, b, w, via) { (adj[a] || (adj[a] = [])).push({ to: b, w: w, via: via }); }
    Object.keys(gr.out).forEach(function (a) {
      Object.keys(gr.out[a]).forEach(function (b) {
        var e = gr.out[a][b];
        add(+a, +b, 1, { type: 'ref', from: +a, to: +b, refs: e.refs, ctx: e.ctx, dir: 'out' });
        add(+b, +a, 1.05, { type: 'ref', from: +b, to: +a, refs: e.refs, ctx: e.ctx, dir: 'in' });
      });
    });
    if (!opts.noDev) {
      Object.keys(gr.devPages).forEach(function (k) {
        var pl = gr.devPages[k]; if (pl.length < 2 || pl.length > HUB) return;
        var nm = (Sx.index.components[k] && Sx.index.components[k][0] && Sx.index.components[k][0].d) || k;
        for (var i = 0; i < pl.length; i++) for (var j = 0; j < pl.length; j++) if (i !== j) add(pl[i], pl[j], 1.6, { type: 'dev', from: pl[i], to: pl[j], dev: nm });
      });
    }
    var dist = {}, prev = {}, done = {}, targets = {};
    to.forEach(function (p) { targets[p] = 1; });
    from.forEach(function (p) { dist[p] = 0; });
    for (var guard = 0; guard < N + 5; guard++) {
      var u = null, best = 1e9;
      Object.keys(dist).forEach(function (k) { if (!done[k] && dist[k] < best) { best = dist[k]; u = +k; } });
      if (u === null) break;
      done[u] = 1;
      if (targets[u]) {
        var chain = [], cur = u;
        while (cur !== undefined) { var pv = prev[cur]; chain.unshift({ page: cur, via: pv ? pv.via : null }); cur = pv ? pv.from : undefined; }
        return { pages: chain, cost: dist[u] };
      }
      (adj[u] || []).forEach(function (e) {
        var nd = dist[u] + e.w;
        if (dist[e.to] === undefined || nd < dist[e.to] - 1e-9) { dist[e.to] = nd; prev[e.to] = { from: u, via: e.via }; }
      });
    }
    return null;
  };

  /* ---------- Экран «Трассировка» ---------- */
  var TS = { docId: null, mode: 'explore', page: null, trail: [], a: '', b: '', res: null, noDev: false };
  T.state = TS;

  function pageChip(docId, n, Sx) {
    var pg = Sx.index.pages[n - 1] || {};
    return '<a class="pg" data-d="' + docId + '" data-p="' + n + '">стр. ' + n + '</a>' + (pg.printed ? ' <span class="chip">' + esc(pg.printed) + '</span>' : '') + (pg.title ? ' <span class="small">' + esc(pg.title) + '</span>' : '');
  }
  function linkRows(list, docId, Sx, label) {
    if (!list.length) return '<div class="small muted">нет</div>';
    return list.slice(0, 14).map(function (e) {
      return '<div class="item"><div style="flex:1;min-width:0"><div>' + pageChip(docId, e.page, Sx) + '</div>' +
        '<div class="small muted">' + esc(label) + ': ' + e.refs.map(esc).join(', ') + (e.count > 1 ? ' · ссылок: ' + e.count : '') + '</div>' +
        (e.ctx ? '<div class="small" style="opacity:.85;overflow-wrap:anywhere">«' + esc(e.ctx) + '»</div>' : '') + '</div>' +
        '<button data-go="' + e.page + '" style="align-self:center">Идти →</button></div>';
    }).join('') + (list.length > 14 ? '<div class="small muted">…и ещё ' + (list.length - 14) + '</div>' : '');
  }

  RC.tabs.trace = function (view) {
    var docs = S.docs.filter(function (d) { return d.status === 'ready' && d.kind !== 'image'; });
    if (!docs.length) { view.innerHTML = '<div class="empty"><div class="big">🧭</div><h3>Нет готовых документов</h3><p>Добавьте PDF и дождитесь статуса «Готов к поиску».</p><button class="pri" id="n-go">К документам</button>' + RC.DocAdd.gbtn() + '</div>'; $('#n-go', view).onclick = function () { RC.go('docs'); }; return; }
    var doc = RC.getDoc(TS.docId); if (!doc || doc.status !== 'ready') { doc = docs[0]; TS.docId = doc.id; TS.page = null; TS.trail = []; TS.res = null; }
    view.innerHTML = '<div class="status">Строю граф ссылок…</div>';
    RC.getSearcher(doc.id).then(function (Sx) {
      if (S.tab !== 'trace') return;
      if (!Sx) { view.innerHTML = '<div class="warnbox">Документ не проиндексирован — обработайте его на вкладке «Документы».</div>'; return; }
      var gr = T.graph(Sx), edges = 0; Object.keys(gr.out).forEach(function (a) { edges += Object.keys(gr.out[a]).length; });
      var h = '<div class="row" style="margin-bottom:8px"><button id="t-back">← Поиск</button><span class="sp"></span></div>' +
        '<div class="card">' + (docs.length > 1 ? '<select id="t-doc">' + docs.map(function (d) { return '<option value="' + d.id + '"' + (d.id === doc.id ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') + '</select><div class="row" style="margin-top:4px">' + RC.DocAdd.gbtn('➕ Добавить документы (насовсем / временно)') + '</div>' : '<b>' + esc(doc.name) + '</b>') +
        '<div class="small muted" style="margin-top:4px">Связей между страницами по перекрёстным ссылкам: <b>' + edges + '</b> · обозначений с привязкой к страницам: <b>' + Object.keys(gr.devPages).length + '</b></div>' +
        '<div class="seg" style="margin-top:8px"><button data-m="explore" class="' + (TS.mode === 'explore' ? 'on' : '') + '">Шаг за шагом</button><button data-m="path" class="' + (TS.mode === 'path' ? 'on' : '') + '">Путь от … до …</button></div></div>';
      if (!edges) h += '<div class="warnbox">В тексте этого документа не найдено перекрёстных ссылок вида «=03/1.7» — трассировка по ссылкам недоступна, остаётся связь по обозначениям.</div>';
      if (TS.mode === 'explore') h += exploreHtml(doc, Sx); else h += pathHtml(doc, Sx);
      h += '<p class="small muted">Это путь по ссылкам и упоминаниям в тексте документа, а не проверка электрического соединения: полученную цепочку подтверждайте по самой схеме. Перед работами в шкафу снимите напряжение и убедитесь в его отсутствии.</p>';
      view.innerHTML = h;
      bind(view, doc, Sx);
    });
  };

  function exploreHtml(doc, Sx) {
    var h = '<div class="card"><div class="row"><input type="search" data-noexact="1" id="t-start" placeholder="Страница, лист =03/1.7 или обозначение K36" value="' + esc(TS.a) + '" style="flex:1"><button class="pri" id="t-go">Показать</button></div>';
    if (TS.trail.length) h += '<div class="small" style="margin-top:8px">Маршрут: ' + TS.trail.map(function (p, i) { return '<a class="pg" data-d="' + doc.id + '" data-p="' + p + '">' + p + '</a>' + (i < TS.trail.length - 1 ? ' → ' : ''); }).join('') + ' <button id="t-undo" style="min-height:28px;padding:2px 8px">↶ шаг назад</button> <button id="t-clr" style="min-height:28px;padding:2px 8px">сбросить</button></div>';
    h += '</div>';
    if (TS.page) {
      var n = TS.page, devs = T.pageDevices(Sx, n), pg = Sx.index.pages[n - 1] || {};
      h += '<div class="card"><div class="row"><b>Страница</b> <a class="pg" data-d="' + doc.id + '" data-p="' + n + '">стр. ' + n + '</a>' + (pg.printed ? ' <span class="chip">' + esc(pg.printed) + '</span>' : '') + '<span class="sp"></span><button data-open="' + n + '">Открыть</button></div>' + (pg.title ? '<div class="small" style="margin-top:4px">' + esc(pg.title) + '</div>' : '');
      h += '<div class="small muted" style="margin-top:6px">Устройства на странице (по Device tree): ' + (devs.length ? devs.length : 'нет данных') + '</div>';
      if (devs.length) h += '<div class="row wrap" style="margin-top:4px">' + devs.slice(0, 40).map(function (d) { return '<span class="chip tapp" data-dev="' + esc(d.k) + '" style="cursor:pointer" title="' + esc(d.loc || '') + '">' + esc(d.d) + (d.pins.length ? ' · ' + esc(d.pins.slice(0, 4).join(',')) + (d.pins.length > 4 ? '…' : '') : '') + '</span>'; }).join('') + (devs.length > 40 ? ' <span class="small muted">…ещё ' + (devs.length - 40) + '</span>' : '') + '</div>';
      h += '</div>';
      h += '<div class="card"><b>Отсюда ведут ссылки →</b>' + linkRows(T.outgoing(Sx, n), doc.id, Sx, 'лист') + '</div>';
      h += '<div class="card"><b>← Сюда ведут ссылки</b>' + linkRows(T.incoming(Sx, n), doc.id, Sx, 'лист') + '</div>';
      h += '<div class="row wrap"><button id="t-diag">＋ В журнал диагностики</button></div>';
    } else h += '<div class="empty"><p>Введите страницу, лист или обозначение — покажу устройства на странице и куда ведут перекрёстные ссылки. Любой переход можно продолжить кнопкой «Идти →».</p></div>';
    return h;
  }

  function pathHtml(doc, Sx) {
    var h = '<div class="card"><div class="row"><input type="search" data-noexact="1" id="t-a" placeholder="От: страница, лист или обозначение" value="' + esc(TS.a) + '" style="flex:1"></div>' +
      '<div class="row" style="margin-top:6px"><input type="search" data-noexact="1" id="t-b" placeholder="До: страница, лист или обозначение" value="' + esc(TS.b) + '" style="flex:1"></div>' +
      '<label class="row" style="margin:8px 0"><input type="checkbox" id="t-nodev"' + (TS.noDev ? ' checked' : '') + '> <span class="small">Только по перекрёстным ссылкам (без связи «одно обозначение на разных страницах»)</span></label>' +
      '<button class="pri" id="t-find">Найти путь</button></div>';
    var r = TS.res;
    if (r) {
      if (r.err) h += '<div class="warnbox">' + esc(r.err) + '</div>';
      else {
        h += '<div class="card"><b>Найден путь: ' + (r.p.pages.length - 1) + ' ' + RC.plural(r.p.pages.length - 1, 'переход', 'перехода', 'переходов') + '</b> <span class="small muted">(' + esc(r.fromLabel) + ' → ' + esc(r.toLabel) + ')</span>';
        r.p.pages.forEach(function (st, i) {
          h += '<div class="item" style="align-items:flex-start"><div class="chip" style="min-width:22px;text-align:center">' + (i + 1) + '</div><div style="flex:1;min-width:0">' + pageChip(doc.id, st.page, Sx);
          if (st.via) {
            if (st.via.type === 'ref') h += '<div class="small muted">' + (st.via.dir === 'out' ? 'по ссылке на стр. ' + st.via.from + ' → ' : 'обратная ссылка: на стр. ' + st.via.from + ' есть ссылка на эту страницу → ') + esc(st.via.refs.join(', ')) + '</div>' + (st.via.ctx ? '<div class="small" style="opacity:.85;overflow-wrap:anywhere">«' + esc(st.via.ctx) + '»</div>' : '');
            else h += '<div class="small muted">то же обозначение ' + esc(st.via.dev) + ' есть и на стр. ' + st.via.from + '</div>';
          } else h += '<div class="small muted">начало</div>';
          h += '</div></div>';
        });
        h += '<div class="small muted" style="margin-top:6px">Путь кратчайший по числу связей, но не единственный. Проверьте каждое звено по странице.</div>';
        h += '<div class="row wrap" style="margin-top:6px"><button id="t-copy">Копировать путь</button><button id="t-diag">＋ В журнал диагностики</button></div></div>';
      }
    }
    return h;
  }

  function bind(view, doc, Sx) {
    var back = $('#t-back', view); if (back) back.onclick = function () { RC.go('search'); };
    var ds = $('#t-doc', view); if (ds) ds.onchange = function () { TS.docId = this.value; TS.page = null; TS.trail = []; TS.res = null; RC.go('trace'); };
    [].forEach.call(view.querySelectorAll('.seg button'), function (b) { b.onclick = function () { TS.mode = b.getAttribute('data-m'); RC.go('trace', true); }; });
    function startFrom(str) {
      var r = T.resolve(Sx, str);
      if (!r) { RC.toast('Не найдено: «' + str + '». Введите номер страницы, лист вида =03/1.7 или обозначение из документа', 4200); return; }
      TS.a = str; TS.trail = []; TS.page = r.pages[0];
      if (r.pages.length > 1) RC.toast(r.label + ': ' + r.pages.length + ' стр.; показана первая (' + r.pages[0] + '). Остальные — в поиске по обозначению', 4200);
      TS.trail.push(TS.page); RC.go('trace', true);
    }
    var st = $('#t-start', view), go = $('#t-go', view);
    if (go) { go.onclick = function () { startFrom(st.value); }; st.onkeydown = function (e) { if (e.key === 'Enter') startFrom(st.value); }; }
    var undo = $('#t-undo', view); if (undo) undo.onclick = function () { if (TS.trail.length > 1) { TS.trail.pop(); TS.page = TS.trail[TS.trail.length - 1]; } RC.go('trace', true); };
    var clr = $('#t-clr', view); if (clr) clr.onclick = function () { TS.trail = []; TS.page = null; RC.go('trace', true); };
    var find = $('#t-find', view);
    if (find) find.onclick = function () {
      var a = $('#t-a', view).value, b = $('#t-b', view).value; TS.a = a; TS.b = b; TS.noDev = $('#t-nodev', view).checked;
      var ra = T.resolve(Sx, a), rb = T.resolve(Sx, b);
      if (!ra || !rb) TS.res = { err: 'Не найдено: ' + (!ra ? '«' + a + '»' : '«' + b + '»') + '. Введите номер страницы, лист вида =03/1.7 или обозначение из документа.' };
      else {
        var p = T.path(Sx, ra.pages, rb.pages, { noDev: TS.noDev });
        TS.res = p ? { p: p, fromLabel: ra.label, toLabel: rb.label } : { err: 'Путь по ' + (TS.noDev ? 'перекрёстным ссылкам' : 'ссылкам и обозначениям') + ' между ними не найден. Это не значит, что цепи нет: ссылки могут отсутствовать в тексте страниц.' };
      }
      RC.go('trace', true);
    };
    var cp = $('#t-copy', view);
    if (cp) cp.onclick = function () {
      var txt = (TS.res.fromLabel + ' → ' + TS.res.toLabel + '\n') + TS.res.p.pages.map(function (s, i) { return (i + 1) + '. стр. ' + s.page + (s.via ? (s.via.type === 'ref' ? ' (ссылка ' + s.via.refs.join(', ') + ')' : ' (обозначение ' + s.via.dev + ')') : ''); }).join('\n');
      RC.native.copy(txt).then(function () { RC.toast('Путь скопирован'); }, function () { RC.toast('Не удалось скопировать'); });
    };
    var dg = $('#t-diag', view);
    if (dg) dg.onclick = function () {
      if (!RC.Diag) return;
      var lines = TS.mode === 'path' && TS.res && TS.res.p ? TS.res.p.pages.map(function (s) { return { page: s.page, text: s.via ? (s.via.type === 'ref' ? 'Проверить по ссылке ' + s.via.refs.join(', ') : 'Проверить обозначение ' + s.via.dev) : 'Начало трассы' }; }) : [{ page: TS.page, text: 'Проверить цепь на странице' }];
      RC.Diag.addSteps(doc.id, lines);
    };
    view.onclick = function (e) {
      var a = e.target.closest('a.pg[data-p]'); if (a) { RC.openPage(a.getAttribute('data-d'), +a.getAttribute('data-p')); return; }
      var op = e.target.closest('[data-open]'); if (op) { RC.openPage(doc.id, +op.getAttribute('data-open')); return; }
      var gb = e.target.closest('button[data-go]'); if (gb) { TS.page = +gb.getAttribute('data-go'); TS.trail.push(TS.page); RC.go('trace'); return; }
      var dv = e.target.closest('[data-dev]');
      if (dv) { var k = dv.getAttribute('data-dev'), pl = T.graph(Sx).devPages[k] || []; RC.toast('Обозначение ' + k + ' на страницах: ' + pl.slice(0, 12).join(', ') + (pl.length > 12 ? '…' : ''), 4200); }
    };
  }

  // вход из других экранов: открыть трассировку с заданной страницы
  T.openAt = function (docId, page) {
    TS.docId = docId; TS.mode = 'explore'; TS.page = page; TS.trail = [page]; TS.a = String(page); TS.res = null;
    if (RC.Viewer.isOpen()) RC.Viewer.close();
    RC.go('trace');
  };
})(window);
