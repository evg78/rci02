/* Вкладка «Станок» (1.27.0): интерактивная анимированная модель ковроткацкого станка RCi02 / RCE2+ — «как работает».
   Данные: js/data/mach_model.js; схемы и законы движения: js/machine_views.js. Формы кривых движения приблизительные (условно). */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var M = RC.MACH, V = RC.MachV, F = V.fn;
  var esc = function (s) { return RC.esc(s); };
  var ST = { view: 'side', T: 3600, play: true, spd: 1, sel: null, zoom: false, q: '', grp: '', raf: 0, last: 0, phIdx: -1, liveN: 0, lpT: 0, pop: null };
  var Y = RC.Mach = { state: ST };
  var SPD = [0.25, 0.5, 1, 2, 10, 25];
  var BASE = 40; // °/с при скорости 1×

  /* момент, который лучше всего показывает деталь */
  var FA = { reed: 0, rapiers: 180, knife: 0, scissors: 310, frames: 0, jacquard: 245, hooks: 245, galevo: 120, pulley: 120, pile: 30, release: 300, selector: 30,
    recuperator: 120, feeder: 120, weftbrake: 120, bobbins: 120, weftsens: 150, edges: 320, stones: 0, fabric: 0, pickreg: 0, takeup: 0, letoff: 120, maindrive: 0, mainshaft: 0,
    pickfind: 50, beamstand: 120, creel: 120, lancets: 120, oilsys: 0, grease: 0, chiller: 0, panels: 0 };
  var CHIPS = [[0, 'Прибой'], [60, 'Забор утка'], [70, 'Уток в зев'], [180, 'Передача'], [245, 'Жаккард'], [306, 'Выход рапир'], [310, 'Резка утка']];

  function ang() { return ((ST.T % 360) + 360) % 360; }
  function kk() { return Math.floor(ST.T / 360); }
  function part(id) { return M.parts[id]; }
  function grpName(id) { var r = ''; M.groups.forEach(function (x) { if (x[0] === id) r = x[1]; }); return r; }
  function viewName(id) { var r = ''; M.views.forEach(function (x) { if (x[0] === id) r = x[1]; }); return r; }
  function pct(x) { return Math.round(x * 100) + '%'; }

  /* ---------- «что происходит сейчас» ---------- */
  var LIVE = {
    reed: function (a) { var r = F.reedBack(a); return 'Бердо ' + (r < 0.02 ? 'в переднем положении — прибой.' : r > 0.98 ? 'стоит сзади (рапиры работают в зеве).' : 'в движении, отход от опушки ' + pct(r) + ' хода.'); },
    rapiers: function (a) { var u = F.rapU(a); return u < 0.01 ? 'Рапиры в исходном положении, вне зева.' : 'Ход ' + pct(u) + ': ' + (a < 180 ? 'головки идут навстречу друг другу' : 'головки расходятся, уток тянется налево') + (Math.abs(a - 180) < 5 ? ' — передача утка в середине.' : '.'); },
    knife: function (a, k) { var u = F.knifeU(a, k); return 'Нож прошёл ' + pct((k % 2) ? 1 - u : u) + ' ширины, идёт ' + ((k % 2) ? 'справа налево' : 'слева направо') + ' (направление условно).'; },
    scissors: function (a) { var c = F.scis(a); return c > 0.9 ? 'Ножницы сомкнуты — режут уток.' : c > 0.02 ? 'Ножницы смыкаются/раскрываются.' : 'Ножницы раскрыты, держат конец утка для вставляющей рапиры.'; },
    frames: function (a, k) { var o = F.shed(a); return o < 0.03 ? 'Перекрёст: все рамы на одном уровне, зев закрыт.' : 'Зев открыт на ' + pct(o) + ' (верхние рамы: ' + (F.sgn(k) > 0 ? 'первая вверх, вторая вниз' : 'первая вниз, вторая вверх') + ').'; },
    jacquard: function (a) { var o = F.shed(a); return (a >= 200 && a <= 290 ? 'Идёт зона срабатывания соленоидов (условно). ' : '') + 'Ножи разошлись на ' + pct(o) + ' хода.'; },
    hooks: function (a) { return a >= 200 && a <= 290 ? 'Зона срабатывания: соленоиды удерживают выбранные крючки (условно ≈200–290°).' : 'Вне зоны срабатывания: крючки едут вместе с ножами.'; },
    galevo: function (a, k) { var s = '', j; for (j = 0; j < 4; j++) s += (j ? ', ' : '') + (j + 1) + ': ' + (F.pile(j, k) > 0 ? 'верх' : 'низ'); return 'Нити ворса в этой уточине (в виде «Жаккард»): ' + s + '.'; },
    pulley: function (a) { return 'Ход блока — половина хода крючка (раскрытие зева ' + pct(F.shed(a)) + ').'; },
    pile: function (a, k) { return 'Мостики между тканями подходят к ножу и разрезаются на два пучка. Порядок «верх/низ» меняется по рисунку.'; },
    weftsens: function (a) { return (a >= 130 && a <= 160) || (a >= 190 && a <= 290) ? 'Сейчас окно контроля утка активно.' : 'Сейчас контроль утка не активен.'; },
    release: function (a) { return a >= 296 && a <= 308 ? 'Зажим принимающей рапиры раскрывается — уток освобождается.' : 'Зажим закрыт или рапира ещё в зеве.'; },
    selector: function (a) { return a < 52 ? 'Селектор переключается на уток следующей уточины.' : 'Уток выбран, селектор стоит.'; },
    recuperator: function (a) { return 'Рекуператор: ' + (a >= 55 && a < 145 ? 'отдаёт нить рапире.' : a >= 250 && a < 330 ? 'выбирает слабину.' : 'пауза.'); },
    maindrive: function (a) { return 'Резольвер сообщает контроллеру угол ' + Math.round(a) + '°.'; },
    mainshaft: function (a) { return 'Угол главного вала ' + Math.round(a) + '°, уточина №' + (kk() % 1000) + '.'; },
    edges: function (a) { return a > 300 || a < 40 ? 'Кромочные нити ловят конец утка слева.' : 'Кромки идут в такт зеву.'; }
  };

  /* ---------- индекс «Где что» ---------- */
  var LI = null;
  function locName(id) {
    if (!LI) { LI = {}; ((RC.LOC && RC.LOC.items) || []).forEach(function (i) { LI[i.id] = i.n || ''; }); }
    return LI[id] || '';
  }
  function hasMech(id) { return RC.Where && RC.Where.state && ((RC.LOC.mech || []).some(function (m) { return m.id === id; })); }

  /* ---------- HTML ---------- */
  function viewBar() {
    return '<div class="mach-vs">' + M.views.map(function (v) { return '<button data-m="view" data-v="' + v[0] + '" class="' + (ST.view === v[0] ? 'on' : '') + '">' + v[1] + '</button>'; }).join('') + '</div>';
  }
  function svgHTML() {
    var vw = V.views[ST.view], vb = vw.vb;
    return '<svg id="mach-svg" class="mach-svg' + (ST.sel ? ' dim' : '') + '" viewBox="' + vb.join(' ') + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">' + vw.html() + '</svg>';
  }
  function controls() {
    return '<div class="mach-ct">' +
      '<button data-m="play" id="mach-play" class="pri">' + (ST.play ? '⏸' : '▶') + '</button>' +
      '<button data-m="step" data-v="-15">−15°</button><button data-m="step" data-v="15">+15°</button>' +
      '<button data-m="spd" id="mach-spd">' + ST.spd + '×</button>' +
      '<button data-m="zoom" id="mach-zoom" class="' + (ST.zoom ? 'on' : '') + '">🔍</button>' +
      '<span class="sp"></span><b id="mach-ang">0°</b></div>' +
      '<input type="range" id="mach-sl" min="0" max="359" step="1" value="0">';
  }
  var LEG = {
    side: [['#d6568a', 'ворсовая нить'], ['#8a949c', 'грунтовая основа'], ['#e0a030', 'уток'], ['#9b6bd6', 'рапира'], ['#d9534f', 'нож'], ['#0b5fd0', 'ткань']],
    top: [['#e0a030', 'уток'], ['#9b6bd6', 'рапиры'], ['#d9534f', 'нож'], ['#0b5fd0', 'ткань'], ['#8a949c', 'основа']],
    jac: [['#d6568a', 'ворсовая нить'], ['#6b7ddb', 'нож 1 и крючки'], ['#f2c14e', 'нож 2'], ['#4caf7a', 'соленоид включён']],
    drive: [['#8a949c', 'бердо'], ['#9b6bd6', 'рапиры'], ['#3d8bfd', 'контроль утка'], ['#d6568a', 'жаккард (усл.)'], ['#4caf7a', 'ножницы (усл.)'], ['#e0a030', 'поиск утка']]
  };
  function legHTML() { return '<div class="mach-leg">' + (LEG[ST.view] || []).map(function (l) { return '<span><i class="mc-dot" style="background:' + l[0] + '"></i>' + l[1] + '</span>'; }).join('') + '</div>'; }
  function chartHTML() {
    var h = '<div class="card mc"><div class="row"><b>Диаграмма цикла</b><span class="sp"></span><span class="small muted">нажмите на полосу — перейти к углу</span></div>' +
      '<div class="mc-w"><div class="mc-ax"><span class="mc-lab"></span><span class="mc-sc"><i style="left:0">0°</i><i style="left:25%">90°</i><i style="left:50%">180°</i><i style="left:75%">270°</i><i style="left:100%">360°</i></span></div>';
    var lanes = [['reed', 'Бердо', ['reed']], ['rap', 'Рапиры', ['rap']], ['wc', 'Контроль утка', ['wz1', 'wz2']], ['pf', 'Поиск утка', ['pf']], ['jf', 'Жаккард (усл.)', ['jf']], ['shs', 'Ножницы (усл.)', ['shs']], ['knf', 'Нож (1 проход)', ['knf']]];
    lanes.forEach(function (ln) {
      var part0 = '', bars = '', col = '';
      ln[2].forEach(function (wid) {
        M.windows.forEach(function (w) {
          if (w.id !== wid) return;
          part0 = w.part; col = w.c;
          var seg = w.b > w.a ? [[w.a, w.b]] : [[w.a, 360], [0, w.b]];
          seg.forEach(function (s) { bars += '<i class="mc-bar' + (w.cond ? ' cond' : '') + '" style="left:' + (s[0] / 3.6) + '%;width:' + ((s[1] - s[0]) / 3.6) + '%;background:' + w.c + '" title="' + esc(w.n + ' ' + w.a + '–' + w.b + '°') + '"></i>'; });
        });
      });
      h += '<div class="mc-r" data-m="lane" data-p="' + part0 + '"><span class="mc-lab" data-m="sel" data-id="' + part0 + '"><i class="mc-dot" style="background:' + col + '"></i>' + ln[1] + '</span><span class="mc-b">' + bars + '</span></div>';
    });
    h += '<div class="mc-cwrap"><i class="mc-cur" id="mach-cur"></i></div></div>' +
      '<div class="row wrap" style="gap:6px;margin-top:8px">' + CHIPS.map(function (c) { return '<button class="chipbtn" data-m="ang" data-v="' + c[0] + '">' + c[0] + '° ' + c[1] + '</button>'; }).join('') + '</div>' +
      '<div class="small muted" style="margin-top:6px">Полосы с пунктиром — условные: окна считаны с диаграммы OP стр. 26, настройки CRP (зона контроля утка, поиск утка) и инструкции MJC; у жаккарда, ножниц и ножа точные углы в документах не заданы.</div></div>';
    return h;
  }
  function phaseHTML() { return '<div class="card mach-ph"><div class="row"><b id="mach-pa">Угол 0°</b><span class="sp"></span><span class="small muted" id="mach-pk"></span></div><div id="mach-pt" class="small mach-fx" style="margin-top:4px">' + M.phases.map(function (x, i) { return '<span data-i="' + i + '">' + esc(x[2]) + '</span>'; }).join('') + '</div></div>'; }

  function infoHTML() {
    var p = ST.sel && part(ST.sel);
    if (!p) return '<div class="card mach-hint"><b>Нажмите на любую деталь на схеме</b><div class="small muted" style="margin-top:4px">Откроется описание: что это, как работает, как движется, где стоит на станке и какие позиции схемы к ней относятся. Деталь выделится, остальные приглушатся. Виды переключаются сверху: «Сбоку», «Сверху», «Жаккард», «Привод». Деталь, которую трудно нажать, можно выбрать в списке ниже.</div></div>';
    var inView = p.v.indexOf(ST.view) >= 0;
    var h = '<div class="card mach-info"><div class="row"><b style="font-size:16px">' + esc(p.n) + '</b><span class="sp"></span><button data-m="clear" aria-label="Снять выделение">✕</button></div>' +
      '<div class="small muted" style="margin:2px 0 6px">' + esc(grpName(p.g)) + (p.v.length ? ' · виды: ' + p.v.map(function (v) { return '<a data-m="goview" data-v="' + v + '" data-id="' + p.id + '">' + esc(viewName(v)) + '</a>'; }).join(', ') : ' · на схемах не показана (см. диаграмму цикла)') + (p.cond ? ' · <span class="chip warn">есть условные утверждения</span>' : '') + '</div>';
    if (p.v.length && !inView) h += '<div class="mach-note">Этой детали нет в текущем виде — переключитесь: ' + p.v.map(function (v) { return '<button class="chipbtn" data-m="goview" data-v="' + v + '" data-id="' + p.id + '">' + esc(viewName(v)) + '</button>'; }).join(' ') + '</div>';
    h += '<div class="mach-live" id="mach-live"></div>' +
      '<h5>Что это</h5><p>' + esc(p.d) + '</p><h5>Как работает</h5><p>' + esc(p.w) + '</p>' +
      (p.mv && p.mv !== '—' ? '<h5>Как движется в модели</h5><p>' + esc(p.mv) + '</p>' : '') + '<h5>Где на станке</h5><p>' + esc(p.where) + '</p>';
    h += '<div class="row wrap" style="gap:6px;margin:8px 0">' +
      (FA[p.id] !== undefined ? '<button data-m="focus" data-id="' + p.id + '">⌖ К моменту ' + FA[p.id] + '°</button>' : '') +
      (p.v.indexOf(ST.view) >= 0 ? '<button data-m="zoom" class="' + (ST.zoom ? 'on' : '') + '">🔍 Приблизить</button>' : '') + '</div>';
    if (p.el && p.el.length) {
      h += '<h5>Позиции электросхемы («Где что»)</h5><div class="row wrap" style="gap:6px">' + p.el.slice(0, 14).map(function (id) {
        var n = locName(id); return '<button class="chipbtn" data-m="loc" data-id="' + esc(id) + '">' + esc(id) + (n ? ' · ' + esc(n.length > 26 ? n.slice(0, 25) + '…' : n) : '') + '</button>';
      }).join('') + '</div>';
    }
    var ms = (p.mech || []).filter(hasMech);
    if (ms.length) {
      h += '<h5>Справочник по механике</h5><div class="row wrap" style="gap:6px">' + ms.map(function (id) {
        var nm = id; (RC.LOC.mech || []).forEach(function (m) { if (m.id === id) nm = m.n; });
        return '<button class="chipbtn" data-m="mech" data-id="' + id + '">' + esc(nm.length > 40 ? nm.slice(0, 39) + '…' : nm) + '</button>';
      }).join('') + '</div>';
    }
    if (RC.Share) h += '<div class="row" style="margin-top:8px">' + RC.Share.btn(function () {
      var it = [{ k: 'info', h: 'Что это', text: p.d, md: false }, { k: 'info', h: 'Как работает', text: p.w, md: false }];
      if (p.mv && p.mv !== '—') it.push({ k: 'note', h: 'Как движется в модели', text: p.mv, md: false });
      it.push({ k: 'mach', h: 'Где на станке', text: p.where, md: false });
      if (p.el && p.el.length) it.push({ k: 'src', h: 'Позиции электросхемы («Где что»)', md: false, text: p.el.map(function (id) { var n = locName(id); return id + (n ? ' — ' + n : ''); }).join('\n') });
      var ms2 = (p.mech || []).filter(hasMech); if (ms2.length) it.push({ k: 'src', h: 'Справочник по механике', md: false, text: ms2.map(function (id) { var nm = id; (RC.LOC.mech || []).forEach(function (m) { if (m.id === id) nm = m.n; }); return nm; }).join('\n') });
      return { title: p.n, sub: '⚙️ Станок · механика · ' + grpName(p.g) + (p.v.length ? ' · виды: ' + p.v.map(viewName).join(', ') : ''), items: it, warn: 'Источник: ' + p.src };
    }, '📤 Экспорт', '') + '</div>';
    h += '<div class="small muted" style="margin-top:8px">Источник: ' + esc(p.src) + '</div></div>';
    return h;
  }
  function listHTML() {
    var q = ST.q.trim().toLowerCase().replace(/ё/g, 'е'), h = '';
    h += '<div class="card"><div class="row"><b>Узлы станка</b><span class="sp"></span><span class="small muted">' + M.order.length + '</span></div>' +
      '<input type="search" id="mach-q" placeholder="Нож, бердо, рапира, галево, навой…" value="' + esc(ST.q) + '" autocomplete="off">' +
      '<div class="row wrap" style="gap:6px;margin-top:8px"><button class="chipbtn' + (ST.grp === '' ? ' on' : '') + '" data-m="grp" data-v="">Все</button>' + M.groups.map(function (gr) { return '<button class="chipbtn' + (ST.grp === gr[0] ? ' on' : '') + '" data-m="grp" data-v="' + gr[0] + '">' + esc(gr[1]) + '</button>'; }).join('') + '</div></div><div id="mach-list">' + listItems() + '</div>';
    return h;
  }
  function listItems() {
    var q = ST.q.trim().toLowerCase().replace(/ё/g, 'е'), h = '', n = 0;
    M.order.forEach(function (id) {
      var p = part(id);
      if (ST.grp && p.g !== ST.grp) return;
      if (q) { var hay = (p.n + ' ' + p.d + ' ' + p.w + ' ' + p.where).toLowerCase().replace(/ё/g, 'е'); if (RC.Exact.on() ? !RC.Exact.test(hay, q) : hay.indexOf(q) < 0) return; }
      n++;
      h += '<div class="mach-li' + (ST.sel === id ? ' on' : '') + '" data-m="sel" data-id="' + id + '"><b>' + esc(p.n) + '</b><div class="small muted">' + esc(grpName(p.g)) + ' · ' + (p.v.length ? p.v.map(viewName).join(', ') : 'нет на схемах') + '</div></div>';
    });
    var at = q && RC.Atlas ? RC.Atlas.blockHtml(ST.q) : '';
    return (n ? h : '<div class="card small muted">Ничего не найдено.</div>') + at;
  }

  /* ---------- вкладка ---------- */
  function modeBar() { return '<div class="seg mach-mode"><button data-m="mode" data-me="mode" data-v="mech" class="' + (ST.mode !== 'el' ? 'on' : '') + '">⚙️ Механика</button><button data-m="mode" data-me="mode" data-v="el" class="' + (ST.mode === 'el' ? 'on' : '') + '">⚡ Электрика</button></div>'; }
  RC.tabs.mach = function (view) {
    if (ST.mode === 'el' && RC.MachEl) {
      if (ST.raf) { g.cancelAnimationFrame(ST.raf); ST.raf = 0; }
      closePop();
      view.innerHTML = modeBar() + RC.MachEl.html();
      RC.MachEl.wire(view, function () { RC.go('mach', true); });
      return;
    }
    if (RC.MachEl) RC.MachEl.stop();
    V.reset();
    var cap = (M.views.filter(function (v) { return v[0] === ST.view; })[0] || [0, 0, ''])[2];
    var h = (RC.MachEl ? modeBar() : '') + '<div class="mach">' + viewBar() + '<div class="mach-stick"><div class="card mach-card"><div id="mach-wrap" class="mach-wrap">' + svgHTML() + '</div>' + controls() + '</div></div><div class="small muted mach-vcap" id="mach-cap">' + esc(cap) + '</div>' + legHTML() +
      '<div id="mach-info">' + infoHTML() + '</div>' + phaseHTML() + chartHTML() + listHTML() +
      '<div class="small muted" style="margin:10px 2px">Модель учебная: порядок и фазы цикла взяты из руководств (RCE2+, RCi), CRP и инструкции MJC; формы кривых движения упрощены. Что условно — помечено в карточках.</div></div>';
    view.innerHTML = h;
    ST.phIdx = -1;
    applySel(); wire(view); setZoom(); start();
  };

  function wire(view) {
    view.onclick = function (e) {
      if (Date.now() - ST.lpT < 400 && !(e.target.closest && e.target.closest('#mach-pop'))) return;
      var t = e.target, p = null, a = null;
      while (t && t !== view) {
        if (t.getAttribute) {
          if (!p && t.getAttribute('data-p') && t.classList && t.classList.contains('mp')) p = t.getAttribute('data-p');
          if (t.getAttribute('data-m')) { a = t; break; }
        }
        t = t.parentNode;
      }
      if (!a && p) { select(p, false); return; }
      if (!a) return;
      var m = a.getAttribute('data-m'), v = a.getAttribute('data-v'), id = a.getAttribute('data-id');
      if (m === 'mode') { ST.mode = v; RC.go('mach', true); return; }
      if (m === 'more') { closePop(); select(id, true); }
      else if (m === 'view') { ST.view = v; ST.zoom = false; RC.go('mach', true); }
      else if (m === 'play') { ST.play = !ST.play; a.textContent = ST.play ? '⏸' : '▶'; }
      else if (m === 'step') { setAngle(ang() + (+v)); ST.play = false; syncPlay(); }
      else if (m === 'spd') { var i = SPD.indexOf(ST.spd); ST.spd = SPD[(i + 1) % SPD.length]; a.textContent = ST.spd + '×'; }
      else if (m === 'zoom') { ST.zoom = !ST.zoom; setZoom(); [].forEach.call(view.querySelectorAll('[data-m=zoom]'), function (b) { b.classList.toggle('on', ST.zoom); }); }
      else if (m === 'ang') { setAngle(+v); ST.play = false; syncPlay(); }
      else if (m === 'sel') { select(id, true); }
      else if (m === 'lane') { if (!a.getAttribute('data-p')) return; var b = a.querySelector('.mc-b'), r = b.getBoundingClientRect(); var x = (e.clientX - r.left) / r.width; if (x >= 0 && x <= 1) { setAngle(Math.round(x * 360)); ST.play = false; syncPlay(); } select(a.getAttribute('data-p'), false); }
      else if (m === 'clear') { select(null, false); }
      else if (m === 'goview') { ST.view = v; ST.sel = id; ST.zoom = false; RC.go('mach', true); }
      else if (m === 'focus') { setAngle(FA[id]); ST.play = false; syncPlay(); }
      else if (m === 'loc') { if (!(RC.Where && RC.Where.open && RC.Where.open(id))) RC.toast('Элемент не найден в базе «Где что»'); }
      else if (m === 'mech') { if (RC.Where && RC.Where.state) { RC.Where.state.sel = { t: 'm', id: id }; RC.go('where'); } }
      else if (m === 'grp') { ST.grp = v; var l = view.querySelector('#mach-list'); if (l) l.innerHTML = listItems(); [].forEach.call(view.querySelectorAll('[data-m=grp]'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === ST.grp); }); }
    };
    wirePress(view.querySelector('#mach-wrap'));
    var sl = view.querySelector('#mach-sl');
    if (sl) sl.oninput = function () { setAngle(+sl.value); ST.play = false; syncPlay(); };
    var q = view.querySelector('#mach-q'), tm = null;
    if (q) q.oninput = function () { ST.q = q.value; clearTimeout(tm); tm = setTimeout(function () { var l = view.querySelector('#mach-list'); if (l) l.innerHTML = listItems(); }, 120); };
  }
  function syncPlay() { var b = document.getElementById('mach-play'); if (b) b.textContent = ST.play ? '⏸' : '▶'; }
  function setAngle(a) { a = ((a % 360) + 360) % 360; ST.T = kk() * 360 + a; draw(true); }

  function select(id, scroll) {
    ST.sel = id && part(id) ? (ST.sel === id && !scroll ? null : id) : null;
    if (id && ST.sel === null && !scroll) { /* повторное нажатие снимает выделение */ }
    var p = ST.sel && part(ST.sel);
    if (p && p.v.length && p.v.indexOf(ST.view) < 0 && scroll) { ST.view = p.v[0]; ST.zoom = false; RC.go('mach', true); var el0 = document.getElementById('mach-info'); if (el0) el0.scrollIntoView({ block: 'nearest' }); return; }
    var inf = document.getElementById('mach-info'); if (inf) inf.innerHTML = infoHTML();
    var l = document.getElementById('mach-list'); if (l) l.innerHTML = listItems();
    applySel();
    if (!ST.sel) ST.zoom = false;
    setZoom();
    if (scroll && inf) { var vw = document.getElementById('view'); if (vw) vw.scrollTop = 0; }
    draw(true);
  }
  function applySel() {
    var svg = document.getElementById('mach-svg'); if (!svg) return;
    svg.setAttribute('class', 'mach-svg' + (ST.sel ? ' dim' : ''));
    [].forEach.call(svg.querySelectorAll('.mp'), function (e) { var on = ST.sel && e.getAttribute('data-p') === ST.sel; e.setAttribute('class', 'mp' + (on ? ' sel' : '')); });
  }
  function setZoom() {
    var svg = document.getElementById('mach-svg'); if (!svg) return;
    var vb = V.views[ST.view].vb, W = vb[2], H = vb[3];
    if (!ST.zoom || !ST.sel) { svg.setAttribute('viewBox', vb.join(' ')); return; }
    var els = svg.querySelectorAll('.mp.sel'); if (!els.length) { svg.setAttribute('viewBox', vb.join(' ')); return; }
    var sr = svg.getBoundingClientRect(), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    [].forEach.call(els, function (e) {
      var r = e.getBoundingClientRect(); if (!r.width && !r.height) return;
      var ax = (r.left - sr.left) / sr.width * W, ay = (r.top - sr.top) / sr.height * H, bx = (r.right - sr.left) / sr.width * W, by = (r.bottom - sr.top) / sr.height * H;
      x0 = Math.min(x0, ax); y0 = Math.min(y0, ay); x1 = Math.max(x1, bx); y1 = Math.max(y1, by);
    });
    if (x0 > x1) { svg.setAttribute('viewBox', vb.join(' ')); return; }
    var w = Math.max(240, (x1 - x0) + 70), hh = w * H / W; if ((y1 - y0) + 70 > hh) { hh = (y1 - y0) + 70; w = hh * W / H; }
    if (w >= W) { svg.setAttribute('viewBox', vb.join(' ')); return; }
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, vx = Math.max(0, Math.min(W - w, cx - w / 2)), vy = Math.max(0, Math.min(H - hh, cy - hh / 2));
    svg.setAttribute('viewBox', f(vx) + ' ' + f(vy) + ' ' + f(w) + ' ' + f(hh));
  }
  function f(x) { return Math.round(x * 10) / 10; }

  /* ---------- отрисовка и цикл ---------- */
  function phaseIdx(a) { var i; for (i = 0; i < M.phases.length; i++) if (a >= M.phases[i][0] && a < M.phases[i][1]) return i; return M.phases.length - 1; }
  // «живая» строка фиксированной высоты: невидимые самые длинные варианты задают размер блока, чтобы он не прыгал
  function setLive(lv, txt) {
    var id = ST.sel || '';
    if (lv.getAttribute('data-id') !== id) {
      lv.setAttribute('data-id', id); lv.className = 'mach-live mach-fx';
      var fn = LIVE[id], seen = {}, arr = [], a, k;
      if (fn) { for (k = 0; k < 2; k++) for (a = 0; a < 360; a += 3) { var t = fn(a, k); if (!seen[t]) { seen[t] = 1; arr.push(t); } } }
      arr.sort(function (x, y) { return y.length - x.length; });
      lv.innerHTML = arr.slice(0, 6).map(function (t) { return '<span class="fx-s">' + esc(t) + '</span>'; }).join('') + '<span class="fx-c on"></span>';
    }
    var c = lv.lastChild; if (c) c.textContent = txt || '';
  }
  function draw(force) {
    var svg = document.getElementById('mach-svg'); if (!svg) return false;
    var a = ang(), k = kk(), vw = V.views[ST.view];
    vw.upd(a, k, ST.T);
    var ae = document.getElementById('mach-ang'); if (ae) ae.textContent = Math.round(a) + '°';
    var sl = document.getElementById('mach-sl'); if (sl && +sl.value !== Math.round(a) % 360) sl.value = Math.round(a) % 360;
    var cur = document.getElementById('mach-cur'); if (cur) cur.style.left = (a / 3.6) + '%';
    var pi = phaseIdx(a);
    if (pi !== ST.phIdx || force) {
      ST.phIdx = pi;
      var pt = document.getElementById('mach-pt'); if (pt) [].forEach.call(pt.children, function (c, i) { c.className = i === pi ? 'on' : ''; });
    }
    var pa = document.getElementById('mach-pa'); if (pa) pa.textContent = 'Угол ' + Math.round(a) + '°';
    var pk = document.getElementById('mach-pk'); if (pk) pk.textContent = 'уточина № ' + (k % 1000);
    ST.liveN++;
    if (force || ST.liveN % 6 === 0) {
      var lv = document.getElementById('mach-live');
      var pl = document.getElementById('mach-pop-l'); if (pl && ST.pop) pl.textContent = popText(ST.pop.id);
      if (lv) { var fn = ST.sel && LIVE[ST.sel]; setLive(lv, fn ? fn(a, k) : null); lv.style.display = fn ? '' : 'none'; }
    }
    return true;
  }
  function loop(ts) {
    ST.raf = 0;
    if (!document.getElementById('mach-svg')) return;
    var dt = ST.last ? (ts - ST.last) / 1000 : 0; ST.last = ts;
    if (ST.play && dt < 0.3) ST.T += ST.spd * BASE * dt;
    draw(false);
    ST.raf = g.requestAnimationFrame(loop);
  }
  function start() {
    if (ST.raf) g.cancelAnimationFrame(ST.raf);
    ST.last = 0; draw(true);
    ST.raf = g.requestAnimationFrame(loop);
  }


  /* ---------- долгое нажатие: всплывающая подсказка о детали ---------- */
  var PRESS_MS = 450;
  function partAt(t, root) {
    while (t && t !== root) { if (t.getAttribute && t.classList && t.classList.contains('mp') && t.getAttribute('data-p')) return t.getAttribute('data-p'); t = t.parentNode; }
    return null;
  }
  function firstSentences(t, max) {
    var i = t.indexOf('. ');
    var s = i > 40 ? t.slice(0, i + 1) : t;
    if (s.length > max) s = s.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
    return s;
  }
  function closePop() {
    if (ST.pop && ST.pop.tm) clearTimeout(ST.pop.tm);
    var e = document.getElementById('mach-pop'); if (e && e.parentNode) e.parentNode.removeChild(e);
    [].forEach.call(document.querySelectorAll('#mach-svg .mp.pk'), function (x) { x.setAttribute('class', 'mp' + (ST.sel && x.getAttribute('data-p') === ST.sel ? ' sel' : '')); });
    ST.pop = null;
  }
  function popText(id) {
    var fn = LIVE[id]; return fn ? fn(ang(), kk()) : '';
  }
  /* кнопка «📍 В документации»: первая связанная позиция электросхемы (карточка с чертежом и страницей схемы) или раздел справочника */
  function docBtn(p) {
    var i, el = p.el || [], mm = (p.mech || []).filter(hasMech);
    for (i = 0; i < el.length; i++) if (locName(el[i])) return '<button data-m="loc" data-id="' + esc(el[i]) + '">📍 В документации</button>';
    if (mm.length) return '<button data-m="mech" data-id="' + mm[0] + '">📍 В документации</button>';
    return '';
  }
  function showPop(wrap, id, cx, cy) {
    closePop();
    var p = part(id); if (!p) return;
    [].forEach.call(wrap.querySelectorAll('.mp[data-p="' + id + '"]'), function (x) { x.setAttribute('class', x.getAttribute('class') + ' pk'); });
    var d = document.createElement('div'); d.id = 'mach-pop'; d.className = 'mach-pop';
    var live = popText(id);
    d.innerHTML = '<b>' + esc(p.n) + '</b><div class="small muted">' + esc(grpName(p.g)) + (p.cond ? ' · есть условное' : '') + '</div><div class="mp-t">' + esc(firstSentences(p.d, 190)) + '</div>' +
      (live ? '<div class="mp-l" id="mach-pop-l">' + esc(live) + '</div>' : '') +
      '<div class="mp-w"><span class="muted">Где по документации:</span> ' + esc(firstSentences(p.where, 150)) + '</div>' +
      '<div class="mp-w"><span class="muted">Источник:</span> ' + esc(p.src) + '</div>' +
      '<div class="mp-b"><button class="pri" data-m="more" data-id="' + id + '">Описание</button>' + docBtn(p) + '</div>';
    wrap.appendChild(d);
    var vw = g.innerWidth || document.documentElement.clientWidth, vh = g.innerHeight || document.documentElement.clientHeight;
    var w = Math.min(290, vw - 16);
    d.style.width = w + 'px';
    d.style.maxHeight = (vh - 16) + 'px';
    var h = d.offsetHeight;
    var x = Math.max(8, Math.min(vw - w - 8, cx - w / 2));
    var y = cy - h - 18;
    if (y < 8) y = cy + 22;
    if (y + h > vh - 8) y = Math.max(8, vh - h - 8);
    d.style.left = x + 'px'; d.style.top = y + 'px';
    ST.pop = { id: id, tm: setTimeout(closePop, 12000) };
    if (g.navigator && g.navigator.vibrate) { try { g.navigator.vibrate(15); } catch (e) {} }
  }
  function wirePress(wrap) {
    if (!wrap) return;
    var tm = null, sx = 0, sy = 0, pid = null, fired = false;
    wrap.oncontextmenu = function (e) { e.preventDefault(); return false; };
    var vwScroll = document.getElementById('view'); if (vwScroll) vwScroll.onscroll = function () { if (ST.pop) closePop(); };
    wrap.onpointerdown = function (e) {
      if (e.target.closest && e.target.closest('#mach-pop')) return;
      closePop();
      var id = partAt(e.target, wrap); if (!id) return;
      sx = e.clientX; sy = e.clientY; pid = e.pointerId;
      clearTimeout(tm);
      tm = setTimeout(function () { tm = null; fired = true; showPop(wrap, id, sx, sy); }, PRESS_MS);
    };
    var cancel = function () { if (tm) { clearTimeout(tm); tm = null; } };
    wrap.onpointermove = function (e) { if (tm && (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10)) cancel(); };
    wrap.onpointerup = function () { cancel(); if (fired) { fired = false; ST.lpT = Date.now(); } };
    wrap.onpointercancel = function () { cancel(); fired = false; };
    wrap.onpointerleave = cancel;
  }

  /* ---------- API ---------- */
  Y.back = function () {
    if (S_tab() !== 'mach') return false;
    if (ST.mode === 'el' && RC.MachEl) { if (RC.MachEl.state.sel) { RC.MachEl.state.sel = null; RC.go('mach', true); return true; } return false; }
    if (ST.pop) { closePop(); return true; }
    if (ST.zoom) { ST.zoom = false; setZoom(); [].forEach.call(document.querySelectorAll('[data-m=zoom]'), function (b) { b.classList.remove('on'); }); return true; }
    if (ST.sel) { select(null, false); return true; }
    return false;
  };
  function S_tab() { return RC.S && RC.S.tab; }
  Y.open = function (id, view) {
    if (!part(id)) return false;
    ST.sel = id; var p = part(id); ST.view = view || (p.v.indexOf(ST.view) >= 0 ? ST.view : (p.v[0] || ST.view)); ST.zoom = false;
    RC.go('mach'); return true;
  };
  Y.setAngle = setAngle;
  Y.openEl = function (d, sel) { ST.mode = 'el'; if (RC.MachEl) RC.MachEl.open(d, sel); RC.go('mach'); };
})(window);
