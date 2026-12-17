/* 1.42.0 — ещё схемы «⚡ Электрики» для CRX82, CRP92, RCE2+: аварийный стоп, поиск утка, станина навоев, жаккард,
   товарный вал, ворсовый нож (RCE2+). Позиции и функции — из листов и перечней элементов (BOM) электросхем;
   входы плат — из разделов «Connectors and boards». Как и раньше: упрощённо, три фазы одной линией, клеммы и кабели опущены. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, E = RC && RC.MachEl; if (!E || !E.machines || !E.machines.crx82) return;
  var D = E.diagrams;

  // аварийный стоп: кнопки → модуль/реле безопасности (все цепи должны быть замкнуты) → выходы
  function estop(m, key, o) {
    var n = [{ id: 'TP', t: 'src', x: 200, y: 20, w: 300, h: 26, v: 'sig', n: o.src, sh: o.srcSh }, { id: 'TB', t: 'bus', pts: [[30, 44], [30, 60 + o.btn.length * 50]] }], w = [['TP', 'TB', null, null, [30, 44]]], req = [], y = 72;
    o.btn.forEach(function (b, i) {
      var id = 'ES' + (i + 1); req.push(id);
      n.push({ id: id, t: 'estop', hz: 1, x: 70, y: y, on: 1, d: b[0], n: b[1], sh: b[2], bom: b[3] });
      w.push(['TB', id, null, [30, y]]); w.push([id, 'K', [[345 - i * 12, y]], null, [345 - i * 12, y + (o.btn.length - i) * 50 + 8 - 50 + 22]]);
      y += 50;
    });
    var ky = y + 40;
    // провода к модулю — до его верхнего края
    w = w.map(function (x) { if (x[1] === 'K') x[4] = [x[2][0][0], ky - 20]; return x; });
    n.push({ id: 'K', t: 'and', x: 200, y: ky, w: 300, h: 40, req: req, d: o.k[0], n: o.k[1], sh: o.k[2], bom: o.k[3], i: o.k[4] });
    var y2 = ky + 74;
    (o.outs || []).forEach(function (q, i) {
      var id = 'O' + (i + 1), x = o.outs.length === 1 ? 200 : 110 + i * 180;
      n.push({ id: id, t: 'ksw', x: x, y: y2, ctl: 'K', d: q[0], n: q[1], sh: q[2], bom: q[3] });
      n.push({ id: id + 'b', t: 'box', x: x, y: y2 + 70, w: 170, h: 40, d: q[4], n: q[5], sh: q[6], go: q[7] });
      w.push(['K', id, [[200, ky + 36], [x, ky + 36]]]); w.push([id, id + 'b']);
    });
    D[key] = { m: m, n: 'Аварийный стоп', sh: o.sh, h: y2 + 110, cap: o.cap, note: o.note, nodes: n, wires: w };
  }

  /* ---------- CRX82 ---------- */
  estop('crx82', 'crx_estop', {
    src: '24 В цепи аварийного стопа', srcSh: '=03/1', sh: '=03/1, =03/2',
    btn: [['+SV-S37, +SV-S28', 'тросовые стопы', '=03/1.0', 'Emergency stop · Emergency stop pull'], ['+SV-S16', 'стоп пульта', '=03/1.3', 'Emergency stop · Emergency stop pull'], ['+UV-S97', 'стоп верхней конструкции', '=03/1.3', 'Emergency stop upper structure · Emergency stop pull'], ['+GF-S72, +DF-S74', 'стопы станины навоев', '=03/1.5', 'Emergency stop · Emergency stop pull']],
    k: ['+CK-K36', 'Реле аварийного стопа (4 контакта, 24 В DC)', '=03/2.0', 'Relais emergency stop · Safety relay, 4S, DC 24 V', 'Реле безопасности держит выходы, только пока замкнуты ВСЕ цепи стопа. После срабатывания — сброс (квитирование).'],
    outs: [['K36', 'контакты реле', '=03/2', '', 'Цепи пуска станка', 'разрешение главного привода и узлов (лист =03/2)', '=03/2', 'crx_drv']],
    cap: 'CRX82: кнопки и тросовые выключатели аварийного стопа (лист =03/1) заведены на реле безопасности +CK-K36 (=03/2). Пока все цепи замкнуты — реле включено и разрешает пуск. Нажмите любую кнопку стопа.',
    note: 'Порядок кнопок в цепи и двухканальность — по листу =03/1; здесь условие «все цепи замкнуты».'
  });
  D.crx_pf = {
    m: 'crx82', ac3: 1, n: 'Поиск утка (двигатель M7)', sh: '=03/19', h: 470,
    cap: 'Лист =03/19 (CRX82): реверсивный пускатель +PB-Q04 (1,1 кВт, 24 В DC, вперёд/назад) питает двигатель поиска утка +MC-M7. Команды вперёд/назад (AMF / AMR) — с платы +CR-MPC2. Термистор M7 контролирует реле +PK-F78; его контакт — вход IN7 «Thermic M7» платы +CR-PDS2.',
    nodes: [
      { id: 'BB', t: 'src', x: 300, y: 20, w: 150, h: 26, v: 'ac400', n: 'Шины 3×400 В (=02/01)', go: 'crx_ov' },
      { id: 'MPC', t: 'src', x: 105, y: 20, w: 190, h: 26, v: 'sig', d: '+CR-MPC2', n: '+CR-MPC2 · AMF / AMR', sh: '=63/4', bom: 'Board MPC2 · Board MPC2', i: 'Плата MPC2: выходы AMF (вперёд) и AMR (назад) — катушки реверсивного пускателя (лист =03/19.3 – 19.4).' },
      { id: 'Q04c', t: 'coil', x: 105, y: 100, w: 28, h: 18, d: '+PB-Q04', n: 'катушки вперёд / назад 24 В', sh: '=03/19.3', i: 'RC-цепи +PB-RC04A / RC04B.' },
      { id: 'Q04', t: 'sw', x: 300, y: 82, on: 1, d: '+PB-Q04', n: 'реверс 1,1 кВт', sh: '=03/19.3', bom: 'Switch pickfinding motor · Power switch 1,1kW/24VDC Forw/Rev' },
      { id: 'Q04k', t: 'ksw', x: 300, y: 150, ctl: 'Q04c', d: 'контакты', sh: '=03/19.4' },
      { id: 'M7', t: 'mot', x: 300, y: 240, d: '+MC-M7', n: '1,1 кВт 1500 об/мин', sh: '=03/19.5', bom: 'Pickfinding motor · Motor 1500 1,1kW 230/400 50Hz', chk: ['RC-цепь +MC-RCM7', 'Обмотки, изоляция'] },
      { id: 'V24', t: 'src', x: 105, y: 320, w: 150, h: 24, v: 'sig', n: '24 В входа платы' },
      { id: 'PTC', t: 'tog', x: 300, y: 330, w: 170, d: 'Термистор M7', n1: 'M7 не перегрет', n0: 'ПЕРЕГРЕВ M7!', t0: 'Смоделировать перегрев M7', sh: '=03/19.7' },
      { id: 'F78', t: 'ksw', x: 105, y: 380, ctl: 'PTC', d: '+PK-F78', n: 'термисторное реле', sh: '=03/19.7', bom: 'Pickfinding motor · Thermistorrelay 2W' },
      { id: 'IN7', t: 'box', x: 300, y: 420, w: 170, h: 34, d: '+CR-PDS2 IN7', n: '«Thermic M7»', sh: '=03/19.8' }
    ],
    wires: [['MPC', 'Q04c'], ['BB', 'Q04'], ['Q04', 'Q04k'], ['Q04k', 'M7'], ['V24', 'F78'], ['F78', 'IN7', [[105, 420]]]],
    diag: [{ n: 'Не крутит двигатель поиска утка', s: [
      { q: 'Защита +PB-Q04 включена?', hl: ['Q04'], y: 1, n: 3 },
      { q: 'Термистор M7 в норме (на PDS2 нет «Thermic M7»)?', hl: ['PTC', 'F78'], y: 2, n: 4 },
      { a: 'Проверьте команду AMF / AMR с платы MPC2, катушки Q04 и RC-цепи RC04A / RC04B, затем двигатель M7.', hl: ['MPC', 'Q04c', 'M7'] },
      { a: 'Включите Q04. Если выбивает — проверьте M7 и кабель на КЗ.', hl: ['Q04', 'M7'] },
      { a: 'Дайте M7 остыть; проверьте термистор и реле +PK-F78.', hl: ['PTC', 'F78'] }
    ] }]
  };
  D.crx_bs = {
    m: 'crx82', ac3: 1, n: 'Станина навоев', sh: '=12/1, =12/2', h: 340,
    cap: 'CRX82: автомат +PB-Q05 (22–32 А) питает две половины станины навоев: +GK-Q67 (A27, левая, =12/1) и +DK-Q68 (A29, правая, =12/2) — у каждой автомат 20 А и контактор 22 кВт. Вспомогательное реле +GK-K67A.',
    nodes: [
      { id: 'BB', t: 'src', x: 200, y: 20, w: 200, h: 26, v: 'ac400', n: 'Шины 3×400 В (=02/01)', go: 'crx_ov' },
      { id: 'Q05', t: 'sw', x: 200, y: 76, on: 1, d: '+PB-Q05', n: '22–32 А', sh: '=12/1.4', bom: 'Fuse beamstand · Power switch 22-32A S2' },
      { id: 'Q67', t: 'sw', x: 100, y: 170, on: 1, d: '+GK-Q67', n: '20 А + контактор 22 кВт', sh: '=12/1.3', bom: 'Supply A27 · Power switch 3P 20A, 690V; Contactor 22kW 24VDC', i: 'Защитная цепь катушки — +GK-D67.' },
      { id: 'Q68', t: 'sw', x: 300, y: 170, on: 1, d: '+DK-Q68', n: '20 А + контактор 22 кВт', sh: '=12/2.2', bom: 'Supply A29 · Power switch 3P 20A, 690V; Contactor 22kW 24VDC', i: 'Защитная цепь катушки — +DK-D68.' },
      { id: 'A27', t: 'box', x: 100, y: 260, w: 150, h: 40, d: 'Станина лев. (A27)', n: 'приводы навоев слева', sh: '=12/1' },
      { id: 'A29', t: 'box', x: 300, y: 260, w: 150, h: 40, d: 'Станина прав. (A29)', n: 'приводы навоев справа', sh: '=12/2' },
      { id: 'K67', t: 'box', dash: 1, x: 200, y: 320, w: 260, h: 26, d: '+GK-K67A', n: 'вспомогательное реле K67 (24 В)', sh: '=12/1.2', bom: 'Auxiliary relay K67 · Relay terminal 24VDC' }
    ],
    wires: [['BB', 'Q05'], ['Q05', 'Q67', [[200, 120], [100, 120]]], ['Q05', 'Q68', [[200, 120], [300, 120]]], ['Q67', 'A27'], ['Q68', 'A29']]
  };
  D.crx_jq = {
    m: 'crx82', ac3: 1, n: 'Жаккард', sh: '=16/1', h: 300,
    cap: 'CRX82 (=16/1): пускатель +PB-Q02A (7,5 кВт, 24 В DC) питает жаккардовую машину; блок +PK-SUP13 (24 В 20 А, от 3×400 В SUP13L1–L3) — вентиляторы жаккардов. Сигналы жаккарда — плата +CR-PDS3 (OUT6 / IN16, лист =16/1.8).',
    nodes: [
      { id: 'BB', t: 'src', x: 110, y: 20, w: 170, h: 26, v: 'ac400', n: 'Шины 3×400 В', go: 'crx_ov' },
      { id: 'T2', t: 'src', x: 300, y: 20, w: 170, h: 26, v: 'ac400', n: 'SUP13L1–L3 (от +PT-T2)' },
      { id: 'Q02A', t: 'sw', x: 110, y: 90, on: 1, d: '+PB-Q02A', n: 'пускатель 7,5 кВт', sh: '=16/1.0', bom: 'Switch jacquard left · Switch 7,5KW/24VDC', i: 'RC-цепь катушки +PB-RC02A.' },
      { id: 'JQ', t: 'box', x: 110, y: 190, w: 170, h: 40, d: 'Жаккард (лев.)', n: 'силовое питание', sh: '=16/1' },
      { id: 'SUP', t: 'psu', x: 300, y: 100, w: 150, h: 42, on: 1, d: '+PK-SUP13', n: '24 В 20 А', sh: '=16/1.6', bom: 'Power supply fans jacquards · Power supply 24VDC/20A AC400V', vo: 'dc24' },
      { id: 'FAN', t: 'box', x: 300, y: 190, w: 150, h: 40, d: 'Вентиляторы', n: 'жаккардов', sh: '=16/1.6' },
      { id: 'PDS', t: 'box', dash: 1, x: 200, y: 265, w: 330, h: 30, d: '+CR-PDS3 OUT6 / IN16', n: 'сигналы жаккарда (=16/1.8)', sh: '=63/8' }
    ],
    wires: [['BB', 'Q02A'], ['Q02A', 'JQ'], ['T2', 'SUP'], ['SUP', 'FAN']]
  };
  function takeup(m, key, o) {
    D[key] = {
      m: m, ac3: 1, n: 'Товарный вал', sh: o.sh, h: 420, cap: o.cap, note: o.note,
      nodes: [
        { id: 'IN', t: 'src', x: 200, y: 20, w: 260, h: 26, v: 'ac400', n: o.src, sh: o.srcSh },
        { id: 'QT', t: 'sw', x: 100, y: 90, on: 1, d: o.qt[0], n: o.qt[1], sh: o.qt[2], bom: o.qt[3] },
        { id: 'QB', t: 'sw', x: 300, y: 90, on: 1, d: o.qb[0], n: o.qb[1], sh: o.qb[2], bom: o.qb[3] },
        { id: 'AT', t: 'box', x: 100, y: 170, w: 150, h: 40, d: o.at[0], n: o.at[1], sh: o.at[2], bom: o.at[3], drive: 1 },
        { id: 'AB', t: 'box', x: 300, y: 170, w: 150, h: 40, d: o.ab[0], n: o.ab[1], sh: o.ab[2], bom: o.ab[3], drive: 1 },
        { id: 'MT', t: 'mot', x: 100, y: 250, d: o.mt[0], n: o.mt[1], sh: o.mt[2], bom: o.mt[3] },
        { id: 'MB', t: 'mot', x: 300, y: 250, d: o.mb[0], n: o.mb[1], sh: o.mb[2], bom: o.mb[3] },
        { id: 'ST', t: 'box', x: 100, y: 330, w: 150, h: 34, d: o.st[0], n: o.st[1], sh: o.st[2], bom: o.st[3] },
        { id: 'SB', t: 'box', x: 300, y: 330, w: 150, h: 34, d: o.sb[0], n: o.sb[1], sh: o.sb[2], bom: o.sb[3] },
        { id: 'DET', t: 'box', dash: 1, x: 200, y: 392, w: 360, h: 30, d: o.det[0], n: o.det[1], sh: o.det[2], bom: o.det[3] }
      ],
      wires: o.one ? [['IN', 'QT'], ['QT', 'AT'], ['QT', 'AB', [[100, 130], [300, 130]]], ['AT', 'MT'], ['AB', 'MB']] : [['IN', 'QT', [[200, 56], [100, 56]]], ['IN', 'QB', [[200, 56], [300, 56]]], ['QT', 'AT'], ['QB', 'AB'], ['AT', 'MT'], ['AB', 'MB']]
    };
    if (o.one) D[key].nodes.splice(2, 1);
  }
  takeup('crx82', 'crx_tu', {
    sh: '=08/3, =08/4', src: 'питание сервоприводов (листы =08/3, =08/4)', srcSh: '=08/3',
    qt: ['+PK-Q23T', 'автомат 0,55 кВт', '=08/3.1', 'Take-up Top · Motorswitch 0.55kW'], qb: ['+PK-Q23B', 'автомат 0,55 кВт', '=08/4.1', 'Take-up bottom · Motorswitch 0.55kW'],
    at: ['+PR-A38T', 'серво верхнего вала', '=08/3.1', 'Control take-up top · Programmed servo control'], ab: ['+PR-A38B', 'серво нижнего вала', '=08/4.1', 'Control take-up bottom · Programmed servo control'],
    mt: ['+MC-M2', '140 Нм', '=08/3.2', 'Motor take-up top · Motor 140Nm 230/400V'], mb: ['+MC-M3', '140 Нм', '=08/4.2', 'Motor take-up bottom · Motor 140Nm 230/400V'],
    st: ['+PF-S42', 'вперёд / назад (верх)', '=08/3.4', 'Take-up Top Rev/Forw · Switch Rev/Forw'], sb: ['+PF-S43', 'вперёд / назад (низ)', '=08/4.4', 'Take-up Bottom Rev/Forw · Switch Rev/Forw'],
    det: ['+MC-S71 → +CR-PDS1 IN15', 'контроль товарного вала', '=08/3.9', 'Detection take-up · Detection switch'],
    cap: 'CRX82 (=08/3, =08/4): автоматы +PK-Q23T / +PK-Q23B (0,55 кВт) → сервоприводы +PR-A38T / +PR-A38B → двигатели +MC-M2 / +MC-M3 (140 Нм). Переключатели +PF-S42 / S43 «вперёд / назад» — на модули ввода-вывода серво (A38TM2 / A38BM2). Команды — плата +CR-PDS3 (OUT17 – OUT20); датчик +MC-S71 — вход IN15 платы +CR-PDS1.',
    note: 'Откуда питаются Q23T / Q23B — смотрите листы =08/3, =08/4 (здесь показан общий источник).'
  });

  /* ---------- CRP92 ---------- */
  estop('crp92', 'crp_estop', {
    src: '24 В цепи аварийного стопа', srcSh: '=03/1', sh: '=03/1 – =03/3',
    btn: [['+SR-S37, +SMR-S28, +SML-S22', 'стопы пультов', '=03/1.0', 'Emergency stop · Emergency stop pull'], ['+SL-S16', 'стоп пульта слева', '=03/1.3', 'Emergency stop · Emergency stop pull'], ['+UV-S97', 'стоп верхней конструкции', '=03/1.3', 'Emergency stop upper structure · Emergency stop pull'], ['+GF-S72, +DF-S74', 'стопы станины навоев', '=03/1.5', 'Emergency stop · Emergency stop pull']],
    k: ['+CK-K36', 'Реле аварийного стопа (4 контакта, 24 В DC)', '=03/2.0', 'Relais emergency stop · Safety relay, 4S, DC 24 V', 'Держит выходы, пока замкнуты все цепи стопа.'],
    outs: [['K36', 'контакты реле', '=03/2', '', '+PP-K1 · +PR-IMM3A', 'сетевой контактор гл. привода, плата IMM3A', '=03/2, =03/5.7', 'crp_drv'], ['+CK-K37', 'модуль задержки', '=03/3.1', 'Time emergency stops · Safety relay, time module', 'Отключение с задержкой', 'цепи после аварийного стопа (=03/3)', '=03/3']],
    cap: 'CRP92: кнопки аварийного стопа (=03/1) → реле безопасности +CK-K36 (=03/2): его контакты — в цепи сетевого контактора главного привода +PP-K1 и платы +PR-IMM3A; модуль +CK-K37 — отключение с задержкой (=03/3). Нажмите любую кнопку стопа.',
    note: 'Порядок кнопок и двухканальность — по листу =03/1; здесь условие «все цепи замкнуты».'
  });
  D.crp_pf = JSON.parse(JSON.stringify(D.crx_pf));
  (function (d) {
    d.m = 'crp92';
    d.cap = 'Лист =03/19 (CRP92): реверсивный пускатель +PB-Q04 (1,1 кВт, 24 В DC) питает двигатель поиска утка +MC-M7. Команды вперёд/назад — с платы +CR-MPC2. Термистор M7 контролирует реле +PK-F78; его контакт — на плату +CR-PDS1.';
    d.nodes.forEach(function (n) {
      if (n.id === 'BB') n.go = 'crp_ov';
      if (n.id === 'Q04') n.bom = 'Power switch auxiliary motor · Reversing starter 1,1kW/24VDC';
      if (n.id === 'MPC') n.sh = '=63/5';
      if (n.id === 'IN7') { n.d = '+CR-PDS1'; n.n = 'контроль перегрева M7'; n.sh = '=03/19'; }
    });
    d.diag[0].s[1].q = 'Термистор M7 в норме (реле +PK-F78 не сработало)?';
  })(D.crp_pf);
  D.crp_bs = {
    m: 'crp92', ac3: 1, n: 'Станина навоев', sh: '=15/1', h: 330,
    cap: 'CRP92 (=15/1): автомат +PB-Q05 (22–32 А) → сетевой фильтр +GK-L19 → мотор-автоматы +GK-Q67 (левая) и +GK-Q68 (правая), по 22 кВт, с RC-цепями +GK-RC67 / RC68.',
    nodes: [
      { id: 'BB', t: 'src', x: 200, y: 20, w: 200, h: 26, v: 'ac400', n: 'Шины 3×400 В (=02/01)', go: 'crp_ov' },
      { id: 'Q05', t: 'sw', x: 200, y: 76, on: 1, d: '+PB-Q05', n: '22–32 А', sh: '=15/1.3', bom: 'Power switch beamstand · Power switch 22-32A S2' },
      { id: 'L19', t: 'box', x: 200, y: 136, w: 150, h: 32, d: '+GK-L19', n: 'сетевой фильтр', sh: '=15/1.3', bom: 'Line filter · Line Filter' },
      { id: 'Q67', t: 'sw', x: 100, y: 210, on: 1, d: '+GK-Q67', n: 'мотор-автомат 22 кВт', sh: '=15/1.0', bom: 'Power switch beamstand left · Motor switch 22kW' },
      { id: 'Q68', t: 'sw', x: 300, y: 210, on: 1, d: '+GK-Q68', n: 'мотор-автомат 22 кВт', sh: '=15/1.6', bom: 'Power switch beamstand right · Motor switch 22kW' },
      { id: 'BL', t: 'box', x: 100, y: 290, w: 150, h: 40, d: 'Станина лев.', n: 'приводы навоев', sh: '=15' },
      { id: 'BR', t: 'box', x: 300, y: 290, w: 150, h: 40, d: 'Станина прав.', n: 'приводы навоев', sh: '=15' }
    ],
    wires: [['BB', 'Q05'], ['Q05', 'L19'], ['L19', 'Q67', [[200, 170], [100, 170]]], ['L19', 'Q68', [[200, 170], [300, 170]]], ['Q67', 'BL'], ['Q68', 'BR']]
  };
  D.crp_jq = JSON.parse(JSON.stringify(D.crx_jq));
  (function (d) {
    d.m = 'crp92';
    d.cap = 'CRP92 (=16/1): пускатель +PB-Q02A (7,5 кВт, 24 В DC) питает жаккардовую машину; блок +PK-SUP13 (24 В 20 А) — вентиляторы жаккардов. Сигналы — модуль X20 +PK-A252.';
    d.nodes.forEach(function (n) {
      if (n.id === 'BB') n.go = 'crp_ov';
      if (n.id === 'T2') n.n = '3×400 В (лист =16/1)';
      if (n.id === 'Q02A') n.bom = 'Power switch jacquard left · Switch 7,5KW/24VDC';
      if (n.id === 'PDS') { n.d = '+PK-A252'; n.n = 'модуль X20 — сигналы жаккарда'; n.sh = '=67/50.3'; }
    });
  })(D.crp_jq);
  takeup('crp92', 'crp_tu', {
    sh: '=08/3, =08/4', src: 'питание сервоприводов (листы =08/3, =08/4)', srcSh: '=08/3',
    qt: ['+PK-Q23T', 'автомат 0,55 кВт', '=08/3.0', 'Power switch take-up top · Motorswitch 0.55kW'], qb: ['+PK-Q23B', 'автомат 0,55 кВт', '=08/4.1', 'Power switch take-up bottom · Motorswitch 0.55kW'],
    at: ['+PR-A38T', 'серво верхнего вала', '=08/3.1', 'Control take-up top · Programmed servo control'], ab: ['+PR-A38B', 'серво нижнего вала', '=08/4.1', 'Control take-up bottom · Programmed servo control'],
    mt: ['+VV-M2', '140 Нм', '=08/3.2', 'Motor take-up top · Motor 140Nm 230/400V'], mb: ['+VV-M3', '140 Нм', '=08/4.2', 'Motor take-up bottom · Motor 140Nm 230/400V'],
    st: ['+PF-S42', 'вперёд / назад (верх)', '=08/3.4', 'Take-up top Rev/Forw · Switch 3 pos.'], sb: ['+PF-S43', 'вперёд / назад (низ)', '=08/4.4', 'Take-up bottom Rev/Forw · Switch 3 pos.'],
    det: ['+VV-S71', 'контроль товарного вала', '=08/3.9', 'Detection take-up · Detection switch'],
    cap: 'CRP92 (=08/3, =08/4): автоматы +PK-Q23T / +PK-Q23B (0,55 кВт) → сервоприводы +PR-A38T / +PR-A38B → двигатели +VV-M2 / +VV-M3 (140 Нм). Переключатели +PF-S42 / S43 (3 положения) — на модули серво; управление — модули X20 +PK-A253, A255, +CK-A202; датчик +VV-S71.',
    note: 'Откуда питаются Q23T / Q23B — листы =08/3, =08/4 (здесь показан общий источник).'
  });

  /* ---------- RCE2+ ---------- */
  estop('rce2s', 'rce_estop', {
    src: 'Тестовые импульсы модуля безопасности', srcSh: '=03/1', sh: '=03/1 – =03/3',
    btn: [['+SL/SML/SMR/SR-S16', 'кнопки стопа на пультах', '=03/2.0', 'Push button emergency stop · Emergency button, Red'], ['+UV-S97', 'стоп верхней конструкции', '=03/1.2', 'Emergency stop upper structure · Contact, NC'], ['+GF-S72, +DF-S74', 'стопы станины навоев', '=03/3.7', 'PB emergency stop beamstand · Emergency button, Red']],
    k: ['+PK-A260 / +PK-K36', 'Модуль безопасности и реле K36', '=03/1, =60/7', '', 'Модуль безопасности (Wieland) проверяет все цепи стопа; пока они в норме — держит реле +PK-K36.'],
    outs: [['+PL-K37', 'StD с задержкой', '=02/4.2', 'Auxiliary relay K1 ( StD delayed) · Relais 22E 24VDC 2,3W Di', 'Сетевой блок', 'контактор +PL-K1 (=02/4)', '=02/4', 'rce_drv']],
    cap: 'RCE2+: кнопки аварийного стопа (=03/1 – =03/3) заведены на модуль безопасности (+PK-A260…). Пока все цепи в норме — реле +PK-K36, через +PL-K37 («StD delayed») — разрешение сетевого контактора +PL-K1. Нажмите любую кнопку стопа.',
    note: 'Входы модуля безопасности по каналам — раздел «🔌 Сигналы» → «Модули безопасности» (=60/7).'
  });
  takeup('rce2s', 'rce_tu', {
    one: 1, sh: '=08/4, =08/5', src: '+PB-BB5 3×230 В', srcSh: '=02/3',
    qt: ['+PB-Q23', 'пускатель 1,5 кВт', '=08/4.1', 'Direct starter take-up top & bottom · Direct Start. S00 1,5KW'], qb: ['', '', '', ''],
    at: ['+PB-A38T', 'серво верхнего вала', '=08/4.2', 'Control take-up top · Programmed servo control'], ab: ['+PB-A38B', 'серво нижнего вала', '=08/5', ''],
    mt: ['+VV-M2', 'верхний вал', '=08/4', ''], mb: ['+VV-M3', '140 Нм', '=08/5.3', 'Motor take-up bottom · Motor 140Nm 230/400V V2'],
    st: ['+PF-S42', 'вперёд / назад (верх)', '=08/4', ''], sb: ['+PF-S43', 'вперёд / назад (низ)', '=08/5.5', 'Take-up bottom Rev/Forw · Contact NO'],
    det: ['+PK-DRM3', 'плата DRM3: команды и контроль', '=60/8', 'Drive module board · Drive module programmed'],
    cap: 'RCE2+ (=08/4, =08/5): общий пускатель +PB-Q23 (1,5 кВт, от шины +PB-BB5) питает сервоприводы +PB-A38T и +PB-A38B → двигатели +VV-M2 / +VV-M3. Переключатели +PF-S42 / S43 «вперёд / назад»; управление — плата +PK-DRM3.'
  });
  D.rce_tu.nodes.forEach(function (n) { if (n.id === 'IN') n.go = 'rce_p230'; });
  D.rce_kn = {
    m: 'rce2s', n: 'Ворсовый нож', sh: '=12/1 – =12/3', h: 430,
    cap: 'RCE2+: привод ворсового ножа +PD-A122 питается от звена 600 В DC (через +PD-A6) и крутит двигатель +MV-M26 (=12/1). Защитные выключатели ножа +MV-S151L, S151R1…R3 заведены на модуль безопасности +PK-A263 (входы I5 – I8, по два канала): открыто ограждение — модуль снимает разрешение STO привода ножа (=12/2, =12/3).',
    nodes: [
      { id: 'DC', t: 'src', x: 300, y: 20, w: 170, h: 26, v: 'dc600', n: 'Звено 600 В DC (+PD-A6)', go: 'rce_drv' },
      { id: 'TP', t: 'src', x: 100, y: 20, w: 170, h: 26, v: 'sig', n: 'Импульсы модуля A263' },
      { id: 'S1', t: 'estop', hz: 0, x: 100, y: 84, on: 1, d: '+MV-S151L', n: 'защита ножа слева', sh: '=12/2.0', bom: 'Knife safety switch left · Safety Switch 20mm' },
      { id: 'S2', t: 'estop', x: 100, y: 150, on: 1, d: '+MV-S151R1…R3', n: 'защита ножа справа', sh: '=12/2.6', bom: 'Knife safety switch right · Safety Switch 20mm' },
      { id: 'A263', t: 'and', x: 100, y: 226, w: 170, h: 40, req: ['S1', 'S2'], d: '+PK-A263', n: 'модуль безопасности (I5–I8)', sh: '=60/7.3', bom: 'Safety Wieland : 8inputs, 4outputs(pulsed)', i: 'Входы I5/I6 — «Knife safety switch 1 Ch1/Ch2», I7/I8 — «switch 2 Ch1/Ch2». Выход — STO привода ножа.' },
      { id: 'STO', t: 'ksw', x: 100, y: 296, ctl: 'A263', d: 'STO', n: 'разрешение привода', sh: '=12/2' },
      { id: 'A122', t: 'and', x: 300, y: 296, w: 150, h: 40, req: ['STO'], drive: 1, d: '+PD-A122', n: 'привод ножа (Motor unit)', sh: '=12/1.0' },
      { id: 'M26', t: 'mot', x: 300, y: 386, d: '+MV-M26', n: 'двигатель ножа', sh: '=12/1' }
    ],
    wires: [['TP', 'S1'], ['S1', 'S2'], ['S2', 'A263'], ['A263', 'STO'], ['DC', 'A122'], ['STO', 'A122', null, [113, 296], [225, 296]], ['A122', 'M26']],
    note: 'Точная логика STO и сброса — по листам =12/2, =12/3 и программе модуля безопасности.'
  };
  D.rce_jq = {
    m: 'rce2s', ac3: 1, n: 'Жаккард', sh: '=16/1 – =16/4', h: 330,
    cap: 'RCE2+ (=16/1, =16/2): с шины +PB-BB1 пускатели +PB-Q02A (левый) и +PB-Q02B (правый), контакторы 15 кВт 24 В DC, питают жаккардовые машины. Выключатель +UV-S250 «IN / OUT» (=16/1.2) — работа с жаккардом или без. Сигналы жаккарда — модуль X20 +CK-A201 (=16/4).',
    nodes: [
      { id: 'V', t: 'src', x: 105, y: 20, w: 190, h: 26, v: 'sig', n: '24 В управления', sh: '=16/1' },
      { id: 'S250', t: 'sw', x: 105, y: 80, on: 1, d: '+UV-S250', n: 'жаккард IN / OUT', sh: '=16/1.2', bom: 'Switch IN/OUT jacquard · Contact, NO' },
      { id: 'Qc', t: 'coil', x: 105, y: 150, w: 28, h: 18, d: '+PB-Q02A / Q02B', n: 'катушки 24 В', sh: '=16/1.2', i: 'Защитный диод катушки — +PB-D02A.' },
      { id: 'BB1', t: 'src', x: 300, y: 20, w: 160, h: 26, v: 'ac400', n: '+PB-BB1 3×400 В', go: 'rce_ov' },
      { id: 'Q2A', t: 'ksw', x: 250, y: 120, ctl: 'Qc', d: '+PB-Q02A', n: '15 кВт (лев.)', sh: '=16/1.2', bom: 'Direct starter jacquard left · Contactor 15kW 24VDC 1NO S0' },
      { id: 'Q2B', t: 'ksw', x: 350, y: 120, ctl: 'Qc', d: '+PB-Q02B', n: '15 кВт', sh: '=16/2.1', bom: 'Direct starter jacquard right · Contactor 15kW 24VDC 1NO S0' },
      { id: 'JL', t: 'box', x: 250, y: 220, w: 95, h: 40, d: 'Жаккард лев.', n: '', sh: '=16/1' },
      { id: 'JR', t: 'box', x: 350, y: 220, w: 95, h: 40, d: 'Жаккард прав.', n: '', sh: '=16/2' },
      { id: 'SIG', t: 'box', dash: 1, x: 200, y: 300, w: 360, h: 30, d: '+CK-A201', n: 'модуль X20 — сигналы и индикация жаккарда (=16/4)', sh: '=67/1.3' }
    ],
    wires: [['V', 'S250'], ['S250', 'Qc'], ['BB1', 'Q2A', [[300, 70], [250, 70]]], ['BB1', 'Q2B', [[300, 70], [350, 70]]], ['Q2A', 'JL'], ['Q2B', 'JR']]
  };

  var add = { crx82: ['crx_estop', 'crx_pf', 'crx_bs', 'crx_jq', 'crx_tu'], crp92: ['crp_estop', 'crp_pf', 'crp_bs', 'crp_jq', 'crp_tu'], rce2s: ['rce_estop', 'rce_tu', 'rce_kn', 'rce_jq'] };
  Object.keys(add).forEach(function (m) { E.machines[m].order = E.machines[m].order.concat(add[m]); });
  var IC = E.icons; ['crx', 'crp', 'rce'].forEach(function (p) { IC[p + '_estop'] = '🛑'; IC[p + '_pf'] = '🔄'; IC[p + '_bs'] = '🧵'; IC[p + '_jq'] = '🎛'; IC[p + '_tu'] = '🧻'; IC[p + '_kn'] = '🔪'; });
  // блоки «→ схема» на общих схемах
  [['crx_ov', 'M7', 'crx_pf'], ['crx_ov', 'BST', 'crx_bs'], ['crx_ov', 'JAC', 'crx_jq'], ['crp_ov', 'M7', 'crp_pf'], ['crp_ov', 'BST', 'crp_bs'], ['crp_ov', 'JAC', 'crp_jq'], ['rce_ov', 'JACL', 'rce_jq'], ['rce_ov', 'JACR', 'rce_jq'], ['rce_p230', 'A38', 'rce_tu'], ['rce_drv', 'A122', 'rce_kn']].forEach(function (a) { var n = E.node(a[0], a[1]); if (n) n.go = a[2]; });
})(window);
