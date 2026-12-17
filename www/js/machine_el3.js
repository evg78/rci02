/* 1.33.0 — «⚡ Электрика»: живой терминал с РЕАЛЬНЫМИ сообщениями станка и пульт кнопок.
   Сообщения берутся из каталога терминала (Sim.VDWMSG — файлы ErrorMessage HMI: номер, текст RU/EN, описание, устранение).
   Каждое сообщение привязано к состоянию модели: что выключено / сгорело / нажато на схеме. Признак связи:
   ✓ — текст сообщения прямо называет этот узел (или следует из условия в описании сообщения); ≈ — вероятно (по смыслу).
   Схемы связаны между собой (n.ext): аварийный стоп отключает K37 → K1, автомат Q03 — SUP3 и BCU, и т. д. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, E = RC.MachEl; if (!E) return;
  var D = E.diagrams, ST = E.state;
  var G = E.G = { motor: false, run: false, tr: [], seen: {}, mute: false, pult: true, open: null, log: [] };
  function esc(s) { return RC.esc(s); }
  function nd(d, id) { var a = D[d].nodes; for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function set(d, id, o) { var n = nd(d, id); if (n) Object.keys(o).forEach(function (k) { n[k] = o[k]; }); }

  /* ---------- связи между схемами ---------- */
  set('drv', 'IN', { ext: 'ov:S1' });
  // один и тот же аппарат на разных схемах — одно состояние
  set('drv', 'Q01', { alias: 'ov:Q01' }); set('pf', 'Q04', { alias: 'ov:Q04' }); set('lub', 'Q06', { alias: 'ov:Q06' });
  set('p24', 'F100', { alias: 'drv:F100' }); set('p24', 'SUP4', { alias: 'drv:SUP4' });
  set('drv', 'K1', { ext: 'estop:K37', i: (nd('drv', 'K1').i || '') + ' В модели K1 держится, только пока на схеме «Аварийный стоп» включено реле +PP-K37.' });
  set('drv', 'M1', { runG: 1 });
  set('p24', 'Q03', { ext: 'ov:Q03' });
  set('p24', 'DCi', { ext: 'drv:A62' });
  set('estop', 'TP', { ext: 'p24:C7F' });
  set('pf', 'A264', { ext: 'estop:K36' });
  set('pf', 'BB', { ext: 'ov:S1' });
  set('lub', 'DRM', { ext: 'p24:C7D' });
  set('lub', 'BB2', { ext: 'ov:S1' });
  set('bcu', 'X673', { ext: 'ov:Q03' });
  set('bcu', 'EN3', { ext: 'estop:K36' });
  set('bcu', 'EN4', { ext: 'estop:K36' });
  set('hand', 'V24', { ext: 'p24:C7A' });
  set('net', 'HMI', { ext: 'p24:C7B' });
  // неисправности катушек — переключаются нажатием: норма → обрыв → КЗ
  ['L2', 'L3', 'B1'].forEach(function (id) { set('bcu', id, { fl: ['норма', 'обрыв цепи', 'КЗ катушки'] }); });
  // датчики смазки — «флажки» с реальными сообщениями
  [['S104', 'нет протока масла!'], ['S105', 'нет протока масла!'], ['S228', 'фильтр засорён!'], ['S256', 'фильтр засорён!'], ['S112', 'уровень низкий!'], ['S149', 'уровень низкий!']].forEach(function (a) {
    var n = nd('lub', a[0]); if (!n) return;
    n.t = 'tog'; n.w = 186; n.n1 = n.n; n.n0 = a[1]; n.t0 = 'Смоделировать: ' + a[1].replace('!', '');
  });

  /* ---------- правила «состояние → сообщение терминала» ---------- */
  function off(d, id) { return E.stOf(d, id) === 0; }
  function val(d, id) { return E.stOf(d, id); }
  function pass(d, id) { var R = E.solveFor(d); return R ? !!R.pass[id] : true; }
  function en(d, id) { var R = E.solveFor(d); return R ? !!R.en[id] : true; }
  var RULES = [
    { d: 'ov', on: 'S1', w: function () { return off('ov', 'S1'); }, c: [8605], s: 0, y: 'Главный выключатель +PB-S1 выключен — станок обесточен. На настоящем станке терминал гаснет; сообщение о сбое сети появится, если терминал питается от ИБП.' },
    { d: 'ov', on: 'Q01', w: function () { return !off('ov', 'S1') && !pass('drv', 'A62'); }, c: [281], s: 1, y: 'Сетевой блок +PD-A62 без питания (+PB-Q01 выключен или сгорели +PP-F05) → блок главного питания DC не готов. Сообщение 8606 здесь НЕ появится: по описанию оно проверяется, только когда блок DC запущен.' },
    { d: 'ov', on: 'Q03', w: function () { return !off('ov', 'S1') && off('ov', 'Q03'); }, c: [8607, 152], s: 1, y: 'Выключен +PB-Q03 → нет питания блока +PT-SUP3 (380 В / 24 В) и трансформатора +PC-T1 → плата BCU видит пропадание сетевого напряжения.' },
    { d: 'p24', on: 'SUP3', w: function () { return !off('ov', 'S1') && !off('ov', 'Q03') && !pass('p24', 'SUP3'); }, c: [8607], s: 1, y: 'Блок +PT-SUP3 (380 В / 24 В) не выдаёт 24 В.' },
    { d: 'bcu', on: 'BCU', w: function () { return !off('ov', 'S1') && !off('ov', 'Q03') && !en('bcu', 'BCU'); }, c: [152], s: 1, y: 'На плату BCU не приходит 230 В (трансформатор +PC-T1, автомат +PC-Q12).' },
    { d: 'ov', on: 'Q04', w: function () { return !off('ov', 'S1') && off('ov', 'Q04'); }, c: [390], s: 0, y: 'Защита +PB-Q04 отключена — двигатель поиска утка +MV-M7 без питания, новое движение поиска не начнётся.' },
    { d: 'ov', on: 'Q06', w: function () { return !off('ov', 'S1') && off('ov', 'Q06'); }, c: [6061], s: 0, y: 'Пускатель / защита +PB-Q06 выключены — двигатели смазки M12L / M12R не работают.' },
    { d: 'ov', on: 'Q33', w: function () { return !off('ov', 'S1') && off('ov', 'Q33'); }, c: [6101], s: 0, y: 'Автомат чиллера +PB-Q33 выключен — чиллер +QV-A7 без питания.' },
    { d: 'drv', on: 'K1', w: function () { return en('drv', 'K1') && !pass('drv', 'K1') && !off('drv', 'K75'); }, c: [288], s: 1, y: 'Зарядный контактор +PP-K75 включён, а сетевой +PP-K1 не включился — ошибка запуска (зарядный контактор).' },
    { d: 'drv', on: 'K1', w: function () { return en('drv', 'K1') && !pass('drv', 'K1') && off('drv', 'K75') && !off('drv', 'Q01') && !off('drv', 'F05'); }, c: [262], s: 1, y: 'Сетевой контактор +PP-K1 не включён (выключен на схеме или нет «24 В StD delayed» от +PP-K37 — см. «Аварийный стоп»).' },
    { d: 'drv', on: 'F106', w: function () { return off('drv', 'F106'); }, c: [4455], s: 0, y: 'Сгорел +PT-F106 — сервопривод ворсового ножа +PC-A122 без питания 600 В DC.' },
    { d: 'drv', on: 'F100', w: function () { return pass('drv', 'A62') && off('drv', 'F100'); }, c: [8606, 8613], s: 1, y: 'Сгорел +PT-F100 (5 А) — блок +PT-SUP4 (600 В / 24 В) остался без входа, хотя звено DC запущено.' },
    { d: 'p24', on: 'SUP4', w: function () { return pass('drv', 'A62') && !pass('p24', 'SUP4'); }, c: [8606], s: 1, y: 'Блок +PT-SUP4 (600 В / 24 В) не выдаёт 24 В при запущенном блоке DC.' },
        { d: 'p24', on: 'ICO', w: function () { return ['C7A', 'C7B', 'C7C', 'C7D', 'C7E', 'C7F', 'C7G', 'C7H'].some(function (c) { return en('p24', c) && !pass('p24', c); }); }, c: [8608], s: 1, y: 'Сработал электронный предохранитель линии на +PK-ICO1 — блок распределения 24 В обнаружил перегрузку потребителя.' },
    { d: 'p24', on: 'C7D', w: function () { return off('p24', 'C7D'); }, c: [154], s: 1, y: 'Линия 24VD отключена — плата BCU (и DRM) без 24 В.' },
    { d: 'p24', on: 'C7F', w: function () { return off('p24', 'C7F'); }, c: [104], s: 0, y: 'Линия 24VF (модуль безопасности, K36) отключена — цепь безопасности разомкнута.' },
    { d: 'p24', on: 'C7H', w: function () { return off('p24', 'C7H'); }, c: [4455], s: 0, y: 'Линия 24VH (управление ворсовым ножом) отключена.' },
    { d: 'estop', on: 'ES1', w: function () { return off('estop', 'ES1') || off('estop', 'ES2') || off('estop', 'ES3'); }, c: [10, 32], s: 1, y: 'Нажата кнопка аварийного стопа — модуль безопасности снял выходы, отпали +PK-K36 и +PP-K37, сетевой контактор +PP-K1 отключился.' },
    { d: 'estop', on: 'FB', w: function () { return en('estop', 'FB') && !pass('estop', 'FB'); }, c: [110], s: 1, y: 'Контакт обратной связи контакторов станины (+GK-Q67 / Q68) разомкнут — модуль безопасности не разрешает пуск.' },
    { d: 'pf', on: 'PTC1', w: function () { return off('pf', 'PTC1'); }, c: [7049], s: 1, y: 'Цепь PTC двигателя поиска утка разомкнута (перегрев M7 или обрыв датчика) — реле X17 на DRM разомкнуто, K1 / K2 не включатся.' },
    { d: 'lub', on: 'PTC2', w: function () { return off('lub', 'PTC2') || off('lub', 'PTC5'); }, c: [6061], s: 0, y: 'Перегрев двигателя смазки (PTC2 / PTC5) — катушка +PB-Q06 обесточена, оба насоса стоят.' },
    { d: 'lub', on: 'S112', w: function () { return off('lub', 'S112'); }, c: [6062], s: 1, y: 'Датчик уровня смазки +MV-S112 сработал.' },
    { d: 'lub', on: 'S104', w: function () { return off('lub', 'S104'); }, c: [6005], s: 1, y: 'Реле протока +MV-S104 (редуктор рапиры левый) не видит потока масла.' },
    { d: 'lub', on: 'S105', w: function () { return off('lub', 'S105'); }, c: [6007], s: 1, y: 'Реле протока +MV-S105 (редуктор регулятора плотности) не видит потока масла.' },
    { d: 'lub', on: 'S228', w: function () { return off('lub', 'S228'); }, c: [6024], s: 1, y: 'Масляный фильтр +MV-S228 (левый) засорён.' },
    { d: 'lub', on: 'S256', w: function () { return off('lub', 'S256'); }, c: [6025], s: 1, y: 'Масляный фильтр +MV-S256 (правый) засорён.' },
    { d: 'lub', on: 'S149', w: function () { return off('lub', 'S149'); }, c: [6006], s: 0, y: 'Датчик уровня масла в правом редукторе +MV-S149 сработал.' },
    { d: 'bcu', on: 'Q12', w: function () { return !off('ov', 'Q03') && off('bcu', 'Q12'); }, c: [152], s: 1, y: 'Автомат +PC-Q12 выключен — плата BCU без 230 В (контроль «Power Fail U<184VAC»).' },
    { d: 'bcu', on: 'EN3', w: function () { return !pass('bcu', 'EN3') || !pass('bcu', 'EN4'); }, c: [157], s: 1, y: 'Нет согласия устройства безопасности (выходы +PK-A263 Q3 / Q4) — по описанию сообщения BCU включает катушки только при этом согласии.' },
    { d: 'bcu', on: 'L3', w: function () { return val('bcu', 'L3') === 1; }, c: [383], s: 1, y: 'Обрыв цепи муфты поиска утка +MV-L3 (3,35 Ом).' },
    { d: 'bcu', on: 'L3', w: function () { return val('bcu', 'L3') === 2; }, c: [382], s: 1, y: 'Короткое замыкание муфты поиска утка +MV-L3.' },
    { d: 'bcu', on: 'L2', w: function () { return val('bcu', 'L2') === 1; }, c: [387], s: 1, y: 'Обрыв цепи вспомогательной муфты +MV-L2 (7,6 Ом).' },
    { d: 'bcu', on: 'L2', w: function () { return val('bcu', 'L2') === 2; }, c: [386], s: 1, y: 'Короткое замыкание вспомогательной муфты +MV-L2.' },
    { d: 'bcu', on: 'B1', w: function () { return val('bcu', 'B1') === 1; }, c: [304, 335], s: 1, y: 'Обрыв катушки стояночного тормоза +MV-B1 (84 Ом) — сопротивление «слишком высокое».' },
    { d: 'bcu', on: 'B1', w: function () { return val('bcu', 'B1') === 2; }, c: [304, 338], s: 1, y: 'КЗ катушки стояночного тормоза +MV-B1 — сопротивление «слишком низкое».' },
    { d: 'hand', on: 'S51', w: function () { return val('hand', 'S51') === 1; }, c: [14], s: 1, y: 'Микровыключатель ручного вращения +MV-S51 сработал (в каталоге — «USWITCH»).' },
    { d: 'hand', on: 'S50', w: function () { return val('hand', 'S50') === 1; }, c: [511], s: 0, y: 'Датчик ручного вращения +MV-S50 видит включение ручного хода.' },
    { d: 'hand', on: 'S4', w: function () { return val('hand', 'S4') === 1; }, c: [305], s: 1, y: 'Нажата кнопка «тормоз» +PF-S4 (вход +PK-A264 I5).' },
    { d: 'net', on: 'o1', w: function () { return off('net', 'o1'); }, c: [151], s: 1, y: 'Обрыв оптического кабеля PKPTB / PKPTD — нет связи между +PK-DRM и +PC-BCU.' },
    { d: 'net', on: 'e1', w: function () { return off('net', 'e1'); }, c: [], s: 0, y: 'Обрыв Ethernet до +PK-DRM. Однозначного сообщения в каталоге нет — терминал теряет связь с платой привода.' }
  ];
  E.RULES = RULES;

  /* ---------- каталог ---------- */
  var CAT = null;
  function cat(code) {
    if (!CAT) { CAT = {}; var V = g.Sim && g.Sim.VDWMSG; if (V) V.r.forEach(function (r) { if (!CAT[r[0]]) CAT[r[0]] = { ru: V.s[r[1]] || '', en: V.s[r[2]] || '', d: r[4] >= 0 ? V.s[r[4]] : '', f: r[5] >= 0 ? V.s[r[5]] : '' }; }); }
    return CAT[code] || { ru: 'Сообщение ' + code, en: '', d: '', f: '' };
  }
  E.cat = cat;
  var INFO = { 2: 1, 3: 1, 4: 1, 5: 1, 8: 1, 9: 1, 12: 1, 13: 1, 251: 1, 252: 1, 9501: 1, 305: 1, 14: 1, 511: 1, 253: 0 };
  function active() {
    var out = [], seen = {};
    RULES.forEach(function (r, i) {
      var on = false; try { on = r.w(); } catch (e) { on = false; }
      if (!on) return;
      if (!r.c.length) { out.push({ c: 0, r: r, i: i }); return; }
      r.c.forEach(function (c) { if (seen[c]) return; seen[c] = 1; out.push({ c: c, r: r, i: i }); });
    });
    out.sort(function (a, b) { return (a.r.d === ST.d ? 0 : 1) - (b.r.d === ST.d ? 0 : 1) || a.i - b.i; });
    var now = Date.now();
    G.tr = G.tr.filter(function (t) { return t.until > now; });
    G.tr.forEach(function (t) { if (!seen[t.c]) { seen[t.c] = 1; out.push({ c: t.c, r: { y: t.y, s: 1, d: t.d || ST.d }, tr: 1 }); } });
    if (G.motor && !seen[251]) out.push({ c: 251, r: { y: 'Главный двигатель включён кнопкой «ПУСК МОТОРА».', s: 1, d: 'drv' }, st: 1 });
    if (G.run && !seen[9501]) out.push({ c: 9501, r: { y: 'Станок работает (непрерывный ход).', s: 1, d: 'drv' }, st: 1 });
    return out;
  }
  function isStop(m) { return m.c && !INFO[m.c]; }
  E.activeMsgs = active;

  /* ---------- звук и вибрация ---------- */
  var AC = null;
  function beep(stop) {
    if (G.mute) return;
    try { if (navigator.vibrate) navigator.vibrate(stop ? [70, 50, 70] : 30); } catch (e) { }
    try {
      AC = AC || new (g.AudioContext || g.webkitAudioContext)();
      var o = AC.createOscillator(), gn = AC.createGain(); o.connect(gn); gn.connect(AC.destination);
      o.frequency.value = stop ? 880 : 1320; gn.gain.value = 0.05; o.start(); o.stop(AC.currentTime + (stop ? 0.22 : 0.08));
    } catch (e) { }
  }

  /* ---------- состояние станка ---------- */
  function ready() { return pass('drv', 'A1') && pass('estop', 'K36') && !off('ov', 'S1'); }
  function stopCause(A) { return A.filter(isStop); }
  function status(A) {
    var st = stopCause(A);
    if (off('ov', 'S1')) return { t: 'ОБЕСТОЧЕН', c: 'off' };
    if (A.some(function (m) { return m.c === 32; })) return { t: 'АВАРИЙНЫЙ СТОП', c: 'bad' };
    if (st.length) return { t: 'ОСТАНОВ · НЕИСПРАВНОСТЬ', c: 'bad' };
    if (G.run) return { t: 'РАБОТАЕТ', c: 'run' };
    if (G.motor) return { t: 'МОТОР ВКЛ · ГОТОВ', c: 'ok' };
    return { t: ready() ? 'ГОТОВ' : 'НЕ ГОТОВ', c: ready() ? 'ok' : 'warn' };
  }

  /* ---------- терминал и пульт ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  E.top = function () {
    var A = active(), S = status(A), d = new Date();
    var h = '<div class="hmi ' + S.c + '"><div class="hmi-h"><span class="hmi-led"></span><b>📟 Терминал</b><span class="hmi-st">' + S.t + '</span><span class="sp"></span><span class="hmi-t">' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + '</span>' +
      '<button class="hmi-b" data-me="mute" title="Звук">' + (G.mute ? '🔕' : '🔔') + '</button></div><div class="hmi-l">';
    if (!A.length) h += '<div class="hmi-empty">' + (off('ov', 'S1') ? 'Терминал погас — нет питания' : 'Сообщений нет · отключите автомат, «сожгите» предохранитель или нажмите кнопку на пульте') + '</div>';
    A.slice(0, 8).forEach(function (m, k) {
      var c = m.c ? cat(m.c) : { ru: 'НЕТ СВЯЗИ (сообщение не определено)', en: '' }, op = G.open === k;
      h += '<div class="hmi-m ' + (isStop(m) ? 'stop' : 'inf') + (op ? ' op' : '') + '" data-me="hm" data-v="' + k + '"><div class="hmi-r"><span class="hmi-c">' + (m.c || '—') + '</span><span class="hmi-x">' + esc(c.ru) + '</span><span class="hmi-s" title="' + (m.r.s ? 'связь прямая' : 'связь вероятная') + '">' + (m.r.s ? '✓' : '≈') + '</span></div>' +
        (op ? '<div class="hmi-d">' + (c.en ? '<div class="hmi-en">' + esc(c.en) + '</div>' : '') + '<div class="hmi-y">⚡ Почему: ' + RC.accent(esc(m.r.y)) + '</div>' +
          (c.d ? '<div class="hmi-dd"><b>Описание (каталог):</b> ' + esc(c.d) + '</div>' : '') + (c.f ? '<div class="hmi-dd"><b>Устранение (каталог):</b> ' + esc(c.f).replace(/\n/g, '<br>') + '</div>' : '') +
          '<div class="row wrap" style="gap:6px;margin-top:6px">' + (m.c ? '<button class="small" data-me="herr" data-v="' + m.c + '">⚠️ В «Ошибках»</button>' : '') + (m.r.d && m.r.d !== ST.d ? '<button class="small" data-me="go" data-v="' + m.r.d + '">→ Схема «' + esc(D[m.r.d].n) + '»</button>' : '') + (m.r.on && m.r.d === ST.d ? '<button class="small" data-me="sel" data-v="' + m.r.on + '">🎯 Показать на схеме</button>' : '') + '</div></div>' : '') + '</div>';
    });
    if (A.length > 8) h += '<div class="hmi-empty">… ещё ' + (A.length - 8) + '</div>';
    h += '</div>';
    if (G.log.length) h += '<details class="hmi-log"' + (G.logo ? ' open' : '') + '><summary>📜 Журнал событий (' + G.log.length + ')</summary>' + G.log.map(function (l) { return '<div class="' + (l.s ? 'stop' : '') + '"><span>' + l.t + '</span> <b>' + l.c + '</b> ' + esc(cat(l.c).ru) + '</div>'; }).join('') + '<button class="hmi-b" data-me="logclr" style="margin-top:4px">Очистить журнал</button></details>';
    h += '</div>';
    // пульт
    var es = off('estop', 'ES1');
    h += '<details class="pult"' + (G.pult ? ' open' : '') + '><summary>🎛 Пульт станка <span class="small muted">— кнопки как на станке</span></summary><div class="pult-g">' +
      '<button class="pb green" data-me="pk" data-v="mon">' + ICO.pw + '<small>ПУСК МОТОРА</small></button>' +
      '<button class="pb dark" data-me="pk" data-v="moff">' + ICO.off + '<small>СТОП МОТОРА</small></button>' +
      '<button class="pb red estop' + (es ? ' on' : '') + '" data-me="pk" data-v="es">' + (es ? '↻' : '⛔') + '<small>' + (es ? 'ОТЖАТЬ СТОП' : 'АВАРИЙНЫЙ') + '</small></button>' +
      '<button class="pb green" data-me="pk" data-v="run">▶<small>ПУСК (ХОД)</small></button>' +
      '<button class="pb white" data-me="pk" data-v="stop">' + ICO.sq + '<small>ПРОГР. СТОП</small></button>' +
      '<button class="pb yellow' + (val('hand', 'S4') === 1 ? ' on' : '') + '" data-me="pk" data-v="brk">' + ICO.brk + '<small>ТОРМОЗ</small></button>' +
      '<button class="pb gray" data-me="pk" data-v="ib">◀<small>ТОЛЧОК НАЗАД</small></button>' +
      '<button class="pb gray" data-me="pk" data-v="if">▶<small>ТОЛЧОК ВПЕРЁД</small></button>' +
      '<button class="pb blue" data-me="pk" data-v="pfb">⟲<small>РАЗЫСК. НАЗАД</small></button>' +
      '<button class="pb blue" data-me="pk" data-v="pff">⟳<small>РАЗЫСК. ВПЕРЁД</small></button>' +
      '<button class="pb gray" data-me="pk" data-v="hw">✋<small>РУЧНОЙ ХОД</small></button>' +
      '<button class="pb white" data-me="pk" data-v="rst">↺<small>ВСЁ В НОРМУ</small></button>' +
      '</div><div class="small muted" style="margin-top:6px">Кнопки меняют состояние схем (аварийный стоп, разыскание, тормоз, ручной ход). Номера и тексты сообщений — из каталога терминала VDW; «✓» — связь прямая, «≈» — вероятная. Что именно выдаст ваш станок, зависит от его программы.</div></details>';
    return h;
  };

  var SV = function (p) { return '<svg class="pbi" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; };
  var ICO = {
    pw: SV('<path d="M12 3v9" /><path d="M6.4 7.2a8 8 0 1 0 11.2 0" />'),
    off: SV('<circle cx="12" cy="12" r="8" /><path d="M12 7v10" />'),
    sq: SV('<rect x="6" y="6" width="12" height="12" rx="2" class="fill" />'),
    brk: SV('<circle cx="12" cy="12" r="5.5" /><path d="M5 5.5a9.5 9.5 0 0 0 0 13M19 5.5a9.5 9.5 0 0 1 0 13" />')
  };
  function tr(c, y, ms, d) { G.tr.push({ c: c, y: y, until: Date.now() + (ms || 3500), d: d }); }
  var tmr = null;
  function later(view, ms, fn) { setTimeout(function () { fn && fn(); if (document.getElementById('mel-svg')) E.redraw(view); }, ms); }
  E.click = function (m, v, t, view, rerender) {
    if (m === 'logclr') { G.log = []; E.redraw(view); return true; }
    if (m === 'mute') { G.mute = !G.mute; E.redraw(view); return true; }
    if (m === 'hm') { var k = +v; G.open = G.open === k ? null : k; E.redraw(view); return true; }
    if (m === 'herr') { if (RC.Errors && RC.ErrorsBuiltin) { RC.Errors.state.src = 'builtin'; RC.ErrorsBuiltin.state.q = v; RC.go('errs'); } return true; }
    if (m !== 'pk') return false;
    var A = active(), blocked = stopCause(A).length > 0, R = ready();
    function deny(code, why) { tr(code, why); beep(true); }
    switch (v) {
      case 'es':
        var pressed = off('estop', 'ES1');
        E.setSt('estop', 'ES1', pressed ? 1 : 0);
        if (!pressed) { G.run = false; G.motor = false; beep(true); }
        break;
      case 'mon':
        if (!R) deny(281, 'Пуск мотора невозможен: блок главного питания DC или блок двигателя не готов (питание, K1, цепь безопасности).');
        else { G.motor = true; tr(12, 'Нажата кнопка «ПУСК МОТОРА».', 2500); beep(false); }
        break;
      case 'moff': G.motor = false; G.run = false; tr(13, 'Нажата кнопка «ОСТАНОВКА МОТОРА».', 2500); tr(252, 'Главный двигатель отключён.', 3000); beep(false); break;
      case 'run':
        if (blocked) deny(32, 'Пуск невозможен: есть активная неисправность или аварийный стоп — см. сообщения выше.');
        else if (!G.motor) deny(253, 'Сначала «ПУСК МОТОРА»: главный двигатель не включён.');
        else { G.run = true; tr(9, 'Нажата кнопка «ПРОДОЛЖИТЕЛЬНЫЙ ХОД».', 2500); beep(false); }
        break;
      case 'stop': G.run = false; tr(8, 'Нажата кнопка «ПРОГР. ОСТАНОВКА».', 2500); beep(false); break;
      case 'if': case 'ib':
        if (blocked) deny(32, 'Толчок невозможен при активной неисправности / стопе.');
        else if (!R) deny(281, 'Толчок невозможен: привод не готов.');
        else { G.run = false; tr(v === 'if' ? 2 : 3, 'Нажата кнопка «' + (v === 'if' ? 'ТОЛЧОК ВПЕРЁД' : 'ТОЛЧОК НАЗАД') + '».', 1800); beep(false); }
        break;
      case 'pff': case 'pfb':
        G.run = false;
        tr(v === 'pff' ? 4 : 5, 'Нажата кнопка «' + (v === 'pff' ? 'РАЗЫСКАНИЕ ВПЕРЁД' : 'РАЗЫСКАНИЕ НАЗАД') + '»: плата DRM включает ISO ' + (v === 'pff' ? 'OUT3 → K1' : 'OUT4 → K2') + ' пускателя +PB-Q04.', 3200, 'pf');
        E.setSt('pf', v === 'pff' ? 'FWD' : 'REV', 1); E.setSt('pf', v === 'pff' ? 'REV' : 'FWD', 0);
        beep(false);
        clearTimeout(tmr); tmr = setTimeout(function () { E.setSt('pf', 'FWD', 0); E.setSt('pf', 'REV', 0); if (document.getElementById('mel-svg')) E.redraw(view); }, 3200);
        if (ST.d !== 'pf' && ST.d !== 'ov') RC.toast('Смотрите схему «Поиск утка» — двигатель M7 крутится', 2200);
        break;
      case 'brk':
        var b = val('hand', 'S4') === 1; E.setSt('hand', 'S4', b ? 0 : 1); if (!b) { G.run = false; beep(false); }
        break;
      case 'hw':
        var h1 = val('hand', 'S51') === 1; E.setSt('hand', 'S51', h1 ? 0 : 1); E.setSt('hand', 'S50', h1 ? 0 : 1); if (!h1) { G.run = false; G.motor = false; beep(false); }
        break;
      case 'rst':
        Object.keys(ST.st).forEach(function (k) { delete ST.st[k]; }); G.run = false; G.motor = false; G.tr = []; E.inv(); RC.toast('Все схемы — в исходном состоянии', 1800);
        break;
    }
    G.open = null;
    E.redraw(view);
    later(view, 3700);
    return true;
  };

  // после каждого изменения: новые сообщения → звук/вибрация, неисправность останавливает станок
  E.after = function (view, silent) {
    var A = active(), keys = {}, fresh = false, freshStop = false, old = G.seen;
    A.forEach(function (m) { var k = m.c || ('r' + m.i); keys[k] = 1; if (!G.seen[k]) { fresh = true; if (isStop(m)) freshStop = true; } });
    G.seen = keys;
    if (silent) { var p0 = view.querySelector('details.pult'); if (p0) p0.ontoggle = function () { G.pult = p0.open; }; return; }
    if (freshStop && (G.run || G.motor)) { G.run = false; if (A.some(function (m) { return m.c === 32 || m.c === 281 || m.c === 262; })) G.motor = false; var tp = view.querySelector('#mel-top'); if (tp) tp.innerHTML = E.top(); }
    if (fresh) {
      beep(freshStop);
      var nw = A.filter(function (m) { return m.c && !old[m.c]; }), d0 = new Date(), tt = pad(d0.getHours()) + ':' + pad(d0.getMinutes()) + ':' + pad(d0.getSeconds());
      nw.forEach(function (m) { G.log.unshift({ t: tt, c: m.c, s: isStop(m) }); }); G.log = G.log.slice(0, 40);
      var tp2 = view.querySelector('#mel-top'); if (tp2) tp2.innerHTML = E.top();
      var hm = view.querySelector('.hmi'); if (hm) { hm.classList.remove('flash'); void hm.offsetWidth; hm.classList.add('flash'); }
      // всплывающее сообщение, если терминал вне экрана
      var m0 = nw.filter(isStop)[0] || nw[0];
      if (m0 && hm && hm.getBoundingClientRect().bottom < 60) {
        var pp = document.getElementById('hmi-pop'); if (!pp) { pp = document.createElement('div'); pp.id = 'hmi-pop'; document.body.appendChild(pp); }
        pp.className = isStop(m0) ? 'stop' : ''; pp.innerHTML = '<b>' + m0.c + '</b> ' + esc(cat(m0.c).ru) + '<span>📟 к терминалу ↑</span>';
        pp.onclick = function () { pp.classList.remove('on'); var h2 = document.querySelector('.hmi'); if (h2) h2.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
        pp.classList.add('on'); clearTimeout(pp._t); pp._t = setTimeout(function () { pp.classList.remove('on'); }, 4500);
      }
    }
    var p = view.querySelector('details.pult'); if (p) p.ontoggle = function () { G.pult = p.open; };
    var lg = view.querySelector('details.hmi-log'); if (lg) lg.ontoggle = function () { G.logo = lg.open; };
  };
})(window);
