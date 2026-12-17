/* «🧭 Цепь» → «📄 По документу» (1.39.0): трасса по реальной PDF-схеме из «Файлов».
   Где стоят выводы элемента (катушка A1–A2, контакты 1–2/3–4/5–6, вспомогательные 13–14…) — из закладок
   «Device tree» схемы EPLAN (индекс документа). Токовый путь — колонка листа (сетка 0…9 по верхнему краю):
   все подписи в колонке сверху вниз — что выше элемента (откуда приходит), что ниже (куда уходит): обозначения,
   клеммы, кабели, цвета жил, ссылки на другие листы (=02/2.4 — по ним можно идти дальше).
   Это чтение самого листа по положению подписей, без «додумывания»: соединения подтверждайте по листу.
   ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc, C = RC.Circ; if (!C) return;
  var CS = C.state;
  CS.src = CS.src || 'model'; CS.dq = CS.dq || ''; CS.dsel = CS.dsel || null; CS.dhist = CS.dhist || []; CS.dfr = false;
  var DES = /^(\+[A-Z0-9]{1,8})?-[A-Z]{1,4}\d+[A-Z0-9]*$/, DESL = /^\+[A-Z0-9]{1,8}-[A-Z]{1,4}\d+[A-Z0-9]*(:[\w.;]+)?$/;
  var XREF = /^=\d{1,3}(\+[A-Z]{1,3})?\/\d{1,4}(\.\d)?$/, SREF = /^\/\d{1,4}(\.\d)?$/;

  /* ---------- документы со схемой (индекс + Device tree) ---------- */
  // 1.41.0: какой станок — по имени файла / номеру схемы (97-451736 RCi02, 97-449053 CRX82, 97-450134 CRP92, 97-454245 RCE2+)
  var MN = { rci02: 'RCi02', crx82: 'CRX82', crp92: 'CRP92', rce2s: 'RCE2+', crt83: 'CRT83', mjc: 'MJC' };
  function machOfDoc(d, Sx) {
    var SCH = RC.Where && RC.Where.api && RC.Where.api.SCH || {}, p1 = Sx && Sx.index && Sx.index.pages ? (Sx.index.pages[0] || {}).text || '' : '', hit = '';
    Object.keys(SCH).some(function (k) { if (SCH[k][0].test(d.name || '')) { hit = k; return true; } return false; });
    if (!hit) Object.keys(SCH).some(function (k) { if (k !== 'mjc' && SCH[k][0].test(p1)) { hit = k; return true; } return false; });
    return hit;
  }
  C.machOfDoc = machOfDoc; C.MN = MN;
  var UPG = {};
  // документы, обработанные до 1.41.0: дочитать указатель «Component Tree» (CRX82/CRP92) без полной переиндексации
  function upgrade(d, Sx) {
    var ix = Sx && Sx.index; if (!ix || ix.cmpV === 2 || (ix.components && Object.keys(ix.components).length > 20) || UPG[d.id]) return Promise.resolve(Sx);
    UPG[d.id] = 1;
    return RC.DB.kvGet('cmpchk:' + d.id, 0).then(function (done) {
      if (done) return Sx;
      return RC.Pdf.load(d.id).then(function (pdf) { return RC.Indexer.upgradeEplan(pdf, ix); }).then(function (ix2) {
        RC.DB.kvSet('cmpchk:' + d.id, 1);
        if (!ix2 || !ix2.components || Object.keys(ix2.components).length <= 20) return Sx;
        var raw = JSON.parse(JSON.stringify(ix2)); delete raw.edits;
        return RC.DB.put('index', Object.assign({ id: d.id }, raw)).catch(function () { }).then(function () { delete S.searchers[d.id]; return RC.getSearcher(d.id); });
      }, function () { return Sx; });
    });
  }
  function docs() {
    var L = (S.docs || []).filter(function (d) { return d.status === 'ready' && d.kind !== 'image'; });
    return Promise.all(L.map(function (d) { return RC.getSearcher(d.id).then(function (Sx) { return upgrade(d, Sx); }).then(function (Sx) { return Sx && Sx.index && Sx.index.components && Object.keys(Sx.index.components).length > 20 ? { d: d, Sx: Sx, m: machOfDoc(d, Sx) } : null; }, function () { return null; }); }))
      .then(function (a) { return a.filter(Boolean).sort(function (x, y) { return (/\((ru|рус)\)/i.test(x.d.name) ? 1 : 0) - (/\((ru|рус)\)/i.test(y.d.name) ? 1 : 0); }); });
  }
  C.docs = docs;
  C.hasDocs = function () { return (S.docs || []).some(function (d) { return d.status === 'ready' && d.kind !== 'image'; }); };

  // «+PB-Q06» → ключ индекса «Q06» и место «PB»
  function parseDes(s) {
    s = String(s || '').trim().toUpperCase().replace(/\s+/g, '');
    var m = /^\+([A-Z0-9]+)-(.+)$/.exec(s);
    return m ? { loc: m[1], key: RC.compKey(m[2]), d: s } : { loc: '', key: RC.compKey(s), d: s };
  }
  function pageOfRef(Sx, ref) {
    var P = Sx.index.printedToPage, r = String(ref).replace(/\.\d$/, '');
    return P[r] || P[ref] || P[r.replace(/\+[A-Z]+\//, '/')] || null;
  }
  function roleOf(pins) {
    var p = String(pins || '');
    if (/A1|A2/.test(p)) return 'катушка';
    if (/^(1;2|3;4|5;6|1;2;3;4;5;6|;2;;4;;6|2;4;6|1;3;5)/.test(p)) return 'силовые контакты';
    if (/^(1[34]|2[1-4]|3[1-4]|4[1-4]|5[34]|6[1-4]|7[1-4]|8[1-4]|9[5-8])(;|$)/.test(p)) return 'вспомогательный контакт';
    if (!p) return 'место на листе (расположение / обзор)';
    return 'выводы ' + p.replace(/;/g, ', ');
  }
  // все места позиции в документе: [{page, col, pins, ref, role, d, loc}]
  function occ(Sx, des) {
    var q = parseDes(des), E0 = Sx.index.components[q.key] || [], out = [];
    E0.forEach(function (e) {
      if (q.loc && e.loc && e.loc !== q.loc) return;
      if (e.parent) return;
      e.refs.forEach(function (r) { out.push({ page: r[0] || pageOfRef(Sx, r[3]), col: r[1], pins: r[2], ref: r[3], role: roleOf(r[2]), d: (e.loc ? '+' + e.loc : '') + e.d, loc: e.loc, lay: r[4] === 'lay' ? (r[5] || '') : null }); });
    });
    // одинаковый лист и колонку — объединить
    var m = {}, res = [];
    out.forEach(function (o) { var k = o.page + '|' + o.col; if (m[k]) { if (o.pins && m[k].pins.indexOf(o.pins) < 0) m[k].pins += (m[k].pins ? ', ' : '') + o.pins; return; } m[k] = o; res.push(o); });
    res.forEach(function (o) { o.role = o.lay != null ? 'расположение' + (o.lay ? ' (' + o.lay + ')' : '') + ' — лист компоновки' : roleOf(o.pins.split(',')[0].trim()); });
    return res.sort(function (a, b) { return (a.lay != null ? 1 : 0) - (b.lay != null ? 1 : 0) || (a.page || 1e4) - (b.page || 1e4) || (a.col || 0) - (b.col || 0); });
  }
  C.occ = occ;

  /* ---------- колонка листа: подписи сверху вниз ---------- */
  var COLC = {};
  function column(d, Sx, page, col) { return pageData(d, page).then(function (r) { return colOf(r, col); }); }
  function pageData(d, page) {
    var key = d.id + '|' + page;
    var P = COLC[key] || (COLC[key] = RC.Pdf.load(d.id).then(function (pdf) { return pdf.getPage(page); }).then(function (pg) {
      return pg.getTextContent().then(function (tc) {
        var vp = pg.getViewport({ scale: 1 }), U = g.pdfjsLib.Util, items = [];
        tc.items.forEach(function (it) {
          var s = (it.str || '').trim(); if (!s) return;
          var tx = U.transform(vp.transform, it.transform), w = (it.width || 0) * vp.scale, h = Math.hypot(tx[2], tx[3]) || 6, rot = Math.abs(tx[1]) > Math.abs(tx[0]);
          items.push({ s: s, x: tx[4], y: tx[5], cx: rot ? tx[4] : tx[4] + w / 2, cy: rot ? tx[5] - w / 2 : tx[5] - h / 3, w: w, h: h, rot: rot });
        });
        // сетка колонок 0…9 по верхнему краю
        var top = items.filter(function (i) { return /^\d$/.test(i.s) && i.y < vp.height * 0.07; }).sort(function (a, b) { return a.cx - b.cx; });
        var cen = [];
        if (top.length >= 6) top.forEach(function (i) { cen[+i.s] = i.cx; });
        for (var c = 0; c < 10; c++) if (cen[c] == null) cen[c] = vp.width * (c + 0.5) / 10;
        return { items: items, W: vp.width, H: vp.height, cen: cen, page: pg };
      });
    }));
    P.catch(function () { delete COLC[key]; });
    return P;
  }
  // колонки листа, где стоит подпись элемента (для указателей без колонки — CRX82)
  function locate(d, page, des) {
    return pageData(d, page).then(function (r) {
      var q = parseDes(des), short = '-' + String(q.d).replace(/^\+[A-Z0-9]+-/, '').replace(/^-/, ''), cols = [];
      r.items.forEach(function (i) {
        var u = i.s.toUpperCase().replace(/:.*$/, '');
        if (!(u === q.d || u === short || (q.loc && u === '+' + q.loc + short))) return;
        if (i.cy < r.H * 0.07 || i.cy > r.H * 0.92) return;
        var best = 0; r.cen.forEach(function (c, k) { if (Math.abs(c - i.cx) < Math.abs(r.cen[best] - i.cx)) best = k; });
        // подпись стоит левее своего символа — берём колонку, в которую попадает центр подписи + немного вправо
        var bx = i.cx + (i.rot ? 0 : Math.min(30, i.w * 0.5)); r.cen.forEach(function (c, k) { if (Math.abs(c - bx) < Math.abs(r.cen[best] - bx)) best = k; });
        if (cols.indexOf(best) < 0) cols.push(best);
      });
      return cols.sort(function (a, b) { return a - b; });
    });
  }
  C.locate = function (docId, page, des) { var d = (S.docs || []).filter(function (x) { return x.id === docId; })[0]; return locate(d, page, des); };
  function colOf(r, col) {
    {
      var cen = r.cen, w = (cen[Math.min(9, col + 1)] - cen[Math.max(0, col - 1)]) / ((col > 0 && col < 9) ? 2 : 1) || r.W / 10;
      var x0 = (col > 0 ? (cen[col - 1] + cen[col]) / 2 : 0), x1 = (col < 9 ? (cen[col] + cen[col + 1]) / 2 : r.W);
      var ext = (x1 - x0) * 0.35;
      var IN = r.items.filter(function (i) { return i.cy > r.H * 0.019 && i.cy < r.H * 0.92 && i.cx >= x0 - ext && i.cx < x1; });
      IN.sort(function (a, b) { return a.cy - b.cy || a.cx - b.cx; });
      var lines = [];
      IN.forEach(function (i) { var L = lines[lines.length - 1]; if (L && Math.abs(L.y - i.cy) < 4.2) { L.its.push(i); } else lines.push({ y: i.cy, its: [i] }); });
      lines.forEach(function (L) { L.its.sort(function (a, b) { return a.cx - b.cx; }); L.toks = L.its.map(function (i) { return i.s; }); L.text = L.toks.join(' '); L.x0 = Math.min.apply(null, L.its.map(function (i) { return i.x; })); L.x1 = Math.max.apply(null, L.its.map(function (i) { return i.x + (i.rot ? i.h : i.w); })); L.h = Math.max.apply(null, L.its.map(function (i) { return i.h; })); });
      // соседние строки (зазор < 9,5 pt) — один блок подписи
      var bl = [];
      lines.forEach(function (L) { var B = bl[bl.length - 1]; if (B && L.y - B.yl < 9.5) { B.toks = B.toks.concat(['·']).concat(L.toks); B.yl = L.y; B.x0 = Math.min(B.x0, L.x0); B.x1 = Math.max(B.x1, L.x1); B.y1 = L.y; } else bl.push({ y: L.y, yl: L.y, y1: L.y, toks: L.toks.slice(), x0: L.x0, x1: L.x1, h: L.h }); });
      bl.forEach(function (B) { B.text = B.toks.join(' ').replace(/ · /g, ' · '); });
      return { lines: bl, x0: x0, x1: x1, W: r.W, H: r.H, page: r.page };
    }
  }
  C.column = function (docId, page, col) { var d = (S.docs || []).filter(function (x) { return x.id === docId; })[0]; return RC.getSearcher(docId).then(function (Sx) { return column(d, Sx, page, col); }); };

  function kindTok(t) {
    if (DESL.test(t) || DES.test(t)) return 'dev';
    if (XREF.test(t)) return 'xref';
    if (SREF.test(t)) return 'sref';
    if (/^:[\w.]+$/.test(t)) return 'pin';
    if (/^\d{1,2}[A-Z]{2}(\/[A-Z]{2})?a?$/.test(t) || /^(BK|BU|BN|GY|RD|WH|YE\/GN|GN|OG|VT|PK)\d?$/.test(t)) return 'wire';
    if (/^[A-Z]{5,6}$/.test(t) && /^(P|D|G|C|S|Q|M|H|E|U|W)/.test(t)) return 'cable';
    if (/^(L[123]|N|PE|0V|24V\w*|\+24V|1L[123]|1T[123]|2T[123]|U|V|W)$/.test(t)) return 'pot';
    return 'txt';
  }

  /* ---------- экран ---------- */
  C.renderDoc = function (view) {
    var h = modeBar() + '<div class="card"><div class="small muted" style="margin-bottom:6px">Трасса по <b>реальной PDF-схеме</b> из «Файлов»: где стоят выводы элемента (по закладкам «Device tree» схемы EPLAN) и что стоит в его <b>токовом пути</b> на листе — выше (откуда приходит) и ниже (куда уходит), со ссылками на соседние листы.</div>' +
      '<div class="row" style="gap:6px"><input type="search" id="cd-q" placeholder="+PB-Q06, -K36, M12L…" value="' + esc(CS.dq) + '" style="flex:1;min-width:0"><button class="pri" id="cd-go">Найти</button></div><div id="cd-docs" class="small" style="margin-top:6px"></div></div><div id="cd-out"><div class="small muted" style="padding:10px">⏳ Загружаю индекс схемы…</div></div>';
    view.innerHTML = h;
    wireMode(view);
    function go() { CS.dq = $('#cd-q', view).value.trim(); CS.dsel = null; CS.dhist = []; RC.go('circ', true); }
    $('#cd-go', view).onclick = go; $('#cd-q', view).onkeydown = function (e) { if (e.key === 'Enter') go(); };
    docs().then(function (L) {
      var out = $('#cd-out', view); if (!out) return;
      if (!L.length) { out.innerHTML = '<div class="card"><b>Нет обработанной PDF-схемы с указателем устройств.</b><div class="small" style="margin-top:4px">Загрузите в «Файлы» электросхему станка (PDF из EPLAN — с закладкой «Device tree» или «Component Tree»: RCi02, RCE2+, CRX82, CRP92) и дождитесь окончания обработки. Сканы (CRT83) для такой трассы не подходят — в них нет текста.</div></div>'; return; }
      var cur = L.filter(function (x) { return x.d.id === CS.ddoc; })[0] || (CS.dmach && L.filter(function (x) { return x.m === CS.dmach; })[0]) || L[0]; CS.ddoc = cur.d.id; CS.dmach = cur.m || CS.dmach;
      var dl = $('#cd-docs', view);
      if (dl) dl.innerHTML = L.length > 1 ? 'Схема: <select id="cd-doc">' + L.map(function (x) { return '<option value="' + esc(x.d.id) + '"' + (x === cur ? ' selected' : '') + '>' + (x.m ? '[' + MN[x.m] + '] ' : '') + esc(x.d.name) + '</option>'; }).join('') + '</select><div class="row" style="margin-top:4px">' + RC.DocAdd.gbtn('➕ Добавить документы (насовсем / временно)') + '</div>' : 'Схема: <b>' + (cur.m ? '[' + MN[cur.m] + '] ' : '') + esc(cur.d.name) + '</b>';
      var sd = $('#cd-doc', view); if (sd) sd.onchange = function () { CS.ddoc = this.value; CS.dmach = ''; CS.dsel = null; CS._oc = null; RC.go('circ', true); };
      if (CS.dsel) return showCol(out, cur, CS.dsel);
      if (!CS.dq) { out.innerHTML = '<div class="card small muted">Введите обозначение элемента (например <b>+PB-Q06</b>, <b>-K36</b>, <b>M12L</b>) — покажу все места его выводов в схеме и токовые пути.</div>'; return; }
      showOcc(out, cur, CS.dq);
    });
  };
  function showOcc(out, cur, q) {
    var oc0 = occ(cur.Sx, q);
    if (oc0.some(function (o) { return o.page && o.col == null && o.lay == null; })) {
      out.innerHTML = '<div class="small muted" style="padding:10px">⏳ Ищу подписи на листах…</div>';
      return expand(cur, oc0).then(function (oc) { showOcc2(out, cur, q, oc); });
    }
    showOcc2(out, cur, q, oc0);
  }
  // указатель без колонок (CRX82): колонка — по подписи элемента на листе; роль — по выводам в колонке
  function expand(cur, oc) {
    return Promise.all(oc.map(function (o) {
      if (!o.page || o.col != null || o.lay != null) return [o];
      return locate(cur.d, o.page, o.d).then(function (cols) {
        if (!cols.length) return [Object.assign({}, o, { nocol: 1 })];
        return Promise.all(cols.map(function (c) { return column(cur.d, cur.Sx, o.page, c).then(function (cc) {
          var t = cc.lines.map(function (L) { return ' ' + L.toks.join(' ') + ' '; }).join(' '), pins = o.pins.split(/,\s*/), coil = /\sA1\s|\sA2\s/.test(t);
          var ps = pins.filter(function (p) { return coil ? /A1|A2/.test(p) : !/A1|A2/.test(p); });
          if (!ps.length) ps = pins;
          return Object.assign({}, o, { col: c, pins: ps.join(', '), role: roleOf(ps[0]) + ' (колонка — по подписи на листе)' });
        }); }));
      }, function () { return [o]; });
    })).then(function (a) { return [].concat.apply([], a); });
  }
  function showOcc2(out, cur, q, oc) {
    if (!oc.length) {
      // похожие обозначения
      var k = parseDes(q).key, sim = Object.keys(cur.Sx.index.components).filter(function (x) { return x.indexOf(k) === 0 && x !== k; }).slice(0, 12);
      out.innerHTML = '<div class="card"><b>«' + esc(q) + '» нет в указателе устройств этой схемы.</b>' + (sim.length ? '<div class="small" style="margin-top:4px">Похожие: ' + sim.map(function (x) { var e = cur.Sx.index.components[x][0]; return '<a class="pg" data-cq="' + esc((e.loc ? '+' + e.loc : '') + e.d) + '">' + esc((e.loc ? '+' + e.loc : '') + e.d) + '</a>'; }).join(', ') + '</div>' : '') + '</div>';
    } else {
      var sel = oc.filter(function (o) { return o.page && o.col != null && o.lay == null; });
      out.innerHTML = '<div class="card"><div class="ci-h">📍 ' + esc(oc[0].d) + ' — места в схеме (' + oc.length + ')</div>' +
        oc.map(function (o, i) { var pg = cur.Sx.index.pages[(o.page || 1) - 1] || {}; return '<div class="ci-li" data-oc="' + i + '"' + (o.page ? '' : ' style="opacity:.6"') + '><span class="chip">' + esc(o.ref) + '</span><span class="ci-ln"><b>' + esc(o.role) + '</b>' + (o.pins ? ' · выводы ' + esc(o.pins) : '') + '<br><span class="small muted">' + (o.page ? 'стр. ' + o.page + (pg.title ? ' · ' + esc(pg.title) : '') + (o.col != null ? ' · колонка ' + o.col : o.lay != null ? ' · открыть лист' : ' · подпись на листе не найдена — открыть лист') : 'страница листа не найдена в документе') + '</span></span>' + (o.page ? '<span class="ci-go">' + (o.col != null ? '🧭' : '📄') + '</span>' : '') + '</div>'; }).join('') +
        '<div class="small muted" style="margin-top:6px">Выберите место — покажу токовый путь этой колонки листа: что выше элемента (откуда приходит) и что ниже (куда уходит).</div></div>';
      CS._oc = oc;
      if (sel.length === 1) { CS.dsel = { page: sel[0].page, col: sel[0].col, des: sel[0].d, pins: sel[0].pins, role: sel[0].role, ref: sel[0].ref }; return showCol(out, cur, CS.dsel); }
    }
    out.onclick = function (e) {
      var t = e.target.closest('[data-cq]'); if (t) { CS.dq = t.getAttribute('data-cq'); RC.go('circ', true); return; }
      t = e.target.closest('[data-oc]'); if (!t) return; var o = CS._oc[+t.getAttribute('data-oc')]; if (!o || !o.page) return;
      if (o.col == null) { RC.openPage(cur.d.id, o.page, [String(o.d).replace(/^\+[A-Z0-9]+-/, '-'), o.d]); return; }
      CS.dsel = { page: o.page, col: o.col, des: o.d, pins: o.pins, role: o.role, ref: o.ref }; RC.go('circ', true);
    };
  }
  function lineHtml(L, me, cur) {
    var fd = ''; L.toks.forEach(function (t) { if (!fd && kindTok(t) === 'dev') fd = t.replace(/:.*$/, ''); });
    return '<div class="cd-ln' + (me ? ' me' : '') + '" data-lnd="' + esc(fd) + '" data-lnt="' + esc(L.toks.filter(function (t) { return t !== '·'; }).join(' ').slice(0, 80)) + '">' + L.toks.map(function (t) {
      if (t === '·') return '<span class="cd-sep">·</span>';
      var k = kindTok(t);
      if (k === 'dev') return '<a class="cd-t dev" data-cmd="' + esc(t.replace(/:.*$/, '')) + '">' + esc(t) + '</a>';
      if (k === 'xref') { var p = pageOfRef(cur.Sx, t); return p ? '<a class="cd-t xref" data-xp="' + p + '|' + (/\.(\d)$/.exec(t) || [0, 0])[1] + '|' + esc(t) + '">' + esc(t) + ' ↗</a>' : '<span class="cd-t xref">' + esc(t) + '</span>'; }
      return '<span class="cd-t ' + k + '">' + esc(t) + '</span>';
    }).join(' ') + '</div>';
  }
  function isMe(L, des) {
    var q = parseDes(des), short = '-' + String(q.d).replace(/^\+[A-Z0-9]+-/, '').replace(/^-/, '');
    return L.toks.some(function (t) { var u = t.toUpperCase().replace(/:.*$/, ''); return u === q.d || u === short || (q.loc && u === '+' + q.loc + short); });
  }
  function showCol(out, cur, sel) {
    out.innerHTML = '<div class="small muted" style="padding:10px">⏳ Читаю лист…</div>';
    column(cur.d, cur.Sx, sel.page, sel.col).then(function (c) {
      var pg = cur.Sx.index.pages[sel.page - 1] || {}, mi = -1;
      c.lines.forEach(function (L, i) { if (mi < 0 && isMe(L, sel.des)) mi = i; });
      // контакты часто подписаны левее своей колонки — ищем и там
      var up = mi >= 0 ? c.lines.slice(0, mi) : [], me = mi >= 0 ? [c.lines[mi]] : [], dn = mi >= 0 ? c.lines.slice(mi + 1) : c.lines;
      var xr = []; c.lines.forEach(function (L) { L.toks.forEach(function (t) { if (XREF.test(t) && xr.indexOf(t) < 0) xr.push(t); }); });
      var devs = []; c.lines.forEach(function (L) { L.toks.forEach(function (t) { var u = t.replace(/:.*$/, ''); if ((DESL.test(t) || DES.test(t)) && devs.indexOf(u) < 0 && !isMe({ toks: [t] }, sel.des)) devs.push(u); }); });
      var h = '<div class="row" style="gap:6px;margin-bottom:8px">' + (CS.dhist.length || CS._oc ? '<button class="small" id="cd-back">← Назад</button>' : '') + '<span class="sp"></span><button class="small" id="cd-fr">' + (CS.dfr ? '🖼 Скрыть фрагмент' : '🖼 Фрагмент листа') + '</button><button class="small" id="cd-open">📄 Открыть лист 🔆</button>' + (RC.Share ? RC.Share.btn(function () { return docExport(cur, sel, c, mi); }, '📤', 'small') : '') + '</div>';
      h += '<div class="card ci-head"><div class="row" style="gap:8px;align-items:flex-start"><span class="chip" style="font-size:15px">' + esc(sel.des) + '</span><div style="flex:1;min-width:0"><b>' + esc(sel.role || '') + '</b>' + (sel.pins ? ' · выводы ' + esc(sel.pins) : '') + '<div class="small muted">Лист ' + esc(pg.printed || sel.ref || '') + ' · колонка ' + sel.col + ' · стр. ' + sel.page + (pg.title ? ' · ' + esc(pg.title) : '') + '</div><div class="small muted">' + esc(cur.d.name) + '</div></div></div>' +
        (C.has(sel.des) ? '<div style="margin-top:6px"><button class="small" data-cm2="' + esc(sel.des) + '">⚡ Цепь в модели «Электрики»</button></div>' : '') + '</div>';
      if (CS.dfr) h += '<div class="card"><div id="cd-frag" class="cd-frag">⏳</div><div class="small muted">Фрагмент реального листа: токовый путь (колонка ' + sel.col + '), элемент обведён.</div></div>';
      h += '<div class="card"><div class="ci-h">▲ Выше по токовому пути (откуда приходит)</div>' + (mi < 0 ? '<div class="small muted">Подпись «' + esc(sel.des) + '» в этой колонке не найдена (бывает, когда обозначение стоит у соседней колонки). Ниже — весь токовый путь колонки сверху вниз.</div>' : up.length ? up.map(function (L) { return lineHtml(L, false, cur); }).join('<div class="ci-ar">▼</div>') : '<div class="small muted">Выше в колонке подписей нет — питание/сигнал приходит по проводу сверху (смотрите ссылки на листы ниже).</div>') + '</div>';
      if (me.length) h += '<div class="card"><div class="ci-h">● Элемент</div>' + lineHtml(me[0], true, cur) + '</div>';
      h += '<div class="card"><div class="ci-h">▼ Ниже по токовому пути (куда уходит)</div>' + (dn.length ? dn.map(function (L) { return lineHtml(L, false, cur); }).join('<div class="ci-ar">▼</div>') : '<div class="small muted">Ниже подписей нет.</div>') + '</div>';
      if (xr.length) h += '<div class="card"><div class="ci-h">↗ Связь с другими листами (ссылки в этой колонке)</div>' + xr.map(function (t) { var p = pageOfRef(cur.Sx, t), pg2 = p ? cur.Sx.index.pages[p - 1] || {} : {}; return '<div class="ci-li"' + (p ? ' data-xp="' + p + '|' + ((/\.(\d)$/.exec(t) || [0, 0])[1]) + '|' + esc(t) + '"' : '') + '><span class="chip">' + esc(t) + '</span><span class="ci-ln">' + (p ? 'стр. ' + p + (pg2.title ? ' · ' + esc(pg2.title) : '') : 'страница не найдена') + '</span>' + (p ? '<span class="ci-go">→</span>' : '') + '</div>'; }).join('') + '</div>';
      if (devs.length) h += '<div class="card"><div class="ci-h">🔌 Элементы этого токового пути</div><div class="small muted" style="margin-bottom:4px">Нажмите — проследить уже от него. Нажатие на строку пути или обозначение — меню: «🗺 Карта станка», «🔍 Найти везде», «Где что».</div>' + devs.map(function (d) { return '<a class="chipbtn" data-cq="' + esc(d) + '">' + esc(d) + '</a>'; }).join(' ') + '</div>';
      h += '<div class="small muted" style="margin:4px 4px 10px">Порядок — по положению подписей в колонке листа (сверху вниз), выводы — по указателю устройств схемы. Это чтение листа, а не проверка соединений: подтверждайте по самой схеме и прибором.</div>';
      out.innerHTML = h;
      if (CS.dfr) frag(cur, sel, c, mi);
      var b = $('#cd-back', out); if (b) b.onclick = function () { var p = CS.dhist.pop(); if (p) { CS.dsel = p.sel; CS.dq = p.q; } else CS.dsel = null; RC.go('circ', true); };
      $('#cd-fr', out).onclick = function () { CS.dfr = !CS.dfr; RC.go('circ', true); };
      $('#cd-open', out).onclick = function () { RC.openPage(cur.d.id, sel.page, [String(sel.des).replace(/^\+[A-Z0-9]+-/, '-')]); };
      out.onclick = function (e) {
        var tm = e.target.closest('[data-cmd]') || (e.target.closest('.cd-ln') && !e.target.closest('[data-xp]') ? e.target.closest('.cd-ln') : null);
        if (tm) { var dd = tm.getAttribute('data-cmd') || tm.getAttribute('data-lnd') || ''; C.menu({ des: dd, text: dd ? '' : tm.getAttribute('data-lnt'), doc: { id: cur.d.id, page: sel.page } }); return; }
        var t = e.target.closest('[data-cq]'); if (t) { CS.dhist.push({ sel: CS.dsel, q: CS.dq }); CS.dq = t.getAttribute('data-cq'); CS.dsel = null; CS._oc = null; RC.go('circ', true); return; }
        t = e.target.closest('[data-xp]'); if (t) { var a = t.getAttribute('data-xp').split('|'); CS.dhist.push({ sel: CS.dsel, q: CS.dq }); CS.dsel = { page: +a[0], col: +a[1], des: sel.des, role: 'переход по ссылке ' + a[2] + ' с листа ' + (pg.printed || ''), pins: '', ref: a[2] }; RC.go('circ', true); return; }
        t = e.target.closest('[data-cm2]'); if (t) { CS.src = 'model'; C.openDes(t.getAttribute('data-cm2')); }
      };
    }, function (e) { out.innerHTML = '<div class="card warnbox">Не удалось прочитать лист: ' + esc(String(e && e.message || e)) + '</div>'; });
  }
  // фрагмент листа — по запросу: колонка во всю высоту, элемент обведён
  function frag(cur, sel, c, mi) {
    var box = document.getElementById('cd-frag'); if (!box) return;
    var vp1 = c.page.getViewport({ scale: 1 }), sc = Math.min(4, 1400 / vp1.height), vp = c.page.getViewport({ scale: sc });
    var x0 = Math.max(0, c.x0 - (c.x1 - c.x0) * 0.45), x1 = Math.min(c.W, c.x1 + (c.x1 - c.x0) * 0.15);
    var cv = document.createElement('canvas'); cv.width = Math.round((x1 - x0) * sc); cv.height = Math.round(c.H * 0.93 * sc);
    var ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.translate(-x0 * sc, 0);
    c.page.render({ canvasContext: ctx, viewport: vp }).promise.then(function () {
      if (mi >= 0) { var L = c.lines[mi]; ctx.lineWidth = 3; ctx.strokeStyle = '#ff1744'; ctx.strokeRect((L.x0 - 4) * sc, (L.y - L.h - 3) * sc, (L.x1 - L.x0 + 8) * sc, (L.y1 - L.y + L.h * 1.6 + 6) * sc); }
      box.innerHTML = ''; cv.style.width = '100%'; cv.style.maxWidth = '420px'; box.appendChild(cv); C._lastFrag = cv;
    }).catch(function () { box.textContent = 'Не удалось нарисовать фрагмент'; });
  }
  function docExport(cur, sel, c, mi) {
    var pg = cur.Sx.index.pages[sel.page - 1] || {}, it = [];
    it.push({ k: 'info', h: 'Элемент и место', md: false, text: sel.des + ' — ' + (sel.role || '') + (sel.pins ? ', выводы ' + sel.pins : '') + '\nЛист ' + (pg.printed || sel.ref || '') + ', колонка ' + sel.col + ', стр. ' + sel.page + (pg.title ? ' (' + pg.title + ')' : '') + '\n' + cur.d.name });
    if (mi >= 0) it.push({ k: 'mach', h: 'Выше по токовому пути (откуда приходит)', md: false, text: c.lines.slice(0, mi).map(function (L) { return L.text; }).join('\n↓\n') || '—' });
    if (mi >= 0) it.push({ k: 'err', h: 'Элемент', md: false, text: c.lines[mi].text });
    if (mi >= 0) it.push({ k: 'fix', h: 'Ниже по токовому пути (куда уходит)', md: false, text: c.lines.slice(mi + 1).map(function (L) { return L.text; }).join('\n↓\n') || '—' });
    else it.push({ k: 'mach', h: 'Токовый путь колонки сверху вниз', md: false, text: c.lines.map(function (L) { return L.text; }).join('\n↓\n') || '—' });
    var doc = { title: 'Цепь по схеме: ' + sel.des, sub: '🧭 Проследить цепь · по документу «' + cur.d.name + '»', items: it, warn: 'Порядок — по положению подписей в колонке листа; выводы — по указателю устройств схемы. Подтверждайте по самой схеме.', stem: 'cep-doc-' + String(sel.des).replace(/[^\w+-]/g, '') };
    if (C._lastFrag && CS.dfr) doc.imgs = [{ src: C._lastFrag.toDataURL('image/jpeg', 0.88), cap: 'Фрагмент листа ' + (pg.printed || '') + ', колонка ' + sel.col }];
    return doc;
  }

  /* ---------- переключатель «Модель / Документ» ---------- */
  function modeBar() { return '<div class="seg ci-mode" style="margin-bottom:8px"><button data-cmode="model" class="' + (CS.src !== 'doc' ? 'on' : '') + '">⚡ По схемам «Электрики»</button><button data-cmode="doc" class="' + (CS.src === 'doc' ? 'on' : '') + '">📄 По документу (PDF)</button></div>'; }
  function wireMode(view) { [].forEach.call(view.querySelectorAll('[data-cmode]'), function (b) { b.onclick = function (e) { e.stopPropagation(); CS.src = b.getAttribute('data-cmode'); if (CS.src === 'doc' && !CS.dq && CS.sel) { var n = RC.MachEl.node(CS.sel.dk, CS.sel.id); if (n && n.d && /^\+/.test(n.d)) CS.dq = n.d.split(/[ \/,]/)[0]; } RC.go('circ', true); }; }); }
  C.modeBar = modeBar; C.wireMode = wireMode;
  C.openDoc = function (des, src) { if (src) { CS.dmach = src; CS.ddoc = ''; } CS.src = 'doc'; CS.dq = String(des || '').split(/[ \/,]/)[0]; CS.dsel = null; CS.dhist = []; CS._oc = null; RC.go('circ'); };
})(window);
