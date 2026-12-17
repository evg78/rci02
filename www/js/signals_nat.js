/* 1.44.0 — «🔌 Сигналы» → «🖼 Натурально»: имитатор индикации как на станке.
   • Платы — картинки листов компоновки (DRM, DRM3, IOR, CBI ×3, JIF); коробки датчиков — фото с листов; модули ввода-вывода
     (X20, модули безопасности, коробки без фото) — нарисованы по выводам листа.
   • Режим «станок включён»: питание горит; нормально замкнутые цепи (аварийные стопы, двери, световые барьеры, «готов», «OK»,
     уровни, давления, термодатчики PTC…) в норме горят зелёным; «⚡ Сработал» меняет состояние (зелёный гаснет / загорается),
     «✂ Обрыв» — гаснет, «⚡ КЗ» — красный; ошибки плат (PTC Error, Error CBI с кодом миганий 2× «аварийный стоп»…) — по листам.
   • Какие цепи «в норме горят» — по назначению вывода (условно). ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, $ = RC.$, esc = RC.esc, G = RC.Sig; if (!G || !G._) return;
  var ST = G.state, I = G._, N = function () { return RC.SIGNAT || { boards: {}, units: {} }; };
  if (ST.pwr == null) ST.pwr = true;
  var PWRL = /^(IRM PWR|PWR|24V_IN|24VIN|5Vlog|5V|3V3|V_IN|V_JC|V_LIF|24V_IO|24VIO|24V_Iso|24V_MC|24V_Warp OK|PWR_WARP|12V|24VPWR|1V2|2V5|5VCAN|V_BC|V_PF|V_SB|K_PF|K_SB|TX|RX|Rx1|Rx2|CPU run|FPGA run|READY)$/;
  var PWRROW = /^(\+?24 ?V|0 ?V|24VIO|24VIN|24VOP|0VOP|24VBUS|PE|GND|24V\w*)$/i;
  // нормально «горит» при включённом станке (условно — по назначению вывода)
  var NORM = /emergency|e-?stop|\bstd\b|safety|door|light ?barrier|lightswitch|light switch|\bok\b|ready|\brdy|level|pressure|closed|thermal|\bptc|temperat|\bfan\b|flow|interlock|watch|feedback|run enable|power fail|detection (380|600)|cover|protection|rope|warp ?det|tension|not overload|no error|knife safety|limit ok|\bnc\b/i;
  var NOTN = /signali[sz]ation|lamp|valve|clutch|brake release|enable take|drive enable|drive on|out\b|output|motor (forw|rev)|forwards|reverse|horn|spare|reserve|foreseen/i;
  function key(s) { return String(s || '').toUpperCase().replace(/[\s_\/&]/g, ''); }
  // подпись вывода иногда слиплась с соседним текстом листа («Ready Main Motor Drive IN12 5») — ищем имя вывода с конца
  function pinAlt(lab, conn, rk) {
    var t = String(lab || '').trim().split(/\s+/); if (t.length > 1 && /^\d+$/.test(t[t.length - 1])) t.pop();
    for (var i = t.length - 1; i >= 0; i--) { var k1 = pinKey(t[i], conn); if (k1 && rk[k1] && /\d/.test(k1)) return k1; if (i > 0) { var k2 = pinKey(t[i - 1] + ' ' + t[i], conn); if (k2 && rk[k2]) return k2; } }
    return '';
  }
  function pinKey(lab, conn) {
    var t = String(lab || '').trim().split(/\s+/);
    if (t.length > 1 && /^\d+$/.test(t[t.length - 1])) t.pop();
    if (t.length > 1 && /^PTC/i.test(t[0])) return '';
    var k = key(t.join(''));
    var m = /^PTC(\d)[AB]?$/.exec(k); if (m) return 'PTC' + m[1];
    if (/^(PWR|GND)ISO/.test(k) || /^GND/.test(k)) return '';
    if (conn === 'X19' && k === 'RDY') return 'BUFRDY';
    if (conn === 'X19' && k === 'ENABLE1') return 'BUFEN';
    if (k === 'MASL' || k === 'MA/SL') return 'MASL';
    m = /^PXSTLO(\d)$/.exec(k); if (m) return 'PXSTLO' + m[1];
    return k;
  }
  function rowAt(m, o) { if (o.dv) { var x = ['', '', o.lab || '']; x.dv = o.dv; return x; } var u = I.D(m).U[o.u]; if (!u) return null; if (o.o != null) { var p = u.o[o.o]; return p ? ['O' + p[0], p[1], p[2]] : null; } return u.g[o.g] && u.g[o.g][2][o.r]; }
  function devsRow(r) { return r ? (r.dv || I.devsOf(r[1], r[2])) : []; }
  function isOutRow(r, u) { var l = String(r[0] || ''); if (/^(OUT|DO|Q\d|ISO ?OUT|DRV ?ON|PWR DRV|DRVEN|LT\b|LMPTST|WHIP|VALVE)/i.test(l)) return true; if (/^(IN|DI|I\d|ISO ?IN|PTC|IF|IR|SIG|WARP)/i.test(l)) return false; var ds = devsRow(r); return ds.length && ds.every(function (v) { return /-(Y|H|M|K)\d/.test(v); }); }
  function normOn(r, u) {
    if (!r) return false; var d = (r[2] || '') + ' ' + (r[0] || '');
    if (PWRROW.test(String(r[0] || '').split(/\s+/)[0])) return true;
    if (isOutRow(r, u)) return false;
    if (/^PTC\d/i.test(r[0] || '')) return true;
    if (NOTN.test(r[2] || '')) return false;
    if (/-(B|S)\d/.test(devsRow(r).join(' ')) && /emergency|safety|door|barrier|level|pressure|thermal|flow|rope|cover/i.test(I.bomN(devsRow(r)[0]) || '')) return true;
    return NORM.test(d);
  }
  // состояние вывода: 0 — не горит, 1 — зелёный, 2 — красный (КЗ / перегрев / ошибка), 3 — питание
  function rowLed(m, r, u) {
    if (!ST.pwr || !r) return 0;
    if (PWRROW.test(String(r[0] || '').split(/\s+/)[0]) && !devsRow(r).length) return 3;
    var a = I.act(m), ds = devsRow(r), st = null;
    ds.forEach(function (v) { var s = a[v]; if (!s) return; if (s === 3 || (s === 1 && /^PTC/i.test(r[0] || ''))) st = 2; else if (s === 2) { if (st == null) st = 0; } else if (st == null) st = 'tog'; });
    var n = normOn(r, u);
    if (st === 2) return 2;
    if (st === 0) return 0;
    if (st === 'tog') return n ? 0 : 1;
    return n ? 1 : 0;
  }
  G.rowLed = function (m, o) { var u = I.D(m).U[o.u]; return rowLed(m, rowAt(m, o), u); };
  var MAPC = {};
  function bmap(m, bk) {
    var ck = m + '|' + bk; if (MAPC[ck]) return MAPC[ck];
    var b = N().boards[bk], d = I.D(m), lk = {}, res = { led: {}, units: [] };
    var rk = {};
    b.led.forEach(function (l, i) { var k = key(l[2]); if (!(k in lk)) lk[k] = i; var r0 = (b.alias && b.alias[k]) || k; (rk[r0] = rk[r0] || []).push(i); });
    if (b.dm) Object.keys(b.dm).forEach(function (lab) { var i = lk[key(lab)]; if (i != null) (res.led[i] = res.led[i] || []).push({ dv: b.dm[lab], lab: lab, conn: '' }); });
    var U = N().units[m] || {};
    d.U.forEach(function (u, ui) {
      if (U[u.s] !== bk) return; res.units.push(ui);
      if (b.box) { (u.o || []).forEach(function (p, pi) { var k = 'P' + p[0]; if (k in lk) (res.led[lk[k]] = res.led[lk[k]] || []).push({ u: ui, o: pi, conn: 'XI' + p[0] }); }); return; }
      (u.g || []).forEach(function (gr, gi) { gr[2].forEach(function (r, ri) { var k = pinKey(r[0], gr[0]); if (k && !rk[k]) k = pinAlt(r[0], gr[0], rk); if (!k || !rk[k]) return; rk[k].forEach(function (i) { (res.led[i] = res.led[i] || []).push({ u: ui, g: gi, r: ri, conn: gr[0] }); }); }); });
    });
    return (MAPC[ck] = res);
  }
  function estopAct(m) { var a = I.act(m); return Object.keys(a).some(function (v) { return a[v] && /emergency/i.test(I.bomN(v) || ''); }); }
  function simKey(m, bk, i) { return m + '|' + bk + '|' + i; }
  function simOf(m, bk, i) { var v = (ST.ledSim || {})[simKey(m, bk, i)]; return v == null ? null : v; }
  function boxLed(m, bk, i, uSel) { var mp = bmap(m, bk), d = I.D(m), o = (mp.led[i] || []).filter(function (z) { return uSel == null || z.u === uSel; })[0]; return o ? rowLed(m, rowAt(m, o), d.U[o.u]) : 0; }
  function finalLed(m, bk, i, uSel) { if (!ST.pwr) return 0; var v = simOf(m, bk, i); if (v != null) return v; return N().boards[bk].box ? boxLed(m, bk, i, uSel) : ledState(m, bk, i, uSel); }
  G.finalLed = finalLed;
  // почему светодиод не связан с датчиком: вывод не используется на этом станке / служебная индикация / сигнал без устройства в перечне
  var SVC = /^(Error|ERROR|MSB|Config|Safe|IRM (Error|Status)|Comm Error\d?|Trig \d|Funct \d|Buf_En|Buf_Rdy|Buffer( Full| On)?|V_Buffer|Brake Error|24V_Brake|Enc [ABZ]|WD Out|[ABC][12]|[AB]_PSC|nRdy|Ready|STATUS|DIAGNOSTIC ERROR|Comm Error|LOCO|MaSl|Cal|Calibrate|LT|LmpTst|Opto RX|Pos|MSB|BCU not ready|X15|Interlock)$/;
  function ledKind(m, bk, i) {
    var b = N().boards[bk], l = b.led[i], mp = bmap(m, bk).led[i] || [];
    if (PWRL.test(l[2])) return 'pwr';
    if (!mp.length) return SVC.test(l[2]) ? 'svc' : 'free';
    var ds = []; mp.forEach(function (o) { ds = ds.concat(devsRow(rowAt(m, o))); });
    return ds.length ? 'dev' : 'sig';
  }
  G.ledKind = ledKind;
  function ledState(m, bk, i, uSel) {
    if (!ST.pwr) return 0;
    var b = N().boards[bk], l = b.led[i], mp = bmap(m, bk).led[i] || [], st = 0, d = I.D(m);
    if (PWRL.test(l[2])) return 3;
    mp.forEach(function (o) { if (uSel != null && o.u !== uSel) return; var s = rowLed(m, rowAt(m, o), d.U[o.u]); if (s === 2) st = 2; else if ((s === 1 || s === 3) && st < 2) st = 1; });
    var sp = special(m, bk, l[2], mp, uSel); if (sp != null) return sp;
    if (/^PTC Error$/.test(l[2])) { st = 0; b.led.forEach(function (x, j) { if (/^PTC \d$/.test(x[2]) && ledState(m, bk, j, uSel) === 2) st = 2; }); }
    if (/^Error$/.test(l[2]) && /cbi/.test(bk) && estopAct(m)) st = 4; // мигает 2× — «Emergency Stop» (по коду на плате)
    if (/^(IRM Status|STATUS|Ready)$/.test(l[2])) st = 1;
    return st;
  }
  // особые светодиоды (по надписям на платах): BCU — Ex / OEx / ERROR каналов; плата утка — DET, BRAKE, ERROR BRAKE; выпрямитель ABR — Err / Stat
  function dst(m, mp, uSel) { var a = I.act(m), s = 0; mp.forEach(function (o) { if (uSel != null && o.u != null && o.u !== uSel) return; devsRow(rowAt(m, o)).forEach(function (v) { if (a[v] > s) s = a[v]; }); }); return s; }
  function special(m, bk, lab, mp, uSel) {
    var s;
    if (bk === 'rci_bcu') {
      if (/BCU not ready|OEx$/.test(lab)) return 0;
      s = dst(m, mp, uSel);
      if (/_Ex$/.test(lab)) return s === 1 ? 1 : 0;
      if (/_ERROR$/.test(lab)) return s === 2 ? 5 : s === 3 ? 2 : 0;
    }
    if (bk === 'rci_weft') {
      if (/^(BRAKE CLEAN|CREEL BRAKE)/.test(lab)) return 0;
      s = dst(m, mp, uSel);
      if (/^ERROR BRAKE/.test(lab)) return s === 2 ? 5 : s === 3 ? 6 : 0;
      if (/^(DET|BRAKE) \d/.test(lab)) return s === 1 ? 1 : 0;
    }
    if (bk === 'rce_abr') {
      s = dst(m, mp, uSel);
      if (lab === 'Stat') return s === 1 ? 7 : s ? 0 : 8;
      if (lab === 'Err') return s === 2 ? 2 : s === 3 ? 6 : 0;
    }
    return null;
  }
  function devLeds(m, dv) {
    var out = [];
    boardsOf(m).forEach(function (bk) { var mp = bmap(m, bk); Object.keys(mp.led).forEach(function (i) { mp.led[i].forEach(function (o) { if (devsRow(rowAt(m, o)).indexOf(dv) >= 0) out.push({ bk: bk, i: +i, u: o.u }); }); }); });
    ((N().terms || {})[m] || []).forEach(function (T, ti) { T.items.forEach(function (it, ii) { if (it[2].indexOf(dv) >= 0 || it[3].indexOf(dv) >= 0) { if (!out.some(function (z) { return z.term === ti; })) out.push({ term: ti, ii: ii }); } }); });
    // модули без картинки (X20, безопасность, коробки без фото)
    var d = I.D(m), x = I.ix(m).dev[dv] || [];
    x.forEach(function (o) { var u = d.U[o.u]; if (modUnit(m, u) && !out.some(function (z) { return z.mu === o.u; })) out.push({ mu: o.u, o: o }); });
    return out;
  }
  G._bmap = function (m, bk) { return bmap(m, bk); }; G._rowAt = function (m, o) { return rowAt(m, o); };
  G.devLeds = function (m, dv) { return devLeds(m, dv).filter(function (x) { return x.bk; }); };
  function boardsOf(m) { var U = N().units[m] || {}, seen = {}, out = []; Object.keys(U).forEach(function (s) { if (!seen[U[s]]) { seen[U[s]] = 1; out.push(U[s]); } }); ((N().extra || {})[m] || []).forEach(function (k) { if (!seen[k]) { seen[k] = 1; out.push(k); } }); return out; }
  function modUnit(m, u) { return (u.k === 'x20' || u.k === 'safe' || (u.k === 'box' && !(N().units[m] || {})[u.s])); }

  /* ---------- список ---------- */
  function tabs() { var L = I.L; return '<div class="seg sg-tabs" style="margin:8px 0">' + [['units', L('🧩 Платы', '🧩 Boards')], ['nat', L('🖼 Натурально', '🖼 Real view')], ['devs', L('🎛 Датчики', '🎛 Sensors')], ['act', L('⚡ Сработало', '⚡ Triggered') + ' ' + Object.keys(I.act()).length]].map(function (t) { return '<button data-sgt="' + t[0] + '" class="' + (ST.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>'; }
  function pwrBar() { var L = I.L; return '<div class="nat-pwr"><span class="nat-pl ' + (ST.pwr ? 'on' : '') + '"></span><b>' + (ST.pwr ? L('Станок включён', 'Machine ON') : L('Станок выключен', 'Machine OFF')) + '</b><span class="sp"></span><button class="small" data-npw="1">' + (ST.pwr ? L('⏻ Выключить', '⏻ Switch off') : L('⏻ Включить', '⏻ Switch on')) + '</button></div>'; }
  G.natList = function (view) {
    var m = ST.m, L = I.L, B = boardsOf(m), d = I.D(m);
    var h = I.top() + tabs() + pwrBar();
    function card(img, title, sub, on, attr) { return '<div class="card nat-card" ' + attr + '>' + (img ? '<img src="' + img + '" alt="" loading="lazy">' : '<div class="nat-mimg">' + img2 + '</div>') + '<div class="nat-ct"><b>' + esc(title) + '</b><div class="small muted">' + sub + '</div>' + (on ? '<span class="sg-badge">⚡' + on + '</span>' : '') + '</div></div>'; }
    var img2 = '';
    var bb = B.filter(function (k) { return !N().boards[k].box; }), bx = B.filter(function (k) { return N().boards[k].box; });
    if (bb.length) h += '<div class="nat-h">🧩 ' + L('Платы (вид с листа компоновки)', 'Boards (layout sheet view)') + '</div>';
    bb.forEach(function (bk) { var b = N().boards[bk]; h += card(b.img, ST.lang === 'ru' ? b.n : b.en, L('лист ', 'sheet ') + esc(b.lay) + ' · ' + b.led.length + L(' светодиодов', ' LEDs'), actOn(m, bk), 'data-ngo="' + bk + '"'); });
    var boxes = [], mods = [];
    d.U.forEach(function (u, ui) { if (u.k === 'box') boxes.push(ui); else if (u.k === 'x20' || u.k === 'safe') mods.push(ui); });
    if (boxes.length) h += '<div class="nat-h">🔌 ' + L('Коробки датчиков', 'Sensor/actuator boxes') + '</div>';
    boxes.forEach(function (ui) { var u = d.U[ui], bk = (N().units[m] || {})[u.s], b = bk && N().boards[bk]; img2 = '🔌'; h += card(b ? b.img : '', (u.d || '') + ' — ' + RC.SigTr.title(u.t).replace(/^Коробка датчиков \/ исполнителей /, ''), esc(u.s) + ' · ' + (b ? L('фото с листа', 'sheet photo') : L('нарисована по листу', 'drawn from sheet')), uOn(m, ui), b ? 'data-ngo="' + bk + '" data-ngu="' + ui + '"' : 'data-ngm="' + ui + '"'); });
    if (mods.length) h += '<div class="nat-h">🔲 ' + L('Модули ввода-вывода и безопасности', 'I/O and safety modules') + '</div>';
    mods.forEach(function (ui) { var u = d.U[ui]; img2 = u.k === 'safe' ? '🛑' : '🔲'; h += card('', RC.SigTr.title(u.t), esc(u.s) + ' · ' + L('нарисованы по листу', 'drawn from sheet'), uOn(m, ui), 'data-ngm="' + ui + '"'); });
    ((N().terms || {})[m] || []).forEach(function (T, ti) { if (!ti) h += '<div class="nat-h">🧷 ' + L('Клеммы со светодиодом', 'LED terminals') + '</div>'; img2 = '🧷'; h += card('', ST.lang === 'ru' ? T.t : T.en, T.items.length + L(' клемм · нарисованы по перечню и листам', ' terminals'), 0, 'data-ngt="' + ti + '"'); });
    if (!bb.length) h += '<div class="card small"><b>' + I.MN[m] + ':</b> ' + L('в электросхеме нет листов компоновки плат с картинкой — платы (PDS, MPC2, CPU…) смотрите во вкладке «🧩 Платы».', 'no board layout pictures in the schematic.') + '</div>';
    h += '<div class="small muted" style="margin:8px 2px">' + L('Найдите датчик во вкладке «🎛 Датчики» или долгим нажатием на «Карте станка», выберите «⚡ Сработал», «✂ Обрыв» или «⚡ КЗ» — откроется плата или коробка, где это видно.', 'Find a sensor and choose Triggered / Open / Short — the board where it shows opens.') + '</div>';
    view.innerHTML = h; I.wireTop(view); wirePwr(view);
    view.onclick = function (e) {
      var t = e.target.closest('[data-sgt]'); if (t) { ST.tab = t.getAttribute('data-sgt'); RC.go('sig', true); return; }
      t = e.target.closest('[data-ngo]'); if (t) { G.openNat(m, t.getAttribute('data-ngo'), null, t.getAttribute('data-ngu') != null ? +t.getAttribute('data-ngu') : null); return; }
      t = e.target.closest('[data-ngt]'); if (t) { G.openTerm(m, +t.getAttribute('data-ngt')); return; }
      t = e.target.closest('[data-ngm]'); if (t) G.openMod(m, +t.getAttribute('data-ngm'));
    };
  };
  function actOn(m, bk) { var n = 0, a = I.act(m); bmap(m, bk); Object.keys(bmap(m, bk).led).forEach(function (i) { bmap(m, bk).led[i].forEach(function (o) { if (devsRow(rowAt(m, o)).some(function (v) { return a[v]; })) n++; }); }); return n; }
  function uOn(m, ui) { var u = I.D(m).U[ui], a = I.act(m), n = 0; (u.g || []).forEach(function (gr) { gr[2].forEach(function (r) { if (devsRow(r).some(function (v) { return a[v]; })) n++; }); }); (u.o || []).forEach(function (p) { if (devsRow(['', p[1], p[2]]).some(function (v) { return a[v]; })) n++; }); return n; }
  function wirePwr(view) { var b = view.querySelector('[data-npw]'); if (b) b.onclick = function (e) { e.stopPropagation(); ST.pwr = !ST.pwr; RC.toast(ST.pwr ? I.L('⏻ Станок включён: горит питание и нормально замкнутые цепи', '⏻ Machine on') : I.L('⏻ Станок выключен — всё погасло', '⏻ Machine off'), 2200); RC.go('sig', true); }; }

  /* ---------- плата / коробка с картинкой ---------- */
  G.openNat = function (m, bk, focusDev, ui) { ST.m = m; ST.nat = bk; ST.mod = null; ST.natU = ui != null ? ui : null; ST.natF = focusDev || null; ST.natZ = ST.natZ || 100; RC.go('sig'); };
  G.natView = function (view) {
    if (ST.nat === '_term') return termView(view);
    if (ST.mod != null) return modView(view);
    var m = ST.m, bk = ST.nat, b = N().boards[bk], L = I.L; if (!b) { ST.nat = null; return RC.tabs.sig(view); }
    var mp = bmap(m, bk), d = I.D(m), us = mp.units;
    if (ST.natF && us.length > 1) { var fx0 = devLeds(m, ST.natF).filter(function (x) { return x.bk === bk; })[0]; if (fx0 && ST.natU == null) ST.natU = fx0.u; }
    var uSel = ST.natU != null && us.indexOf(ST.natU) >= 0 ? ST.natU : (us.length > 1 ? (ST.natU = us[0]) : null);
    var focus = ST.natF ? devLeds(m, ST.natF).filter(function (x) { return x.bk === bk && (uSel == null || x.u === uSel); }).map(function (x) { return x.i; }) : [];
    var h = '<div class="row" style="gap:6px;margin-bottom:8px;align-items:center"><button class="small" id="nt-back">← ' + L('Назад', 'Back') + '</button><span class="sp"></span><div class="seg sg-lang"><button data-sgl="ru" class="' + (ST.lang === 'ru' ? 'on' : '') + '">RU</button><button data-sgl="en" class="' + (ST.lang === 'en' ? 'on' : '') + '">EN</button></div></div>' + pwrBar();
    var uT = uSel != null ? d.U[uSel] : (us.length ? d.U[us[0]] : null);
    h += '<div class="card ci-head"><b style="font-size:16px">' + esc(b.box && uT ? (uT.d || '') + ' — ' + (ST.lang === 'ru' ? b.n : b.en) : (ST.lang === 'ru' ? b.n : b.en)) + '</b><div class="small muted">' + I.MN[m] + ' ' + I.DOCN[m] + ' · ' + (b.box && uT ? L('лист ', 'sheet ') + esc(uT.s) + ' · ' + L('фото с листа', 'sheet photo') : L('лист компоновки ', 'layout sheet ') + esc(b.lay)) + '</div>' +
      (us.length > 1 ? '<div class="seg wrap" style="margin-top:6px">' + us.map(function (ui) { var u = d.U[ui]; return '<button data-nu="' + ui + '" class="' + (ui === uSel ? 'on' : '') + '">' + esc(b.box ? (u.d || u.t) : u.t) + ' (' + esc(u.s) + ')</button>'; }).join('') + '</div>' : '') + legend() +
      (ST.natF ? '<div class="small" style="margin-top:4px">🎯 <b>' + esc(ST.natF) + '</b> ' + esc(I.devName(ST.natF)) + ' — ' + stName(I.act(m)[ST.natF]) + (focus.length ? '' : ' · ' + L('здесь светодиода нет', 'no LED here')) + '</div>' : '') +
      '<div class="row" style="gap:6px;margin-top:6px;align-items:center"><button class="small" data-nz="-">−</button><span class="small">' + ST.natZ + '%</span><button class="small" data-nz="+">+</button><span class="sp"></span><button class="small" id="nt-rst">↺ ' + L('Всё в норму', 'Reset all') + '</button></div></div>';
    h += '<div class="nat-wrap" id="nt-wrap"><div class="nat-in" style="width:' + ST.natZ + '%"><img src="' + b.img + '" alt="">';
    b.led.forEach(function (l, i) {
      var s = finalLed(m, bk, i, uSel), linked = !!mp.led[i];
      if (b.box) linked = (mp.led[i] || []).some(function (z) { return uSel == null || z.u === uSel; });
      if (simOf(m, bk, i) != null) linked = true;
      var kd0 = b.box ? '' : ledKind(m, bk, i);
      h += '<span class="nat-led' + cls(s) + (linked ? ' lk' : '') + (kd0 === 'free' && !s ? ' nu' : '') + (simOf(m, bk, i) != null ? ' sim' : '') + (b.box ? ' bx' : '') + (focus.indexOf(i) >= 0 ? ' fx' : '') + '" data-nl="' + i + '" style="left:' + (l[0] * 100) + '%;top:' + (l[1] * 100) + '%;width:' + (b.lw * 100 * 1.25) + '%;height:' + (b.lh * 100 * 1.4) + '%">' + (b.box ? '<i>' + l[2].slice(1) + '</i>' : '') + '</span>';
    });
    h += '</div></div>';
    var lit = []; b.led.forEach(function (l, i) { var s = finalLed(m, bk, i, uSel); if (s && s !== 3) lit.push([i, s]); });
    h += '<div class="card"><b>' + L('Горит (кроме питания)', 'Lit (except supply)') + ' (' + lit.length + ')</b>' + (lit.length ? lit.map(function (x) { var l = b.led[x[0]]; return '<div class="ci-li" data-nl="' + x[0] + '"><span class="sg-led ' + ({ 1: 'on g', 7: 'yel', 8: 'yel' }[x[1]] || 'err') + '"></span><span class="ci-ln"><b>' + esc(b.box ? I.L('гнездо ', 'port ') + l[2].slice(1) : l[2]) + '</b> ' + esc(pinsTxt(m, bk, x[0], uSel)) + (CODE[x[1]] ? ' — ' + CODE[x[1]]() : '') + '</span><span class="ci-go">›</span></div>'; }).join('') : '<div class="small muted">' + L('Ничего, кроме питания.', 'Nothing except supply.') + '</div>') + '</div>';
    if (!b.box) { var KC = { dev: 0, sig: 0, free: 0, svc: 0, pwr: 0 }; b.led.forEach(function (l, i) { KC[ledKind(m, bk, i)]++; }); var nS = Object.keys(ST.ledSim || {}).filter(function (k) { return k.indexOf(m + '|' + bk + '|') === 0; }).length;
      h += '<div class="card small"><b>' + L('Светодиодов на плате: ', 'LEDs on the board: ') + b.led.length + '</b><div style="margin-top:4px">⚡ ' + L('с датчиком / кнопкой из перечня — ', 'with a device — ') + KC.dev + '<br>〰 ' + L('сигнал без отдельного датчика (привод, другая плата) — ', 'signal without a device — ') + KC.sig + '<br>⚪ ' + L('вывод не используется на этом станке — ', 'pin not used on this machine — ') + KC.free + '<br>🛠 ' + L('служебные (ошибки, связь, режим) — ', 'diagnostic — ') + KC.svc + '<br>🟩 ' + L('питание — ', 'supply — ') + KC.pwr + '</div><div class="muted" style="margin-top:4px">' + L('Нажмите на любой светодиод: у каждого есть «Имитация самого светодиода» — 🟢 горит / ⚫ не горит / 🔴 ошибка.', 'Tap any LED to simulate it.') + (nS ? ' ' + L('Сейчас имитируется: ', 'Simulated now: ') + nS + '.' : '') + '</div></div>'; }
    h += '<div class="small muted" style="margin:6px 2px 10px">' + (b.box ? L('Фото коробки — с листа схемы; номера гнёзд — как на листе (положение светодиодов условно). ', 'Box photo from the sheet; LED positions approximate. ') : L('Картинка — лист компоновки платы из электросхемы. ', 'Picture — board layout sheet. ')) + L('Что в норме горит при включённом станке (нормально замкнутые цепи, «готов», «OK», PTC) — условно, по назначению вывода.', 'Which LEDs are lit in normal state — assumed from pin function.') + '</div>';
    view.innerHTML = h; I.wireTop(view); wirePwr(view);
    $('#nt-back', view).onclick = function () { G.back(); };
    $('#nt-rst', view).onclick = function () { ST.act[m] = {}; var S0 = ST.ledSim || {}; Object.keys(S0).forEach(function (k) { if (k.indexOf(m + '|' + bk + '|') === 0) delete S0[k]; }); RC.go('sig', true); };
    [].forEach.call(view.querySelectorAll('[data-nz]'), function (x) { x.onclick = function () { ST.natZ = Math.max(100, Math.min(500, ST.natZ + (x.getAttribute('data-nz') === '+' ? 50 : -50))); RC.go('sig', true); }; });
    [].forEach.call(view.querySelectorAll('[data-nu]'), function (x) { x.onclick = function () { ST.natU = +x.getAttribute('data-nu'); RC.go('sig', true); }; });
    view.onclick = function (e) { var t = e.target.closest('[data-nl]'); if (t) ledCard(m, bk, +t.getAttribute('data-nl'), uSel); };
    if (focus.length) setTimeout(function () { var el = view.querySelector('.nat-led.fx'), w = document.getElementById('nt-wrap'); if (el && w) { if (ST.natZ < 200 && !b.box) { ST.natZ = 250; RC.go('sig', true); return; } var r = el.getBoundingClientRect(), wr = w.getBoundingClientRect(); w.scrollLeft += r.left - wr.left - wr.width / 2; w.scrollTop += r.top - wr.top - wr.height / 2; } }, 80);
  };
  var CODE = { 4: function () { return I.L('мигает 2× «Emergency Stop»', 'blinks 2× «Emergency Stop»'); }, 5: function () { return I.L('мигает 1 с (обрыв катушки / тормоза)', 'blinks 1 s (coil / brake open)'); }, 6: function () { return I.L('часто мигает (КЗ)', 'fast blink (short)'); }, 7: function () { return I.L('жёлтый — тормоз под током', 'yellow — brake energized'); }, 8: function () { return I.L('жёлтый мигает — тормоз закрыт', 'yellow blinking — brake closed'); } };
  function cls(s) { return s === 1 ? ' on' : s === 2 ? ' err' : s === 3 ? ' pwr' : s === 4 ? ' err b2' : s === 5 ? ' err b1' : s === 6 ? ' err bf' : s === 7 ? ' yel' : s === 8 ? ' yel b1' : ''; }
  function legend() { var L = I.L; return '<div class="nat-leg small"><span><i class="nl g"></i>' + L('сигнал есть', 'signal ON') + '</span><span><i class="nl r"></i>' + L('КЗ / перегрев / ошибка', 'short / overheat / error') + '</span><span><i class="nl p"></i>' + L('питание', 'supply') + '</span><span><i class="nl"></i>' + L('не горит', 'off') + '</span></div>'; }
  function stName(s) { var L = I.L; return s === 1 ? L('⚡ сработал', '⚡ triggered') : s === 2 ? L('✂ обрыв', '✂ open circuit') : s === 3 ? L('⚡ КЗ', '⚡ short') : L('норма', 'normal'); }
  function pinsTxt(m, bk, i, uSel) {
    return (bmap(m, bk).led[i] || []).filter(function (o) { return uSel == null || o.u === uSel; }).map(function (o) { var r = rowAt(m, o); return '· ' + o.conn + ' ' + (o.o != null ? '' : r[0]) + ' — ' + (I.tr(r[2]) || '') + (devsRow(r).length ? ' (' + devsRow(r).join(', ') + ')' : ''); }).join(' ');
  }
  function actBtns(devs) { var L = I.L; return devs.length ? '<div class="row wrap" style="gap:6px;margin-top:10px"><button class="pri" data-na="1">⚡ ' + L('Сработал', 'Triggered') + '</button><button data-na="2">✂ ' + L('Обрыв', 'Open circuit') + '</button><button data-na="3">⚡ ' + L('КЗ', 'Short') + '</button><button data-na="0">↺ ' + L('Норма', 'Normal') + '</button></div>' : ''; }
  function actClick(bx, m, devs, after) {
    bx.onclick = function (e) {
      var t = e.target.closest('[data-nd]'); if (t) { RC.closeModal(); G.devCard(m, t.getAttribute('data-nd')); return; }
      t = e.target.closest('[data-na]'); if (!t) return; var w = +t.getAttribute('data-na'), a = I.act(m), v0 = devs[0];
      if (w) a[v0] = w; else devs.forEach(function (v) { delete a[v]; });
      RC.closeModal(); ST.natF = v0; after();
    };
  }
  function ledCard(m, bk, i, uSel) {
    var b = N().boards[bk], l = b.led[i], L = I.L, d = I.D(m), mp = (bmap(m, bk).led[i] || []).filter(function (o) { return uSel == null || o.u === uSel; }), a = I.act(m);
    var s = finalLed(m, bk, i, uSel), sim = simOf(m, bk, i), kd = ledKind(m, bk, i);
    var devs = []; mp.forEach(function (o) { devsRow(rowAt(m, o)).forEach(function (v) { if (devs.indexOf(v) < 0) devs.push(v); }); });
    var nrm = mp.length && normOn(rowAt(m, mp[0]), d.U[mp[0].u]);
    var h = '<div class="mel-menu"><div class="row" style="gap:8px;align-items:center"><span class="sg-led big ' + (s === 1 || s === 3 ? 'on g' : s === 7 || s === 8 ? 'yel' : s ? 'err' : '') + '"></span><b style="font-size:16px;flex:1">' + (b.box ? L('Гнездо ', 'Port ') + esc(l[2].slice(1)) : L('Светодиод «', 'LED «') + esc(l[2]) + '»') + '</b></div>' +
      '<div class="small" style="margin-top:4px">' + (CODE[s] && s !== 4 ? CODE[s]() + '. ' : '') + (s === 1 ? L('Горит зелёным — сигнал есть.', 'Green — signal present.') : s === 2 ? L('Горит красным — КЗ / перегрев / ошибка.', 'Red — short / overheat / error.') : s === 4 ? L('Мигает красным 2 раза — «Emergency Stop» (код ошибки на плате).', 'Blinks red twice — «Emergency Stop».') : s === 3 ? L('Питание — горит.', 'Supply — on.') : L('Не горит.', 'Off.')) + (mp.length ? ' ' + (nrm ? L('В норме (станок включён) — горит.', 'Normally ON.') : L('В норме — не горит.', 'Normally OFF.')) : '') + '</div>';
    if (mp.length) h += '<div style="margin-top:8px">' + mp.map(function (o) { var r = rowAt(m, o); return '<div class="small"><b>' + esc(o.conn) + (o.o != null ? '' : ' · ' + esc(r[0])) + '</b> — ' + esc(I.tr(r[2]) || '') + (ST.lang === 'ru' && r[2] ? ' <span class="muted">(' + esc(r[2]) + ')</span>' : '') + ' · ' + esc(r[1]) + '</div>'; }).join('') + '</div>';
    else if (/^PTC Error$/.test(l[2])) h += '<div class="small" style="margin-top:6px">' + L('Красный, если перегрет (или КЗ) любой термодатчик PTC 1…6. Сброс — кнопка «PTC Reset» на плате.', 'Red when any PTC 1…6 overheats. Reset — «PTC Reset».') + '</div>';
    else if (/^Error$/.test(l[2]) && /cbi/.test(bk)) h += '<div class="small" style="margin-top:6px">' + L('Код ошибки миганиями (по надписи на плате): 1× — КЗ 24V_IO, 2× — аварийный стоп, 3× — PxStLo / LoCoIn низкий, 4× — выкл. LOCO / PxStLo. В имитации — 2× при нажатом аварийном стопе.', 'Blink codes as printed on the board.') + '</div>';
    devs.forEach(function (v) { h += '<div class="ci-li" data-nd="' + esc(v) + '"><span class="sg-led ' + (a[v] === 3 ? 'err' : a[v] === 1 ? 'on g' : '') + '"></span><span class="chip">' + esc(v) + '</span><span class="ci-ln">' + esc(I.devName(v)) + ' <span class="small muted">' + stName(a[v]) + '</span></span><span class="ci-go">›</span></div>'; });
    var KT = { pwr: L('Питание / работа платы — горит, когда станок включён.', 'Supply LED.'), svc: L('Служебная индикация платы (диагностика, связь, режим) — на листе схемы к выводам не привязана; включить можно имитацией ниже.', 'Board diagnostic LED.'), free: L('Этот вывод на данном станке не используется: на листе схемы у него нет перекрёстной ссылки (ничего не подключено). Включить можно имитацией ниже.', 'Pin not used on this machine.'), sig: L('Вывод подключён, но на листе нет отдельного датчика из перечня (сигнал идёт к приводу, другой плате или по шине) — имитируйте сам сигнал кнопками ниже.', 'Pin wired, no device in the parts list.'), dev: '' };
    if (KT[kd]) h += '<div class="small" style="margin-top:8px;padding:6px 8px;border-radius:6px;background:rgba(127,127,127,.12)">' + (kd === 'free' ? '⚪ ' : kd === 'svc' ? '🛠 ' : kd === 'sig' ? '〰 ' : '⚡ ') + KT[kd] + '</div>';
    h += (devs.length ? actBtns(devs) : '') + '<div class="small" style="margin-top:10px"><b>' + L('Имитация самого светодиода', 'Simulate this LED') + '</b>' + (sim != null ? ' · <span style="color:#2979ff">' + L('включена', 'on') + '</span>' : '') + (!ST.pwr ? ' · ' + L('сначала включите станок', 'switch machine on first') : '') + '</div>' +
      '<div class="row wrap" style="gap:6px;margin-top:6px"><button class="small" data-ls="1">🟢 ' + L('Горит', 'On') + '</button><button class="small" data-ls="0">⚫ ' + L('Не горит', 'Off') + '</button><button class="small" data-ls="2">🔴 ' + L('Ошибка', 'Error') + '</button><button class="small" data-ls="5">🔴 ' + L('Мигает', 'Blink') + '</button><button class="small" data-ls="x">↺ ' + L('Как по схеме', 'As per schematic') + '</button></div>';
    var bx = RC.modal(h + '</div>');
    actClick(bx, m, devs, function () { RC.go('sig', true); });
    var oc = bx.onclick;
    bx.onclick = function (e) {
      var t = e.target.closest('[data-ls]');
      if (t) { var v = t.getAttribute('data-ls'), S0 = ST.ledSim = ST.ledSim || {}; if (v === 'x') delete S0[simKey(m, bk, i)]; else { if (!ST.pwr) ST.pwr = true; S0[simKey(m, bk, i)] = +v; } RC.closeModal(); ST.natF = null; RC.go('sig', true); return; }
      if (oc) oc.call(bx, e);
    };
  }

  /* ---------- модули без картинки: X20, безопасность, коробки без фото ---------- */
  G.openMod = function (m, ui, focusDev) { ST.m = m; ST.nat = '_mod'; ST.mod = ui; ST.natF = focusDev || null; RC.go('sig'); };
  function modView(view) {
    var m = ST.m, d = I.D(m), u = d.U[ST.mod], L = I.L; if (!u) { ST.nat = null; ST.mod = null; return RC.tabs.sig(view); }
    var h = '<div class="row" style="gap:6px;margin-bottom:8px;align-items:center"><button class="small" id="nt-back">← ' + L('Назад', 'Back') + '</button><span class="sp"></span><div class="seg sg-lang"><button data-sgl="ru" class="' + (ST.lang === 'ru' ? 'on' : '') + '">RU</button><button data-sgl="en" class="' + (ST.lang === 'en' ? 'on' : '') + '">EN</button></div></div>' + pwrBar();
    h += '<div class="card ci-head"><b style="font-size:16px">' + esc(RC.SigTr.title(u.t)) + '</b><div class="small muted">' + esc(u.t) + ' · ' + I.MN[m] + ' ' + I.DOCN[m] + ' · ' + L('лист ', 'sheet ') + esc(u.s) + '</div>' + legend() +
      '<div class="small muted" style="margin-top:4px">' + (u.k === 'safe' ? L('Модуль безопасности: светодиод у каждого входа I и выхода Q.', 'Safety module: LED per input I / output Q.') : u.k === 'x20' ? L('Модули ввода-вывода: светодиод у каждого канала; r — работа, e — ошибка.', 'I/O modules: LED per channel; r — run, e — error.') : /Pneumatic island/i.test(u.t) ? L('Пневмоостров: фото с листа; ниже — питание (24V_EL электроника, 24V_VAL клапаны), шина CAN и клапаны по выводам листа. Светодиоды отдельных клапанов на листе не обозначены.', 'Valve island: sheet photo; power, CAN and valves per sheet pins.') : L('Коробка датчиков: светодиод у каждого гнезда.', 'Sensor box: LED per port.')) + ' ' + L('Вид нарисован по выводам листа.', 'Drawn from the sheet pins.') + '</div>' +
      (ST.natF ? '<div class="small" style="margin-top:4px">🎯 <b>' + esc(ST.natF) + '</b> ' + esc(I.devName(ST.natF)) + ' — ' + stName(I.act(m)[ST.natF]) + '</div>' : '') + '</div>';
    var ph = ((N().photo || {})[m] || {})[u.s]; if (ph) h += '<div class="nat-wrap" style="max-height:none"><img src="' + ph + '" alt="" style="width:100%;display:block"></div>';
    var cl = u.k === 'safe' ? 'safe' : u.k === 'x20' ? 'x20' : 'box';
    h += '<div class="nat-mods">';
    if (u.o && u.o.length) {
      h += '<div class="nat-mod box"><div class="nat-mh">' + esc(u.d || '') + '</div><div class="nat-mst"><span class="nat-ml ' + (ST.pwr ? 'pwr' : '') + '"></span>PWR</div>' + u.o.map(function (p, pi) { var r = ['O' + p[0], p[1], p[2]], s = rowLed(m, r, u), f = ST.natF && devsRow(r).indexOf(ST.natF) >= 0; return '<div class="nat-mr' + (f ? ' fx' : '') + '" data-mo="' + pi + '"><span class="nat-ml' + cls(s) + '"></span><b>' + p[0] + '</b><span>' + esc(I.tr(p[2]) || '—') + (devsRow(r).length ? ' <i>' + esc(devsRow(r)[0]) + '</i>' : '') + '</span></div>'; }).join('') + '</div>';
    }
    (u.g || []).forEach(function (gr, gi) {
      var rows = gr[2].filter(function (r) { return !/^(0V|24V|PE|GND)/i.test(r[0] || '') || devsRow(r).length; });
      if (!rows.length) return;
      var err = rows.some(function (r) { return rowLed(m, r, u) === 2; });
      h += '<div class="nat-mod ' + cl + '"><div class="nat-mh">' + esc(gr[0] || u.d || '') + '</div><div class="nat-mst"><span class="nat-ml ' + (ST.pwr ? 'pwr' : '') + '"></span>r <span class="nat-ml ' + (err ? 'err' : '') + '"></span>e</div>' +
        rows.map(function (r) { var ri = gr[2].indexOf(r), s = rowLed(m, r, u), f = ST.natF && devsRow(r).indexOf(ST.natF) >= 0; return '<div class="nat-mr' + (f ? ' fx' : '') + '" data-mg="' + gi + '|' + ri + '"><span class="nat-ml' + cls(s) + '"></span><b>' + esc(String(r[0] || '').split(/\s+/)[0]) + '</b><span>' + esc(I.tr(r[2]) || '') + (devsRow(r).filter(function (v) { return !/-A\d/.test(v); }).length ? ' <i>' + esc(devsRow(r).filter(function (v) { return !/-A\d/.test(v); })[0]) + '</i>' : '') + '</span></div>'; }).join('') + '</div>';
    });
    h += '</div>';
    view.innerHTML = h; I.wireTop(view); wirePwr(view);
    $('#nt-back', view).onclick = function () { G.back(); };
    view.onclick = function (e) {
      var t = e.target.closest('[data-mg],[data-mo]'); if (!t) return; var r, o;
      if (t.hasAttribute('data-mo')) { var p = u.o[+t.getAttribute('data-mo')]; r = ['O' + p[0], p[1], p[2]]; o = L('Гнездо ', 'Port ') + p[0]; }
      else { var a = t.getAttribute('data-mg').split('|'); r = u.g[+a[0]][2][+a[1]]; o = (u.g[+a[0]][0] ? u.g[+a[0]][0] + ' · ' : '') + r[0]; }
      var devs = devsRow(r), s = rowLed(m, r, u);
      var hh = '<div class="mel-menu"><div class="row" style="gap:8px;align-items:center"><span class="sg-led big ' + (s === 1 || s === 3 ? 'on g' : s === 2 ? 'err' : '') + '"></span><b style="flex:1">' + esc(o) + '</b></div><div style="margin:6px 0"><b>' + esc(I.tr(r[2]) || '—') + '</b>' + (ST.lang === 'ru' && r[2] ? ' <span class="small muted">(' + esc(r[2]) + ')</span>' : '') + '</div><div class="small">' + L('Лист ', 'Sheet ') + esc(r[1]) + ' · ' + (normOn(r, u) ? L('в норме горит', 'normally ON') : L('в норме не горит', 'normally OFF')) + '</div>' +
        devs.map(function (v) { return '<div class="ci-li" data-nd="' + esc(v) + '"><span class="chip">' + esc(v) + '</span><span class="ci-ln">' + esc(I.devName(v)) + ' <span class="small muted">' + stName(I.act(m)[v]) + '</span></span><span class="ci-go">›</span></div>'; }).join('') + actBtns(devs) + '</div>';
      actClick(RC.modal(hh), m, devs, function () { RC.go('sig', true); });
    };
    if (ST.natF) setTimeout(function () { var el = view.querySelector('.nat-mr.fx'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }, 60);
  }

  /* ---------- клеммы со светодиодом (CRP92 X17) ---------- */
  G.openTerm = function (m, ti, dv) { ST.m = m; ST.nat = '_term'; ST.term = ti; ST.mod = null; ST.natF = dv || null; RC.go('sig'); };
  function termSt(m, it) { if (!ST.pwr) return 0; var a = I.act(m); if (it[3].length) return it[3].some(function (v) { return a[v]; }) ? 0 : 1; return it[2].some(function (v) { return a[v] === 1; }) ? 1 : 0; }
  function termView(view) {
    var m = ST.m, L = I.L, T = ((N().terms || {})[m] || [])[ST.term]; if (!T) { ST.nat = null; return RC.tabs.sig(view); }
    var h = '<div class="row" style="gap:6px;margin-bottom:8px;align-items:center"><button class="small" id="nt-back">← ' + L('Назад', 'Back') + '</button><span class="sp"></span><div class="seg sg-lang"><button data-sgl="ru" class="' + (ST.lang === 'ru' ? 'on' : '') + '">RU</button><button data-sgl="en" class="' + (ST.lang === 'en' ? 'on' : '') + '">EN</button></div></div>' + pwrBar();
    h += '<div class="card ci-head"><b style="font-size:16px">' + esc(ST.lang === 'ru' ? T.t : T.en) + '</b><div class="small muted">' + I.MN[m] + ' ' + I.DOCN[m] + ' · ' + L('клеммы «Terminal with LED» (0.30.70613) по перечню элементов; горят, когда на клемме есть 24 В', '«Terminal with LED» per parts list; lit when 24 V is present') + '</div>' + legend() +
      '<div class="small muted" style="margin-top:4px">' + L('Цепь стопа последовательная (условно): клемма гаснет, если сработал стоп в её колонке листа или левее.', 'Stop chain assumed in series.') + '</div>' + (ST.natF ? '<div class="small" style="margin-top:4px">🎯 <b>' + esc(ST.natF) + '</b> ' + esc(I.devName(ST.natF)) + ' — ' + stName(I.act(m)[ST.natF]) + '</div>' : '') + '</div>';
    h += '<div class="nat-term">' + T.items.map(function (it, ii) { var st = termSt(m, it), f = ST.natF && (it[2].indexOf(ST.natF) >= 0); return '<div class="nat-tb' + (f ? ' fx' : '') + '" data-ti="' + ii + '"><span class="nat-tl' + (st ? ' on' : '') + '"></span><span class="nat-tn">' + esc(it[0].replace(/^\+CK-/, '')) + '</span><span class="nat-ts">' + esc(it[1]) + '</span></div>'; }).join('') + '</div>';
    h += '<div class="card">' + T.items.map(function (it, ii) { return '<div class="ci-li" data-ti="' + ii + '"><span class="sg-led ' + (termSt(m, it) ? 'on g' : '') + '"></span><span class="ci-ln"><b>' + esc(it[0]) + '</b> · ' + esc(it[1]) + '<br><span class="small muted">' + esc(it[2].map(function (v) { return v + ' ' + (I.devName(v) || ''); }).join(', ') || '—') + '</span></span><span class="ci-go">›</span></div>'; }).join('') + '</div>';
    view.innerHTML = h; I.wireTop(view); wirePwr(view);
    $('#nt-back', view).onclick = function () { G.back(); };
    view.onclick = function (e) {
      var t = e.target.closest('[data-ti]'); if (!t) return; var it = T.items[+t.getAttribute('data-ti')], devs = it[2].length ? it[2] : it[3], st = termSt(m, it);
      var hh = '<div class="mel-menu"><div class="row" style="gap:8px;align-items:center"><span class="sg-led big ' + (st ? 'on g' : '') + '"></span><b style="flex:1">' + esc(it[0]) + '</b></div><div class="small" style="margin:6px 0">' + L('Лист ', 'Sheet ') + esc(it[1]) + ' · ' + (st ? L('горит — 24 В на клемме есть', 'lit — 24 V present') : L('не горит — 24 В нет', 'off — no 24 V')) + '</div>' +
        (it[3].length ? '<div class="small muted">' + L('В цепи до этой клеммы: ', 'Upstream in the chain: ') + esc(it[3].join(', ')) + '</div>' : '') +
        devs.map(function (v) { return '<div class="ci-li" data-nd="' + esc(v) + '"><span class="chip">' + esc(v) + '</span><span class="ci-ln">' + esc(I.devName(v)) + ' <span class="small muted">' + stName(I.act(m)[v]) + '</span></span><span class="ci-go">›</span></div>'; }).join('') + actBtns(devs) + '</div>';
      actClick(RC.modal(hh), m, devs, function () { RC.go('sig', true); });
    };
  }

  // блок в карточке датчика: где видно «натурально»
  G.natBlock = function (dv) {
    var L = I.L, x = devLeds(ST.m, dv), d = I.D(ST.m), mb = msgBlock(ST.m, dv); if (!x.length) return mb;
    var seen = {}, rows = [];
    x.forEach(function (o) {
      if (o.bk) { var b = N().boards[o.bk], k = o.bk + o.i + '|' + o.u; if (seen[k]) return; seen[k] = 1; rows.push('<div class="ci-li" data-sgn="' + o.bk + '|' + o.u + '"><span class="ci-ln">🖼 <b>' + esc(b.box ? (d.U[o.u].d || '') + ' — ' + L('гнездо ', 'port ') + b.led[o.i][2].slice(1) : (ST.lang === 'ru' ? b.n.split(' (')[0] : b.en) + ' — «' + b.led[o.i][2] + '»') + '</b></span><span class="ci-go">›</span></div>'); }
      else if (o.term != null) { var T = N().terms[ST.m][o.term]; rows.push('<div class="ci-li" data-sgn="_term|' + o.term + '"><span class="ci-ln">🧷 <b>' + esc(ST.lang === 'ru' ? T.t : T.en) + '</b> · ' + esc(T.items[o.ii][0]) + '</span><span class="ci-go">›</span></div>'); }
      else { var u = d.U[o.mu]; rows.push('<div class="ci-li" data-sgn="_mod|' + o.mu + '"><span class="ci-ln">🔲 <b>' + esc(RC.SigTr.title(u.t)) + '</b> · ' + esc(u.s) + '</span><span class="ci-go">›</span></div>'); }
    });
    return mb + '<div style="margin-top:8px"><b>' + L('🖼 Натурально — где видно:', '🖼 Real view — where it shows:') + '</b>' + rows.join('') + '</div>';
  };
  var openNat0 = G.openNat;
  G.openNatKey = function (m, k, dv) { var a = String(k).split('|'); if (a[0] === '_term') return G.openTerm(m, +a[1], dv); if (a[0] === '_mod') G.openMod(m, +a[1], dv); else openNat0(m, a[0], dv, a[1] != null ? +a[1] : null); };
  G.natAfter = function (dv) { var x = devLeds(ST.m, dv); if (!x.length) return false; var o = x[0]; if (o.bk) G.openNat(ST.m, o.bk, dv, o.u); else if (o.term != null) G.openTerm(ST.m, o.term, dv); else G.openMod(ST.m, o.mu, dv); return true; };
  var back0 = G.back;
  G.back = function () { if (ST.nat) { ST.nat = null; ST.mod = null; ST.term = null; ST.natF = null; ST.natU = null; ST.tab = 'nat'; RC.go('sig', true); return true; } return back0(); };
  G.simMenu = function (m, dv, info) {
    var L = I.L; ST.m = m; var has = G.has(m, dv), a = I.act(m), x = has ? devLeds(m, dv) : [];
    var h = '<div class="mel-menu"><div class="row" style="gap:8px;align-items:center"><span class="sg-led big ' + (a[dv] === 3 ? 'err' : a[dv] === 1 ? 'on g' : '') + '"></span><span class="chip">' + esc(dv) + '</span><b style="flex:1;min-width:0">' + esc(I.devName(dv) || '') + '</b></div><div class="small muted" style="margin:4px 0 8px">' + stName(a[dv]) + '</div>' +
      (info ? '<button class="mel-mi" data-sm="info">ℹ ' + L('Информация (карточка)', 'Information (card)') + '</button>' : '') +
      (has ? '<button class="mel-mi" data-sm="on">⚡ ' + L('Активировать (сработал)', 'Activate (triggered)') + '</button><button class="mel-mi" data-sm="flt">✂ ' + L('Обрыв цепи', 'Open circuit') + '</button><button class="mel-mi" data-sm="sc">⚡ ' + L('КЗ', 'Short circuit') + '</button>' + (a[dv] ? '<button class="mel-mi" data-sm="off">↺ ' + L('Деактивировать (норма)', 'Deactivate (normal)') + '</button>' : '') +
        '<button class="mel-mi" data-sm="sig">🔌 ' + L('Где приходит сигнал (платы, выводы)', 'Where the signal goes') + '</button>' + (x.length ? '<button class="mel-mi" data-sm="nat">🖼 ' + L('Показать натурально (плата / коробка / модуль)', 'Show real view') + '</button>' : '')
        : '<div class="small muted" style="margin:4px 0 8px">' + L('Этого элемента нет на платах и модулях схемы — имитация недоступна.', 'Not found on boards and modules.') + '</div>') +
      (RC.Circ ? '<button class="mel-mi" data-sm="circ">🧭 ' + L('Проследить цепь', 'Trace circuit') + '</button>' : '') + '</div>';
    var b = RC.modal(h);
    b.onclick = function (e) {
      var t = e.target.closest('[data-sm]'); if (!t) return; var w = t.getAttribute('data-sm'); RC.closeModal();
      if (w === 'info') info();
      else if (w === 'on' || w === 'flt' || w === 'sc') { a[dv] = w === 'on' ? 1 : w === 'flt' ? 2 : 3; ST.pwr = true; RC.toast((w === 'on' ? '⚡ ' : w === 'flt' ? '✂ ' : '⚡ КЗ ') + dv, 1800); if (!G.natAfter(dv)) G.showDev(m, dv); }
      else if (w === 'off') { delete a[dv]; RC.toast('↺ ' + dv, 1500); if (!G.natAfter(dv)) G.showDev(m, dv); }
      else if (w === 'sig') G.showDev(m, dv);
      else if (w === 'nat') G.natAfter(dv);
      else if (w === 'circ') RC.Circ.openDes(I.WP[m] + dv, m);
    };
  };

  /* ---------- 1.48: сообщения терминала при имитации (RU + EN) ---------- */
  var SM = function () { return RC.SIGMSG || { m: {}, msg: {} }; };
  var SNAP = null;
  function msgsFor(m, dv, st) { var l = (SM().m[m] || {})[dv] || []; return l.filter(function (x) { return !st || x[2].indexOf(st) >= 0; }); }
  G.msgsFor = msgsFor;
  function vdw(n) { var V = g.Sim && g.Sim.VDWMSG; if (!V) return null; for (var i = 0; i < V.r.length; i++) if (V.r[i][0] === n) { var r = V.r[i]; return { d: r[4] >= 0 ? V.s[r[4]] : '', f: r[5] >= 0 ? V.s[r[5]] : '' }; } return null; }
  function msgBlock(m, dv) { return msgBlock0(m, dv) + (RC.Learn ? RC.Learn.devHtml(dv) : ''); }
  function msgBlock0(m, dv) {
    var l = msgsFor(m, dv); if (!l.length) return '';
    return '<div style="margin-top:8px"><b>💬 ' + I.L('Сообщения терминала / Terminal messages', 'Terminal messages / Сообщения терминала') + '</b> <span class="small muted">(' + I.L('по совпадению названий — условно', 'matched by names') + ')</span>' + l.map(function (x) { var t = SM().msg[x[0]] || ['', '']; return '<div class="ci-li" data-smsg="' + x[0] + '"><span class="chip">' + x[0] + '</span><span class="ci-ln">🇷🇺 ' + esc(t[0]) + '<br><span class="small">🇬🇧 ' + esc(t[1]) + '</span><br><span class="small muted">' + stTxt(x[2]) + '</span></span></div>'; }).join('') + '</div>';
  }
  function stTxt(a) { var L = I.L; if (a.length === 3) return L('при срабатывании, обрыве или КЗ', 'when triggered, open or short'); return a.map(function (s) { return s === 1 ? L('при срабатывании', 'when triggered') : s === 2 ? L('при обрыве', 'on open circuit') : L('при КЗ', 'on short circuit'); }).join(', '); }
  function stBoth(s) { return s === 1 ? 'сработал / triggered' : s === 2 ? 'обрыв / open circuit' : s === 3 ? 'КЗ / short circuit' : ''; }
  function snap() { var o = { a: {}, l: {} }; Object.keys(ST.act || {}).forEach(function (m) { o.a[m] = {}; Object.keys(ST.act[m] || {}).forEach(function (v) { o.a[m][v] = ST.act[m][v]; }); }); Object.keys(ST.ledSim || {}).forEach(function (k) { o.l[k] = ST.ledSim[k]; }); return o; }
  function popMsgs(list) {
    if (!list.length) return;
    var box = document.getElementById('sig-msgs');
    if (!box) { box = document.createElement('div'); box.id = 'sig-msgs'; document.body.appendChild(box); box.onclick = msgClick; }
    list.slice(0, 4).forEach(function (it) {
      var t = SM().msg[it.n] || ['', ''], el = document.createElement('div'); el.className = 'sig-msg';
      el.innerHTML = '<div class="row" style="align-items:center;gap:6px"><b style="flex:1">⚠ Сообщение терминала / Terminal message ' + it.n + '</b><button class="small ghost" data-smx="1">✕</button></div>' +
        '<div>🇷🇺 <b>' + esc(t[0]) + '</b></div><div>🇬🇧 <b>' + esc(t[1]) + '</b></div>' +
        '<div class="small muted">' + esc(it.dv) + ' ' + esc(I.devName(it.dv) || '') + ' — ' + stBoth(it.st) + ' · ' + esc(I.MN[it.m] || it.m) + '</div>' +
        (it.alt && it.alt.length ? '<div class="small">Также возможно / Also possible: ' + it.alt.map(function (n) { var a = SM().msg[n] || ['', '']; return '<a href="#" data-smsg="' + n + '">' + n + '</a> ' + esc(a[1]); }).join('; ') + '</div>' : '') +
        '<div class="small muted">Связь по названиям — условно / matched by names — approximate</div>' +
        '<div class="row" style="margin-top:4px"><button class="small" data-smsg="' + it.n + '">Подробнее / Details</button></div>';
      box.appendChild(el);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 12000);
    });
    while (box.children.length > 4) box.removeChild(box.firstChild);
  }
  G.popMsgs = popMsgs;
  function msgModal(n) {
    var t = SM().msg[n] || ['', ''], v = vdw(+n) || { d: '', f: '' };
    RC.modal('<h3 style="margin:0 0 6px">💬 ' + n + '</h3><div>🇷🇺 <b>' + esc(t[0]) + '</b></div><div>🇬🇧 <b>' + esc(t[1]) + '</b></div>' + (v.d ? '<div style="margin-top:8px"><b>Описание / Description</b><div class="small">' + esc(v.d).replace(/\n/g, '<br>') + '</div></div>' : '') + (v.f ? '<div style="margin-top:8px"><b>Как устранить / Remedy</b><div class="small">' + esc(v.f).replace(/\n/g, '<br>') + '</div></div>' : '') + (!v.d && !v.f ? '<div class="small muted" style="margin-top:8px">В каталоге сообщений терминала описания нет / No description in the message catalogue.</div>' : '') + (RC.Learn ? RC.Learn.msgHtml(+n) : '') + '<div class="row" style="margin-top:10px"><span class="sp"></span><button id="smm-x">Закрыть / Close</button></div>').querySelector('#smm-x').onclick = RC.closeModal;
  }
  function msgClick(e) { var t = e.target.closest('[data-smx]'); if (t) { var c = t.closest('.sig-msg'); if (c) c.remove(); return; } t = e.target.closest('[data-smsg]'); if (t) { e.preventDefault(); msgModal(t.getAttribute('data-smsg')); } }
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('#modal [data-smsg]'); if (t) { e.stopPropagation(); msgModal(t.getAttribute('data-smsg')); } }, true);
  // сравниваем состояние до и после каждого изменения: срабатывание датчика, обрыв, КЗ, имитация светодиода
  function checkMsgs() {
    var now = snap(), old = SNAP; SNAP = now; if (!old) return;
    var out = [], seen = {};
    function push(m, dv, st) { var l = msgsFor(m, dv, st); if (!l.length || seen[dv]) return; seen[dv] = 1; out.push({ n: l[0][0], m: m, dv: dv, st: st, alt: l.slice(1).map(function (x) { return x[0]; }) }); }
    Object.keys(now.a).forEach(function (m) { Object.keys(now.a[m]).forEach(function (v) { var s = now.a[m][v]; if (s && s !== ((old.a[m] || {})[v])) push(m, v, s); }); });
    Object.keys(now.l).forEach(function (k) {
      var v = now.l[k]; if (v === old.l[k] || !v) return; var p = k.split('|'), m = p[0], bk = p[1], i = +p[2], st = v === 1 ? 1 : v === 2 || v === 6 ? 3 : 2;
      (bmap(m, bk).led[i] || []).forEach(function (o) { devsRow(rowAt(m, o)).forEach(function (dv) { push(m, dv, st); }); });
    });
    popMsgs(out);
  }
  G.checkMsgs = checkMsgs;
  try { SNAP = snap(); } catch (e) { }
  var tab0 = RC.tabs.sig;
  RC.tabs.sig = function (view) { try { checkMsgs(); } catch (e) { } return tab0.apply(this, arguments); };
})(window);
