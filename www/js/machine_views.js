/* Вкладка «Станок»: схемы (SVG) и законы движения. Все формы кривых — ПРИБЛИЖЁННЫЕ (условно); опорные углы цикла — по диаграмме OP стр. 26 и CRP. */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var V = RC.MachV = { views: {} };
  var R = {};

  /* ---------- вспомогательные ---------- */
  function $(id) { var e = R[id]; if (!e) { e = document.getElementById(id); if (e) R[id] = e; } return e; }
  V.reset = function () { R = {}; };
  function f1(x) { return Math.round(x * 10) / 10; }
  function A(id, n, v) { var e = $(id); if (e) e.setAttribute(n, v); }
  function TR(id, x, y, r) { var e = $(id); if (e) e.setAttribute('transform', 'translate(' + f1(x) + ' ' + f1(y) + ')' + (r ? ' rotate(' + f1(r) + ')' : '')); }
  function OP(id, v) { var e = $(id); if (e) e.setAttribute('opacity', f1(v * 100) / 100); }
  function TX(id, t) { var e = $(id); if (e && e.textContent !== t) e.textContent = t; }
  function ss(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mp(p, inner) { return '<g class="mp" data-p="' + p + '">' + inner + '</g>'; }
  function hit(x, y, w, h) { return '<rect class="hit" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>'; }
  function tx(x, y, t, cls, anc) { return '<text x="' + x + '" y="' + y + '"' + (cls ? ' class="' + cls + '"' : '') + (anc ? ' text-anchor="' + anc + '"' : '') + '>' + t + '</text>'; }
  function rect(x, y, w, h, cls, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" class="' + (cls || 'm-st') + '"' + (extra || '') + '/>'; }
  function circ(x, y, r, cls, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="' + (cls || 'm-st') + '"' + (extra || '') + '/>'; }
  function line(x1, y1, x2, y2, cls, extra) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="' + (cls || 'm-ln') + '"' + (extra || '') + '/>'; }
  function gear(id, x, y, r) { return '<g id="' + id + '" transform="translate(' + x + ' ' + y + ')"><circle r="' + r + '" class="m-gear"/><circle r="' + (r * 0.62) + '" class="m-st"/><line x1="' + (-r * 0.62) + '" y1="0" x2="' + (r * 0.62) + '" y2="0" class="m-thin"/><line x1="0" y1="' + (-r * 0.62) + '" x2="0" y2="' + (r * 0.62) + '" class="m-thin"/></g>'; }
  function spokes(r, n) { var s = '', i; for (i = 0; i < n; i++) { var t = Math.PI * i / n; s += '<line x1="' + f1(-Math.cos(t) * r) + '" y1="' + f1(-Math.sin(t) * r) + '" x2="' + f1(Math.cos(t) * r) + '" y2="' + f1(Math.sin(t) * r) + '" class="m-thin"/>'; } return s; }

  /* ---------- законы движения (a — угол вала 0…360, k — номер уточины) ---------- */
  var F = V.fn = {};
  F.shed = function (a) { if (a < 60) return ss(a / 60); if (a > 300) return ss((360 - a) / 60); return 1; };
  F.reedBack = function (a) { // 1 — бердо сзади, 0 — прибой; окно движения 289…69°
    var d;
    if (a >= 289) d = a - 289; else if (a <= 69) d = a + 71; else return 1;
    if (d < 71) return 0.5 * (1 + Math.cos(Math.PI * d / 71));
    return 0.5 * (1 - Math.cos(Math.PI * (d - 71) / 69));
  };
  F.rapU = function (a) { // ход рапир 0…1…0, окно 52…306°, середина 180°
    if (a <= 52 || a >= 306) return 0;
    if (a <= 180) return 0.5 * (1 - Math.cos(Math.PI * (a - 52) / 128));
    return 0.5 * (1 + Math.cos(Math.PI * (a - 180) / 126));
  };
  F.knifeU = function (a, k) { // 0…1 — положение каретки; трапеция скорости
    var r = 45, v = 1 / (360 - r), u;
    if (a < r) u = v * a * a / (2 * r); else if (a <= 360 - r) u = v * (a - r / 2); else u = 1 - v * (360 - a) * (360 - a) / (2 * r);
    return (k % 2) ? 1 - u : u;
  };
  F.scis = function (a) { // 0 — открыты, 1 — сомкнуты (резка ≈310°)
    if (a < 304 || a > 322) return 0;
    if (a < 310) return ss((a - 304) / 6);
    if (a < 312) return 1;
    return 1 - ss((a - 312) / 10);
  };
  F.rec = function (a) { // рекуператор: 0…1
    if (a < 55) return 0; if (a < 145) return ss((a - 55) / 90); if (a < 250) return 1; if (a < 330) return 1 - ss((a - 250) / 80); return 0;
  };
  var PP = [[1, 1, -1, -1], [-1, 1, 1, -1], [1, -1, -1, 1], [-1, -1, 1, 1]];
  F.pile = function (j, k) { return PP[j][((k % 4) + 4) % 4]; };
  F.sgn = function (k) { return (k % 2) ? -1 : 1; };

  /* ======================================================================
     ВИД 1. СБОКУ (разрез): с левой стороны станка, сзади — слева, спереди — справа
     ====================================================================== */
  var XF = 500, YU = 160, YL = 240;
  function beam(id, cx, cy, r) {
    return '<g id="' + id + '" transform="translate(' + cx + ' ' + cy + ')"><circle r="' + r + '" class="m-st"/><circle r="' + f1(r * 0.55) + '" class="m-thin m-dash"/>' + spokes(f1(r * 0.55), 3) + '<circle r="3" class="m-fill"/></g>';
  }
  function fabPt(sd, s) {
    var y0 = sd === 'u' ? YU : YL, sg = sd === 'u' ? -1 : 1;
    if (s <= 48) return { x: XF + s, y: y0, nx: 0, ny: -sg };
    var d = s - 48;
    return { x: 548 + 0.592 * d, y: y0 + sg * 0.806 * d, nx: 0.806, ny: -sg * 0.592 };
  }
  var CORD = [274, 288, 302], PY0 = [190, 200, 210];

  V.views.side = {
    vb: [0, 0, 640, 400],
    html: function () {
      var h = '', i;
      h += '<g class="m-bg" id="s_thr">';
      h += '<path id="s_wua" class="m-w"/><path id="s_wub" class="m-w"/><path id="s_wla" class="m-w"/><path id="s_wlb" class="m-w"/>';
      for (i = 0; i < 3; i++) h += '<path id="s_p' + i + '" class="m-pile"/>';
      h += '</g>';
      // навои
      h += mp('beamstand', beam('s_b1', 46, 96, 22) + beam('s_b2', 100, 66, 20) + beam('s_b3', 46, 304, 22) + beam('s_b4', 100, 334, 20) + tx(4, 142, 'Навои', 'lt') + tx(4, 270, 'Навои', 'lt'));
      // размотка
      h += mp('letoff', line(214, 146, 170, 118, 'm-ln', ' id="s_lv1"') + line(214, 254, 170, 282, 'm-ln', ' id="s_lv2"') +
        circ(214, 146, 4, 'm-fill') + circ(214, 254, 4, 'm-fill') +
        '<g id="s_wr1"><circle r="9" class="m-st"/><circle r="2.5" class="m-fill"/></g><g id="s_wr2"><circle r="9" class="m-st"/><circle r="2.5" class="m-fill"/></g>' +
        tx(150, 100, 'Размотка', 'lt'));
      // шпулярник ворса
      h += mp('creel', rect(8, 176, 30, 50, 'm-st') + circ(23, 190, 7, 'm-pilef') + circ(23, 200, 7, 'm-pilef') + circ(23, 210, 7, 'm-pilef') + tx(4, 240, 'Ворс', 'lt'));
      // жаккард
      h += mp('jacquard', rect(236, 6, 112, 58, 'm-jb') + '<rect id="s_n1" x="244" y="39.5" width="96" height="5" class="m-kb1"/><rect id="s_n2" x="244" y="41" width="96" height="2.5" class="m-kb2"/>' + tx(292, 22, 'Жаккард', 'lb', 'middle') + tx(292, 58, 'ножи ↕', 'lt', 'middle'));
      // шнуры и блоки
      h += mp('pulley', hit(262, 64, 56, 104) + line(CORD[0], 64, CORD[0], 150, 'm-cord', ' id="s_c0"') + line(CORD[1], 64, CORD[1], 150, 'm-cord', ' id="s_c1"') + line(CORD[2], 64, CORD[2], 150, 'm-cord', ' id="s_c2"') +
        '<circle id="s_pu0" r="4.5" class="m-st"/>' + '<circle id="s_pu1" r="4.5" class="m-st"/>' + '<circle id="s_pu2" r="4.5" class="m-st"/>');
      // галева
      h += mp('galevo', hit(262, 168, 56, 70) + line(CORD[0], 150, CORD[0], 190, 'm-gal', ' id="s_g0"') + line(CORD[1], 150, CORD[1], 200, 'm-gal', ' id="s_g1"') + line(CORD[2], 150, CORD[2], 210, 'm-gal', ' id="s_g2"') +
        line(CORD[0], 200, CORD[0], 352, 'm-thin m-dash', ' id="s_sp0"') + line(CORD[1], 200, CORD[1], 352, 'm-thin m-dash', ' id="s_sp1"') + line(CORD[2], 200, CORD[2], 352, 'm-thin m-dash', ' id="s_sp2"') +
        '<circle id="s_e0" r="3.6" class="m-eye"/><circle id="s_e1" r="3.6" class="m-eye"/><circle id="s_e2" r="3.6" class="m-eye"/>' + tx(264, 258, 'Галева', 'lt', 'end'));
      // ремизы
      var fr = function (id, x, y) { return '<g id="' + id + '" transform="translate(' + x + ' ' + y + ')"><rect x="-3.5" y="-30" width="7" height="60" class="m-st"/><circle r="2.5" class="m-fill"/></g>'; };
      h += mp('frames', fr('s_fua', 330, YU) + fr('s_fub', 344, YU) + fr('s_fla', 358, YL) + fr('s_flb', 372, YL) + tx(351, 90, 'Ремизы', 'lt', 'middle'));
      // ламели
      h += mp('lancets', rect(380, 197, 144, 6, 'm-steel') + rect(372, 191, 10, 18, 'm-st') + tx(384, 186, 'Ламели', 'lt'));
      // бердо
      h += mp('reed', '<g id="s_reed" transform="translate(454 0)"><rect x="-9" y="92" width="18" height="6" class="m-st"/><rect x="-9" y="302" width="18" height="6" class="m-st"/><rect x="-3.5" y="98" width="7" height="204" class="m-st"/>' +
        line(-3.5, 120, 3.5, 120, 'm-thin') + line(-3.5, 140, 3.5, 140, 'm-thin') + line(-3.5, 260, 3.5, 260, 'm-thin') + line(-3.5, 280, 3.5, 280, 'm-thin') + tx(0, 86, 'Бердо', 'lt', 'middle') + '</g>');
      // ткани
      h += mp('fabric', '<path d="M500,160 L548,160 L599,91" class="hit-s"/><path d="M500,240 L548,240 L599,309" class="hit-s"/><path d="M500,160 L548,160 L599,91" class="m-fab"/><path d="M500,240 L548,240 L599,309" class="m-fab"/>' +
        (function () { var s = '', j; for (j = 0; j < 10; j++) s += '<circle id="s_du' + j + '" r="2.6" class="m-wf"/><circle id="s_dl' + j + '" r="2.6" class="m-wf"/>'; return s; })() +
        '<circle id="s_wku" r="3.2" class="m-wf"/><circle id="s_wkl" r="3.2" class="m-wf"/>' + tx(516, 150, 'верхняя ткань', 'lt') + tx(516, 262, 'нижняя ткань', 'lt'));
      // ворс (мостики/пучки)
      h += mp('pile', (function () { var s = '', j; for (j = 0; j < 6; j++) s += '<line id="s_ba' + j + '" class="m-pile2"/><line id="s_bb' + j + '" class="m-pile2"/>'; return s; })());
      // рапиры
      h += mp('rapiers', '<g id="s_rpu"><rect x="-8" y="-4.5" width="16" height="9" rx="2" class="m-rap"/></g><g id="s_rpl"><rect x="-8" y="-4.5" width="16" height="9" rx="2" class="m-rap"/></g>');
      // нож
      h += mp('knife', '<polygon points="522,200 540,191 540,209" class="m-kn"/><g id="s_kx"><circle cx="560" cy="200" r="7" class="m-st"/>' + line(556, 196, 564, 204, 'm-ln') + line(564, 196, 556, 204, 'm-ln') + '</g><g id="s_ko"><circle cx="560" cy="200" r="7" class="m-st"/><circle cx="560" cy="200" r="2.4" class="m-fill"/></g>' + tx(566, 190, 'Нож', 'lt'));
      // игольчатые валы
      var nr = function (id, x, y) { return '<g id="' + id + '" transform="translate(' + x + ' ' + y + ')"><circle r="9" class="m-st"/><circle r="12.5" class="m-gear"/></g>'; };
      h += mp('pickreg', nr('s_nr1', 567, 114) + nr('s_nr2', 567, 286));
      // приёмники
      var tk = function (id, x, y) { return '<g id="' + id + '" transform="translate(' + x + ' ' + y + ')"><circle r="26" class="m-st"/><circle r="17" class="m-fab2"/>' + spokes(17, 3) + '<circle r="3" class="m-fill"/></g>'; };
      h += mp('takeup', tk('s_tk1', 606, 66) + tk('s_tk2', 606, 334) + tx(540, 30, 'Приёмник', 'lt'));
      return h;
    },
    upd: function (a, k, T) {
      var o = F.shed(a), s = F.sgn(k), r = F.reedBack(a), xr = 454 + 40 * (1 - r), u = F.rapU(a), i, j;
      TR('s_b1', 46, 96, T * 0.1); TR('s_b2', 100, 66, T * 0.1); TR('s_b3', 46, 304, T * 0.1); TR('s_b4', 100, 334, T * 0.1);
      var rb = 8 * o;
      TR('s_wr1', 170, 118 + rb); TR('s_wr2', 170, 282 - rb);
      A('s_lv1', 'x2', 170); A('s_lv1', 'y2', f1(118 + rb)); A('s_lv2', 'x2', 170); A('s_lv2', 'y2', f1(282 - rb));
      var yUA = YU - s * o * 30, yUB = YU + s * o * 30, yLA = YL - s * o * 30, yLB = YL + s * o * 30;
      TR('s_fua', 330, yUA); TR('s_fub', 344, yUB); TR('s_fla', 358, yLA); TR('s_flb', 372, yLB);
      A('s_wua', 'd', 'M46,74 L170,' + f1(118 + rb) + ' L330,' + f1(yUA) + ' L500,160');
      A('s_wub', 'd', 'M100,46 L170,' + f1(118 + rb) + ' L344,' + f1(yUB) + ' L500,160');
      A('s_wla', 'd', 'M46,326 L170,' + f1(282 - rb) + ' L358,' + f1(yLA) + ' L500,240');
      A('s_wlb', 'd', 'M100,354 L170,' + f1(282 - rb) + ' L372,' + f1(yLB) + ' L500,240');
      for (j = 0; j < 3; j++) {
        var P = F.pile(j, k), ye = PY0[j] - P * o * 22, yend = 200 - P * o * 40, yp = (64 + ye) / 2;
        A('s_p' + j, 'd', 'M30,' + PY0[j] + ' L' + CORD[j] + ',' + f1(ye) + ' L500,' + f1(yend));
        A('s_c' + j, 'y2', f1(ye - 8)); TR('s_pu' + j, CORD[j], yp);
        A('s_g' + j, 'y1', f1(yp + 5)); A('s_g' + j, 'y2', f1(ye));
        A('s_sp' + j, 'y1', f1(ye + 4)); TR('s_e' + j, CORD[j], ye);
      }
      TR('s_n1', 0, -s * o * 10); TR('s_n2', 0, s * o * 10);
      TR('s_reed', xr, 0);
      var vis = Math.min(1, u * 5);
      TR('s_rpu', xr + 7, YU); TR('s_rpl', xr + 7, YL); OP('s_rpu', vis); OP('s_rpl', vis);
      var wv = a >= 70 ? 1 : 0;
      TR('s_wku', xr + 7, YU); TR('s_wkl', xr + 7, YL); OP('s_wku', wv); OP('s_wkl', wv);
      for (i = 0; i < 10; i++) {
        var sd = 14 * (i + a / 360), pu = fabPt('u', sd), pl = fabPt('l', sd), vv = sd <= 128 ? 1 : 0;
        TR('s_du' + i, pu.x, pu.y); TR('s_dl' + i, pl.x, pl.y); OP('s_du' + i, vv); OP('s_dl' + i, vv);
      }
      for (j = 0; j < 6; j++) {
        var sb = 14 * (2 * j + (k % 2) + a / 360), vb = sb <= 128 && sb >= 0, bu = fabPt('u', sb), bl = fabPt('l', sb);
        var len = sb <= 30 ? 40 : sb >= 36 ? 26 : lerp(40, 26, (sb - 30) / 6);
        A('s_ba' + j, 'x1', f1(bu.x)); A('s_ba' + j, 'y1', f1(bu.y)); A('s_ba' + j, 'x2', f1(bu.x + bu.nx * len)); A('s_ba' + j, 'y2', f1(bu.y + bu.ny * len));
        A('s_bb' + j, 'x1', f1(bl.x)); A('s_bb' + j, 'y1', f1(bl.y)); A('s_bb' + j, 'x2', f1(bl.x + bl.nx * len)); A('s_bb' + j, 'y2', f1(bl.y + bl.ny * len));
        OP('s_ba' + j, vb ? 1 : 0); OP('s_bb' + j, vb ? 1 : 0);
      }
      OP('s_kx', k % 2 === 0 ? 1 : 0); OP('s_ko', k % 2 === 0 ? 0 : 1);
      TR('s_nr1', 567, 114, T * 0.6); TR('s_nr2', 567, 286, -T * 0.6);
      TR('s_tk1', 606, 66, T * 0.3); TR('s_tk2', 606, 334, -T * 0.3);
    }
  };

  /* ======================================================================
     ВИД 2. СВЕРХУ
     ====================================================================== */
  var XL = 170, XRR = 470, YF = 200, FX = [520, 556, 592];
  V.views.top = {
    vb: [0, 0, 640, 420],
    html: function () {
      var h = '', i;
      h += '<g class="m-bg" id="t_warp">';
      for (i = 0; i <= 15; i++) h += line(XL + i * 20, 46, XL + i * 20, YF, 'm-w m-dashw');
      h += '</g>';
      // навои
      h += mp('beamstand', rect(XL, 14, 143, 26, 'm-st') + rect(XL + 157, 14, 143, 26, 'm-st') +
        line(XL + 36, 14, XL + 36, 40, 'm-thin') + line(XL + 72, 14, XL + 72, 40, 'm-thin') + line(XL + 107, 14, XL + 107, 40, 'm-thin') +
        line(XL + 193, 14, XL + 193, 40, 'm-thin') + line(XL + 229, 14, XL + 229, 40, 'm-thin') + line(XL + 264, 14, XL + 264, 40, 'm-thin') +
        tx(XL + 72, 32, 'навои ×4 слева', 'lt', 'middle') + tx(XL + 229, 32, 'навои ×4 справа', 'lt', 'middle'));
      // ткань + ребра
      h += mp('fabric', '<rect x="' + XL + '" y="' + YF + '" width="' + (XRR - XL) + '" height="138" class="m-fabr"/><g id="t_ribs">' + (function () { var s = '', j; for (j = 0; j < 13; j++) s += '<line id="t_rb' + j + '" x1="' + XL + '" x2="' + XRR + '" class="m-rib"/>'; return s; })() + '</g>' + tx(320, 330, 'ткань (две — друг над другом)', 'lt', 'middle'));
      // приёмник
      h += mp('takeup', rect(XL - 10, 342, XRR - XL + 20, 14, 'm-st') + '<line id="t_tk" x1="' + XL + '" x2="' + XRR + '" y1="349" y2="349" class="m-thin m-dashw"/>' + rect(96, 338, 52, 24, 'm-st') + tx(122, 354, 'M2/M3', 'lt', 'middle') + tx(XRR + 14, 354, 'приёмник', 'lt'));
      // нож: рельс, трос, камни
      h += mp('stones', '<g id="t_st1" transform="translate(150 224)"><circle r="9" class="m-st"/><line x1="-9" y1="0" x2="9" y2="0" class="m-thin"/></g><g id="t_st2" transform="translate(150 248)"><circle r="9" class="m-st"/><line x1="-9" y1="0" x2="9" y2="0" class="m-thin"/></g>' + rect(488, 218, 16, 12, 'm-st', ' id="t_st3"') + rect(488, 242, 16, 12, 'm-st', ' id="t_st4"') + tx(146, 272, 'камни', 'lt', 'middle'));
      h += mp('knife', line(150, 236, 590, 236, 'm-thin m-dashw', ' id="t_cab"') + rect(150, 233, 440, 6, 'm-steel') + circ(606, 236, 14, 'm-st') + tx(606, 266, 'M26', 'lt', 'middle') +
        '<g id="t_kn"><rect x="-14" y="-12" width="28" height="24" rx="3" class="m-st"/><polygon points="-14,-8 -14,8 -26,0" class="m-kn"/><text id="t_ka" x="0" y="5" text-anchor="middle" class="lb">→</text></g>' + tx(300, 262, 'нож (ход слева направо и обратно)', 'lt', 'middle'));
      // бердо
      h += mp('reed', '<g id="t_reed"><rect x="150" y="154" width="340" height="10" class="m-st"/>' + (function () { var s = '', j; for (j = 0; j < 17; j++) s += line(160 + j * 20, 154, 160 + j * 20, 164, 'm-thin'); return s; })() + rect(140, 150, 14, 18, 'm-st') + rect(486, 150, 14, 18, 'm-st') + tx(320, 150, 'бердо', 'lt', 'middle') + '</g>');
      // ножницы
      h += mp('scissors', '<g id="t_sc"><rect x="478" y="170" width="16" height="22" rx="3" class="m-st"/><g id="t_scb" transform="translate(486 181)"><polygon points="-6,-6 6,0 -6,-1.5" class="m-kn"/><polygon points="-6,6 6,0 -6,1.5" class="m-kn"/></g></g>');
      // привод рапир слева
      h += mp('rapiers', rect(10, 150, 96, 52, 'm-st') + '<g id="t_wl" transform="translate(58 176)"><circle r="20" class="m-gear"/><circle r="12" class="m-st"/>' + spokes(12, 3) + '</g>' +
        rect(60, 172, 80, 6, 'm-rap', ' id="t_rtl"') + rect(124, 170, 16, 10, 'm-raph', ' id="t_rhl"') +
        rect(534, 150, 96, 52, 'm-st') + '<g id="t_wr" transform="translate(588 176)"><circle r="20" class="m-gear"/><circle r="12" class="m-st"/>' + spokes(12, 3) + '</g>' +
        rect(484, 172, 100, 6, 'm-rap', ' id="t_rtr"') + rect(484, 170, 16, 10, 'm-raph', ' id="t_rhr"') + tx(58, 222, '← принимающая', 'lt', 'middle') + tx(582, 222, 'вставляющая →', 'lt', 'middle'));
      // уток (поверх рапир)
      h += '<g class="m-bg"><path id="t_sup" class="m-sup"/><line id="t_wf" class="m-weft"/></g>';
      // подача утка справа
      h += mp('bobbins', FX.map(function (x) { return circ(x, 30, 11, 'm-pilef') + line(x, 41, x, 50, 'm-thin'); }).join('') + tx(556, 14, 'шпули', 'lt', 'middle'));
      h += mp('feeder', rect(504, 50, 108, 30, 'm-st') + FX.map(function (x, i) { return '<g id="t_fd' + i + '" transform="translate(' + x + ' 65)"><circle r="10" class="m-gear"/><circle r="5" class="m-st"/></g>'; }).join('') + tx(500, 74, 'питатели', 'lt', 'end'));
      h += mp('weftbrake', FX.map(function (x) { return rect(x - 9, 84, 18, 8, 'm-st'); }).join('') );
      h += mp('selector', '<g transform="translate(556 118)"><circle r="12" class="m-st"/><line id="t_sel" x1="0" y1="0" x2="0" y2="-26" class="m-ln" stroke-width="3"/></g>');
      h += mp('recuperator', '<g transform="translate(524 142)"><circle r="3" class="m-fill"/><g id="t_rec"><line x1="0" y1="0" x2="-26" y2="0" class="m-ln" stroke-width="3"/><circle cx="-26" cy="0" r="4" class="m-st"/></g></g>' + tx(500, 134, 'рекуператор', 'lt', 'end'));
      h += mp('weftsens', rect(498, 100, 14, 10, 'm-sens', ' id="t_ws1"') + tx(494, 108, 'датчик', 'lt', 'end'));
      // левая сторона: кромки, освобождение
      h += mp('edges', rect(104, 92, 56, 34, 'm-st') + '<g id="t_ed" transform="translate(120 109)"><circle r="9" class="m-gear"/><circle r="4" class="m-st"/></g>' + tx(132, 88, 'Smart Edges', 'lt', 'middle'));
      h += mp('release', circ(148, 190, 7, 'm-st', ' id="t_rl"') + tx(150, 212, 'сброс', 'lt', 'middle'));
      // главный привод и вал
      h += mp('mainshaft', line(88, 394, 616, 394, 'm-shaft') + '<line id="t_shd" x1="88" y1="394" x2="616" y2="394" class="m-shaftd"/>' + tx(360, 412, 'главный вал', 'lt', 'middle'));
      h += mp('maindrive', rect(8, 358, 82, 56, 'm-st') + '<g id="t_mot" transform="translate(40 386)"><circle r="14" class="m-gear"/><circle r="7" class="m-st"/></g>' + tx(14, 372, 'M1', 'lt') + tx(62, 382, 'B1', 'lt'));
      h += mp('panels', rect(14, 226, 56, 30, 'm-st') + tx(42, 246, 'A6', 'lb', 'middle'));
      h += mp('oilsys', rect(10, 274, 64, 40, 'm-st') + tx(42, 292, 'масло', 'lt', 'middle') + tx(42, 306, 'лев.', 'lt', 'middle') + rect(550, 290, 70, 40, 'm-st') + tx(585, 308, 'масло', 'lt', 'middle') + tx(585, 322, 'прав.', 'lt', 'middle'));
      return h;
    },
    upd: function (a, k, T) {
      var r = F.reedBack(a), yr = 164 + 32 * (1 - r), dy = yr - 164, u = F.rapU(a), i;
      TR('t_reed', 0, dy); TR('t_sc', 0, dy);
      A('t_scb', 'transform', 'translate(486 181) rotate(' + f1(-20 + 40 * F.scis(a)) + ')');
      var xg = 484 - 160 * u, xt = 156 + 160 * u, wy = yr + 3;
      A('t_rtl', 'x', 60); A('t_rtl', 'width', f1(Math.max(1, xt - 60))); A('t_rtl', 'y', f1(wy - 3));
      A('t_rhl', 'x', f1(xt - 16)); A('t_rhl', 'y', f1(wy - 5));
      A('t_rtr', 'x', f1(xg)); A('t_rtr', 'width', f1(Math.max(1, 584 - xg))); A('t_rtr', 'y', f1(wy - 3));
      A('t_rhr', 'x', f1(xg)); A('t_rhr', 'y', f1(wy - 5));
      TR('t_wl', 58, 176, u * 160 * 2.86); TR('t_wr', 588, 176, -u * 160 * 2.86);
      // уток
      var ix = Math.floor(k) % 3, px = (ix + 2) % 3, selA = lerp((px - 1) * 30, (ix - 1) * 30, ss(a / 50));
      A('t_sel', 'transform', 'rotate(' + f1(selA) + ')');
      var rc = F.rec(a), rAng = rc * 30;
      A('t_rec', 'transform', 'rotate(' + f1(rAng) + ')');
      var tipx = 524 - 26 * Math.cos(rAng * Math.PI / 180), tipy = 142 + 26 * Math.sin(rAng * Math.PI / 180);
      var sx = FX[ix], right = a < 310 ? 484 : 478, left;
      A('t_sup', 'd', 'M' + sx + ',75 L' + sx + ',92 L556,118 L' + f1(tipx) + ',' + f1(tipy) + ' L' + right + ',' + f1(wy + 4));
      if (a < 60) { OP('t_wf', 0); } else {
        if (a < 180) left = xg; else if (a < 300) left = xt; else left = lerp(xt, 176, ss((a - 300) / 12));
        A('t_wf', 'x1', f1(left)); A('t_wf', 'x2', right); A('t_wf', 'y1', f1(wy + 4)); A('t_wf', 'y2', f1(wy + 4)); OP('t_wf', 1);
      }
      for (i = 0; i < 3; i++) TR('t_fd' + i, FX[i], 65, (i === ix ? 1 : 0.2) * T * (a > 60 && a < 190 ? 8 : 1));
      OP('t_ws1', 1);
      A('t_ws1', 'class', ((a >= 130 && a <= 160) || (a >= 190 && a <= 290)) ? 'm-sens on' : 'm-sens');
      // ткань
      for (i = 0; i < 13; i++) { var yy = YF + 12 * (i + a / 360); A('t_rb' + i, 'y1', f1(yy)); A('t_rb' + i, 'y2', f1(yy)); OP('t_rb' + i, yy <= 336 ? 1 : 0); }
      A('t_warp', 'stroke-dashoffset', f1(-((T * 0.08) % 16)));
      A('t_tk', 'stroke-dashoffset', f1(-((T * 0.3) % 12)));
      // нож
      var ku = F.knifeU(a, k), xk = 164 + ku * 312;
      TR('t_kn', xk, 236);
      TX('t_ka', (k % 2) ? '←' : '→');
      A('t_cab', 'stroke-dashoffset', f1(-((xk * 1) % 12)));
      var atL = ku < 0.06, atR = ku > 0.94;
      A('t_st1', 'class', atL ? 'hot' : ''); A('t_st2', 'class', atL ? 'hot' : '');
      A('t_st3', 'class', 'm-st' + (atR ? ' hot' : '')); A('t_st4', 'class', 'm-st' + (atR ? ' hot' : ''));
      TR('t_st1', 150, 224, T * 2); TR('t_st2', 150, 248, -T * 2);
      // кромки, освобождение
      TR('t_ed', 120, 109, T * 0.5 * (a > 280 || a < 40 ? 4 : 1));
      A('t_rl', 'class', 'm-st' + ((a >= 296 && a <= 308) ? ' hot' : ''));
      // привод
      TR('t_mot', 40, 386, T * 2);
      A('t_shd', 'stroke-dashoffset', f1(-((T * 0.6) % 16)));
    }
  };

  /* ======================================================================
     ВИД 3. ЖАККАРД И ГАЛЕВО
     ====================================================================== */
  var COLX = [150, 270, 390, 510], JY0 = 300;
  V.views.jac = {
    vb: [0, 0, 640, 420],
    html: function () {
      var h = '', j;
      // нити ворса
      h += '<g class="m-bg">';
      for (j = 0; j < 4; j++) h += '<path id="j_y' + j + '" class="m-pile"/>';
      h += '</g>';
      // шпулярник
      h += mp('creel', rect(4, 270, 30, 70, 'm-st') + [0, 1, 2, 3].map(function (j) { return circ(19, 282 + j * 15, 6, 'm-pilef'); }).join('') + tx(4, 356, 'ворс', 'lt'));
      // жаккард: корпус
      h += mp('jacquard', rect(70, 8, 500, 142, 'm-jb') + tx(80, 28, 'Жаккард (MJC)', 'lb') + '<text id="j_cr" x="560" y="28" text-anchor="end" class="lt">перекрёст</text>' +
        '<rect id="j_n1" x="84" y="68" width="472" height="5" class="m-kb1"/><rect id="j_n2" x="84" y="68" width="472" height="3" class="m-kb2"/>' + tx(88, 62, 'нож 1', 'lt') + tx(550, 62, 'нож 2', 'lt', 'end') +
        line(70, 150, 570, 150, 'm-steel', ' stroke-width="4"') + tx(80, 164, 'разделительная плита', 'lt'));
      // крючки, соленоиды
      var hk = '';
      for (j = 0; j < 4; j++) {
        var x = COLX[j];
        hk += hit(x - 40, 48, 70, 96) +
          '<line id="j_gh' + j + '" x1="' + (x + 14) + '" x2="' + (x + 14) + '" class="m-hook gh"/>' +
          '<g id="j_hk' + j + '"><line x1="' + x + '" y1="0" x2="' + x + '" y2="34" class="m-hook"/><path d="M' + x + ',0 h-9 v-5" class="m-hook" fill="none"/></g>' +
          '<rect id="j_co' + j + '" x="' + (x - 42) + '" y="104" width="22" height="16" rx="2" class="m-coil"/>' +
          line(x - 20, 112, x - 3, 112, 'm-thin') + tx(x - 31, 133, 'С' + (j + 1), 'lt', 'middle');
      }
      h += mp('hooks', hk);
      // шнуры + блоки
      var pl = '';
      for (j = 0; j < 4; j++) pl += line(COLX[j], 150, COLX[j], 220, 'm-cord', ' id="j_c' + j + '"') + line(COLX[j] + 8, 220, COLX[j] + 8, 346, 'm-cord', ' id="j_c2' + j + '"') + '<circle id="j_pu' + j + '" r="6" class="m-st"/>';
      h += mp('pulley', pl + rect(60, 344, 520, 6, 'm-steel') + tx(64, 366, 'нижний ремень', 'lt'));
      // галева
      var gl = '';
      for (j = 0; j < 4; j++) gl += hit(COLX[j] - 14, 250, 36, 90) + line(COLX[j] + 4, 236, COLX[j] + 4, JY0, 'm-gal', ' id="j_g' + j + '"') + '<circle id="j_e' + j + '" r="4.8" class="m-eye"/>' + '<text id="j_t' + j + '" x="' + (COLX[j] + 4) + '" y="386" text-anchor="middle" class="lt">—</text>';
      h += mp('galevo', gl);
      // ткани справа
      h += '<g class="m-bg">' + rect(574, 244, 62, 18, 'm-fabr') + rect(574, 338, 62, 18, 'm-fabr') + tx(636, 238, 'верхняя ткань', 'lt', 'end') + tx(636, 374, 'нижняя ткань', 'lt', 'end') + '</g>';
      return h;
    },
    upd: function (a, k, T) {
      var o = F.shed(a), s = F.sgn(k), j;
      var ky = 70;
      A('j_n1', 'y', f1(ky - s * o * 36 - 2.5)); A('j_n2', 'y', f1(ky + s * o * 36 - 1.5));
      var fire = (a >= 200 && a <= 290), cross = (a < 8 || a > 352);
      TX('j_cr', cross ? 'ПЕРЕКРЁСТ ножей' : fire ? 'зона срабатывания (усл.)' : '');
      for (j = 0; j < 4; j++) {
        var P = F.pile(j, k), Pn = F.pile(j, k + 1), x = COLX[j];
        var kyAct = ky - P * o * 36;       // голова активного крючка
        TR('j_hk' + j, 0, kyAct);
        var hb = kyAct + 34, hbOther = ky + P * o * 36;
        A('j_gh' + j, 'y1', f1(hbOther)); A('j_gh' + j, 'y2', f1(hbOther + 34));
        var on = fire && Pn > 0;
        A('j_co' + j, 'class', 'm-coil' + (on ? ' on' : ''));
        var yp = (hb + 346) / 2, ye = yp + 75;
        A('j_c' + j, 'y1', f1(hb)); A('j_c' + j, 'y2', f1(yp));
        A('j_c2' + j, 'y1', f1(yp));
        TR('j_pu' + j, x + 4, yp);
        A('j_g' + j, 'y1', f1(yp + 6)); A('j_g' + j, 'y2', f1(ye));
        TR('j_e' + j, x + 4, ye);
        var y0 = JY0 + (j - 1.5) * 5;
        A('j_y' + j, 'd', 'M30,' + f1(y0) + ' L' + (x + 4) + ',' + f1(ye) + ' L572,' + f1(y0 - P * o * 36));
        TX('j_t' + j, P > 0 ? '↑ верх' : '↓ низ');
      }
    }
  };

  /* ======================================================================
     ВИД 4. ПРИВОД
     ====================================================================== */
  function polar(cx, cy, r, deg) { var t = deg * Math.PI / 180; return [cx + r * Math.sin(t), cy - r * Math.cos(t)]; }
  function arc(cx, cy, r, a, b) {
    if (b <= a) b += 360;
    var p1 = polar(cx, cy, r, a), p2 = polar(cx, cy, r, b), lg = (b - a) > 180 ? 1 : 0;
    return 'M' + f1(p1[0]) + ',' + f1(p1[1]) + ' A' + r + ',' + r + ' 0 ' + lg + ' 1 ' + f1(p2[0]) + ',' + f1(p2[1]);
  }
  var DC = [320, 186];
  V.views.drive = {
    vb: [0, 0, 640, 420],
    html: function () {
      var h = '', i, M = RC.MACH, rings = [['reed', 70], ['rap', 82], ['wz1', 94], ['wz2', 94], ['jf', 106], ['shs', 118], ['pf', 130]];
      h += '<g class="m-bg">' + circ(DC[0], DC[1], 100, 'm-dialbg') + circ(DC[0], DC[1], 62, 'm-dialbg2') + '</g>';
      // тиков
      for (i = 0; i < 360; i += 30) { var p1 = polar(DC[0], DC[1], 58, i), p2 = polar(DC[0], DC[1], 64, i); h += line(f1(p1[0]), f1(p1[1]), f1(p2[0]), f1(p2[1]), 'm-thin'); }
      var lab = [[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°']];
      lab.forEach(function (l) { var p = polar(DC[0], DC[1], 50, l[0]); h += tx(f1(p[0]), f1(p[1] + 5), l[1], 'lt', 'middle'); });
      rings.forEach(function (rg) {
        var w = null; M.windows.forEach(function (x) { if (x.id === rg[0]) w = x; });
        if (!w) return;
        var d = arc(DC[0], DC[1], rg[1], w.a, w.b);
        h += mp(w.part, '<path d="' + d + '" fill="none" stroke="transparent" stroke-width="12"/><path d="' + d + '" fill="none" stroke="' + w.c + '" stroke-width="8" stroke-linecap="butt"/>');
      });
      h += '<g class="m-bg"><line id="d_nd" x1="' + DC[0] + '" y1="' + DC[1] + '" x2="' + DC[0] + '" y2="' + (DC[1] - 138) + '" class="m-needle"/>' + circ(DC[0], DC[1], 5, 'm-fill') + '<text id="d_ang" x="' + DC[0] + '" y="' + (DC[1] + 10) + '" text-anchor="middle" class="m-bigtxt">0°</text><text x="' + DC[0] + '" y="' + (DC[1] + 28) + '" text-anchor="middle" class="lt">угол вала</text></g>';
      // левая колонка
      var box = function (p, x, y, w, hh, t1, t2) { return mp(p, rect(x, y, w, hh, 'm-st') + tx(x + 8, y + 17, t1, 'lb') + (t2 ? tx(x + 8, y + 33, t2, 'lt') : '')); };
      h += box('oilsys', 8, 10, 150, 42, 'Масло M12L/R', 'циркуляция, фильтры');
      h += box('grease', 8, 62, 150, 42, 'Густая смазка', 'бердо · нож · ножницы');
      h += box('chiller', 8, 114, 150, 42, 'Чиллер QV', 'нож · ремизы · шкафы');
      h += box('panels', 8, 166, 150, 42, 'Пульты и шкафы', 'A6 · A5 · A30 · HMI');
      // правая колонка (серво по электронной синхронизации)
      var sv = [['knife', 'Нож · M26'], ['frames', 'Ремизы · Smart Frames'], ['edges', 'Кромки · Smart Edges'], ['pickreg', 'Плотность · M8'], ['takeup', 'Приёмник · M2/M3'], ['letoff', 'Размотка навоя']];
      h += '<g class="m-bg" id="d_links">';
      sv.forEach(function (s, i) { var y = 10 + i * 47 + 20; h += line(452, y, 482, y, 'm-ln m-dashw'); });
      for (i = 0; i < 4; i++) { var yy = 10 + i * 52 + 21; h += line(156, yy, 186, yy, 'm-ln m-dashw'); }
      h += '</g>';
      sv.forEach(function (s, i) { var y = 10 + i * 47; h += mp(s[0], rect(482, y, 150, 40, 'm-st') + tx(488, y + 17, s[1], 'lb', null).replace('class="lb"','class="lb sm"') + tx(490, y + 33, 'серво · по углу', 'lt2')); });
      // нижний ряд: механические отводы от главного вала
      h += mp('mainshaft', rect(150, 388, 482, 10, 'm-steel') + '<line id="d_shd" x1="150" y1="393" x2="632" y2="393" class="m-shaftd"/>' + tx(398, 414, 'главный вал', 'lt', 'middle'));
      var br = [['rapiers', 'Рапиры ←', 160], ['reed', 'Бердо', 276], ['jacquard', 'Жаккард', 392], ['rapiers', 'Рапиры →', 508]];
      br.forEach(function (b, i) { h += mp(b[0], rect(b[2], 330, 110, 40, 'm-st') + tx(b[2] + 8, 355, b[1], 'lb') + line(b[2] + 55, 370, b[2] + 55, 388, 'm-ln')); });
      h += mp('maindrive', rect(8, 328, 134, 84, 'm-st') + '<g id="d_mot" transform="translate(40 372)"><circle r="18" class="m-gear"/><circle r="9" class="m-st"/></g>' + tx(68, 352, 'M1 + B1', 'lb') + tx(68, 370, 'главный', 'lt') + tx(68, 384, 'двигатель', 'lt') + tx(14, 404, 'резольвер S52', 'lt') + line(142, 393, 150, 393, 'm-ln'));
      return h;
    },
    upd: function (a, k, T) {
      var p = polar(DC[0], DC[1], 138, a);
      A('d_nd', 'x2', f1(p[0])); A('d_nd', 'y2', f1(p[1]));
      TX('d_ang', Math.round(a) + '°');
      TR('d_mot', 40, 372, T * 2);
      A('d_shd', 'stroke-dashoffset', f1(-((T * 0.6) % 16)));
      A('d_links', 'stroke-dashoffset', f1(-((T * 0.4) % 10)));
    }
  };
})(window);
