/* Сравнение двух ревизий документа (например, схемы до и после доработки) на устройстве, без ИИ.
   Листы сопоставляются по печатному номеру (=03/7), а если его нет — по номеру страницы. Сравнивается текст страниц (слова и обозначения)
   и список устройств из «Device tree». Это сравнение текста: изменения линий и символов на чертеже оно не видит. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc;
  var K = RC.Compare = {};

  function counts(text) { var m = {}, n = 0; RC.tokenize(text || '').forEach(function (t) { m[t] = (m[t] || 0) + 1; n++; }); return { m: m, n: n }; }
  function diffCounts(a, b) {
    var add = [], rem = [], inter = 0, uni = 0;
    Object.keys(a.m).forEach(function (t) { var x = a.m[t], y = b.m[t] || 0; inter += Math.min(x, y); uni += Math.max(x, y); if (x > y) rem.push([t, x - y]); });
    Object.keys(b.m).forEach(function (t) { var y = b.m[t], x = a.m[t] || 0; if (!(t in a.m)) uni += y; if (y > x) add.push([t, y - x]); });
    var byN = function (p, q) { return q[1] - p[1] || (p[0] < q[0] ? -1 : 1); };
    add.sort(byN); rem.sort(byN);
    return { sim: uni ? inter / uni : 1, add: add, rem: rem };
  }

  function keyOf(pg, byPrinted) { return byPrinted && pg.printed ? pg.printed : 'p' + pg.n; }

  // ixA, ixB — индексы документов; mode: 'auto' | 'page'
  K.compare = function (ixA, ixB, mode) {
    var pr = function (ix) { var n = ix.pages.filter(function (p) { return p.printed; }).length; return n / Math.max(1, ix.pages.length) >= 0.5; };
    var byPrinted = mode !== 'page' && pr(ixA) && pr(ixB);
    var mapA = {}, mapB = {}, order = [];
    ixA.pages.forEach(function (pg) { var k = keyOf(pg, byPrinted); if (!mapA[k]) { mapA[k] = pg; order.push(k); } });
    ixB.pages.forEach(function (pg) { var k = keyOf(pg, byPrinted); if (!mapB[k]) { mapB[k] = pg; if (!mapA[k]) order.push(k); } });
    var r = { byPrinted: byPrinted, nA: ixA.pages.length, nB: ixB.pages.length, changed: [], added: [], removed: [], same: 0, devices: null };
    order.forEach(function (k) {
      var a = mapA[k], b = mapB[k];
      if (a && !b) { r.removed.push({ key: k, page: a.n, title: a.title || '' }); return; }
      if (!a && b) { r.added.push({ key: k, page: b.n, title: b.title || '' }); return; }
      var ca = counts(a.text), cb = counts(b.text), d = diffCounts(ca, cb);
      if (!d.add.length && !d.rem.length && (a.title || '') === (b.title || '')) { r.same++; return; }
      r.changed.push({ key: k, pa: a.n, pb: b.n, ta: a.title || '', tb: b.title || '', sim: d.sim, nAdd: d.add.reduce(function (s, x) { return s + x[1]; }, 0), nRem: d.rem.reduce(function (s, x) { return s + x[1]; }, 0), add: d.add.slice(0, 14), rem: d.rem.slice(0, 14) });
    });
    r.changed.sort(function (x, y) { return x.sim - y.sim; });
    // устройства
    var cA = ixA.components || {}, cB = ixB.components || {};
    if (Object.keys(cA).length && Object.keys(cB).length) {
      var sheets = function (list) { var o = {}; list.forEach(function (e) { (e.refs || []).forEach(function (rf) { if (rf[3]) o[rf[3]] = 1; }); }); return Object.keys(o).sort().join(','); };
      var dv = { added: [], removed: [], moved: [], same: 0 };
      Object.keys(cB).forEach(function (k) { if (!cA[k]) dv.added.push({ key: k, d: cB[k][0].d, sheets: sheets(cB[k]) }); });
      Object.keys(cA).forEach(function (k) {
        if (!cB[k]) { dv.removed.push({ key: k, d: cA[k][0].d, sheets: sheets(cA[k]) }); return; }
        var sa = sheets(cA[k]), sb = sheets(cB[k]);
        if (sa !== sb) dv.moved.push({ key: k, d: cB[k][0].d, from: sa, to: sb }); else dv.same++;
      });
      ['added', 'removed', 'moved'].forEach(function (x) { dv[x].sort(function (p, q) { return RC.Notation.cmp(p.key, q.key); }); });
      r.devices = dv;
    }
    return r;
  }

  K.report = function (da, db, r) {
    var L = ['СРАВНЕНИЕ РЕВИЗИЙ', 'А (было): ' + da.name, 'Б (стало): ' + db.name, 'Сопоставление листов: ' + (r.byPrinted ? 'по печатному номеру' : 'по номеру страницы'), '',
      'Страниц: А ' + r.nA + ', Б ' + r.nB + ' · без изменений: ' + r.same + ' · изменено: ' + r.changed.length + ' · добавлено: ' + r.added.length + ' · удалено: ' + r.removed.length];
    if (r.devices) L.push('Устройства: добавлено ' + r.devices.added.length + ', удалено ' + r.devices.removed.length + ', перемещено ' + r.devices.moved.length);
    if (r.changed.length) { L.push('', 'ИЗМЕНЁННЫЕ ЛИСТЫ:'); r.changed.forEach(function (c) { L.push('• ' + c.key + ' (А стр. ' + c.pa + ', Б стр. ' + c.pb + ') сходство ' + Math.round(c.sim * 100) + '%, слов +' + c.nAdd + ' / −' + c.nRem + (c.add.length ? ' · добавлено: ' + c.add.slice(0, 8).map(function (x) { return x[0]; }).join(', ') : '') + (c.rem.length ? ' · убрано: ' + c.rem.slice(0, 8).map(function (x) { return x[0]; }).join(', ') : '')); }); }
    if (r.added.length) { L.push('', 'ДОБАВЛЕННЫЕ ЛИСТЫ:'); r.added.forEach(function (c) { L.push('• ' + c.key + ' (Б стр. ' + c.page + ') ' + c.title); }); }
    if (r.removed.length) { L.push('', 'УДАЛЁННЫЕ ЛИСТЫ:'); r.removed.forEach(function (c) { L.push('• ' + c.key + ' (А стр. ' + c.page + ') ' + c.title); }); }
    if (r.devices) {
      if (r.devices.added.length) L.push('', 'ДОБАВЛЕННЫЕ УСТРОЙСТВА: ' + r.devices.added.map(function (d) { return d.d; }).join(', '));
      if (r.devices.removed.length) L.push('', 'УДАЛЁННЫЕ УСТРОЙСТВА: ' + r.devices.removed.map(function (d) { return d.d; }).join(', '));
      if (r.devices.moved.length) { L.push('', 'ПЕРЕМЕЩЁННЫЕ УСТРОЙСТВА:'); r.devices.moved.forEach(function (d) { L.push('• ' + d.d + ': ' + d.from + ' → ' + d.to); }); }
    }
    L.push('', 'Сравнивается только текст страниц и список устройств; изменения линий и символов чертежа не видны. Результат нужно подтверждать по самим страницам.');
    return L.join('\n');
  };

  /* ---------- Экран ---------- */
  var CP = { a: null, b: null, mode: 'auto', res: null, tab: 'changed', lim: 60, busy: false };
  K.state = CP;
  var LIM = 60;

  RC.tabs.cmp = function (view) {
    var docs = S.docs.filter(function (d) { return d.status === 'ready' && d.kind !== 'image'; });
    if (docs.length < 1) { view.innerHTML = '<div class="empty"><div class="big">⇄</div><h3>Нет готовых документов</h3><p>Для сравнения нужны два готовых документа — например, старая и новая версия схемы.</p><button class="pri" id="n-go">К документам</button>' + RC.DocAdd.gbtn() + '</div>'; $('#n-go', view).onclick = function () { RC.go('docs'); }; return; }
    if (!RC.getDoc(CP.a) || !RC.getDoc(CP.b)) { CP.a = docs[0].id; CP.b = (docs[1] || docs[0]).id; CP.res = null; }
    var opts = function (sel) { return docs.map(function (d) { return '<option value="' + d.id + '"' + (d.id === sel ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join(''); };
    var h = '<div class="row" style="margin-bottom:8px"><button id="k-back">← Поиск</button><span class="sp"></span></div>' +
      '<div class="card"><label class="small">А — прежняя ревизия</label><select id="k-a">' + opts(CP.a) + '</select>' +
      '<div class="row" style="margin:6px 0"><button id="k-sw">⇅ Поменять местами</button></div>' +
      '<label class="small">Б — новая ревизия</label><select id="k-b">' + opts(CP.b) + '</select><div class="row" style="margin-top:4px">' + RC.DocAdd.gbtn('➕ Добавить документы (насовсем / временно)') + '</div>' +
      '<div class="seg" style="margin-top:8px"><button data-m="auto" class="' + (CP.mode === 'auto' ? 'on' : '') + '">Листы по печатному номеру</button><button data-m="page" class="' + (CP.mode === 'page' ? 'on' : '') + '">По номеру страницы</button></div>' +
      '<div class="row" style="margin-top:8px"><button class="pri" id="k-go"' + (CP.busy ? ' disabled' : '') + '>' + (CP.busy ? 'Сравниваю…' : 'Сравнить') + '</button></div></div>';
    var r = CP.res;
    if (r && r.err) h += '<div class="warnbox">' + esc(r.err) + '</div>';
    else if (r) {
      h += '<div class="card"><b>Итог</b><div class="small" style="margin-top:4px">Страниц: А ' + r.nA + ', Б ' + r.nB + ' · листы сопоставлены ' + (r.byPrinted ? 'по печатному номеру' : 'по номеру страницы') + '</div>' +
        '<div class="row wrap" style="margin-top:6px"><span class="chip ok">без изменений: ' + r.same + '</span><span class="chip warn">изменено: ' + r.changed.length + '</span><span class="chip">добавлено: ' + r.added.length + '</span><span class="chip bad">удалено: ' + r.removed.length + '</span></div>' +
        (r.devices ? '<div class="row wrap" style="margin-top:6px"><span class="chip">устройств добавлено: ' + r.devices.added.length + '</span><span class="chip">удалено: ' + r.devices.removed.length + '</span><span class="chip">перемещено: ' + r.devices.moved.length + '</span></div>' : '<div class="small muted" style="margin-top:4px">Список устройств сравнить нельзя: нет закладок «Device tree» в одном из документов.</div>') +
        (r.same === r.nA && r.nA === r.nB ? '<div class="small" style="margin-top:6px">Текст страниц обоих документов совпадает.</div>' : '') + '</div>';
      h += '<div class="seg" style="margin:8px 0">' + [['changed', 'Изменённые'], ['added', 'Добавлены'], ['removed', 'Удалены'], ['dev', 'Устройства']].map(function (t) { return '<button data-t="' + t[0] + '" class="' + (CP.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
      h += listHtml(r);
      h += '<div class="row wrap"><button id="k-copy">Копировать отчёт</button><button id="k-save">Сохранить отчёт (.txt)</button></div>';
      h += '<p class="small muted">Сравнивается текст страниц и список устройств. Изменения линий и символов чертежа не видны — подтверждайте результат по самим страницам.</p>';
    } else h += '<div class="empty"><p>Выберите два документа и нажмите «Сравнить». Показываю, какие листы добавлены, удалены или изменены, и какие устройства появились, исчезли или переехали на другой лист.</p></div>';
    view.innerHTML = h;
    bind(view);
  };

  function pgLink(docId, p, label, terms) { return '<a class="pg" data-d="' + docId + '" data-p="' + p + '"' + (terms ? ' data-t="' + esc(terms) + '"' : '') + '>' + label + ' ' + p + '</a>'; }
  function listHtml(r) {
    var A = CP.a, B = CP.b, lim = CP.lim, t = CP.tab, h = '<div class="card">', more = function (n) { return n > lim ? '<div class="row" style="margin-top:6px"><button id="k-more">Показать ещё (' + (n - lim) + ')</button></div>' : ''; };
    if (t === 'changed') {
      h += r.changed.slice(0, lim).map(function (c) {
        return '<div class="item" style="align-items:flex-start"><div style="flex:1;min-width:0"><span class="chip warn">' + esc(c.key) + '</span> <span class="small muted">сходство ' + Math.round(c.sim * 100) + '% · слов +' + c.nAdd + ' / −' + c.nRem + '</span>' +
          '<div class="small">' + (c.ta !== c.tb ? esc(c.ta) + ' → ' + esc(c.tb) : esc(c.tb)) + '</div><div class="small">' + pgLink(A, c.pa, 'А стр.', c.rem[0] && c.rem[0][0]) + ' · ' + pgLink(B, c.pb, 'Б стр.', c.add[0] && c.add[0][0]) + '</div>' +
          (c.add.length ? '<div class="small" style="overflow-wrap:anywhere;color:var(--ok)">+ ' + c.add.map(function (x) { return esc(x[0]) + (x[1] > 1 ? '×' + x[1] : ''); }).join(' ') + '</div>' : '') +
          (c.rem.length ? '<div class="small" style="overflow-wrap:anywhere;color:var(--bad)">− ' + c.rem.map(function (x) { return esc(x[0]) + (x[1] > 1 ? '×' + x[1] : ''); }).join(' ') + '</div>' : '') + '</div></div>';
      }).join('') || '<div class="small muted">Нет</div>';
      h += more(r.changed.length);
    } else if (t === 'added') {
      h += r.added.slice(0, lim).map(function (c) { return '<div class="item"><span class="chip">' + esc(c.key) + '</span><span style="margin:0 8px;flex:1;overflow-wrap:anywhere">' + esc(c.title) + '</span>' + pgLink(B, c.page, 'Б стр.') + '</div>'; }).join('') || '<div class="small muted">Нет</div>';
      h += more(r.added.length);
    } else if (t === 'removed') {
      h += r.removed.slice(0, lim).map(function (c) { return '<div class="item"><span class="chip bad">' + esc(c.key) + '</span><span style="margin:0 8px;flex:1;overflow-wrap:anywhere">' + esc(c.title) + '</span>' + pgLink(A, c.page, 'А стр.') + '</div>'; }).join('') || '<div class="small muted">Нет</div>';
      h += more(r.removed.length);
    } else {
      var dv = r.devices;
      if (!dv) h += '<div class="small muted">Нет данных об устройствах</div>';
      else {
        h += '<b>Добавлены (' + dv.added.length + ')</b><div class="small" style="overflow-wrap:anywhere">' + (dv.added.slice(0, 200).map(function (d) { return esc(d.d) + (d.sheets ? ' [' + esc(d.sheets) + ']' : ''); }).join(', ') || '—') + '</div>' +
          '<b style="display:block;margin-top:8px">Удалены (' + dv.removed.length + ')</b><div class="small" style="overflow-wrap:anywhere">' + (dv.removed.slice(0, 200).map(function (d) { return esc(d.d) + (d.sheets ? ' [' + esc(d.sheets) + ']' : ''); }).join(', ') || '—') + '</div>' +
          '<b style="display:block;margin-top:8px">Перемещены на другие листы (' + dv.moved.length + ')</b>' + (dv.moved.slice(0, 120).map(function (d) { return '<div class="small" style="overflow-wrap:anywhere">' + esc(d.d) + ': ' + esc(d.from || '—') + ' → ' + esc(d.to || '—') + '</div>'; }).join('') || '<div class="small">—</div>');
      }
    }
    return h + '</div>';
  }

  function bind(view) {
    $('#k-back', view).onclick = function () { RC.go('search'); };
    $('#k-a', view).onchange = function () { CP.a = this.value; CP.res = null; };
    $('#k-b', view).onchange = function () { CP.b = this.value; CP.res = null; };
    $('#k-sw', view).onclick = function () { var x = CP.a; CP.a = CP.b; CP.b = x; CP.res = null; RC.go('cmp', true); };
    [].forEach.call(view.querySelectorAll('.seg button[data-m]'), function (b) { b.onclick = function () { CP.mode = b.getAttribute('data-m'); CP.res = null; RC.go('cmp', true); }; });
    [].forEach.call(view.querySelectorAll('.seg button[data-t]'), function (b) { b.onclick = function () { CP.tab = b.getAttribute('data-t'); CP.lim = LIM; RC.go('cmp', true); }; });
    $('#k-go', view).onclick = function () {
      CP.busy = true; CP.lim = LIM; CP.tab = 'changed'; RC.go('cmp', true);
      Promise.all([RC.loadIndex(CP.a), RC.loadIndex(CP.b)]).then(function (ix) {
        var good = ix[0] && ix[1] && ix[0].version === RC.Indexer.VERSION && ix[1].version === RC.Indexer.VERSION;
        CP.res = good ? K.compare(ix[0], ix[1], CP.mode) : { err: 'Один из документов не проиндексирован.' };
        if (good && !CP.res.changed.length && CP.res.added.length) CP.tab = 'added';
        if (good && !CP.res.changed.length && !CP.res.added.length && CP.res.removed.length) CP.tab = 'removed';
      }).catch(function (e) { CP.res = { err: 'Не удалось сравнить: ' + (e && e.message || e) }; }).then(function () { CP.busy = false; if (S.tab === 'cmp') RC.go('cmp', true); });
    };
    var cp = $('#k-copy', view); if (cp) cp.onclick = function () { RC.native.copy(K.report(RC.getDoc(CP.a), RC.getDoc(CP.b), CP.res)).then(function () { RC.toast('Отчёт скопирован'); }, function () { RC.toast('Не удалось скопировать'); }); };
    var sv = $('#k-save', view); if (sv) sv.onclick = function () {
      var txt = K.report(RC.getDoc(CP.a), RC.getDoc(CP.b), CP.res);
      RC.Export.saveBytes('Сравнение_ревизий.txt', 'text/plain', new TextEncoder().encode(txt), false, 'Отчёт сохранён');
    };
    var mo = $('#k-more', view); if (mo) mo.onclick = function () { CP.lim += 100; RC.go('cmp', true); };
    view.onclick = function (e) {
      var a = e.target.closest('a.pg[data-p]'); if (a) RC.openPage(a.getAttribute('data-d'), +a.getAttribute('data-p'), a.getAttribute('data-t') ? [a.getAttribute('data-t')] : []);
    };
  }
})(window);
