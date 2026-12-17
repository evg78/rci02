/* «🧭 Проследить цепь» (1.38.0): по выбранному элементу строится цепочка «от и до»:
   откуда приходит питание (до ввода сети / источника), куда уходит (потребители), чем управляется катушка
   (питание и условия цепи управления), какие контакты катушка включает. Данные — схемы «Электрики» (RC.MachEl),
   составленные по листам RCi02, со связями между схемами (ext / alias / go). Ничего не дорисовывается:
   если элемента нет в схемах — так и пишется, предлагаются листы схемы и «Трассировка» по документу.
   По умолчанию — текст со ссылками; мнемосхема — по кнопке «🖼 Мнемосхема».
   ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc;
  var C = RC.Circ = {};
  var CS = C.state = { sel: null, q: '', mn: false, hist: [] };
  var VC = { ac400: '#e53935', dc600: '#8e24aa', ac230: '#fb8c00', dc24: '#1e88e5', sig: '#00897b', dc100: '#6d4c41', bus: '#546e7a' };
  var VR = { ac400: 6, dc600: 5, ac230: 4, dc100: 3, dc24: 2, sig: 1, bus: 0 };
  var TN = { src: 'источник', box: 'узел / устройство', psu: 'блок питания', sw: 'автомат / выключатель', ksw: 'контакт', fuse: 'предохранитель', ef: 'электронный предохранитель', mot: 'двигатель', res: 'резистор', dio: 'диод', estop: 'аварийный стоп', bus: 'шина', and: 'модуль (несколько условий)', coil: 'катушка', tog: 'датчик / контакт' };

  function E() { return RC.MachEl; }
  function DD() { return E() && E().diagrams || {}; }
  function N(dk, id) { return E() ? E().node(dk, id) : null; }
  function dn(dk) { var e = E(), m = e && e.machOf ? e.machOf(dk) : 'rci02'; return (m !== 'rci02' && e.machines[m] ? e.machines[m].n + ' · ' : '') + ((DD()[dk] || {}).n || dk); }
  function mdoc(dk) { var e = E(); return e && e.machDoc ? e.machDoc(dk) : 'RCi02 97-451736'; }
  function sp(ref) { var p = String(ref || '').split(':'); return p.length === 2 && N(p[0], p[1]) ? { dk: p[0], id: p[1] } : null; }
  // ключ обозначения: «+PB-Q06» — общий для всех схем; короткие (K1, X17:9) — в пределах схемы
  // 1.41.0: позиции других станков — с префиксом как в «Где что» (c8|+PB-Q06 — CRX82), чтобы не смешивать с RCi02
  function wp(dk) { var e = E(); if (!e || !e.machOf) return ''; var M = e.machines[e.machOf(dk)]; return (M && M.wp) || ''; }
  function desKey(dk, n) {
    var d = String(n.d || ''), m = /^(\+[A-Z0-9]{1,6}-[A-Z]{1,4}\d+[A-Z0-9]*)/.exec(d);
    if (m) return wp(dk) + m[1];
    m = /^(-?[A-Z]{1,4}\d+[A-Z0-9]*(?::\d+)?)/.exec(d); if (m) return dk + ':' + m[1];
    return null;
  }
  C.desKey = desKey;

  /* ---------- граф ---------- */
  var G = null;
  function graph() {
    if (G) return G;
    G = { pred: {}, succ: {}, rext: {}, ralias: {}, byKey: {}, rctl: {} };
    var D = DD();
    Object.keys(D).forEach(function (dk) {
      (D[dk].wires || []).forEach(function (w) {
        var a = dk + ':' + w[0], b = dk + ':' + w[1];
        (G.succ[a] = G.succ[a] || []).push({ dk: dk, id: w[1] });
        (G.pred[b] = G.pred[b] || []).push({ dk: dk, id: w[0] });
      });
      D[dk].nodes.forEach(function (n) {
        var k = dk + ':' + n.id;
        if (n.ext) (G.rext[n.ext] = G.rext[n.ext] || []).push({ dk: dk, id: n.id });
        if (n.alias) (G.ralias[n.alias] = G.ralias[n.alias] || []).push({ dk: dk, id: n.id });
        if (n.ctl) (G.rctl[dk + ':' + n.ctl] = G.rctl[dk + ':' + n.ctl] || []).push({ dk: dk, id: n.id });
        var dkey = desKey(dk, n); if (dkey) (G.byKey[dkey] = G.byKey[dkey] || []).push({ dk: dk, id: n.id });
      });
    });
    return G;
  }
  function K(p) { return p.dk + ':' + p.id; }
  // подпись: «контакты» → «контакты +PB-Q06» (по катушке)
  function lbl(dk, n) { var b = String(n.d || n.id); if (n.ctl && /^контакт/i.test(b)) { var c = N(dk, n.ctl); if (c && c.d) b += ' ' + c.d; } return b; }
  function same(a, b) { return a && b && a.dk === b.dk && a.id === b.id; }

  // путь питания вверх: [корень … непосредственный источник] (сам элемент не входит)
  function upPath(p0) {
    var g0 = graph(), path = [], seen = {}, cur = p0, n0 = N(p0.dk, p0.id);
    if (n0 && n0.alias && sp(n0.alias)) cur = sp(n0.alias);
    seen[K(p0)] = 1; seen[K(cur)] = 1;
    for (var i = 0; i < 40; i++) {
      var n = N(cur.dk, cur.id), ps = (g0.pred[K(cur)] || []).slice(), jump = false;
      if (!ps.length && n && n.ext && sp(n.ext)) { ps = [sp(n.ext)]; jump = true; }
      ps = ps.filter(function (q) { return !seen[K(q)]; });
      if (!ps.length) break;
      var p = ps[0], st = { dk: p.dk, id: p.id, jump: jump, alt: ps.slice(1) };
      path.unshift(st); seen[K(p)] = 1;
      var pn = N(p.dk, p.id);
      if (pn && pn.alias && sp(pn.alias) && !seen[pn.alias]) { cur = sp(pn.alias); seen[K(cur)] = 1; st.via = cur; }
      else cur = p;
    }
    return path;
  }
  C.upPath = upPath;

  // потребители вниз: дерево
  function downTree(p0, prev, depth, seen, budget) {
    var g0 = graph(), out = [], n = N(p0.dk, p0.id); if (!n || depth > 7 || budget.n <= 0) return out;
    var cand = (g0.succ[K(p0)] || []).map(function (q) { return { dk: q.dk, id: q.id, jump: false }; });
    // переход на подробную схему (go): продолжение — та же позиция (alias) или вход с ext
    if (n.go && DD()[n.go]) {
      var tgt = n.go, cont = [];
      [prev, p0].forEach(function (pp) { if (!pp) return; (g0.ralias[K(pp)] || []).forEach(function (q) { if (q.dk === tgt) cont.push(q); }); });
      if (!cont.length) DD()[tgt].nodes.forEach(function (x) { if (x.t === 'src' && x.ext && (x.ext === K(p0) || (prev && x.ext === K(prev)))) cont.push({ dk: tgt, id: x.id }); });
      cont.forEach(function (q) { (g0.succ[K(q)] || []).forEach(function (s2) { cand.push({ dk: s2.dk, id: s2.id, jump: true }); }); });
    }
    // элементы других схем, питающиеся от этого (ext)
    (g0.rext[K(p0)] || []).forEach(function (q) { var x = N(q.dk, q.id); if (x && x.t === 'src') (g0.succ[K(q)] || []).forEach(function (s2) { cand.push({ dk: s2.dk, id: s2.id, jump: true, from: q }); }); else cand.push({ dk: q.dk, id: q.id, jump: true }); });
    // та же позиция на подробной схеме (alias) — её продолжение
    (g0.ralias[K(p0)] || []).forEach(function (q) { (g0.succ[K(q)] || []).forEach(function (s2) { cand.push({ dk: s2.dk, id: s2.id, jump: true }); }); });
    cand.forEach(function (c) {
      if (seen[K(c)] || budget.n <= 0) return; seen[K(c)] = 1; budget.n--;
      var cn = N(c.dk, c.id); if (!cn) return;
      var kids = cn.t === 'bus' || cn.t === 'ksw' || cn.t === 'sw' || cn.t === 'fuse' || cn.t === 'ef' || cn.t === 'box' || cn.t === 'psu' || cn.t === 'dio' || cn.t === 'src' || cn.t === 'estop' ? downTree(c, p0, depth + 1, seen, budget) : [];
      c.kids = kids; out.push(c);
    });
    return out;
  }
  function down(p) { var seen = {}; seen[K(p)] = 1; return downTree(p, null, 0, seen, { n: 70 }); }
  C.down = down;

  // составные части позиции (силовые контакты, катушка, вспомогательные контакты на разных схемах)
  function parts(p) {
    var g0 = graph(), n = N(p.dk, p.id), out = [], seen = {};
    function add(q, role) { if (!q || seen[K(q)]) return; var x = N(q.dk, q.id); if (!x) return; seen[K(q)] = 1; out.push({ dk: q.dk, id: q.id, role: role || roleOf(x) }); }
    add(p);
    var key = desKey(p.dk, n);
    if (key) (g0.byKey[key] || []).forEach(function (q) { add(q); });
    if (n.alias && sp(n.alias)) add(sp(n.alias));
    (g0.ralias[K(p)] || []).forEach(function (q) { add(q); });
    out.slice().forEach(function (q) {
      var x = N(q.dk, q.id);
      if (x.t === 'coil') (g0.rctl[K(q)] || []).forEach(function (c) { add(c, 'контакты этой катушки'); });
      if (x.ctl && N(q.dk, x.ctl)) add({ dk: q.dk, id: x.ctl }, 'управляет контактом');
      (g0.ralias[K(q)] || []).forEach(function (c) { add(c); });
    });
    return out;
  }
  C.parts = parts;
  function roleOf(x) { return x.t === 'coil' ? 'катушка' : x.t === 'ksw' ? 'контакт' : x.t === 'sw' ? 'силовая часть / автомат' : TN[x.t] || x.t; }
  function volt(dk, id) { var s = E().stateOf ? E().stateOf(dk, id) : null; return s && s.v || ''; }
  function stTxt(dk, id) { var s = E().stateOf ? E().stateOf(dk, id) : null; return s ? s.txt : ''; }

  // выбрать «главную» силовую часть: с самым высоким классом напряжения, не катушка
  function mainPart(ps) {
    var best = null, br = -1;
    ps.forEach(function (q) { var x = N(q.dk, q.id); if (x.t === 'coil' || q.role === 'управляет контактом') return; var r = VR[volt(q.dk, q.id)] != null ? VR[volt(q.dk, q.id)] : -1; if (r > br) { br = r; best = q; } });
    return best || ps[0];
  }

  /* ---------- поиск элемента ---------- */
  C.list = function () {
    var D = DD(), seen = {}, out = [];
    allKeys().forEach(function (dk) {
      (D[dk] && D[dk].nodes || []).forEach(function (n) {
        if (n.t === 'bus') return;
        var k = desKey(dk, n) || dk + ':' + n.id;
        if (seen[k]) return; seen[k] = 1;
        out.push({ dk: dk, id: n.id, key: k, d: n.d || '', n: n.n || '', bom: n.bom || '', t: n.t });
      });
    });
    return out;
  };
  function allKeys() { var e = E(); if (!e) return []; return e.machList ? [].concat.apply([], e.machList.map(function (m) { return e.ord(m); })) : (e.order || Object.keys(DD())); }
  // «c8|+PB-Q06» → { m: 'crx82', des: '+PB-Q06' }
  function splitDes(des, src) {
    var d = String(des || '').trim(), e = E(), m = src || '';
    var p = /^([a-z0-9]{1,3})\|(.*)$/.exec(d);
    if (p && e && e.machines) { Object.keys(e.machines).forEach(function (k) { if (e.machines[k].wp === p[1] + '|') m = k; }); d = p[2]; }
    if (m === 'rci02' || (e && e.machines && !e.machines[m])) m = m === 'rci02' ? 'rci02' : '';
    return { m: m, des: d };
  }
  C.splitDes = splitDes;
  C.find = function (des, src) {
    if (!des || !E()) return null;
    var sd = splitDes(des, src), e = E(), g0 = graph(), d = sd.des, pre = sd.m ? (e.machines[sd.m].wp || '') : '', L = g0.byKey[pre + d];
    if (L && L.length) return mainPart(parts(L[0]));
    var up = d.toUpperCase();
    var hit = null; Object.keys(DD()).some(function (dk) { if (e.machOf && e.machOf(dk) !== (sd.m || 'rci02')) return false; return DD()[dk].nodes.some(function (n) { if (String(n.d || '').toUpperCase().split(/[ ,\/]+/).indexOf(up) >= 0) { hit = { dk: dk, id: n.id }; return true; } return false; }); });
    return hit;
  };
  C.has = function (des, src) { return !!C.find(des, src); };
  C.open = function (dk, id) {
    if (!N(dk, id)) { RC.toast('Элемент не найден в схемах «Электрики»', 3000); return; }
    if (CS.sel && !same(CS.sel, { dk: dk, id: id })) CS.hist.push(CS.sel);
    CS.sel = { dk: dk, id: id }; CS.mn = false; RC.go('circ');
  };
  C.openDes = function (des, src) { var p = C.find(des, src), sd = splitDes(des, src); if (p) { CS.src = 'model'; C.open(p.dk, p.id); } else if (C.openDoc && C.hasDocs && C.hasDocs()) C.openDoc(sd.des, sd.m); else noTrace(sd.des); };
  C.can = function (des, src) { return C.has(des, src) || !!(C.hasDocs && C.hasDocs()); };
  function noTrace(des) {
    RC.info('<h3 style="margin:0 0 6px">🧭 Цепь не построена</h3><p>Элемента <b>' + esc(des) + '</b> нет в схемах «Электрики» — поэтому полную цепь «от и до» показать честно нельзя (дорисовывать не буду).</p><p class="small">Чтобы проследить цепь по реальной схеме, загрузите в «Файлы» PDF электросхемы станка (EPLAN, с закладкой «Device tree» или «Component Tree» — RCi02, RCE2+, CRX82, CRP92) — тогда откроется трасса «📄 По документу».</p>' +
      (RC.tabs.trace ? '<div class="row" style="justify-content:flex-end;gap:6px"><button onclick="RC.closeModal();RC.go(\'trace\')">Трассировка по документу</button></div>' : ''));
  }

  /* ---------- экран ---------- */
  RC.tabs.circ = function (view) {
    if (!E()) { view.innerHTML = '<div class="empty"><p>Схемы «Электрики» недоступны.</p></div>'; return; }
    if (CS.src === 'doc' && C.renderDoc) return C.renderDoc(view);
    if (!CS.sel) listView(view); else traceView(view);
    if (C.modeBar) { var d0 = document.createElement('div'); d0.innerHTML = C.modeBar(); view.insertBefore(d0.firstChild, view.firstChild); C.wireMode(view); }
  };
  function listView(view) {
    var L = C.list(), q = CS.q.trim().toLowerCase().replace(/ё/g, 'е');
    var f = q ? L.filter(function (x) { var hay = (x.key + ' \u2022 ' + x.d + ' \u2022 ' + x.n + ' \u2022 ' + x.bom + ' \u2022 ' + dn(x.dk)).toLowerCase().replace(/ё/g, 'е'); return RC.Exact.on() ? RC.Exact.test(hay, q) : hay.indexOf(q) >= 0; }) : L;
    var h = '<div class="card"><div class="small muted" style="margin-bottom:6px">Выберите элемент — покажу, <b>откуда приходит питание</b>, <b>куда уходит</b> (потребители) и <b>чем управляется</b> (катушка, условия). Также: долгое нажатие на элемент в «Электрике», кнопка «🧭 Проследить цепь» в карточках «Где что» и «Карты станка».</div>' +
      '<div class="row" style="gap:6px"><input type="search" id="ci-q" placeholder="Q06, пускатель смазки, M12L, 24 В…" value="' + esc(CS.q) + '" style="flex:1;min-width:0"><button class="pri" id="ci-go">Найти</button></div></div>';
    var by = {};
    f.forEach(function (x) { (by[x.dk] = by[x.dk] || []).push(x); });
    var order = allKeys(), lastM = '';
    order.forEach(function (dk) {
      var a = by[dk]; if (!a) return;
      var mm = E().machOf ? E().machOf(dk) : 'rci02';
      if (E().machList && mm !== lastM) { lastM = mm; h += '<div class="ci-mh">🏭 ' + esc(E().machines[mm].n) + ' <span class="small muted">· схема ' + esc(E().machines[mm].doc) + '</span></div>'; }
      h += '<details class="card ci-grp"' + (q || a.length < 9 ? ' open' : '') + '><summary><b>' + ((E().icons || {})[dk] || '⚡') + ' ' + esc(dn(dk)) + '</b> <span class="small muted">' + a.length + '</span></summary>' +
        a.map(function (x) { return '<div class="ci-li" data-ci="' + esc(x.dk) + '|' + esc(x.id) + '"><span class="chip">' + esc(String(x.d || x.id).split(/\s+—|\s+\//)[0].slice(0, 22)) + '</span><span class="ci-ln">' + esc(x.n || x.bom || TN[x.t] || '') + '</span><span class="ci-go">🧭</span></div>'; }).join('') + '</details>';
    });
    if (!f.length) h += '<div class="card small muted">Ничего не найдено. Цепи строятся только для элементов, которые есть в схемах «Электрики».</div>';
    view.innerHTML = h;
    function go() { CS.q = $('#ci-q', view).value; RC.go('circ', true); }
    $('#ci-go', view).onclick = go; $('#ci-q', view).onkeydown = function (e) { if (e.key === 'Enter') go(); };
    view.onclick = function (e) { var t = e.target.closest('[data-ci]'); if (!t) return; var p = t.getAttribute('data-ci').split('|'); C.open(p[0], p[1]); };
  }

  function step(q, opt) {
    opt = opt || {};
    var x = N(q.dk, q.id); if (!x) return '';
    var v = volt(q.dk, q.id), s = stTxt(q.dk, q.id), st = E().stateOf ? E().stateOf(q.dk, q.id) : null, bad = st && (st.ft || (!st.en && x.t !== 'src'));
    return '<div class="ci-st' + (opt.me ? ' me' : '') + (bad ? ' bad' : '') + '" data-st="' + q.dk + '|' + q.id + '" style="--vc:' + (VC[v] || '#9e9e9e') + '">' +
      (q.jump ? '<div class="ci-jump">⇄ переход на схему «' + esc(dn(q.dk)) + '»</div>' : '') +
      '<div class="row" style="gap:6px;align-items:flex-start"><span class="chip ci-d">' + esc(lbl(q.dk, x).slice(0, 30)) + '</span><div style="flex:1;min-width:0"><div class="ci-n">' + esc(x.n || TN[x.t] || '') + (opt.role ? ' <span class="small muted">· ' + esc(opt.role) + '</span>' : '') + '</div>' +
      '<div class="small muted">' + esc(TN[x.t] || x.t) + (v && E().VN[v] ? ' · <span class="vtag v-' + v + '">' + E().VN[v] + '</span>' : '') + (x.sh ? ' · лист ' + esc(x.sh) : '') + ' · «' + esc(dn(q.dk)) + '»</div>' +
      (x.bom ? '<div class="small">' + esc(x.bom) + '</div>' : '') +
      (s ? '<div class="small ' + (bad ? 'bad-t' : 'ok-t') + '">Сейчас в модели: ' + esc(s) + '</div>' : '') +
      (q.alt && q.alt.length ? '<div class="small">Параллельно также: ' + q.alt.map(function (a) { var y = N(a.dk, a.id); return '<a class="pg" data-cs="' + a.dk + '|' + a.id + '">' + esc((y && (y.d || y.n)) || a.id) + '</a>'; }).join(', ') + '</div>' : '') +
      '</div><div class="ci-acts"><button class="small" data-ce="' + q.dk + '|' + q.id + '" title="Открыть в «Электрике»">⚡</button>' + (opt.me ? '' : '<button class="small" data-cs="' + q.dk + '|' + q.id + '" title="Проследить от этого элемента">🧭</button>') + '</div></div></div>';
  }
  function treeHtml(L, lvl) {
    return L.map(function (c) { return '<div class="ci-tr" style="margin-left:' + Math.min(lvl, 4) * 12 + 'px">' + step(c) + (c.kids && c.kids.length ? treeHtml(c.kids, lvl + 1) : '') + '</div>'; }).join('');
  }
  function arrow() { return '<div class="ci-ar">▼</div>'; }

  // модель цепи для показа / экспорта / мнемосхемы
  function model(p) {
    var ps = parts(p), main = mainPart(ps), m = { sel: p, parts: ps, main: main };
    m.up = upPath(main);
    m.down = down(main);
    // если выбран сам контакт/двигатель — потребители позиций-«двойников»
    var inTree = {}; (function walk(L) { L.forEach(function (c) { inTree[K(c)] = 1; walk(c.kids || []); }); })(m.down); inTree[K(main)] = 1;
    ps.forEach(function (q) {
      if (same(q, main) || N(q.dk, q.id).t === 'coil' || q.role === 'управляет контактом' || inTree[K(q)]) return;
      down(q).forEach(function (c) { if (inTree[K(c)]) return; (function walk(L) { L.forEach(function (x) { inTree[K(x)] = 1; walk(x.kids || []); }); })([c]); m.down.push(c); });
    });
    m.ctl = [];
    var pk = {}; m.up.forEach(function (q) { pk[K(q)] = 1; }); pk[K(main)] = 1;
    ps.forEach(function (q) {
      var x = N(q.dk, q.id);
      if (x.t === 'coil' || x.t === 'and' || q.role === 'управляет контактом') m.ctl.push({ coil: q, up: upPath(q), pk: pk, req: (x.req || []).map(function (r) { return { dk: q.dk, id: r }; }).filter(function (r) { return N(r.dk, r.id); }), drives: (graph().rctl[K(q)] || []) });
    });
    var mx = N(main.dk, main.id);
    if (mx.ctl && N(main.dk, mx.ctl) && !m.ctl.some(function (c) { return c.coil.id === mx.ctl && c.coil.dk === main.dk; })) { var cq = { dk: main.dk, id: mx.ctl }; m.ctl.push({ coil: cq, up: upPath(cq), pk: pk, req: (N(cq.dk, cq.id).req || []).map(function (r) { return { dk: cq.dk, id: r }; }), drives: graph().rctl[K(cq)] || [] }); }
    return m;
  }
  C.model = model;
  // общая с силовой цепью начальная часть пути управления
  function shared(c) { var n = 0; while (n < c.up.length && c.pk && c.pk[K(c.up[n])]) n++; return n; }
  function sharedTxt(c, n) { return c.up.slice(0, n).map(function (q) { var x = N(q.dk, q.id); return String(x.d || x.id).split(/[ \/]/)[0]; }).join(' → '); }

  function traceView(view) {
    var p = CS.sel, x = N(p.dk, p.id), m = model(p), mx = N(m.main.dk, m.main.id);
    var h = '<div class="row ci-top" style="gap:6px;margin-bottom:8px"><button class="small" id="ci-back">← ' + (CS.hist.length ? 'Назад' : 'К списку') + '</button><span class="sp"></span><button id="ci-mn" class="small' + (CS.mn ? ' on' : '') + '">🖼 Мнемосхема</button>' + (RC.Share ? RC.Share.btn(function () { return C.doc(p); }, '📤 Экспорт', 'small') : '') + '</div>';
    h += '<div class="card ci-head"><div class="row" style="gap:8px;align-items:flex-start"><span class="chip" style="font-size:15px">' + esc(x.d || x.id) + '</span><div style="flex:1;min-width:0"><div style="font-size:17px"><b>' + esc(x.n || TN[x.t] || '') + '</b></div><div class="small muted">' + esc(TN[x.t] || '') + ' · схема «' + esc(dn(p.dk)) + '»' + (x.sh ? ' · лист ' + esc(x.sh) : '') + '</div>' + (x.bom || mx.bom ? '<div class="small">' + esc(x.bom || mx.bom) + '</div>' : '') + '</div></div>';
    if (m.parts.length > 1) h += '<div class="small" style="margin-top:6px"><b>Части позиции на схемах:</b> ' + m.parts.map(function (q) { var y = N(q.dk, q.id); return '<a class="pg" data-ce="' + q.dk + '|' + q.id + '">' + esc(q.role) + ' («' + esc(dn(q.dk)) + '»' + (y.sh ? ', ' + esc(y.sh) : '') + ')</a>'; }).join(' · ') + '</div>';
    h += '<div class="small muted" style="margin-top:6px">Цепь построена по схемам «Электрики» (упрощены по листам ' + esc(mdoc(p.dk)) + '). Подтверждайте по листам схемы и прибором.</div></div>';
    if (CS.mn) h += '<div class="card ci-mnc">' + mnemo(m) + '<div class="small muted">Цвет — класс напряжения. Красная рамка — выбранный элемент; пунктир — цепь управления катушкой.</div></div>';
    // 1. откуда питание
    h += '<div class="card"><div class="ci-h">⚡ Откуда приходит питание' + (volt(m.main.dk, m.main.id) ? ' <span class="vtag v-' + volt(m.main.dk, m.main.id) + '">' + (E().VN[volt(m.main.dk, m.main.id)] || '') + '</span>' : '') + '</div>';
    h += m.up.length ? m.up.map(function (q) { return step(q) + arrow(); }).join('') + step(m.main, { me: 1 }) : '<div class="small muted">Это начало цепи (источник) — выше по схемам «Электрики» ничего нет.</div>' + step(m.main, { me: 1 });
    h += '</div>';
    // 2. куда уходит
    h += '<div class="card"><div class="ci-h">➜ Куда уходит (потребители)</div>' + (m.down.length ? treeHtml(m.down, 0) : '<div class="small muted">Дальше по схемам «Электрики» потребителей нет — это конечный элемент цепи.</div>') + '</div>';
    // 3. управление
    if (m.ctl.length) {
      h += '<div class="card"><div class="ci-h">🎛 Управление</div>';
      m.ctl.forEach(function (c) {
        var cx = N(c.coil.dk, c.coil.id);
        h += '<div class="small" style="margin:4px 0"><b>' + esc(cx.t === 'coil' ? 'Катушка ' + (cx.d || '') + ' ' + (cx.n || '') : cx.t === 'and' ? 'Модуль ' + (cx.d || '') + ' — включается при всех условиях' : 'Управляющий элемент ' + (cx.d || cx.id) + ' ' + (cx.n || '')) + '</b> · питание цепи управления:</div>';
        var sh0 = shared(c);
        h += (sh0 ? '<div class="ci-shared small">↑ Общая часть с силовой цепью (выше): ' + esc(sharedTxt(c, sh0)) + '</div>' + arrow() : '') + c.up.slice(sh0).map(function (q) { return step(q) + arrow(); }).join('') + step(c.coil, { me: 1, role: 'управление' });
        if (c.req.length) h += '<div class="small" style="margin-top:6px"><b>Условия (входы):</b></div>' + c.req.map(function (r) { return step(r); }).join('');
        if (c.drives.length) h += '<div class="small" style="margin-top:6px"><b>Эта катушка / элемент переключает контакты:</b></div>' + c.drives.map(function (r) { return step(r); }).join('');
      });
      h += '</div>';
    }
    // 4. ссылки
    var lid = String(x.d || mx.d || '').match(/^\+[A-Z0-9]+-[A-Z]+\d+[A-Z0-9]*/), wi = lid && RC.Where && RC.Where.api ? RC.Where.api.build().byId[lid[0]] : null;
    h += '<div class="card"><div class="ci-h">🔗 Перейти</div><div class="mp-acts">' + (C.openDoc && /^\+/.test(String(x.d || mx.d || '')) ? '<button class="pri" data-cdoc="' + esc(String(x.d || mx.d).split(/[ \/,]/)[0]) + '">📄 Проследить по документу (PDF)</button>' : '') + '<button data-ce="' + p.dk + '|' + p.id + '">⚡ В «Электрике»</button>' + (wi ? '<button data-cw="' + esc(wi.id) + '">📍 Карточка «Где что»</button>' + (wi.mk && wi.mk.length && RC.MapTab ? '<button data-cm="' + esc(wi.id) + '">🗺 На карте станка</button>' : '') : '') +
      (RC.Base ? '<button data-cb="' + esc(String(x.d || '').replace(/^\+[A-Z0-9]+-/, '').split(/\s/)[0]) + '">🗄 В Базе</button>' : '') + (RC.chatFill ? '<button data-ca="1">💬 Спросить ИИ</button>' : '') + '</div></div>';
    view.innerHTML = h;
    $('#ci-back', view).onclick = function () { CS.sel = CS.hist.pop() || null; CS.mn = false; RC.go('circ', true); };
    $('#ci-mn', view).onclick = function () { CS.mn = !CS.mn; RC.go('circ', true); };
    view.onclick = function (e) {
      var t = e.target.closest('[data-cs]'); if (t) { var a = t.getAttribute('data-cs').split('|'); C.open(a[0], a[1]); return; }
      t = e.target.closest('[data-ce]'); if (t) { var b = t.getAttribute('data-ce').split('|'); if (RC.Mach && RC.Mach.openEl) RC.Mach.openEl(b[0], b[1]); return; }
      t = e.target.closest('[data-cdoc]'); if (t) { C.openDoc(t.getAttribute('data-cdoc')); return; }
      t = e.target.closest('[data-cw]'); if (t) { RC.Where.open(t.getAttribute('data-cw')); return; }
      t = e.target.closest('[data-cm]'); if (t) { RC.MapTab.show(t.getAttribute('data-cm')); return; }
      t = e.target.closest('[data-cb]'); if (t) { RC.Base.state.q = t.getAttribute('data-cb'); RC.Base.state.mach = ''; RC.go('base'); return; }
      t = e.target.closest('.ci-st[data-st]'); if (t && !e.target.closest('button,a')) { var sx = t.getAttribute('data-st').split('|'), nn = N(sx[0], sx[1]); C.menu({ des: String(nn.d || '').split(/ \/ | — |, /)[0], name: nn.n || '', dk: sx[0], id: sx[1] }); return; }
      t = e.target.closest('[data-ca]'); if (t) { RC.chatFill(C.text(p).slice(0, 2500) + '\n\nОбъясни эту цепь: как проходит питание и управление, что проверить по шагам, если ' + (x.d || x.n) + ' не работает.'); RC.go('chat'); }
    };
    view.scrollTop = 0;
  }

  /* ---------- мнемосхема (SVG, по запросу) ---------- */
  function mnemo(m) {
    var W = 360, bw = 220, bh = 46, gx = 150, y = 10, h = '', ctlCol = m.ctl.length ? m.ctl[0] : null, cx = 6, cw = 132;
    function icon(t, x0, y0, c) {
      var cx = x0 + 11, cy = y0 + bh / 2, st = ' fill="none" stroke="' + c + '" stroke-width="1.6"';
      if (t === 'mot') return '<circle cx="' + cx + '" cy="' + cy + '" r="8"' + st + '/><text x="' + cx + '" y="' + (cy + 3.5) + '" font-size="9" font-weight="700" text-anchor="middle" fill="' + c + '">M</text>';
      if (t === 'coil') return '<rect x="' + (cx - 7) + '" y="' + (cy - 5) + '" width="14" height="10"' + st + '/><path d="M' + (cx - 7) + ' ' + (cy + 5) + 'L' + (cx + 7) + ' ' + (cy - 5) + '"' + st + '/>';
      if (t === 'sw' || t === 'ksw' || t === 'estop') return '<circle cx="' + cx + '" cy="' + (cy + 7) + '" r="1.8" fill="' + c + '"/><circle cx="' + cx + '" cy="' + (cy - 7) + '" r="1.8" fill="' + c + '"/><path d="M' + cx + ' ' + (cy + 7) + 'L' + (cx - 5) + ' ' + (cy - 5) + '"' + st + '/>';
      if (t === 'fuse' || t === 'ef') return '<rect x="' + (cx - 4) + '" y="' + (cy - 8) + '" width="8" height="16"' + st + '/><path d="M' + cx + ' ' + (cy - 10) + 'V' + (cy + 10) + '"' + st + '/>';
      if (t === 'psu') return '<rect x="' + (cx - 7) + '" y="' + (cy - 7) + '" width="14" height="14"' + st + '/><text x="' + cx + '" y="' + (cy + 3) + '" font-size="8" text-anchor="middle" fill="' + c + '">~=</text>';
      if (t === 'src') return '<text x="' + cx + '" y="' + (cy + 5) + '" font-size="14" text-anchor="middle" fill="' + c + '">~</text>';
      if (t === 'bus') return '<path d="M' + (cx - 7) + ' ' + cy + 'H' + (cx + 7) + '" stroke="' + c + '" stroke-width="4"/>';
      if (t === 'tog') return '<rect x="' + (cx - 7) + '" y="' + (cy - 5) + '" width="14" height="10" rx="5"' + st + '/>';
      return '<rect x="' + (cx - 7) + '" y="' + (cy - 6) + '" width="14" height="12" rx="2"' + st + '/>';
    }
    function box(q, x0, y0, w, me, dash) {
      var n = N(q.dk, q.id), v = volt(q.dk, q.id), c = VC[v] || '#9e9e9e', sm = w < 150;
      var t1 = lbl(q.dk, n).slice(0, sm ? 16 : 24), t2 = String(n.n || TN[n.t] || '').slice(0, sm ? 19 : 28), t3 = [n.sh ? String(n.sh).split(',')[0] : '', v && E().VN[v] ? E().VN[v].replace(' (тормоз)', '').replace(' / 24 В управления', '') : ''].filter(Boolean).join(' · ').slice(0, sm ? 22 : 32);
      return '<g data-ce="' + q.dk + '|' + q.id + '" style="cursor:pointer"><rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + bh + '" rx="6" fill="' + c + '1f" stroke="' + (me ? '#ff1744' : c) + '" stroke-width="' + (me ? 3 : 1.6) + '"' + (dash ? ' stroke-dasharray="5 3"' : '') + '/>' + icon(n.t, x0, y0, c) +
        '<text x="' + (x0 + 25) + '" y="' + (y0 + 14) + '" font-size="11" font-weight="700" fill="currentColor">' + esc(t1) + '</text><text x="' + (x0 + 25) + '" y="' + (y0 + 27) + '" font-size="9.5" fill="currentColor" opacity=".85">' + esc(t2) + '</text>' +
        (t3 ? '<text x="' + (x0 + 25) + '" y="' + (y0 + 39) + '" font-size="8.5" fill="' + c + '">' + esc(t3) + '</text>' : '') + '</g>';
    }
    function ar(x0, y0, y1, c, dash) { return '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + x0 + '" y2="' + (y1 - 4) + '" stroke="' + c + '" stroke-width="2.2"' + (dash ? ' stroke-dasharray="5 3"' : '') + '/><path d="M' + (x0 - 5) + ' ' + (y1 - 8) + ' L' + x0 + ' ' + y1 + ' L' + (x0 + 5) + ' ' + (y1 - 8) + '" fill="' + c + '"/>'; }
    var pw = m.up.concat([m.main]), x0 = ctlCol ? gx : (W - bw) / 2, bwp = ctlCol ? W - gx - 6 : bw, ys = [];
    pw.forEach(function (q, i) { ys.push(y); h += box(q, x0, y, bwp, i === pw.length - 1); if (i < pw.length - 1) h += ar(x0 + bwp / 2, y + bh, y + bh + 18, VC[volt(pw[i + 1].dk, pw[i + 1].id)] || '#9e9e9e'); y += bh + 18; });
    var yMe = ys[ys.length - 1];
    // управление — левая колонка, сверху вниз к катушке, пунктир к элементу
    if (ctlCol) {
      var cl = ctlCol.up.slice(shared(ctlCol)).concat([ctlCol.coil]), yc = Math.max(10, yMe - (cl.length - 1) * (bh + 14));
      var yStart = yc;
      cl.forEach(function (q, i) { h += box(q, cx, yc, cw, false, true); if (i < cl.length - 1) h += ar(cx + cw / 2, yc + bh, yc + bh + 14, VC[volt(cl[i + 1].dk, cl[i + 1].id)] || '#00897b', true); yc += bh + 14; });
      var yCoil = yc - 14 - bh / 2;
      h += '<line x1="' + (cx + cw) + '" y1="' + yCoil + '" x2="' + x0 + '" y2="' + (yMe + bh / 2) + '" stroke="#00897b" stroke-width="2" stroke-dasharray="5 3"/>';
      if (yStart < 10) yStart = 10;
    }
    var yCtlEnd = yc || 0; y = yMe + bh + 14;
    // потребители — до 2 уровней
    var flat = []; (function walk(L, lv) { L.forEach(function (c) { if (flat.length >= 16) return; flat.push([c, Math.min(lv, 3)]); walk(c.kids || [], lv + 1); }); })(m.down, 0);
    if (flat.length) {
      var ymeB = yMe + bh;
      flat.forEach(function (f, i) {
        var q = f[0], xx = (ctlCol ? gx : (W - bw) / 2) + f[1] * 10, ww = (ctlCol ? W - gx - 6 : bw) - f[1] * 10;
        h += '<line x1="' + (x0 + 10) + '" y1="' + (i ? y - 8 : ymeB) + '" x2="' + (x0 + 10) + '" y2="' + (y + bh / 2) + '" stroke="#9e9e9e" stroke-width="1.6"/><line x1="' + (x0 + 10) + '" y1="' + (y + bh / 2) + '" x2="' + xx + '" y2="' + (y + bh / 2) + '" stroke="#9e9e9e" stroke-width="1.6"/>';
        h += box(q, xx + 6, y, ww - 6, false); y += bh + 8;
      });
    }
    var HH = Math.max(y, yCtlEnd) + 6;
    return '<svg class="ci-svg" viewBox="0 0 ' + W + ' ' + HH + '" width="100%">' + h + '</svg>';
  }

  /* ---------- текст / экспорт ---------- */
  function lineOf(q, pre) { var n = N(q.dk, q.id), v = volt(q.dk, q.id); return (pre || '') + lbl(q.dk, n) + (n.n ? ' — ' + n.n : TN[n.t] ? ' — ' + TN[n.t] : '') + (v && E().VN[v] ? ' [' + E().VN[v] + ']' : '') + (n.sh ? ' · лист ' + n.sh : '') + ' · «' + dn(q.dk) + '»' + (q.jump ? ' (переход на схему)' : '') + (stTxt(q.dk, q.id) ? ' · сейчас: ' + stTxt(q.dk, q.id) : ''); }
  function treeTxt(L, lvl) { var o = []; L.forEach(function (c) { o.push(lineOf(c, new Array(lvl + 1).join('   ') + '→ ')); if (c.kids && c.kids.length) o = o.concat(treeTxt(c.kids, lvl + 1)); }); return o; }
  C.text = function (p) {
    var m = model(p), x = N(p.dk, p.id), o = ['Цепь: ' + (x.d || x.id) + ' — ' + (x.n || '')];
    o.push('', 'ОТКУДА ПИТАНИЕ:'); m.up.forEach(function (q, i) { o.push(lineOf(q, (i + 1) + '. ')); }); o.push(lineOf(m.main, '★ '));
    o.push('', 'КУДА УХОДИТ:'); o = o.concat(m.down.length ? treeTxt(m.down, 0) : ['— конечный элемент']);
    m.ctl.forEach(function (c) { var s0 = shared(c); o.push('', 'УПРАВЛЕНИЕ (' + (N(c.coil.dk, c.coil.id).d || c.coil.id) + '):'); if (s0) o.push('(общая часть с силовой цепью: ' + sharedTxt(c, s0) + ')'); c.up.slice(s0).forEach(function (q, i) { o.push(lineOf(q, (s0 + i + 1) + '. ')); }); o.push(lineOf(c.coil, '★ ')); c.req.forEach(function (r) { o.push(lineOf(r, '  условие: ')); }); c.drives.forEach(function (r) { o.push(lineOf(r, '  переключает: ')); }); });
    return o.join('\n');
  };
  // разделы трассы текстом — для экспорта карточки «Электрики»
  C.sections = function (p) {
    if (!N(p.dk, p.id)) return null;
    var m = model(p), up = m.up.map(function (q, i) { return lineOf(q, (i + 1) + '. '); }).concat([lineOf(m.main, '★ ')]).join('\n');
    var ctl = m.ctl.map(function (c) { var s0 = shared(c); return { h: 'Управление: ' + (N(c.coil.dk, c.coil.id).d || c.coil.id), t: (s0 ? ['(общая часть с силовой цепью: ' + sharedTxt(c, s0) + ')'] : []).concat(c.up.slice(s0).map(function (q, i) { return lineOf(q, (s0 + i + 1) + '. '); })).concat([lineOf(c.coil, '★ ')]).concat(c.req.map(function (r) { return lineOf(r, 'условие: '); })).concat(c.drives.map(function (r) { return lineOf(r, 'переключает: '); })).join('\n') }; });
    return { up: up, down: m.down.length ? treeTxt(m.down, 0).join('\n') : 'Конечный элемент цепи', ctl: ctl };
  };
  C.doc = function (p) {
    var m = model(p), x = N(p.dk, p.id), it = [];
    it.push({ k: 'info', h: 'Элемент', md: false, text: (x.d || x.id) + ' — ' + (x.n || '') + '\n' + (TN[x.t] || '') + ' · схема «' + dn(p.dk) + '»' + (x.sh ? ' · лист ' + x.sh : '') + (x.bom ? '\n' + x.bom : '') + (m.parts.length > 1 ? '\nЧасти позиции: ' + m.parts.map(function (q) { return q.role + ' («' + dn(q.dk) + '»)'; }).join(', ') : '') });
    it.push({ k: 'mach', h: 'Откуда приходит питание', md: false, text: m.up.map(function (q, i) { return lineOf(q, (i + 1) + '. '); }).concat([lineOf(m.main, '★ ')]).join('\n') });
    it.push({ k: 'fix', h: 'Куда уходит (потребители)', md: false, text: m.down.length ? treeTxt(m.down, 0).join('\n') : 'Конечный элемент цепи' });
    m.ctl.forEach(function (c) { it.push({ k: 'src', h: 'Управление: ' + (N(c.coil.dk, c.coil.id).d || c.coil.id), md: false, text: (shared(c) ? ['(общая часть с силовой цепью: ' + sharedTxt(c, shared(c)) + ')'] : []).concat(c.up.slice(shared(c)).map(function (q, i) { return lineOf(q, (shared(c) + i + 1) + '. '); })).concat([lineOf(c.coil, '★ ')]).concat(c.req.map(function (r) { return lineOf(r, 'условие: '); })).concat(c.drives.map(function (r) { return lineOf(r, 'переключает: '); })).join('\n') }); });
    var doc = { title: 'Цепь: ' + (x.d || x.id) + ' — ' + (x.n || ''), sub: '🧭 Проследить цепь · по схемам «Электрики»', items: it, warn: 'Цепь построена по схемам «Электрики» (упрощены по листам ' + mdoc(p.dk) + '). Состояния — по модели. Подтверждайте по листам схемы и прибором.', stem: 'cep-' + String(x.d || x.id).replace(/[^\wА-Яа-я+-]/g, '') };
    if (!CS.mn || typeof XMLSerializer === 'undefined') return doc;
    // мнемосхема в файл — если включена
    var svg = mnemo(m).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" style="color:#222;background:#fff" ').replace(/currentColor/g, '#222');
    return new Promise(function (res) {
      var im = new Image(); im.onload = function () { var c = document.createElement('canvas'), sc = 1100 / 360; c.width = 1100; c.height = Math.round(im.height * sc) || 800; var g2 = c.getContext('2d'); g2.fillStyle = '#fff'; g2.fillRect(0, 0, c.width, c.height); g2.drawImage(im, 0, 0, c.width, c.height); doc.imgs = [{ src: c.toDataURL('image/png'), cap: 'Мнемосхема цепи' }]; doc.imgsFirst = true; res(doc); };
      im.onerror = function () { res(doc); };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  };
  /* ---------- всплывающее меню карточки цепи: Карта станка, Поиск, Где что, Электрика ---------- */
  function whereItem(des, src) {
    if (!des || !RC.Where || !RC.Where.api) return null;
    var sd = splitDes(des, src); des = sd.des; src = sd.m;
    var e = E(), pre = src && e && e.machines && e.machines[src] ? e.machines[src].wp || '' : '';
    var X = RC.Where.api.build(), full = /^\+[A-Z0-9]+-[A-Z]+\d+[A-Z0-9]*/.exec(String(des).toUpperCase());
    if (full && X.byId[pre + full[0]]) return X.byId[pre + full[0]];
    if (full && !pre && X.byId[full[0]]) return X.byId[full[0]];
    var short = String(des).toUpperCase().replace(/^\+[A-Z0-9]+-/, '').replace(/^-/, '').replace(/:.*$/, '');
    if (!/^[A-Z]+\d/.test(short)) return null;
    var L = X.items.filter(function (it) { return String(it.i).toUpperCase() === short; });
    var ms = src || 'rci02';
    L.sort(function (a, b) { return ((b.mk && b.mk.length ? 2 : 0) + (b.s === ms ? 4 : 0)) - ((a.mk && a.mk.length ? 2 : 0) + (a.s === ms ? 4 : 0)); });
    return L[0] || null;
  }
  C.whereItem = whereItem;
  function searchAll(q) {
    q = String(q || '').trim(); if (!q) return;
    var ready = (S.docs || []).some(function (d) { return d.status === 'ready'; });
    if (ready && RC.searchFor) RC.searchFor(q);
    else if (RC.Where) { RC.Where.state.q = q; RC.Where.state.sel = null; RC.Where.state.f = ''; RC.go('where'); RC.toast('Документов для поиска нет — ищу в «Где что»', 2600); }
  }
  // o: {des, name, dk, id, doc:{id, page}, text}
  C.menu = function (o) {
    var des = String(o.des || '').trim(), q = des.replace(/^\+[A-Z0-9]+-/, '').replace(/^-/, '') || o.text || o.name || '';
    var src = o.src || (o.dk && E().machOf ? E().machOf(o.dk) : (o.doc ? CS.dmach : '')) || '';
    var wi = whereItem(des, src), onMap = wi && wi.mk && wi.mk.length && RC.MapTab, mdl = o.dk ? { dk: o.dk, id: o.id } : (des ? C.find(des, src) : null);
    var nb = RC.Base && RC.Base.search && q ? RC.Base.search(q, { min: 0.6 }).length : 0;
    var it = [];
    if (mdl || (des && C.can(des))) it.push(['trace', '🧭 Проследить цепь отсюда']);
    it.push(onMap ? ['map', '🗺 Показать на Карте станка — где стоит на станке'] : ['nomap', '🗺 На листах расположения карты не найден']);
    it.push(['find', '🔍 Найти везде «' + q.slice(0, 30) + '» (документы, База, Случаи, Где что)']);
    if (wi) it.push(['where', '📍 Карточка «Где что»']);
    var sdv = String(des).split(/[ \/,]/)[0], sm = src || 'rci02';
    if (RC.Sig && RC.Sig.has(sm, sdv)) it.push(['sig', '🔌 Сигналы: на какие платы и выводы приходит']);
    if (mdl) it.push(['el', '⚡ Открыть в «Электрике»']);
    if (o.doc) it.push(['pdf', '📄 Открыть лист PDF (стр. ' + o.doc.page + ') 🔆']);
    if (RC.Base && q) it.push(['base', '🗄 В Базе' + (nb ? ' (' + nb + ')' : '')]);
    var b = RC.modal('<div class="mel-menu"><div class="row" style="gap:8px;align-items:center"><span class="chip">' + esc(des || '—') + '</span><b style="flex:1;min-width:0">' + esc(o.name || (wi && wi.n) || '') + '</b></div>' +
      (wi ? '<div class="small muted" style="margin:6px 0 8px">' + esc(wi.zr || '') + (wi.ar && wi.ar !== wi.zr ? ' · ' + esc(wi.ar) : '') + '</div>' : '<div style="height:8px"></div>') +
      it.map(function (x) { return '<button class="mel-mi' + (x[0] === 'nomap' ? ' dis' : '') + '" data-cmi="' + x[0] + '"' + (x[0] === 'nomap' ? ' disabled' : '') + '>' + esc(x[1]) + '</button>'; }).join('') + '</div>');
    b.onclick = function (e) {
      var t = e.target.closest('[data-cmi]'); if (!t || t.disabled) return; var a = t.getAttribute('data-cmi'); RC.closeModal();
      if (a === 'trace') { if (o.doc && C.openDoc && !o.dk) { CS.dhist.push({ sel: CS.dsel, q: CS.dq }); CS.dq = des; CS.dsel = null; RC.go('circ', true); } else if (mdl) { CS.src = 'model'; C.open(mdl.dk, mdl.id); } else C.openDes(des, src); }
      else if (a === 'map') RC.MapTab.show(wi.id);
      else if (a === 'where') RC.Where.open(wi.id);
      else if (a === 'sig') RC.Sig.showDev(sm, sdv);
      else if (a === 'find') searchAll(q);
      else if (a === 'el') RC.Mach.openEl(mdl.dk, mdl.id);
      else if (a === 'pdf') RC.openPage(o.doc.id, o.doc.page, [des.replace(/^\+[A-Z0-9]+-/, '-')]);
      else if (a === 'base') { RC.Base.state.q = q; RC.Base.state.mach = ''; RC.Base.state.edit = null; RC.go('base'); }
    };
  };
  C.back = function () {
    if (S.tab === 'circ' && CS.src === 'doc' && (CS.dsel || CS.dhist.length)) { var pp = CS.dhist.pop(); if (pp) { CS.dsel = pp.sel; CS.dq = pp.q; } else CS.dsel = null; RC.go('circ', true); return true; }
    if (S.tab !== 'circ' || !CS.sel) return false; CS.sel = CS.hist.pop() || null; CS.mn = false; RC.go('circ', true); return true; };
})(window);
