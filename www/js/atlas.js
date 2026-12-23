/* Раздел «Атлас» (1.71.0): интерактивная 3D-модель станка RCi02 с обзором 360°.
   Нажатие на узел — карточка из документов (руководство RCi, электросхема RCi02, схема жаккарда MJC) и кнопки «открыть лист».
   Рендер — WebGL (выбор узла по цвету-идентификатору), без WebGL — программная отрисовка в canvas 2D. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {}, S = RC.S;
  var A = RC.Atlas = {};
  var MODEL = 'rci02';
  function D() { return (RC.ATLAS || {})[MODEL] || { parts: [], cats: {}, sheets: {}, photos: [] }; }
  function esc(s) { return RC.esc ? RC.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ST = { sel: null, cat: 'all', q: '', labels: false, isolate: false, vis: {}, creel: true, auto: false, az: 0.85, el: 0.38, dist: 0, target: [0, 1.2, -1.4], ortho: false, photo: null };
  var PARTS = null, BYID = {}, NUM = {}, BYNUM = {};
  function init() {
    if (PARTS) return;
    PARTS = D().parts.slice();
    PARTS.forEach(function (p, i) { p.num = i + 1; BYID[p.id] = p; BYNUM[i + 1] = p; NUM[p.id] = i + 1; });
    Object.keys(D().cats).forEach(function (k) { if (!(k in ST.vis)) ST.vis[k] = true; });
  }

  /* ---------- векторы и геометрия ---------- */
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function norm(a) { var n = len(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }
  function hex(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
  var G = {}, CEN = {};
  function gid(id) { return id === 0 ? 0 : (NUM[id] || 0); }
  function pushv(id, vs, n, c) { var k = gid(id), arr = G[k] || (G[k] = []); for (var i = 0; i < vs.length; i++) arr.push(vs[i][0], vs[i][1], vs[i][2], n[0], n[1], n[2], c[0], c[1], c[2]); }
  function tri(id, a, b, c, col) { pushv(id, [a, b, c], norm(cross(sub(b, a), sub(c, a))), col); }
  function quad(id, a, b, c, d, col) { tri(id, a, b, c, col); tri(id, a, c, d, col); }
  function obox(id, c, ax, sz, h) {
    var col = hex(h), p = [], i, j;
    for (i = 0; i < 8; i++) { var q = c.slice(); for (j = 0; j < 3; j++) q = add(q, mul(ax[j], ((i >> j) & 1 ? 1 : -1) * sz[j] / 2)); p.push(q); }
    [[0, 4, 6, 2], [1, 3, 7, 5], [0, 1, 5, 4], [2, 6, 7, 3], [0, 2, 3, 1], [4, 5, 7, 6]].forEach(function (f) { quad(id, p[f[0]], p[f[1]], p[f[2]], p[f[3]], col); });
  }
  var AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  function box(id, x, y, z, sx, sy, sz, h) { obox(id, [x, y, z], AX, [sx, sy, sz], h); }
  function bar(id, a, b, w, hh, h) { var d = sub(b, a), n = norm(d), u = norm(cross(n, Math.abs(n[1]) > 0.92 ? [0, 0, 1] : [0, 1, 0])), v = cross(n, u); obox(id, mul(add(a, b), 0.5), [u, v, n], [w, hh, len(d)], h); }
  function cyl(id, a, b, r, h, seg, r2) {
    seg = seg || 20; if (r2 == null) r2 = r;
    var n = norm(sub(b, a)), u = norm(cross(n, Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(n, u), cc = hex(h);
    function rad(t) { return add(mul(u, Math.cos(t)), mul(v, Math.sin(t))); }
    for (var k = 0; k < seg; k++) {
      var t1 = k * 2 * Math.PI / seg, t2 = (k + 1) * 2 * Math.PI / seg;
      var P1 = add(a, mul(rad(t1), r)), P2 = add(a, mul(rad(t2), r)), P3 = add(b, mul(rad(t2), r2)), P4 = add(b, mul(rad(t1), r2));
      quad(id, P1, P2, P3, P4, cc); tri(id, a, P2, P1, cc); tri(id, b, P4, P3, cc);
    }
  }
  function mark(id, x, y, z) { CEN[id] = [x, y, z]; }
  var C = { metal: '#aab6c3', light: '#c9d0d2', white: '#e9e7df', gray: '#7e8992', dark: '#35444d', black: '#20292f', blue: '#235dbb', cream: '#ded8c1', steel: '#85939d', yarn: '#e5d8ae', yarn2: '#b19161', orange: '#d2762f', gold: '#bd8640' };
  function rail(id, a, b, hgt) { hgt = hgt || 0.9; [hgt, hgt * 0.5].forEach(function (h) { bar(id, [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.045, 0.045, C.white); }); var n = Math.max(1, Math.ceil(len(sub(b, a)) / 1.3)); for (var i = 0; i <= n; i++) { var p = add(a, mul(sub(b, a), i / n)); bar(id, p, add(p, [0, hgt, 0]), 0.06, 0.06, C.white); } }
  function stairs(id, x, z0, z1, y0, y1, w, n) {
    [-1, 1].forEach(function (s) { var X = x + s * w / 2; bar(id, [X, y0, z0], [X, y1, z1], 0.08, 0.12, C.steel); bar(id, [X, y0 + 0.85, z0], [X, y1 + 0.85, z1], 0.045, 0.045, C.light); });
    for (var i = 1; i <= n; i++) { var t = i / n; box(id, x, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, w, 0.06, Math.abs(z1 - z0) / n + 0.08, C.metal); }
  }
  function stairsX(id, z, x0, x1, y0, y1, w, n) {
    [-1, 1].forEach(function (s) { var Z = z + s * w / 2; bar(id, [x0, y0, Z], [x1, y1, Z], 0.08, 0.12, C.steel); bar(id, [x0, y0 + 0.85, Z], [x1, y1 + 0.85, Z], 0.045, 0.045, C.light); });
    for (var i = 1; i <= n; i++) { var t = i / n; box(id, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z, Math.abs(x1 - x0) / n + 0.08, 0.06, w, C.metal); }
  }
  function cabinet(id, x, y, z, sx, sy, sz, fz) {
    box(id, x, y, z, sx, sy, sz, C.white); var f = z + fz * (sz / 2 + 0.012);
    box(id, x, y, f, sx - 0.07, sy - 0.07, 0.022, C.cream);
    box(id, x + sx * 0.36, y, f + fz * 0.035, 0.04, 0.26, 0.05, C.dark);
    box(id, x - sx * 0.22, y + sy * 0.32, f + fz * 0.018, 0.14, 0.1, 0.02, '#f5c941');
    for (var i = 0; i < 6; i++) box(id, x, y - sy * 0.36 + i * 0.035, f + fz * 0.02, sx * 0.4, 0.014, 0.018, C.gray);
  }
  function cabinetX(id, x, y, z, sx, sy, sz, fx) {
    box(id, x, y, z, sx, sy, sz, C.white); var f = x + fx * (sx / 2 + 0.012);
    box(id, f, y, z, 0.022, sy - 0.07, sz - 0.07, C.cream);
    box(id, f + fx * 0.035, y, z + sz * 0.36, 0.05, 0.26, 0.04, C.dark);
    box(id, f + fx * 0.018, y + sy * 0.32, z - sz * 0.22, 0.02, 0.1, 0.14, '#f5c941');
  }
  function motor(id, x, y, z, ax, s, r) {
    var d = ax === 'x' ? [s, 0, 0] : ax === 'z' ? [0, 0, s] : [0, s, 0];
    var a = [x, y, z], b = add(a, mul(d, 0.45));
    cyl(id, a, b, r, C.gray, 18); cyl(id, b, add(a, mul(d, 0.6)), r * 0.8, C.blue, 14); cyl(id, add(a, mul(d, -0.08)), a, r * 1.15, C.light, 18);
  }
  function flange(id, x, y, z, s) { cyl(id, [x - 0.04, y, z], [x + 0.04, y, z], 0.55, C.metal, 30); for (var i = 0; i < 12; i++) { var t = i * Math.PI / 6, xx = x + s * 0.05; bar(id, [xx, y + Math.cos(t) * 0.14, z + Math.sin(t) * 0.14], [xx, y + Math.cos(t) * 0.52, z + Math.sin(t) * 0.52], 0.03, 0.03, C.steel); } }
  function sheet(id, x0, x1, pts, h) { var c = hex(h); for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1]; quad(id, [x0, a[0], a[1]], [x1, a[0], a[1]], [x1, b[0], b[1]], [x0, b[0], b[1]], c); } }

  /* ---------- модель RCi02 (ось x — ширина, слева направо со стороны ткача; z — к ткачу/отводу; y — высота) ---------- */
  function build() {
    G = {}; CEN = {};
    var i, x, y, z, s;
    // пол и сетка (не выбирается)
    box(0, 0, -0.06, -1.5, 16, 0.08, 19, '#cbd5df');
    for (x = -8; x <= 8; x++) box(0, x, -0.015, -1.5, 0.012, 0.002, 18.8, '#b8c5d1');
    for (z = -10; z <= 7; z++) box(0, 0, -0.014, z, 15.8, 0.002, 0.012, '#b8c5d1');

    // РАМА (верхняя конструкция): портальные стойки, балки
    [-4.1, 4.1].forEach(function (X) { [-1.45, 1.25].forEach(function (Z) { box('frame', X, 1.95, Z, 0.22, 3.9, 0.22, C.steel); box('frame', X, 0.06, Z, 0.46, 0.12, 0.46, C.gray); }); });
    [-1.45, 1.25].forEach(function (Z) { box('frame', 0, 3.92, Z, 8.4, 0.28, 0.28, C.gray); box('frame', 0, 4.08, Z, 8.6, 0.16, 0.32, C.blue); });
    [-4.1, 4.1].forEach(function (X) { box('frame', X, 3.8, -0.1, 0.24, 0.36, 2.9, C.gray); });
    mark('frame', -4.1, 2.2, 1.25);
    // ПЛОЩАДКА
    box('plat', 0, 4.02, -0.1, 8.3, 0.1, 2.75, C.steel);
    [-1.5, 1.3].forEach(function (Z) { rail('plat', [-4.25, 4.12, Z], [4.25, 4.12, Z], 0.95); });
    rail('plat', [4.25, 4.12, -1.5], [4.25, 4.12, 1.3], 0.95); rail('plat', [-4.25, 4.12, -0.6], [-4.25, 4.12, 1.3], 0.95);
    mark('plat', 2.6, 4.6, 1.3);
    // ЛЕСТНИЦА на площадку (левый торец)
    stairsX('ladder', -0.95, -7.2, -4.3, 0.02, 4.1, 0.75, 16);
    mark('ladder', -5.8, 2.2, -0.95);
    // ЖАККАРД: два корпуса на площадке
    [-1.85, 1.85].forEach(function (X) {
      box('jac', X, 4.7, -0.1, 3.4, 1.15, 1.2, C.cream); box('jac', X, 5.3, -0.1, 3.46, 0.1, 1.26, C.gray); box('jac', X, 4.16, -0.1, 3.44, 0.1, 1.16, C.gray);
      for (var k = 0; k < 6; k++) { var XX = X - 1.42 + k * 0.57; box('jac', XX, 4.9, 0.52, 0.48, 0.46, 0.04, C.gray); for (var j = 0; j < 5; j++) box('jac', XX, 4.78 + j * 0.058, 0.55, 0.42, 0.016, 0.014, C.dark); }
    });
    motor('jac', -3.6, 4.9, -0.4, 'x', -1, 0.26); motor('jac', 3.6, 4.9, -0.4, 'x', 1, 0.26);
    mark('jac', 0.9, 5.35, 0.5);
    // ПУЛЬТ ВЕРХНЕЙ КОНСТРУКЦИИ
    box('uv', -3.7, 4.75, 1.28, 0.42, 0.5, 0.16, C.white);
    for (i = 0; i < 6; i++) cyl('uv', [-3.85 + (i % 3) * 0.15, 4.85 - Math.floor(i / 3) * 0.2, 1.36], [-3.85 + (i % 3) * 0.15, 4.85 - Math.floor(i / 3) * 0.2, 1.39], 0.04, ['#e4c43a', '#2f5fb0', '#c9312b', '#c9312b', '#333333', '#333333'][i], 10);
    mark('uv', -3.7, 4.75, 1.4);
    // РЕМИЗ (аркатная обвязка)
    for (i = 0; i < 100; i++) { x = -3.3 + i * 6.6 / 99; [-0.45, 0.2].forEach(function (zz, kk) { var col = (i % 9 === 0) ? C.orange : (i % 5 === 0 ? C.gold : C.yarn); bar('harness', [x, 4.08, zz], [x * 0.97, 1.75, -0.42 + kk * 0.45], 0.012, 0.012, col); }); }
    mark('harness', -0.8, 2.9, -0.1);

    // КОРПУС СТАНКА: левый приводной корпус, зона ткачества, правый торец
    box('weave', 0, 0.7, -0.05, 4.7, 1.3, 1.9, C.white); box('weave', 0, 1.38, 0.55, 4.72, 0.08, 0.5, C.blue);
    box('m1', -3.35, 0.75, -0.05, 2.0, 1.45, 2.3, C.white); box('m1', -3.35, 1.5, -0.05, 2.04, 0.06, 2.34, C.gray);
    box('weave', 3.05, 0.75, -0.05, 1.4, 1.45, 2.3, C.white); box('weave', 3.05, 1.5, -0.05, 1.44, 0.06, 2.34, C.gray);
    for (i = 0; i < 4; i++) box('weave', -1.8 + i * 1.2, 0.75, 0.9, 1.1, 1.0, 0.04, C.cream);
    // рапиры: три уровня (верх, середина, низ) — направляющие ленты
    [1.52, 1.6, 1.68].forEach(function (yy) { bar('weave', [-2.35, yy, 0.18], [2.35, yy, 0.18], 0.05, 0.02, '#9aa7b3'); });
    mark('weave', 0.4, 1.68, 0.2);
    // БЕРДО и батан
    box('reed', 0, 1.62, 0.42, 4.6, 0.32, 0.05, '#c7ccd1'); for (i = 0; i < 60; i++) box('reed', -2.25 + i * 0.076, 1.62, 0.445, 0.01, 0.28, 0.01, C.gray);
    box('reed', 0, 1.42, 0.42, 4.7, 0.1, 0.18, C.dark);
    mark('reed', 1.6, 1.78, 0.44);
    // НОЖ ВОРСА — путь ножа (между полотнами у переднего края)
    for (i = 0; i < 22; i++) box('knife', -2.3 + i * 0.22, 1.12, 0.98, 0.13, 0.03, 0.03, '#e2ab42');
    box('knife', -2.45, 1.12, 0.98, 0.2, 0.16, 0.16, C.dark); cyl('knife', [-2.7, 1.1, 0.98], [-2.6, 1.1, 0.98], 0.12, C.gray, 14);
    mark('knife', 0.2, 1.15, 1.02);
    // СВЕТОВАЯ ЗАВЕСА: передатчик и приёмник по краям, луч над зоной прокладки утка
    [-2.45, 2.45].forEach(function (X) { box('curtain', X, 1.95, 0.45, 0.08, 0.5, 0.08, C.dark); });
    bar('curtain', [-2.4, 2.05, 0.45], [2.4, 2.05, 0.45], 0.015, 0.015, '#e74c3c');
    mark('curtain', 1.0, 2.08, 0.45);
    // ТРОСОВЫЙ ВЫКЛЮЧАТЕЛЬ: трос между главными рамами за ремизными рамками
    bar('rope', [-2.45, 1.9, -0.62], [2.45, 1.9, -0.62], 0.02, 0.02, '#f0c419');
    box('rope', -2.45, 1.9, -0.62, 0.12, 0.14, 0.12, C.dark);
    mark('rope', -1.2, 1.94, -0.62);
    // ИГОЛЬЧАТЫЕ ВАЛЫ (верх и низ) у переднего края
    cyl('needle', [-2.35, 1.3, 1.08], [2.35, 1.3, 1.08], 0.07, C.steel, 16); cyl('needle', [-2.35, 0.92, 1.08], [2.35, 0.92, 1.08], 0.07, C.steel, 16);
    mark('needle', -1.6, 1.32, 1.12);
    // ГЛАВНЫЙ ДВИГАТЕЛЬ (левый корпус)
    motor('m1', -3.1, 0.55, 0.95, 'z', 1, 0.28); mark('m1', -3.1, 0.55, 1.5);
    // ТОВАРНЫЙ РЕГУЛЯТОР M8, тормоз B2
    motor('takeup', -2.75, 0.95, 1.05, 'z', 1, 0.14); mark('takeup', -2.75, 0.95, 1.5);
    // ПОИСК ЗЕВА M7, муфты
    motor('shed', -2.6, 1.15, 0.25, 'z', 1, 0.15); cyl('shed', [-3.0, 1.15, 0.25], [-2.8, 1.15, 0.25], 0.18, C.dark, 16); mark('shed', -2.6, 1.2, 0.75);
    // СМАЗКА: двигатели M12L / M12R
    motor('lube', -2.2, 1.0, -0.9, 'x', 1, 0.1); motor('lube', 3.0, 1.0, -0.95, 'x', -1, 0.1); mark('lube', -2.0, 1.05, -0.9);
    // ПНЕВМОБЛОК (правый торец)
    box('pneu', 3.85, 1.0, -0.9, 0.12, 0.7, 0.55, '#50778c'); for (i = 0; i < 6; i++) box('pneu', 3.93, 0.75 + i * 0.09, -0.9, 0.04, 0.05, 0.4, '#e1b83a');
    mark('pneu', 3.95, 1.05, -0.9);
    // ВАЛЫ СКАЛА (задняя сторона станка)
    cyl('scale', [-2.35, 1.25, -1.15], [2.35, 1.25, -1.15], 0.08, C.steel, 18); cyl('scale', [-2.35, 1.75, -1.25], [2.35, 1.75, -1.25], 0.08, C.steel, 18);
    mark('scale', 1.8, 1.8, -1.25);

    // СТОЙКА НАВОЕВ: 8 навоев — слева/справа, низ/верх, натяжная (ближе) / прижимная (дальше)
    [-2.55, 0, 2.55].forEach(function (X) { [-3.35, -4.95].forEach(function (Z) { box('bstand', X, 1.55, Z, 0.18, 3.1, 0.18, C.steel); box('bstand', X, 0.07, Z, 0.4, 0.14, 0.4, C.gray); }); box('bstand', X, 3.05, -4.15, 0.18, 0.18, 1.8, C.steel); box('bstand', X, 0.35, -4.15, 0.18, 0.18, 1.8, C.steel); });
    mark('bstand', 0, 3.25, -4.15);
    var BEAM = { 1: [-1, 0.95, -3.35], 2: [-1, 0.95, -4.95], 3: [-1, 2.35, -3.35], 4: [-1, 2.35, -4.95], 5: [1, 0.95, -3.35], 6: [1, 0.95, -4.95], 7: [1, 2.35, -3.35], 8: [1, 2.35, -4.95] };
    Object.keys(BEAM).forEach(function (n) {
      var b = BEAM[n], sd = b[0], yy = b[1], zz = b[2], x0 = sd < 0 ? -2.42 : 0.13, x1 = sd < 0 ? -0.13 : 2.42, id = 'beam' + n;
      cyl(id, [x0, yy, zz], [x1, yy, zz], 0.42, (+n % 2) ? C.yarn : '#d6c9a2', 30);
      flange(id, x0, yy, zz, -1); flange(id, x1, yy, zz, 1); cyl(id, [x0 - 0.1, yy, zz], [x1 + 0.1, yy, zz], 0.08, C.gray, 12);
      motor(id, sd < 0 ? -2.62 : 2.62, yy, zz, 'x', sd, 0.15);
      mark(id, (x0 + x1) / 2, yy + 0.46, zz);
      // нити коренной основы — к валам скала
      for (var k = 0; k < 18; k++) { var xx = x0 + (x1 - x0) * k / 17; bar('warp', [xx, yy + 0.3, zz + 0.25], [xx, yy > 1.5 ? 1.8 : 1.3, -1.25], 0.01, 0.01, yy > 1.5 ? '#efe6c9' : '#c9b48b'); }
    });
    mark('warp', 1.6, 1.9, -2.3);
    // ШКАФЫ A27 (слева) и A29 (справа) на стойке навоев, пульты стоек — на дверях
    cabinetX('a27', -3.1, 1.1, -4.15, 0.5, 1.7, 1.0, -1); mark('a27', -3.45, 1.3, -4.15);
    cabinetX('a29', 3.1, 1.1, -4.15, 0.5, 1.7, 1.0, 1); mark('a29', 3.45, 1.3, -4.15);
    // ШПУЛЯРНИК (стойка бобин ZV) за стойкой навоев
    [-3.6, -1.8, 0, 1.8, 3.6].forEach(function (X) { [-7.0, -8.6].forEach(function (Z) { box('creel', X, 1.55, Z, 0.09, 3.1, 0.09, C.gray); }); });
    [0.25, 0.7, 1.15, 1.6, 2.05, 2.5, 2.95].forEach(function (yy) { [-7.0, -8.6].forEach(function (Z) { box('creel', 0, yy, Z, 7.3, 0.05, 0.09, C.dark); }); });
    for (var jj = 0; jj < 6; jj++) for (var kk2 = 0; kk2 < 15; kk2++) { x = -3.4 + kk2 * 0.48; y = 0.45 + jj * 0.45; [-7.15, -8.45].forEach(function (Z) { cyl('creel', [x, y, Z - 0.12], [x, y, Z + 0.12], 0.11, ['#c5a875', '#eee3cb', '#796c57', '#a98960', '#c9bc92'][(kk2 * 3 + jj) % 5], 10); }); }
    for (i = 0; i < 40; i++) { x = -3.4 + i * 0.175; bar('creel', [x, 3.05, -7.0], [x * 0.95, 4.0, -1.5], 0.008, 0.008, '#d1bb91'); }
    mark('creel', 0, 3.3, -7.8);

    // СТУПЕНЬКА ТКАЧА и короткая лестница (правый передний угол)
    box('step', 0, 0.5, 1.75, 8.6, 0.12, 0.9, C.steel); for (i = 0; i < 56; i++) box('step', -4.15 + i * 0.15, 0.565, 1.75, 0.02, 0.01, 0.82, C.gray);
    rail('step', [-4.3, 0.56, 2.2], [4.3, 0.56, 2.2], 0.7);
    stairs('step', 4.75, 2.9, 1.75, 0.02, 0.56, 0.7, 4);
    mark('step', -1.6, 0.75, 1.75);
    // ПАНЕЛЬ СИГНАЛЬНЫХ ЛАМП И КНОПКИ — пульты вдоль переднего края
    [-2.0, -0.8, 0.4, 1.6].forEach(function (X) { box('panel', X, 1.46, 1.02, 0.42, 0.14, 0.16, C.gray); for (var j = 0; j < 5; j++) cyl('panel', [X - 0.16 + j * 0.08, 1.54, 1.06], [X - 0.16 + j * 0.08, 1.56, 1.06], 0.025, ['#c9312b', '#e4c43a', '#2f5fb0', '#c9312b', '#3a8d57'][j], 10); });
    mark('panel', 0.4, 1.6, 1.06);
    // СИГНАЛЬНЫЕ КОЛОННЫ слева и справа
    [-2.45, 2.45].forEach(function (X) { box('columns', X, 1.55, 0.95, 0.12, 0.1, 0.12, C.dark); ['#3a9563', '#f2ba3d', '#cd4939', '#ffffff'].forEach(function (cc, j) { cyl('columns', [X, 1.6 + j * 0.1, 0.95], [X, 1.69 + j * 0.1, 0.95], 0.06, cc, 14); }); });
    mark('columns', 2.45, 2.05, 0.95);
    // ТЕРМИНАЛ HMI (правая сторона)
    var tilt = 0.55, u = [1, 0, 0], v = [0, Math.cos(tilt), -Math.sin(tilt)], n = [0, Math.sin(tilt), Math.cos(tilt)];
    box('hmi', 3.55, 0.75, 1.25, 0.5, 1.3, 0.5, C.white); obox('hmi', [3.55, 1.6, 1.33], [u, v, n], [0.85, 0.75, 0.12], C.cream); obox('hmi', add([3.55, 1.68, 1.27], mul(n, 0.08)), [u, v, n], [0.56, 0.34, 0.02], '#2f4f62');
    mark('hmi', 3.55, 1.85, 1.45);
    // ШКАФ A5 (слева спереди, отдельно) — главный выключатель на двери
    cabinet('a5', -4.9, 1.05, 2.75, 1.9, 2.1, 0.7, 1); box('a5', -4.25, 1.25, 3.13, 0.3, 0.3, 0.03, '#e1c339'); bar('a5', [-4.25, 1.22, 3.18], [-4.2, 1.33, 3.18], 0.07, 0.07, C.black);
    mark('a5', -4.9, 1.3, 3.15);
    // ШКАФ A30 (справа от станка)
    cabinetX('a30', 5.4, 1.05, -0.7, 0.65, 2.1, 0.75, 1); mark('a30', 5.75, 1.3, -0.7);
    // НАКОПИТЕЛИ И ТОРМОЗА УТКА (правая сторона, рядом с терминалом)
    box('feeders', 4.75, 0.95, 0.55, 0.85, 1.6, 0.85, C.light); for (i = 0; i < 4; i++) cyl('feeders', [4.4 + i * 0.22, 1.5, 0.98], [4.4 + i * 0.22, 1.5, 1.15], 0.07, C.blue, 12);
    mark('feeders', 4.75, 1.85, 0.75);

    // ОТВОД: верх (M2) и низ (M3), полотна, приёмная рама
    [-3.6, 3.6].forEach(function (X) { bar('del_up', [X, 3.45, 1.25], [X, 3.3, 2.6], 0.16, 0.18, C.blue); box('del_up', X, 3.25, 2.6, 0.26, 0.4, 0.42, C.gray); });
    box('del_up', 0, 3.42, 2.6, 7.4, 0.16, 0.36, C.blue); cyl('del_up', [-3.45, 3.3, 2.85], [3.45, 3.3, 2.85], 0.15, '#c1c7c5', 26);
    motor('del_up', 3.75, 3.3, 2.85, 'x', 1, 0.13); mark('del_up', 2.2, 3.5, 2.9);
    cyl('del_dn', [-3.45, 2.2, 2.45], [3.45, 2.2, 2.45], 0.14, '#c1c7c5', 26); [-3.6, 3.6].forEach(function (X) { box('del_dn', X, 1.15, 2.45, 0.14, 2.2, 0.14, C.steel); });
    motor('del_dn', 3.7, 2.2, 2.45, 'x', 1, 0.13); mark('del_dn', -2.2, 2.3, 2.45);
    sheet('carpet', -3.35, 3.35, [[3.15, 2.98], [2.7, 3.12], [1.8, 3.2], [0.85, 3.35], [0.32, 3.55]], '#c3b6a0');
    sheet('carpet', -3.35, 3.35, [[2.08, 2.58], [1.5, 2.75], [0.8, 2.85]], '#aaa392');
    for (i = 0; i < 10; i++) box('carpet', 0, 0.24 + i * 0.045, 4.55, 6.7, 0.045, 1.1, i % 2 ? '#c5bbac' : '#aea594');
    mark('carpet', 0.6, 1.9, 3.25);
    box('trolley', 0, 0.16, 4.55, 7.2, 0.12, 1.4, C.steel);
    [-3.55, 0, 3.55].forEach(function (X) { [3.9, 5.2].forEach(function (Z) { bar('trolley', [X, 0.18, Z], [X, 1.0, Z], 0.06, 0.06, C.steel); cyl('trolley', [X - 0.08, 0.11, Z], [X + 0.08, 0.11, Z], 0.12, C.black, 12); }); });
    [0.2, 0.6, 1.0].forEach(function (yy) { [3.9, 5.2].forEach(function (Z) { bar('trolley', [-3.55, yy, Z], [3.55, yy, Z], 0.05, 0.05, C.gray); }); });
    mark('trolley', 2.6, 0.8, 5.2);
    // ОСВЕЩЕНИЕ рабочей зоны
    [-2.4, -0.8, 0.8, 2.4].forEach(function (X) { box('light', X, 3.72, 0.7, 1.35, 0.07, 0.12, '#f8faff'); box('light', X, 3.78, 0.7, 1.45, 0.05, 0.14, C.gray); });
    mark('light', 0.8, 3.65, 0.7);
    // ВЕРТИКАЛЬНЫЕ РУКАВА (по фото)
    [5.0, 5.55].forEach(function (X) { cyl('ducts', [X, 0.05, 2.0], [X, 4.8, 2.0], 0.24, '#d5d2c7', 26); [0.25, 1.0, 4.6].forEach(function (yy) { cyl('ducts', [X, yy - 0.04, 2.0], [X, yy + 0.04, 2.0], 0.26, C.gray, 22); }); });
    mark('ducts', 5.28, 3.0, 2.0);
  }

  /* ---------- WebGL ---------- */
  var cv, gl, ctx2, prog, loc, BUF = {}, fbo, tex, depth, pw = 0, ph = 0, VP, raf = 0, last = 0, faces = [];
  function mmul(a, b) { var r = new Float32Array(16); for (var c = 0; c < 4; c++) for (var row = 0; row < 4; row++) { var s2 = 0; for (var k = 0; k < 4; k++) s2 += a[k * 4 + row] * b[c * 4 + k]; r[c * 4 + row] = s2; } return r; }
  function lookAt(e, t, up) { var z = norm(sub(e, t)), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); }
  function persp(f, a, n, fa) { var s2 = 1 / Math.tan(f / 2); return new Float32Array([s2 / a, 0, 0, 0, 0, s2, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]); }
  function orth(w, h, n, f) { return new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]); }
  function project(p) { var a = VP, r = [0, 0, 0, 0]; for (var j = 0; j < 4; j++) r[j] = a[j] * p[0] + a[4 + j] * p[1] + a[8 + j] * p[2] + a[12 + j]; if (r[3] <= 0) return null; return { x: (r[0] / r[3] + 1) * cv.clientWidth / 2, y: (1 - r[1] / r[3]) * cv.clientHeight / 2, z: r[2] / r[3] }; }
  function glInit() {
    BUF = {};
    try { gl = cv.getContext('webgl', { antialias: true }) || cv.getContext('experimental-webgl'); } catch (e) { gl = null; }
    if (!gl) { ctx2 = cv.getContext('2d'); Object.keys(G).forEach(function (k) { BUF[k] = { data: new Float32Array(G[k]), count: G[k].length / 9 }; }); return; }
    var vs = 'attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;uniform mat4 uVP;varying vec3 vN;varying vec3 vC;void main(){vN=aN;vC=aC;gl_Position=uVP*vec4(aP,1.0);}';
    var fs = 'precision mediump float;varying vec3 vN;varying vec3 vC;uniform vec3 uId;uniform float uPick;uniform float uSel;uniform float uDim;void main(){if(uPick>0.5){gl_FragColor=vec4(uId,1.0);return;}vec3 n=normalize(vN);float d=0.6+0.4*abs(dot(n,normalize(vec3(-0.4,0.8,0.6))));float s=0.86+0.14*max(n.y,0.0);vec3 c=vC*d*s;if(uSel>0.5)c=mix(c,vec3(1.0,0.66,0.1),0.6);if(uDim>0.5)c=mix(c,vec3(0.93,0.95,0.97),0.72);gl_FragColor=vec4(c,1.0);}';
    function sh(t, src) { var s2 = gl.createShader(t); gl.shaderSource(s2, src); gl.compileShader(s2); if (!gl.getShaderParameter(s2, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s2)); return s2; }
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
    loc = { p: gl.getAttribLocation(prog, 'aP'), n: gl.getAttribLocation(prog, 'aN'), c: gl.getAttribLocation(prog, 'aC'), vp: gl.getUniformLocation(prog, 'uVP'), pick: gl.getUniformLocation(prog, 'uPick'), id: gl.getUniformLocation(prog, 'uId'), sel: gl.getUniformLocation(prog, 'uSel'), dim: gl.getUniformLocation(prog, 'uDim') };
    Object.keys(G).forEach(function (k) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(G[k]), gl.STATIC_DRAW); BUF[k] = { b: b, count: G[k].length / 9 }; });
    gl.enable(gl.DEPTH_TEST); fbo = gl.createFramebuffer(); tex = gl.createTexture(); depth = gl.createRenderbuffer(); pw = ph = 0;
  }
  function visible(k) {
    k = +k; if (!k) return true; var p = BYNUM[k]; if (!p) return false;
    if (p.id === 'creel' && !ST.creel) return false;
    if (!ST.vis[p.c]) return false;
    if (ST.isolate && ST.sel && p.id !== ST.sel) return false;
    return true;
  }
  function dimmed(k) { k = +k; if (!k || !ST.sel || ST.isolate) return false; var p = BYNUM[k]; return !!(p && p.id !== ST.sel && ST.focusDim); }
  function resize() {
    var dpr = Math.min(g.devicePixelRatio || 1, 2), w = Math.max(1, Math.floor(cv.clientWidth * dpr)), h = Math.max(1, Math.floor(cv.clientHeight * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    if (!gl || (w === pw && h === ph)) return;
    pw = w; ph = h;
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  // 1.72.0: станок целиком помещается и на узком экране телефона, и на планшете / в альбомном положении
  function fitDist() { var a = cv && cv.clientHeight ? cv.clientWidth / cv.clientHeight : 0.7; return Math.max(15.5, Math.min(34, 19.5 / a)); }
  function camera() {
    if (!ST.dist) ST.dist = fitDist();
    var e = add(ST.target, [ST.dist * Math.cos(ST.el) * Math.sin(ST.az), ST.dist * Math.sin(ST.el), ST.dist * Math.cos(ST.el) * Math.cos(ST.az)]);
    var asp = cv.width / cv.height, pr = ST.ortho ? orth(ST.dist * 0.34 * asp, ST.dist * 0.34, 0.1, 120) : persp(0.75, asp, 0.2, 120);
    VP = mmul(pr, lookAt(e, ST.target, [0, 1, 0]));
  }
  function draw(pick) {
    if (!cv || !document.body.contains(cv)) return;
    resize(); camera();
    if (!gl) { draw2d(pick); return; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, pick ? fbo : null); gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog); gl.uniformMatrix4fv(loc.vp, false, VP); gl.uniform1f(loc.pick, pick ? 1 : 0);
    Object.keys(BUF).forEach(function (k) {
      if (!visible(k)) return; var m = BUF[k];
      gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
      [[loc.p, 0], [loc.n, 12], [loc.c, 24]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], 3, gl.FLOAT, false, 36, a[1]); });
      gl.uniform3f(loc.id, (+k) / 255, 0, 0); gl.uniform1f(loc.sel, BYNUM[+k] && BYNUM[+k].id === ST.sel ? 1 : 0); gl.uniform1f(loc.dim, dimmed(k) ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, m.count);
    });
    // 1.72.0: «рентген» — выбранный узел просвечивает сквозь детали, которые его закрывают (кожухи, полотно, рама)
    var sk = !pick && ST.sel && BYID[ST.sel] && BYID[ST.sel].num, sm = sk && BUF[sk];
    if (sm && visible(sk)) {
      gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 0.55); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); gl.depthFunc(gl.GREATER); gl.depthMask(false);
      gl.bindBuffer(gl.ARRAY_BUFFER, sm.b);
      [[loc.p, 0], [loc.n, 12], [loc.c, 24]].forEach(function (a) { gl.vertexAttribPointer(a[0], 3, gl.FLOAT, false, 36, a[1]); });
      gl.uniform1f(loc.sel, 1); gl.uniform1f(loc.dim, 0); gl.drawArrays(gl.TRIANGLES, 0, sm.count);
      gl.disable(gl.BLEND); gl.depthFunc(gl.LESS); gl.depthMask(true);
    }
    if (!pick) hud();
  }
  function draw2d(pick) {
    var W = cv.width, H = cv.height, m = VP, L = norm([-0.4, 0.8, 0.6]); faces = [];
    Object.keys(BUF).forEach(function (k) {
      if (!visible(k)) return; var d = BUF[k].data, sel = BYNUM[+k] && BYNUM[+k].id === ST.sel, dm = dimmed(k);
      for (var i = 0; i < d.length; i += 27) {
        var pts = [], zz = 0, ok = true;
        for (var j = 0; j < 3; j++) { var q = i + j * 9, x = d[q], y = d[q + 1], z = d[q + 2], w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w < 0.03) { ok = false; break; } pts.push(((m[0] * x + m[4] * y + m[8] * z + m[12]) / w + 1) * W / 2, (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * H / 2); zz += (m[2] * x + m[6] * y + m[10] * z + m[14]) / w; }
        if (!ok) continue;
        var sh = (0.6 + 0.4 * Math.abs(d[i + 3] * L[0] + d[i + 4] * L[1] + d[i + 5] * L[2])) * (0.86 + 0.14 * Math.max(d[i + 4], 0)), c = [d[i + 6] * sh, d[i + 7] * sh, d[i + 8] * sh];
        if (sel) c = [c[0] * 0.4 + 0.6, c[1] * 0.4 + 0.4, c[2] * 0.4 + 0.06]; else if (dm) c = [c[0] * 0.28 + 0.67, c[1] * 0.28 + 0.68, c[2] * 0.28 + 0.7];
        faces.push({ p: pts, z: zz / 3, k: +k, col: 'rgb(' + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v * 255))); }).join(',') + ')' });
      }
    });
    faces.sort(function (a, b) { return b.z - a.z; });
    if (pick) return;
    ctx2.clearRect(0, 0, W, H);
    faces.forEach(function (f) { var p = f.p; ctx2.fillStyle = f.col; ctx2.beginPath(); ctx2.moveTo(p[0], p[1]); ctx2.lineTo(p[2], p[3]); ctx2.lineTo(p[4], p[5]); ctx2.closePath(); ctx2.fill(); });
    hud();
  }
  function pickAt(cx, cy) {
    var r = cv.getBoundingClientRect(), k = 0;
    if (!gl) {
      draw(true); var X = (cx - r.left) * cv.width / r.width, Y = (cy - r.top) * cv.height / r.height;
      for (var i = faces.length - 1; i >= 0; i--) { var p = faces[i].p, a = (X - p[2]) * (p[1] - p[3]) - (p[0] - p[2]) * (Y - p[3]), b = (X - p[4]) * (p[3] - p[5]) - (p[2] - p[4]) * (Y - p[5]), c = (X - p[0]) * (p[5] - p[1]) - (p[4] - p[0]) * (Y - p[1]); if ((a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0)) { k = faces[i].k; break; } }
    } else {
      draw(true); var px = new Uint8Array(4), xx = Math.floor((cx - r.left) * cv.width / r.width), yy = cv.height - 1 - Math.floor((cy - r.top) * cv.height / r.height);
      gl.readPixels(Math.max(0, Math.min(cv.width - 1, xx)), Math.max(0, Math.min(cv.height - 1, yy)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null); k = px[0];
    }
    select(BYNUM[k] ? BYNUM[k].id : null, true);
  }
  function req() { if (raf) return; raf = (g.requestAnimationFrame || function (f) { return setTimeout(function () { f(Date.now()); }, 16); })(function (t) { raf = 0; if (ST.auto) { ST.az += Math.min(40, t - (last || t)) * 0.00028; } last = t; try { draw(false); } catch (e) { err(e); } if (ST.auto && cv && document.body.contains(cv)) req(); }); }
  A.redraw = req;
  function err(e) { var b = document.getElementById('at-err'); if (b) { b.style.display = 'block'; b.textContent = 'Ошибка 3D: ' + (e && e.message || e) + '. Справочник узлов работает.'; } ST.auto = false; }

  /* ---------- метки и HUD ---------- */
  function hud() {
    var box2 = document.getElementById('at-marks'); if (!box2) return;
    [].forEach.call(box2.children, function (b) {
      var p = BYID[b.getAttribute('data-id')], c = p && CEN[p.id], pr = c && project(c);
      var on = p && (ST.labels || p.id === ST.sel) && visible(p.num) && pr && pr.z > -1 && pr.z < 1 && pr.x > 4 && pr.x < cv.clientWidth - 4 && pr.y > 4 && pr.y < cv.clientHeight - 4;
      b.style.display = on ? '' : 'none'; if (on) { b.style.left = pr.x + 'px'; b.style.top = pr.y + 'px'; b.classList.toggle('sel', p.id === ST.sel); }
    });
    var az = document.getElementById('at-az'); if (az) az.textContent = Math.round(((ST.az * 180 / Math.PI) % 360 + 360) % 360) + '°';
  }

  /* ---------- документы ---------- */
  function mechDoc() {
    var ds = (S.docs || []).filter(function (d) { return d.status === 'ready' && d.kind !== 'image' && /rci/i.test(d.name || '') && /механ|mech|0000043700/i.test(d.name || '') && !/rce|hmi|crp|crx|электросхем|schem/i.test(d.name || ''); });
    if (!ds.length) ds = (S.docs || []).filter(function (d) { return d.status === 'ready' && d.kind !== 'image' && /rci/i.test(d.name || '') && /руковод|manual|эксплуатац/i.test(d.name || '') && !/rce|hmi|crp|crx|электросхем|schem|оператор/i.test(d.name || '') && d.pages >= 100 && d.pages <= 106; });
    function sc(d) { var n = d.name || ''; return (/ru\b|_ru|рус|[а-я]{4}/i.test(n) ? 2 : 0) + (/1\.3/.test(n) ? 1 : 0); }
    ds.sort(function (a, b) { return sc(b) - sc(a); });
    return ds[0] || null;
  }
  function refLabel(r) {
    var sh = D().sheets;
    if (r[0] === 'm') return '📘 Руководство RCi (механика) — стр. ' + r[1] + ' · ' + r[2];
    if (r[0] === 'c') return '📘 Руководство RCi v1.2 — обложка · ' + r[2];
    if (r[0] === 's') return '⚡ Схема RCi02 — лист ' + r[1] + (sh[r[1]] ? ' · ' + sh[r[1]][1] : '') + (sh[r[1]] ? ' (стр. PDF ' + sh[r[1]][0] + ')' : '');
    if (r[0] === 'j') return '⚡ Схема жаккарда MJC — ' + r[2] + ' (стр. PDF ' + r[1] + ')';
    return r[2];
  }
  A.openRef = function (r, hl) {
    var W = RC.Where;
    if (r[0] === 's') { var sh = D().sheets[r[1]]; if (!sh) return; if (W && W.openPdf) W.openPdf(sh[0], r[1], 'rci02', hl || ''); return; }
    if (r[0] === 'j') { if (W && W.openPdf) W.openPdf(r[1], r[2].split(' ')[0], 'mjc', hl || ''); return; }
    var d = mechDoc();
    if (!d) { RC.toast('Руководство по эксплуатации RCi (механика) не загружено в «Документы». Добавьте PDF «RCi — Руководство по эксплуатации (механика)».', 4500); return; }
    var page = r[0] === 'c' ? 1 : r[1] + 7;
    if (r[0] === 'c' && /1\.3/.test(d.name || '')) RC.toast('Обложка с описанием «двухрапирный, лицом к лицу» — в версии 1.2 руководства', 3500);
    RC.toast('📘 ' + d.name + ' — стр. PDF ' + page + (r[0] === 'm' ? ' (печатная ' + r[1] + ')' : ''), 3000);
    RC.openPage(d.id, page, []);
  };

  /* ---------- поиск по атласу ---------- */
  function low(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  function hay(p) { return p._h || (p._h = low([p.n, p.t, p.d, (p.z || []).join(' '), D().cats[p.c] ? D().cats[p.c][0] : ''].join(' '))); }
  var STOPW = /^(не|ни|на|по|из|за|до|от|во|со|об|и|или|где|как|что|это|для|при|нет|есть|почему|когда|какой|какая|какие|находится|стоит|работает|включается|выключается|включить|станок|станка|станке|станок[а-я]*|ошибка|ошибки|проблема|горит|пишет)$/;
  A.find = function (q, max, min) {
    init(); q = low(q).trim(); if (!q) return [];
    var ex = RC.Exact && RC.Exact.on && RC.Exact.on();
    var words = q.split(/[\s,;]+/).filter(function (w) { return w.length >= 2 || /^\d$/.test(w); }); if (!words.length || words.every(function (w) { return /^\d$/.test(w); })) return [];
    // 1.72.0: служебные слова («не», «на», «включается»…) не считаются совпадением; короткие буквенные — только целым словом
    if (!ex) { words = words.filter(function (w) { return !STOPW.test(w); }); if (!words.length) return []; }
    var out = [];
    PARTS.forEach(function (p) {
      var h = hay(p), nm = low(p.n + ' ' + p.t), zs = (p.z || []).map(low), sc = 0, all = true;
      if (ex && RC.Exact.test) { if (RC.Exact.test(p.n + ' ' + p.t + ' ' + p.d + ' ' + (p.z || []).join(' '), q)) sc = 10; else return; }
      else words.forEach(function (w) {
        var wz = w.replace(/^[+\-=]+/, '');
        if (/^\d$/.test(w)) { if (new RegExp('(^|\\D)' + w + '(\\D|$)').test(low(p.n))) sc += 6; else all = false; }
        else if (zs.indexOf(wz) >= 0) sc += 12;
        else if (w.length < 3 ? new RegExp('(^|[^a-zа-я0-9])' + w.replace(/[^a-zа-я0-9]/g, '') + '([^a-zа-я0-9]|$)').test(nm) : nm.indexOf(w) >= 0) sc += 5;
        else if (w.length >= 4 && nm.indexOf(w.slice(0, Math.max(4, w.length - 2))) >= 0) sc += 3;
        else if (h.indexOf(w) >= 0) sc += 1;
        else all = false;
      });
      if (sc && (all || sc >= 5) && sc >= (min || 1)) out.push({ p: p, s: sc });
    });
    out.sort(function (a, b) { return b.s - a.s; });
    return out.slice(0, max || 8).map(function (x) { return x.p; });
  };
  A.blockHtml = function (q, opt) {
    if (!q || !RC.ATLAS) return '';
    var f = A.find(q, 6, 3); if (!f.length) return '';
    return '<div class="card bblk"><div class="row" style="justify-content:space-between;align-items:center"><b>🧊 ' + esc((opt && opt.title) || 'В 3D-атласе RCi02') + ': ' + f.length + '</b><button class="small" data-atl="' + esc(f[0].id) + '">Открыть атлас →</button></div><div class="mp-found">' +
      f.map(function (p) { return '<button class="chipbtn" data-atl="' + esc(p.id) + '">' + esc(p.n) + '</button>'; }).join('') + '</div></div>';
  };
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-atl]'); if (!t) return; e.stopPropagation(); A.open(t.getAttribute('data-atl')); }, true);
  A.open = function (id) { init(); ST.sel = BYID[id] ? id : null; ST.pendingFocus = !!ST.sel; ST.q = ''; ST.cat = 'all'; if (ST.sel) ST.vis[BYID[id].c] = true; RC.go('atlas'); };

  /* ---------- интерфейс ---------- */
  function select(id, fromModel) {
    ST.sel = id; if (id && BYID[id]) { ST.vis[BYID[id].c] = true; if (id === 'creel') ST.creel = true; }
    if (!id) ST.isolate = false;
    renderCard(); renderList(); req();
  }
  A.select = select;
  function focusSel() { var c = ST.sel && CEN[ST.sel]; if (!c) return; ST.target = c.slice(); ST.dist = 7.5; ST.auto = false; req(); }
  function renderTip() {
    var t = document.getElementById('at-tip'); if (!t) return; var p = ST.sel && BYID[ST.sel];
    if (!p) { t.style.display = 'none'; return; }
    t.style.display = ''; t.innerHTML = '<b>' + p.num + '. ' + esc(p.n) + '</b> <button class="small" id="at-more">Подробнее ↓</button>';
    t.querySelector('#at-more').onclick = function () { var c = document.getElementById('at-card'); if (c) try { c.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { } };
  }
  function renderCard() {
    renderTip();
    var el = document.getElementById('at-card'); if (!el) return;
    var p = ST.sel && BYID[ST.sel];
    if (!p) { el.innerHTML = '<b>Выберите узел</b><div class="small muted" style="margin-top:4px">Поверните модель пальцем и нажмите на узел — или выберите его в списке ниже. Здесь появятся описание по документам и кнопки, открывающие нужный лист.</div>'; return; }
    var cat = D().cats[p.c] || ['', '#888'];
    var h = '<div class="row" style="align-items:flex-start;gap:8px"><span class="at-num" style="background:' + cat[1] + '">' + p.num + '</span><div style="flex:1;min-width:0"><div style="font-size:17px"><b>' + esc(p.n) + '</b></div><div class="small muted">' + esc(cat[0]) + '</div></div></div>';
    h += '<div class="at-desc">' + esc(p.d).replace(/\n/g, '<br>') + '</div>';
    if (p.z && p.z.length) h += '<div class="small" style="margin-top:6px"><b>Обозначения:</b> ' + p.z.map(function (z) { return '<button class="chipbtn small" data-atz="' + esc(z) + '">' + esc(z) + '</button>'; }).join(' ') + '</div>';
    if (p.r && p.r.length) {
      h += '<div style="margin-top:8px"><b>Где подробнее (открыть лист):</b></div><div class="at-refs">' + p.r.map(function (r, i) { return '<button data-atr="' + i + '">' + esc(refLabel(r)) + '</button>'; }).join('') + '</div>';
    } else h += '<div class="small muted" style="margin-top:6px">В документах этот элемент отдельно не описан.</div>';
    if (p.ph && p.ph.length) h += '<div style="margin-top:8px"><b>На фото:</b></div><div class="row wrap" style="gap:6px">' + p.ph.map(function (k) { return '<img class="at-thumb" data-atp="' + esc(k) + '" src="img/atlas/' + esc(k) + '.jpg" alt="">'; }).join('') + '</div>';
    h += '<div class="row wrap" style="margin-top:10px;gap:6px"><button id="at-focus">🔍 Приблизить</button><button id="at-iso">' + (ST.isolate ? '👁 Показать весь станок' : '🎯 Только этот узел') + '</button><button id="at-clr">✕ Снять выбор</button>' + (RC.Share && RC.Share.btn ? RC.Share.btn(function () { return { title: 'Атлас RCi02: ' + p.n, items: [{ k: 'note', h: p.n, text: p.d + (p.z && p.z.length ? '\nОбозначения: ' + p.z.join(', ') : '') + (p.r && p.r.length ? '\nИсточники: ' + p.r.map(refLabel).join('; ') : ''), md: false }] }; }) : '') + '</div>';
    el.innerHTML = h;
    el.querySelector('#at-focus').onclick = focusSel;
    el.querySelector('#at-iso').onclick = function () { ST.isolate = !ST.isolate; renderCard(); req(); };
    el.querySelector('#at-clr').onclick = function () { select(null); };
    [].forEach.call(el.querySelectorAll('[data-atr]'), function (b) { b.onclick = function () { A.openRef(p.r[+b.getAttribute('data-atr')], p.z && p.z[0]); }; });
    [].forEach.call(el.querySelectorAll('[data-atz]'), function (b) { b.onclick = function () { zoneMenu(b.getAttribute('data-atz')); }; });
    [].forEach.call(el.querySelectorAll('[data-atp]'), function (b) { b.onclick = function () { photo(b.getAttribute('data-atp')); }; });
  }
  function zoneMenu(z) {
    var W = RC.Where, hits = W && W.find ? W.find(z).filter(function (it) { return it && (it.i === z || String(it.i || '').replace(/^[+\-=].*?-/, '') === z); }) : [];
    var m = RC.modal('<h3 style="margin:0 0 8px">' + esc(z) + '</h3><div class="row wrap" style="gap:6px">' + (hits.length ? '<button id="az-w">📍 Открыть в «Где что»</button>' : '') + '<button id="az-s">🔍 Найти «' + esc(z) + '» в документах</button><span class="sp"></span><button id="az-x">Закрыть</button></div>');
    var w = m.querySelector('#az-w'); if (w) w.onclick = function () { RC.closeModal(); var it = hits[0]; if (W.openAny) W.openAny(it.t || 'e', it.id); };
    m.querySelector('#az-s').onclick = function () { RC.closeModal(); RC.searchFor(z); };
    m.querySelector('#az-x').onclick = RC.closeModal;
  }
  function photo(k) {
    var L = D().photos, i = 0; L.forEach(function (x, j) { if (x[0] === k) i = j; });
    function show() { var x = L[i]; RC.modal('<div style="text-align:center"><img src="img/atlas/' + esc(x[0]) + '.jpg" style="max-width:100%;max-height:70vh;border-radius:8px" alt=""><div class="small" style="margin:6px 0">' + esc(x[1]) + '</div><div class="row" style="justify-content:center;gap:8px"><button id="ap-p">‹</button><button id="ap-x">Закрыть</button><button id="ap-n">›</button></div></div>'); document.getElementById('ap-p').onclick = function () { i = (i + L.length - 1) % L.length; RC.closeModal(); show(); }; document.getElementById('ap-n').onclick = function () { i = (i + 1) % L.length; RC.closeModal(); show(); }; document.getElementById('ap-x').onclick = RC.closeModal; }
    show();
  }
  function renderList() {
    var el = document.getElementById('at-list'); if (!el) return;
    var q = low(ST.q).trim(), L = q ? A.find(q, 60) : PARTS.filter(function (p) { return ST.cat === 'all' || p.c === ST.cat; });
    if (q && ST.cat !== 'all') L = L.filter(function (p) { return p.c === ST.cat; });
    var cnt = document.getElementById('at-cnt'); if (cnt) cnt.textContent = L.length + ' из ' + PARTS.length;
    el.innerHTML = L.length ? L.map(function (p) { var c = D().cats[p.c] || ['', '#888']; return '<button class="at-item' + (p.id === ST.sel ? ' sel' : '') + '" data-ati="' + esc(p.id) + '"><span class="at-num" style="background:' + c[1] + '">' + p.num + '</span><span>' + esc(p.n) + '<small>' + esc(c[0]) + (p.z && p.z.length ? ' · ' + esc(p.z.slice(0, 4).join(', ')) : '') + '</small></span></button>'; }).join('') : '<div class="small muted" style="padding:8px">Ничего не найдено</div>';
    [].forEach.call(el.querySelectorAll('[data-ati]'), function (b) { b.onclick = function () { select(b.getAttribute('data-ati')); focusSel(); var c = document.getElementById('at-stage'); if (c && c.scrollIntoView) try { c.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { } }; });
  }
  var VIEWS = { iso: [0.85, 0.36], front: [0, 0.14], rear: [Math.PI, 0.18], left: [-Math.PI / 2, 0.18], right: [Math.PI / 2, 0.18], top: [0.0001, 1.56] };
  function setView(k) { var v = VIEWS[k]; ST.az = v[0]; ST.el = v[1]; ST.target = [0, 1.2, -1.4]; ST.dist = fitDist(); ST.auto = false; req(); }

  RC.tabs = RC.tabs || {};
  RC.tabs.atlas = function (view) {
    init();
    var cats = D().cats;
    var h = '<div class="card" style="padding:8px 10px"><div class="row wrap" style="align-items:center;gap:6px"><b style="flex:1">🧊 ' + esc(D().title) + ' — 3D-атлас, обзор 360°</b><span class="small muted">' + PARTS.length + ' узлов</span></div>' +
      '<details class="small muted"><summary>Откуда данные и насколько точна модель</summary>Описания и обозначения — только из документов: руководство RCi (механика) 0000043700, электросхема RCi02 97-451736, схема жаккарда MJCxx-530. Геометрия модели — упрощённая компоновка по листу =01+MV/3 (вид сверху) и фото станков; размеры не масштабные.</details></div>' +
      '<div class="at-view card" style="padding:0;overflow:hidden"><div class="at-bar at-views">' +
      '<button data-atv="iso" class="small">3/4</button><button data-atv="front" class="small">Со стороны ткача</button><button data-atv="rear" class="small">Сзади</button><button data-atv="left" class="small">Слева</button><button data-atv="right" class="small">Справа</button><button data-atv="top" class="small">Сверху</button>' +
      '<button id="at-spin" class="small">⟳ Вращать</button></div>' +
      '<div class="at-stage" id="at-stage"><canvas id="at-cv" aria-label="3D-модель станка RCi02: проведите пальцем для поворота, нажмите на узел"></canvas><div id="at-marks"></div>' +
      '<div class="at-hud"><span id="at-az"></span></div><div id="at-tip" class="at-tip" style="display:none"></div><div class="at-zoom"><button id="at-zi">+</button><button id="at-zo">−</button><button id="at-rs" title="Сброс вида">⟲</button></div><div id="at-err" class="warnbox" style="display:none;position:absolute;left:8px;right:8px;top:8px"></div></div>' +
      '<div class="row wrap at-bar" style="gap:8px;padding:6px 8px;align-items:center"><label class="small"><input type="checkbox" id="at-lb"' + (ST.labels ? ' checked' : '') + '> Номера узлов</label><label class="small"><input type="checkbox" id="at-cr"' + (ST.creel ? ' checked' : '') + '> Шпулярник</label><label class="small"><input type="checkbox" id="at-or"' + (ST.ortho ? ' checked' : '') + '> Без перспективы</label><label class="small"><input type="checkbox" id="at-fd"' + (ST.focusDim ? ' checked' : '') + '> Приглушать остальное</label></div>' +
      '<div class="at-legend">' + Object.keys(cats).map(function (k) { return '<label class="small"><input type="checkbox" data-atc="' + k + '"' + (ST.vis[k] ? ' checked' : '') + '><i style="background:' + cats[k][1] + '"></i>' + esc(cats[k][0]) + '</label>'; }).join('') + '</div></div>' +
      '<div class="card" id="at-card"></div>' +
      '<div class="card"><div class="row wrap" style="gap:6px;align-items:center"><input type="search" id="at-q" placeholder="Найти узел: навой, нож, A5, S195…" style="flex:1;min-width:160px" value="' + esc(ST.q) + '"><select id="at-cat"><option value="all">Все группы</option>' + Object.keys(cats).map(function (k) { return '<option value="' + k + '"' + (ST.cat === k ? ' selected' : '') + '>' + esc(cats[k][0]) + '</option>'; }).join('') + '</select><span class="small muted" id="at-cnt"></span></div><div id="at-list" class="at-list"></div></div>' +
      '<div class="card"><b>Фото станков для сверки</b><div class="row wrap" style="gap:6px;margin-top:6px">' + D().photos.map(function (x) { return '<img class="at-thumb" data-atp="' + esc(x[0]) + '" src="img/atlas/' + esc(x[0]) + '.jpg" alt="" title="' + esc(x[1]) + '">'; }).join('') + '</div></div>';
    view.innerHTML = h;
    cv = view.querySelector('#at-cv'); gl = null; ctx2 = null;
    var mk = view.querySelector('#at-marks');
    mk.innerHTML = PARTS.map(function (p) { var c = D().cats[p.c] || ['', '#888']; return '<button class="at-mark" data-id="' + esc(p.id) + '" style="background:' + c[1] + '" title="' + esc(p.n) + '">' + p.num + '</button>'; }).join('');
    [].forEach.call(mk.children, function (b) { b.onclick = function (e) { e.stopPropagation(); select(b.getAttribute('data-id'), true); }; });
    try { build(); glInit(); } catch (e) { err(e); }
    renderCard(); renderList();
    [].forEach.call(view.querySelectorAll('[data-atv]'), function (b) { b.onclick = function () { setView(b.getAttribute('data-atv')); }; });
    view.querySelector('#at-spin').onclick = function () { ST.auto = !ST.auto; this.classList.toggle('on', ST.auto); req(); };
    view.querySelector('#at-zi').onclick = function () { ST.dist = Math.max(3, ST.dist * 0.8); req(); };
    view.querySelector('#at-zo').onclick = function () { ST.dist = Math.min(55, ST.dist * 1.25); req(); };
    view.querySelector('#at-rs').onclick = function () { ST.isolate = false; setView('iso'); renderCard(); };
    view.querySelector('#at-lb').onchange = function () { ST.labels = this.checked; req(); };
    view.querySelector('#at-cr').onchange = function () { ST.creel = this.checked; req(); };
    view.querySelector('#at-or').onchange = function () { ST.ortho = this.checked; req(); };
    view.querySelector('#at-fd').onchange = function () { ST.focusDim = this.checked; req(); };
    [].forEach.call(view.querySelectorAll('[data-atc]'), function (b) { b.onchange = function () { ST.vis[b.getAttribute('data-atc')] = b.checked; req(); }; });
    var qi = view.querySelector('#at-q'); qi.oninput = function () { ST.q = qi.value; renderList(); };
    view.querySelector('#at-cat').onchange = function () { ST.cat = this.value; renderList(); };
    [].forEach.call(view.querySelectorAll('.card [data-atp]'), function (b) { b.onclick = function () { photo(b.getAttribute('data-atp')); }; });
    // жесты: один палец — вращение, два — масштаб и сдвиг; короткое касание — выбор узла
    var drag = null, pts = {}, pinch = 0, mid = null;
    function np() { return Object.keys(pts).length; }
    cv.addEventListener('pointerdown', function (e) { try { cv.setPointerCapture(e.pointerId); } catch (x) { } pts[e.pointerId] = [e.clientX, e.clientY]; if (np() === 2) { var q = Object.keys(pts).map(function (k) { return pts[k]; }); pinch = Math.sqrt(Math.pow(q[0][0] - q[1][0], 2) + Math.pow(q[0][1] - q[1][1], 2)); mid = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2]; drag = null; return; } drag = { sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, mv: false, pan: e.shiftKey || e.button === 2 }; ST.auto = false; });
    cv.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return; pts[e.pointerId] = [e.clientX, e.clientY];
      if (np() === 2) { var q = Object.keys(pts).map(function (k) { return pts[k]; }), d = Math.sqrt(Math.pow(q[0][0] - q[1][0], 2) + Math.pow(q[0][1] - q[1][1], 2)), m2 = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2]; if (pinch > 0) ST.dist = Math.max(3, Math.min(55, ST.dist * pinch / d)); if (mid) panBy(m2[0] - mid[0], m2[1] - mid[1]); pinch = d; mid = m2; req(); return; }
      if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6) drag.mv = true;
      if (drag.pan) panBy(dx, dy); else { ST.az -= dx * 0.008; ST.el = Math.max(-0.3, Math.min(1.56, ST.el + dy * 0.007)); }
      req(); e.preventDefault();
    });
    function panBy(dx, dy) { var r = [Math.cos(ST.az), 0, -Math.sin(ST.az)], up = norm(cross(norm([Math.sin(ST.az), 0, Math.cos(ST.az)]), r)); ST.target = add(ST.target, add(mul(r, -dx * ST.dist * 0.0013), mul(up, dy * ST.dist * 0.0013))); }
    function up(e) { var was = np(); delete pts[e.pointerId]; if (drag && !drag.mv && !drag.pan && was === 1) pickAt(e.clientX, e.clientY); drag = null; if (np() < 2) { pinch = 0; mid = null; } req(); }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function (e) { delete pts[e.pointerId]; drag = null; pinch = 0; mid = null; });
    cv.addEventListener('wheel', function (e) { e.preventDefault(); ST.dist = Math.max(3, Math.min(55, ST.dist * Math.exp(e.deltaY * 0.0012))); req(); }, { passive: false });
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    if (g.ResizeObserver) { try { new g.ResizeObserver(req).observe(cv); } catch (e) { } } else g.addEventListener('resize', req);
    if (ST.pendingFocus) { ST.pendingFocus = false; setTimeout(focusSel, 30); }
    req();
  };
  A.state = function () { return ST; };
  A.parts = function () { init(); return PARTS; };
  A.centers = function () { return CEN; };
})(window);
