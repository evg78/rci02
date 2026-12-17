/* 1.31.0 — «Станок» → «⚡ Электрика»: интерактивные однолинейные схемы станка RCi02 (общая и по узлам).
   Источник — электросхема RCi02 97-451736: листы =02/2 (питание), =02/3 (распределение), =02/4 (вкл./выкл. сетевого блока),
   =02/5 (24 В), =02/7 (электроника A5, 230 В), =03/1 (аварийный стоп), =03/4 (силовая часть главного двигателя) и перечень элементов.
   Три фазы показаны одной линией, клеммы и кабели опущены — это учебная упрощённая схема; позиции, номиналы и листы — из схемы.
   Нажатие на элемент — карточка; на выключатель/автомат/предохранитель — переключение (видно, что обесточится). ES5. */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var E = RC.MachEl = { state: { d: 'ov', sel: null, st: {}, scen: null } };
  var ST = E.state;
  function esc(s) { return RC.esc(s); }

  /* t: src | box | psu | sw | ksw | fuse | ef | mot | res | dio | estop | bus | and
     on — состояние по умолчанию (для sw/fuse/ef/psu), d — обозначение, n — название, i — пояснение, sh — лист схемы,
     bom — функция и описание из перечня (англ., как в схеме), go — переход к другой схеме */
  var D = E.diagrams = {
    ov: {
      n: 'Общая схема питания', sh: '=02/2, =02/3', h: 690,
      cap: 'Сеть → сетевой фильтр +PL-L7 → главный выключатель +PB-S1 → шины +PB-BB1/BB2/BB4 → автоматы и пускатели потребителей. Нажмите на автомат — увидите, что обесточится; на блок со стрелкой → — откроется схема узла.',
      nodes: [
        { id: 'NET', t: 'src', x: 200, y: 22, w: 200, h: 28, n: 'Сеть 3×400 В, 50 Гц + PE', i: 'Ввод питания станка: кабель PLPBA 3×70 мм² (лист =02/2).' },
        { id: 'L7', t: 'box', x: 200, y: 76, w: 210, h: 36, d: '+PL-L7', n: 'Сетевой фильтр 250 А 500 В', sh: '=02/2.0', bom: 'Line filter · Filter 3F 500V 250A', i: 'Фильтр помех на вводе: защищает сеть цеха от помех преобразователей станка и станок — от помех сети.' },
        { id: 'S1', t: 'sw', x: 200, y: 136, on: 1, d: '+PB-S1', n: 'Главный выключатель 3P 250 А', sh: '=02/2.0', bom: 'Power switch main supply · Switch 3P 250A, ETU overcurrent rel 250A', i: 'Ручной главный выключатель на двери шкафа A5 (с расцепителем перегрузки ETU 250 А). Отключает всё силовое питание станка. Перед работой в шкафу — выключить и запереть.' },
        { id: 'BB', t: 'bus', pts: [[40, 180], [40, 668]], d: '+PB-BB1/BB2/BB4', n: 'Шины питания 3×400 В', sh: '=02/2', bom: 'Busbar 100A supply · Supply 3 med 100A; Busbar Extension', i: 'Шинная система 100 А с расширениями BB2, BB4 (соединители XPOW1, XPOW3). С неё запитаны все автоматы и пускатели.' },
        { id: 'Q01', t: 'sw', hz: 1, x: 96, y: 214, on: 1, d: '+PB-Q01', n: '160 А', sh: '=02/4.8', bom: 'Load protector line unit · Load protector 160A', i: 'Автомат защиты сетевого блока привода главного двигателя.' },
        { id: 'DRV', t: 'box', x: 285, y: 214, w: 202, h: 40, d: 'Привод главного двигателя →', n: '+PD-A62 → +PD-A1 → +MV-M1 66 кВт', sh: '=02/4, =03/4', go: 'drv' },
        { id: 'Q03', t: 'sw', hz: 1, x: 96, y: 264, on: 1, d: '+PB-Q03', n: '11–16 А', sh: '=02/3.1', bom: 'Load protector supply · Load protector 11-16A S00', i: 'Автомат питания электроники: через клеммы +PT-X673 питает блок 24 В +PT-SUP3, трансформатор +PC-T1 (230 В) и цепи 380 В питателей (+CK-X15).' },
        { id: 'P24', t: 'box', x: 285, y: 264, w: 202, h: 40, d: 'Питание 24 В и 230 В →', n: '+PT-SUP3, +PC-T1, питатели', sh: '=02/3, =02/5, =02/7', go: 'p24' },
        { id: 'Q04', t: 'sw', hz: 1, x: 96, y: 314, on: 1, d: '+PB-Q04', n: 'реверс 1,5 кВт', sh: '=03/16.1', bom: 'Reversing starter pickfinding motor · Reversing starter 24V 1,5kW', i: 'Реверсивный пускатель: двигатель поиска утка может крутить главный вал вперёд и назад.' },
        { id: 'M7', t: 'box', x: 285, y: 314, w: 202, h: 40, d: '+MV-M7', n: 'Двигатель поиска утка 1,1 кВт', sh: '=03/16.6', bom: 'Pickfinding motor · Motor 1500 1,1kW 230/400 50Hz' },
        { id: 'Q02A', t: 'sw', hz: 1, x: 96, y: 364, on: 1, d: '+PB-Q02A', n: 'пускатель 15 кВт', sh: '=16/1.1', bom: 'Direct starter jacquard left · Compact starter S0 24V 15kW' },
        { id: 'JAC', t: 'box', x: 285, y: 364, w: 202, h: 40, d: 'Жаккард (лев.)', n: 'силовое питание жаккардовой машины', sh: '=16/1' },
        { id: 'Q05', t: 'sw', hz: 1, x: 96, y: 414, on: 1, d: '+PB-Q05', n: 'пускатель 15 кВт', sh: '=15/1.0', bom: 'Direct starter supply beamstand · Compact starter S0 24V 15kW' },
        { id: 'BST', t: 'box', x: 285, y: 414, w: 202, h: 40, d: 'Станина навоев', n: '+GK-Q67/Q68, фильтр +GK-L19, +GK-SUP10', sh: '=15/1' },
        { id: 'Q06', t: 'sw', hz: 1, x: 96, y: 464, on: 1, d: '+PB-Q06', n: 'пускатель 5,5 кВт', sh: '=09/2.1', bom: 'Direct starter lubrication motors · Compact starter S0 24V 5,5kW' },
        { id: 'M12', t: 'box', x: 285, y: 464, w: 202, h: 40, d: '+MV-M12L / M12R', n: 'Двигатели смазки 2 × 0,25 кВт', sh: '=09/2.2' },
        { id: 'Q09', t: 'sw', hz: 1, x: 96, y: 514, on: 1, d: '+PB-Q09', n: 'пускатель 5,5 кВт', sh: '=10/1.1', bom: 'Direct starter pickregulator · Compact starter S0 24V 5,5kW' },
        { id: 'M8', t: 'box', x: 285, y: 514, w: 202, h: 40, d: '+MV-M8', n: 'Двигатель регулятора плотности', sh: '=10/1.1', bom: 'Motor pick regulator · LOTUS_CARPET_TU' },
        { id: 'Q13', t: 'sw', hz: 1, x: 96, y: 564, on: 1, d: '+PB-Q13', n: '10 А', sh: '=07/17.4', bom: 'Load protector suction device · Load protector 10A S00' },
        { id: 'A125', t: 'box', x: 285, y: 564, w: 202, h: 40, d: '+MV-A125', n: 'Пылеотсос', sh: '=07/17.3' },
        { id: 'Q33', t: 'sw', hz: 1, x: 96, y: 614, on: 1, d: '+PB-Q33', n: '11–16 А', sh: '=17/2.1', bom: 'Load protector chiller · Load protector 11-16A S00' },
        { id: 'A7', t: 'box', x: 285, y: 614, w: 202, h: 40, d: '+QV-A7', n: 'Чиллер 9 кВт 3×400 В', sh: '=17/2.0', bom: 'Chiller · Chiller 9KW 3x400V/50Hz V2' },
        { id: 'PE', t: 'box', x: 285, y: 664, w: 202, h: 30, d: '+PB-BBPE', n: 'Шина PE (защитное заземление)', sh: '=02/2.1', i: 'PE-шина шкафа: к ней сходятся жёлто-зелёные проводники. Через шины не проходит — показана для справки.' }
      ],
      wires: [['NET', 'L7'], ['L7', 'S1'], ['S1', 'BB', null, null, [40, 180]],
        ['BB', 'Q01', null, [40, 214]], ['Q01', 'DRV'], ['BB', 'Q03', null, [40, 264]], ['Q03', 'P24'], ['BB', 'Q04', null, [40, 314]], ['Q04', 'M7'],
        ['BB', 'Q02A', null, [40, 364]], ['Q02A', 'JAC'], ['BB', 'Q05', null, [40, 414]], ['Q05', 'BST'], ['BB', 'Q06', null, [40, 464]], ['Q06', 'M12'],
        ['BB', 'Q09', null, [40, 514]], ['Q09', 'M8'], ['BB', 'Q13', null, [40, 564]], ['Q13', 'A125'], ['BB', 'Q33', null, [40, 614]], ['Q33', 'A7']]
    },

    drv: {
      n: 'Привод главного двигателя', sh: '=02/4, =03/4', h: 650,
      cap: 'Включение сетевого блока (=02/4): сначала +PP-K75 заряжает звено постоянного тока через резистор +PP-R13 (33 Ом), затем замыкается сетевой контактор +PP-K1. Звено 600 В DC питает инвертор +PD-A1 главного двигателя, сервопривод ножа и блок 24 В +PT-SUP4. Запустите «▶ Включение по шагам».',
      nodes: [
        { id: 'IN', t: 'src', x: 200, y: 20, w: 210, h: 26, n: 'Шины +PB-BB 3×400 В', go: 'ov' },
        { id: 'Q01', t: 'sw', x: 200, y: 68, on: 1, d: '+PB-Q01', n: 'Автомат 160 А', sh: '=02/4.8', bom: 'Load protector line unit · Load protector 160A' },
        { id: 'F05', t: 'fuse', x: 200, y: 122, on: 1, d: '+PP-F05', n: 'Предохранители 200 А 660 В', sh: '=02/4.8', bom: 'Fuses line unit · Fuse 200A 660V, Fuseholder 3P 27x60', i: 'Быстродействующие предохранители перед сетевым блоком.' },
        { id: 'K75', t: 'sw', x: 100, y: 182, on: 0, d: '+PP-K75', n: 'Предзаряд 37 кВт', sh: '=02/4.4', bom: 'Contactor charging resistor · Contactor S3 37KW 400V', i: 'Замыкается первым (катушка — через реле +PP-K75A): ток идёт через резистор +PP-R13 и плавно заряжает конденсаторы звена постоянного тока. Гасящая RC-цепь — +PP-RC75.' },
        { id: 'R13', t: 'res', x: 100, y: 240, d: '+PP-R13', n: 'Зарядный 33 Ом', sh: '=02/4.7', bom: 'Charging resistor · Charging resistor:33R', i: 'Ограничивает бросок тока при заряде звена постоянного тока.' },
        { id: 'K1', t: 'sw', x: 300, y: 182, on: 1, d: '+PP-K1', n: 'Сетевой 75 кВт', sh: '=02/4.6', bom: 'Contactor line unit · Contactor S6 75kW 400V', i: 'Главный силовой контактор сетевого блока. Катушка — через контакт реле +PP-K37 («K1, StD с задержкой»), которым управляет модуль безопасности (+PK-A263). Аварийный стоп → K37 отпускает → K1 размыкается. Гасящая RC-цепь — +PP-RC01.' },
        { id: 'L1', t: 'box', x: 300, y: 240, w: 130, h: 34, d: '+PP-L1', n: 'Фильтр 106/225 А', sh: '=02/4.8', bom: 'Filter line unit · Line Filter 106/225A 400V + FAN-KIT V2' },
        { id: 'A62', t: 'box', x: 200, y: 312, w: 250, h: 40, d: '+PD-A62', n: 'Сетевой блок (выпрямитель с чоппером)', sh: '=02/4.7', bom: 'Line unit · Mains INU with chopper', i: 'Выпрямляет 3×400 В в постоянное напряжение звена (около 600 В DC, лист =02/5: «600VDC»). Чоппер сбрасывает энергию торможения в резистор +MV-R14.' },
        { id: 'R14', t: 'res', la: 'b', x: 372, y: 312, d: '+MV-R14', n: 'Тормозной 3,5 Ом', sh: '=02/4.8', bom: 'Brake resistor mainmotor · Brake resistor 3E5' },
        { id: 'DC', t: 'bus', pts: [[30, 372], [370, 372]], d: 'DC+ / DC−', n: 'Звено постоянного тока ≈600 В', sh: '=02/4, =02/5', i: 'Общая шина постоянного тока: от неё питаются инвертор главного двигателя, сервопривод ворсового ножа (=12/1.1), приводы кромки (=13) и блок 24 В +PT-SUP4. Опасно: после отключения конденсаторы разряжаются не сразу.' },
        { id: 'A1', t: 'box', x: 200, y: 430, w: 140, h: 40, d: '+PD-A1', n: 'Блок управления двигателем', sh: '=03/4.3', bom: 'Motor unit · Motor unit', i: 'Инвертор главного двигателя (лист =03/4: на фото — блоки VACON). Выходы U, V, W, экранированный кабель PDMVA 4×50 мм².' },
        { id: 'M1', t: 'mot', x: 200, y: 520, d: '+MV-M1', n: '66 кВт 1500 об/мин', sh: '=03/4.4', bom: 'Main motor · Motor 66kW 230/400V Variant VDW', i: 'Главный двигатель. На валу — резольвер +MV-S52 (угол главного вала), стояночный тормоз +MV-B1 (500 Нм) управляется блоком +PC-BCU.' },
        { id: 'F106', t: 'fuse', x: 50, y: 425, on: 1, d: '+PT-F106', n: '80 А 1200 В', sh: '=12/1.1', bom: 'Fuse servo knife · Fuse, 80A 1200V' },
        { id: 'A122', t: 'box', x: 50,  y: 500, w: 100, h: 40, d: '+PC-A122', n: 'Серво ножа', sh: '=12/1.0', bom: 'Control knife pile · Servodrive Knife RCi02 5m' },
        { id: 'M26', t: 'mot', x: 50, y: 585, d: '+MV-M26', n: 'Ворсовый нож', sh: '=12/1.0', bom: 'Motor knife pile · Servomotor DSD100 L54W206' },
        { id: 'F100', t: 'fuse', x: 335, y: 425, on: 1, d: '+PT-F100', n: '5 А', sh: '=02/5.0', bom: 'Fuse supply 4 (600V/24V) · Fuse, 5A ACDC D10x38' },
        { id: 'SUP4', t: 'psu', x: 335, y: 500, w: 90, h: 40, on: 1, d: '+PT-SUP4', n: '600 В → 24 В', sh: '=02/5.0', bom: 'Supply 4 : 600V/24V · Power supply 24VDC/20A AC600V', go: 'p24' },
        { id: 'B1', t: 'box', dash: 1, x: 318, y: 585, w: 150, h: 34, d: '+MV-B1', n: 'Тормоз 500 Нм (от BCU)', sh: '=03/7.7', bom: 'Hold brake main motor · Brake 500Nm', go: 'bcu' }
      ],
      wires: [['IN', 'Q01'], ['Q01', 'F05'], ['F05', 'K75', [[200, 150], [100, 150]]], ['F05', 'K1', [[200, 150], [300, 150]]], ['K75', 'R13'], ['R13', 'A62', [[100, 280], [150, 280]], null, [150, 292]], ['K1', 'L1'], ['L1', 'A62', [[300, 280], [250, 280]], null, [250, 292]],
        ['A62', 'R14', null, null, null, 'r'], ['A62', 'DC', null, null, [200, 372]],
        ['DC', 'A1', null, [200, 372]], ['A1', 'M1'], ['DC', 'F106', [[50, 372]], [50, 372]], ['F106', 'A122'], ['A122', 'M26'], ['DC', 'F100', [[335, 372]], [335, 372]], ['F100', 'SUP4']],
      scen: [
        { s: { K75: 0, K1: 0, Q01: 0 }, t: '0. Исходно: автомат +PB-Q01 выключен, звено постоянного тока разряжено.' },
        { s: { Q01: 1 }, t: '1. Включён +PB-Q01: напряжение дошло до контакторов (через предохранители +PP-F05).' },
        { s: { K75: 1 }, t: '2. Предзаряд: модуль безопасности разрешает пуск, реле +PP-K75A включает +PP-K75 — звено DC заряжается через +PP-R13 (33 Ом), бросок тока ограничен.' },
        { s: { K1: 1 }, t: '3. Звено заряжено: +PP-K37 включает сетевой контактор +PP-K1 — полный ток через фильтр +PP-L1.' },
        { s: { K75: 0 }, t: '4. +PP-K75 отключается (резистор больше не нужен). Звено ≈600 В DC питает инвертор +PD-A1, серво ножа и +PT-SUP4. Станок готов к пуску главного двигателя.' }
      ]
    },

    p24: {
      n: 'Питание 24 В', sh: '=02/3, =02/5', h: 610,
      cap: 'Два блока 24 В работают параллельно через диодную развязку +PK-D101: +PT-SUP3 (от сети) и +PT-SUP4 (от звена 600 В DC). Если один откажет, второй продолжит питать «24Vlogic». Дальше +PK-ICO1 делит 24 В на 8 линий с электронными предохранителями. Нажмите на блок питания — смоделируйте отказ.',
      nodes: [
        { id: 'Q03', t: 'src', x: 105, y: 22, w: 180, h: 28, n: 'от +PB-Q03 (+PT-X673)', go: 'ov' },
        { id: 'DCi', t: 'src', x: 300, y: 22, w: 180, h: 28, n: 'DC 600 В от +PD-A62', go: 'drv' },
        { id: 'F100', t: 'fuse', x: 300, y: 76, on: 1, d: '+PT-F100', n: '5 А', sh: '=02/5.0', bom: 'Fuse supply 4 (600V/24V) · Fuse, 5A ACDC D10x38' },
        { id: 'SUP3', t: 'psu', x: 105, y: 140, w: 150, h: 42, on: 1, d: '+PT-SUP3', n: '3×380 В AC → 24 В 20 А', sh: '=02/5.2', bom: 'Supply 3 : 3x380VAC/24V 20A · Power supply 24VDC/20A AC400-480V', i: 'По листу =02/5 выход настроен на 26 В («Adjusting to 26V»). Контакт 13-14 «supply OK» идёт на плату +PK-DRM (X9).' },
        { id: 'SUP4', t: 'psu', x: 300, y: 140, w: 150, h: 42, on: 1, d: '+PT-SUP4', n: '600 В DC → 24 В 20 А', sh: '=02/5.0', bom: 'Supply 4 : 600V/24V · Power supply 24VDC/20A AC600V', i: 'По листу =02/5 выход настроен на 26,5 В («Adjusting to 26,5V»). Контакт 13-14 «supply OK» — на +PK-DRM (X9).' },
        { id: 'D101', t: 'dio', x: 200, y: 214, d: '+PK-D101', n: 'Диодная развязка (2 диода)', sh: '=02/5.3', bom: 'Teminal array 2xdiode · Rectifier 3F', i: 'Два диода объединяют выходы SUP3 и SUP4 («ИЛИ»): ток не может пойти из одного блока в другой, а при отказе одного блока питание продолжает второй.' },
        { id: 'LOG', t: 'bus', pts: [[200, 252], [200, 262]], d: '24Vlogic', n: 'Общая шина 24 В', sh: '=02/5' },
        { id: 'ICO', t: 'box', x: 200, y: 292, w: 330, h: 40, d: '+PK-ICO1', n: 'Intelligent Current Operator: 8 электронных предохранителей', sh: '=02/5.2', bom: 'Intelligent Current Operator · Current control DC1-10A', i: 'Электронные предохранители 7A…7H с уставками тока (I = 1…3 А по листу =02/5). При перегрузке отключается только своя линия.' },
        { id: 'CB', t: 'bus', pts: [[24, 318], [24, 590]] },
        { id: 'C7A', t: 'ef', x: 50, y: 340, on: 1, d: '7A', n: '' }, { id: 'L7A', t: 'box', x: 228, y: 340, w: 316, h: 26, d: '24VA', n: '1 А · I/O A5 (левый), натяжение троса', sh: '=02/10.2' },
        { id: 'C7B', t: 'ef', x: 50, y: 375, on: 1, d: '7B', n: '' }, { id: 'L7B', t: 'box', x: 228, y: 375, w: 316, h: 26, d: '24VB', n: '3 А · HMI, плата IOR, стопы заказчика, I/O A30', sh: '=02/10.6' },
        { id: 'C7C', t: 'ef', x: 50, y: 410, on: 1, d: '7C', n: '' }, { id: 'L7C', t: 'box', x: 228, y: 410, w: 316, h: 26, d: '24VC', n: '3 А · пускатели Q02…Q23, реле K75A, тормоз', sh: '=02/10.4' },
        { id: 'C7D', t: 'ef', x: 50, y: 445, on: 1, d: '7D', n: '' }, { id: 'L7D', t: 'box', x: 228, y: 445, w: 316, h: 26, d: '24VD', n: '3 А · платы DRM и BCU, I/O A5', sh: '=02/10.7' },
        { id: 'C7E', t: 'ef', x: 50, y: 480, on: 1, d: '7E', n: '' }, { id: 'L7E', t: 'box', x: 228, y: 480, w: 316, h: 26, d: '24VE', n: '3 А · I/O A30 (прав.), предохр. клапан, селектор', sh: '=02/10.8' },
        { id: 'C7F', t: 'ef', x: 50, y: 515, on: 1, d: '7F', n: '' }, { id: 'L7F', t: 'box', x: 228, y: 515, w: 316, h: 26, d: '24VF', n: '2 А · 24 В после StD: безопасность, K36 →', sh: '=02/10.9', go: 'estop' },
        { id: 'C7G', t: 'ef', x: 50, y: 550, on: 1, d: '7G', n: '' }, { id: 'L7G', t: 'box', x: 228, y: 550, w: 316, h: 26, d: '24VG', n: '2 А · плата управления кромкой', sh: '=13/2.6' },
        { id: 'C7H', t: 'ef', x: 50, y: 585, on: 1, d: '7H', n: '' }, { id: 'L7H', t: 'box', x: 228, y: 585, w: 316, h: 26, d: '24VH', n: '2 А · управление ворсовым ножом', sh: '=12/1.7' }
      ],
      wires: [['Q03', 'SUP3'], ['DCi', 'F100'], ['F100', 'SUP4'], ['SUP3', 'D101', [[105, 196], [180, 196]], null, [186, 205]], ['SUP4', 'D101', [[300, 196], [220, 196]], null, [214, 205]], ['D101', 'LOG', null, null, [200, 252]], ['LOG', 'ICO', null, [200, 262]], ['ICO', 'CB', [[60, 318]], [60, 312], [24, 318]],
        ['CB', 'C7A', null, [24, 340]], ['C7A', 'L7A'], ['CB', 'C7B', null, [24, 375]], ['C7B', 'L7B'], ['CB', 'C7C', null, [24, 410]], ['C7C', 'L7C'], ['CB', 'C7D', null, [24, 445]], ['C7D', 'L7D'],
        ['CB', 'C7E', null, [24, 480]], ['C7E', 'L7E'], ['CB', 'C7F', null, [24, 515]], ['C7F', 'L7F'], ['CB', 'C7G', null, [24, 550]], ['C7G', 'L7G'], ['CB', 'C7H', null, [24, 585]], ['C7H', 'L7H']]
    },

    estop: {
      n: 'Аварийный стоп', sh: '=03/1, =02/4', h: 560,
      cap: 'Все кнопки аварийного стопа и контакты обратной связи заведены на входы модуля безопасности Wieland (+PK-A262 → контроллер +PK-A260). Пока все цепи замкнуты, модуль держит реле +PK-K36: есть «24 В после StD» и через +PP-K37 — питание катушки сетевого контактора +PP-K1. Нажмите любую кнопку стопа.',
      nodes: [
        { id: 'TP', t: 'src', x: 200, y: 20, w: 300, h: 26, n: 'Тестовые импульсы модуля (+PK-A262 X1B / X2B)', i: 'Входы модуля безопасности питаются его же импульсными выходами X1B, X2B — так модуль обнаруживает обрыв и замыкание в каждой цепи (двухканально).' },
        { id: 'TB', t: 'bus', pts: [[30, 44], [30, 252]] },
        { id: 'ES1', t: 'estop', hz: 1, x: 70, y: 72, on: 1, d: 'S16', n: 'Стопы пульта станка (I7, I8)', sh: '=03/1.0', bom: 'Emergency stop control panel machine: +SL/SMLL/SML/SMR/SMRR/SR-S16', i: 'Грибовидные кнопки аварийного стопа на пультах вдоль станка (+SL-S16, +SMLL-S16, +SML-S16, +SMR-S16, +SMRR-S16, +SR-S16) — два канала, входы I7 и I8.' },
        { id: 'ES2', t: 'estop', hz: 1, x: 70, y: 122, on: 1, d: '+UV-S97', n: 'Стоп верхней конструкции (I5, I6)', sh: '=03/1.2', bom: 'Emergency stop upper structure' },
        { id: 'ES3', t: 'estop', hz: 1, x: 70, y: 172, on: 1, d: 'S72, S74', n: 'Стопы станины навоев (I3, I4)', sh: '=03/1.4', bom: 'Emergency stop beamstand: +GF-S72, +DF-S74', i: 'Кнопки стопа на станине навоев слева (+GF-S72) и справа (+DF-S74).' },
        { id: 'FB', t: 'sw', hz: 1, x: 70, y: 222, on: 1, d: 'Q67, Q68', n: 'Обратная связь контакторов станины (I1)', sh: '=03/1.3', bom: 'Feedback contactor beamstand: +GK-Q67, +GK-Q68 (21-22)', i: 'Размыкающие вспомогательные контакты +GK-Q67 и +GK-Q68: модуль проверяет, что силовые контакты станины не «залипли».' },
        { id: 'A262', t: 'and', x: 200, y: 300, w: 300, h: 40, req: ['ES1', 'ES2', 'ES3', 'FB'], d: '+PK-A262 → +PK-A260', n: 'Модуль безопасности Wieland (входы I1–I8)', sh: '=60/6.0, =03/1', bom: 'Safety Unit : I/O · Safety Wieland : 8inputs, 4outputs (pulsed); Safety Unit : controler', i: 'Программируемый модуль безопасности. Выходы Q1/Q2 включены, только если ВСЕ входные цепи в норме. После срабатывания нужен сброс (квитирование) — так устроены цепи безопасности.' },
        { id: 'K36', t: 'ksw', x: 200, y: 374, ctl: 'A262', d: '+PK-K36', n: 'Реле безопасности', sh: '=03/1.6', bom: 'Safety Unit relay module · Safety Wieland : 2 x intern Safety relays' },
        { id: 'X520', t: 'box', x: 100, y: 450, w: 170, h: 40, d: '+PK-X5.20', n: '24 В после StD', sh: '=03/1.8', i: 'Питание, которое есть только при исправной цепи безопасности (выходы на клапаны, пускатели и т. п.).' },
        { id: 'K37', t: 'ksw', x: 285, y: 440, ctl: 'K36', d: '+PP-K37', n: 'StD с задержкой', sh: '=02/4.1', bom: 'Auxiliary relay K1 ( StD delayed) · Relay 22E 24VDC 2,3W Di' },
        { id: 'DEL', t: 'box', x: 285, y: 515, w: 180, h: 44, d: '+PK-X5.24VDEL', n: 'катушка +PP-K1, PWR ON платы DRM', sh: '=02/4, =03/1.9', go: 'drv', i: '«24 В StD delayed»: от него — катушка сетевого контактора +PP-K1 и сигналы PWR ON платы +PK-DRM. Аварийный стоп → K37 отпускает → привод главного двигателя отключается от сети.' }
      ],
      wires: [['TP', 'TB', null, null, [30, 44]], ['TB', 'ES1', null, [30, 72]], ['TB', 'ES2', null, [30, 122]], ['TB', 'ES3', null, [30, 172]], ['TB', 'FB', null, [30, 222]],
        ['ES1', 'A262', [[345, 72]], null, [345, 280]], ['ES2', 'A262', [[330, 122]], null, [330, 280]], ['ES3', 'A262', [[315, 172]], null, [315, 280]], ['FB', 'A262', [[300, 222]], null, [300, 280]],
        ['A262', 'K36'], ['K36', 'X520', [[200, 410], [100, 410]]], ['K36', 'K37', [[200, 410], [285, 410]]], ['K37', 'DEL']]
    },

    bcu: {
      n: '230 В: тормоз и муфты', sh: '=02/7, =03/7, =03/8, =03/15', h: 470,
      cap: 'Через клеммы +PT-X673 трансформатор +PC-T1 (3×400 → 3×230 В, 1 кВА) питает блок тормоза и муфт +PC-BCU (через автомат +PC-Q12). Выходы BCU (AC, AC1, AC2) идут на муфты +MV-L2, +MV-L3 и тормоза главного двигателя. Какой выход включён — решает контроллер станка.',
      nodes: [
        { id: 'X673', t: 'src', x: 200, y: 20, w: 240, h: 26, n: 'от +PB-Q03 через +PT-X673', go: 'p24' },
        { id: 'T1', t: 'box', x: 200, y: 80, w: 230, h: 40, d: '+PC-T1', n: 'Трансформатор 3×400 / 3×230 В 1 кВА', sh: '=02/7.6', bom: 'Transfo 400VAC /230VAC · Transfo 3x400 3x230 1kVA' },
        { id: 'Q12', t: 'sw', x: 200, y: 146, on: 1, d: '+PC-Q12', n: 'Автомат 5,5–8 А', sh: '=02/7.7', bom: 'Load protector 3x220VAC PFU & BCU · Load protector 8A S00' },
        { id: 'BCU', t: 'box', x: 200, y: 222, w: 270, h: 44, d: '+PC-BCU', n: 'Блок тормоза и муфт, 230 В AC', sh: '=02/7.4, =60/8.3', bom: 'Brake/Clutch Unit · Brake/Clutch Unit', i: 'Питается 230 В AC; на листе =02/7 отмечен контроль «Power Fail U<184VAC» — при провале питания блок сигнализирует аварию. 24VIN — от линии 24VD.' },
        { id: 'OB', t: 'bus', pts: [[60, 290], [340, 290]] },
        { id: 'oL2', t: 'sw', x: 60, y: 330, on: 0, d: 'AC', n: '', sh: '=03/15.1' }, { id: 'L2', t: 'box', x: 60, y: 410, w: 110, h: 44, d: '+MV-L2', n: 'Вспомогательная муфта', sh: '=03/15.2', bom: 'Auxiliary clutch' },
        { id: 'oL3', t: 'sw', x: 200, y: 330, on: 0, d: 'AC1', n: '', sh: '=03/7.6' }, { id: 'L3', t: 'box', x: 200, y: 410, w: 120, h: 44, d: '+MV-L3', n: 'Муфта поиска утка', sh: '=03/15.7', bom: 'Pickfinding clutch' },
        { id: 'oB', t: 'sw', x: 340, y: 330, on: 0, d: 'AC2', n: '', sh: '=03/8.4' }, { id: 'BRK', t: 'box', x: 340, y: 410, w: 110, h: 44, d: '+MV-B1 / B3', n: 'Тормоза гл. двигателя', sh: '=03/7.7, =03/8.5', bom: 'Hold brake main motor · Brake 500Nm; Dynamic brake' }
      ],
      wires: [['X673', 'T1'], ['T1', 'Q12'], ['Q12', 'BCU'], ['BCU', 'OB', null, null, [200, 290]], ['OB', 'oL2', null, [60, 290]], ['oL2', 'L2'], ['OB', 'oL3', null, [200, 290]], ['oL3', 'L3'], ['OB', 'oB', null, [340, 290]], ['oB', 'BRK']],
      note: 'Соответствие выходов AC/AC1/AC2 листам =03/15.1, =03/7.6, =03/8.4 — по ссылкам на листе =02/7; какой выход какой узел питает — уточняйте по этим листам (условно).'
    }
  };
  E.order = ['ov', 'drv', 'p24', 'estop', 'bcu'];
  /* 1.41.0: несколько станков. У RCi02 порядок схем — E.order; у остальных — свой (machine_el5.js).
     wp — префикс позиций станка в «Где что» / «Карте станка» (c8|+PB-Q06 = CRX82). */
  E.machines = { rci02: { n: 'RCi02', doc: '97-451736', wp: '' } };
  E.machList = ['rci02'];
  E.machOf = function (k) { var x = D[k]; return (x && x.m) || 'rci02'; };
  E.ord = function (m) { m = m || E.machOf(ST.d); var M = E.machines[m]; return (M && M.order) || E.order; };
  E.machDoc = function (k) { var M = E.machines[E.machOf(k || ST.d)] || E.machines.rci02; return M.n + ' ' + M.doc; };
  ST.lastD = ST.lastD || {};

  /* ---------- состояние и «прохождение» тока ---------- */
  function dg() { return D[ST.d]; }
  function node(id) { var n = dg().nodes; for (var i = 0; i < n.length; i++) if (n[i].id === id) return n[i]; return null; }
  function key(id) { return ST.d + ':' + id; }
  function stOf(n) { var k = n.alias || key(n.id); return ST.st[k] !== undefined ? ST.st[k] : (n.on !== undefined ? n.on : (n.fl ? 0 : 1)); }
  E.stOf = function (d, id) { var o = ST.d; ST.d = d; try { var n = node(id); return n ? stOf(n) : null; } finally { ST.d = o; } };
  E.setSt = function (d, id, v) { ST.st[d + ':' + id] = v; E.inv(); };
  // 1.34.0: неисправности элементов (обрыв / КЗ / залип / отказ) — ST.ft
  ST.ft = ST.ft || {};
  function fkey(n) { return n.alias || key(n.id); }
  function ftOf(n) { return ST.ft[fkey(n)] || ''; }
  E.ft = function (d, id) { var o = ST.d; ST.d = d; try { var n = node(id); return n ? ftOf(n) : ''; } finally { ST.d = o; } };
  E.node = function (d, id) { var a = D[d] && D[d].nodes; if (a) for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; };
  // 1.33.0: связи между схемами (n.ext = 'схема:элемент') и кэш расчёта
  var CACHE = {}, INP = {};
  E.inv = function () { CACHE = {}; };
  E.solveFor = function (dk) {
    if (CACHE[dk]) return CACHE[dk];
    if (INP[dk] || !D[dk]) return null;
    var o = ST.d; INP[dk] = 1; ST.d = dk;
    try { return solve(); } finally { ST.d = o; INP[dk] = 0; }
  };
  function extPass(x) { var p = x.split(':'), R = E.solveFor(p[0]); return R ? !!R.pass[p[1]] : true; }
  function solve() {
    if (CACHE[ST.d]) return CACHE[ST.d];
    var R0 = solve0(); CACHE[ST.d] = R0; return R0;
  }
  function solve0() {
    var d = dg(), en = {}, hot = {}, pass = {}, vol = {}, wv = {}, i, it;
    for (it = 0; it < 6; it++) {
      en = {}; hot = {}; vol = {}; wv = {};
      var q = [];
      d.nodes.forEach(function (n) { if (n.t === 'src') { en[n.id] = 1; vol[n.id] = n.v || ''; q.push(n.id); } });
      while (q.length) {
        var id = q.shift(), n = node(id);
        if (!passes(n, en, pass)) continue;
        d.wires.forEach(function (w, wi) { if (w[0] === id) { hot[wi] = 1; var vo = (n.vo || vol[id] || ''); wv[wi] = vo; if (!en[w[1]]) { en[w[1]] = 1; vol[w[1]] = vo; q.push(w[1]); } } });
      }
      var ch = false;
      d.nodes.forEach(function (n) { var p = passes(n, en, pass); if (pass[n.id] !== p) { pass[n.id] = p; ch = true; } });
      if (!ch) break;
    }
    return { en: en, hot: hot, pass: pass, vol: vol, wv: wv };
  }
  function passes(n, en, pass) {
    if (!n) return false;
    if (n.t === 'src') return !n.ext || extPass(n.ext);
    if (n.t === 'tog') return !!stOf(n) && (!n.ext || extPass(n.ext));
    if (!en[n.id]) return false;
    var F = ftOf(n);
    if (F === 'weld') return !n.ext || extPass(n.ext);
    if (F) return false;
    if (n.ext && !extPass(n.ext)) return false;
    if (n.t === 'coil') return true;
    if (n.t === 'sw' || n.t === 'estop' || n.t === 'fuse' || n.t === 'ef' || n.t === 'psu') return !!stOf(n);
    if (n.t === 'ksw') return n.inv ? !pass[n.ctl] : !!pass[n.ctl];
    if (n.t === 'and') return n.req.every(function (r) { return pass[r]; });
    if (n.t === 'mot') return false;
    if ((n.t === 'box' || n.t === 'res') && !dg().wires.some(function (w) { return w[0] === n.id; })) return false;
    return true;
  }

  /* ---------- рисование ---------- */
  function anchor(n, side) {
    if (n.t === 'bus') return null;
    var w = n.w || (n.t === 'mot' ? 40 : n.hz ? 40 : 26), h = n.h || (n.t === 'mot' ? 40 : n.hz ? 20 : 34);
    if (side === 'r') return [n.x + w / 2, n.y]; if (side === 'l') return [n.x - w / 2, n.y];
    if (side === 't') return [n.x, n.y - h / 2]; return [n.x, n.y + h / 2];
  }
  function f(x) { return Math.round(x * 10) / 10; }
  function wirePts(w) {
    var a = node(w[0]), b = node(w[1]);
    var side = w[5] || 'b', pa = w[3] || (a.hz ? anchor(a, 'r') : anchor(a, side)), pb = w[4] || (b.hz ? anchor(b, 'l') : (a.hz || (a.y === b.y) ? anchor(b, 'l') : anchor(b, 't')));
    if (!pa) pa = w[3]; if (!pb) pb = (w[2] && w[2][w[2].length - 1]) || pa;
    var pts = [pa].concat(w[2] || []).concat([pb]), out = [], i;
    for (i = 0; i < pts.length; i++) { if (i && pts[i][0] !== pts[i - 1][0] && pts[i][1] !== pts[i - 1][1]) out.push([pts[i - 1][0], pts[i][1]]); out.push(pts[i]); }
    return out;
  }
  // три фазы одной линией — отметка «///» на самом длинном участке провода (как на однолинейных схемах)
  function ticks(w) {
    var P = wirePts(w), best = null, bl = 0, i;
    for (i = 1; i < P.length; i++) { var l = Math.abs(P[i][0] - P[i - 1][0]) + Math.abs(P[i][1] - P[i - 1][1]); if (l > bl) { bl = l; best = [P[i - 1], P[i]]; } }
    if (!best || bl < 60) return '';
    var mx = (best[0][0] + best[1][0]) / 2, my = (best[0][1] + best[1][1]) / 2, hz = best[0][1] === best[1][1], h = '';
    for (i = -1; i <= 1; i++) { var cx = hz ? mx + i * 4 : mx, cy = hz ? my : my + i * 4; h += 'M' + f(cx - 3.5) + ' ' + f(cy + 3.5) + 'L' + f(cx + 3.5) + ' ' + f(cy - 3.5); }
    return '<path class="e3" d="' + h + '"/>';
  }
  function wirePath(w) {
    var a = node(w[0]), b = node(w[1]);
    var side = w[5] || 'b', pa = w[3] || (a.hz ? anchor(a, 'r') : anchor(a, side)), pb = w[4] || (b.hz ? anchor(b, 'l') : (a.hz || (a.y === b.y) ? anchor(b, 'l') : anchor(b, 't')));
    if (!pa) pa = w[3]; if (!pb) pb = (w[2] && w[2][w[2].length - 1]) || pa;
    var pts = [pa].concat(w[2] || []).concat([pb]), out = [], i;
    // ортогональные изломы, если точки не на одной линии
    for (i = 0; i < pts.length; i++) {
      if (i && pts[i][0] !== pts[i - 1][0] && pts[i][1] !== pts[i - 1][1]) out.push([pts[i - 1][0], pts[i][1]]);
      out.push(pts[i]);
    }
    return 'M' + out.map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join('L');
  }
  function lbl(x, y, d, n, anchorS) {
    return (d ? '<text class="ed" x="' + x + '" y="' + y + '" text-anchor="' + (anchorS || 'start') + '">' + esc(d) + '</text>' : '') + (n ? '<text class="en" x="' + x + '" y="' + (y + 12) + '" text-anchor="' + (anchorS || 'start') + '">' + esc(n) + '</text>' : '');
  }
  function wrapText(s, max) { var w = String(s).split(' '), l = [], c = ''; w.forEach(function (x) { if ((c + ' ' + x).trim().length > max && c) { l.push(c); c = x; } else c = (c + ' ' + x).trim(); }); if (c) l.push(c); return l; }
  // вид коммутационного аппарата по перечню элементов схемы: контактор/пускатель (дуга + катушка), тепловой и электромагнитный расцепители
  function swKind(n) {
    var b = String(n.bom || '') + ' ' + String(n.n || '');
    return { k: /contactor|starter|пускател|контактор/i.test(b), coil: /starter|contactor|пускател|контактор/i.test(b) && !!n.hz, th: /starter|protector|overload|ETU|motor protect/i.test(b), mg: /protector|ETU|circuit breaker|автомат/i.test(b) };
  }
  // автомат защиты — с пометкой «I>» (расцепитель), как на схеме
  function swName(n, kind) { var t = String(n.n || ''); return kind.mg && !kind.k && t && !/I>/.test(t) ? 'I> ' + t : t; }
  function shape(n, R) {
    var on = R.pass[n.id], en = R.en[n.id], cls = 'ee' + (en ? ' en1' : '') + (on ? ' on1' : '') + (ST.sel === n.id ? ' sel' : '') + (n.go ? ' go' : '') + (ST.hl && ST.hl.indexOf(n.id) >= 0 ? ' hl' : ''), x = n.x, y = n.y, h = '';
    if (n.t === 'coil') return '<g class="' + cls + '" data-e="' + n.id + '"><rect class="er coilr" x="' + (x - 14) + '" y="' + (y - 9) + '" width="28" height="18"/><path class="ex" d="M' + (x - 14) + ' ' + (y + 9) + 'L' + (x + 14) + ' ' + (y - 9) + '"/>' + (n.la === 'l' ? lbl(x - 18, y - 2, n.d, n.n, 'end') : lbl(x + 18, y - 2, n.d, n.n)) + '</g>';
    if (n.t === 'tog') { var tv = stOf(n), tw = n.w || 150; return '<g class="' + cls + ' swg tog' + (tv ? ' tok' : ' tbad') + '" data-e="' + n.id + '"><rect class="er tg" x="' + f(x - tw / 2) + '" y="' + (y - 15) + '" width="' + tw + '" height="30" rx="15"/><text class="ed" x="' + f(x - tw / 2 + 12) + '" y="' + (y - 2) + '">' + (tv ? '✓ ' : '✕ ') + esc(n.d) + '</text><text class="en" x="' + f(x - tw / 2 + 12) + '" y="' + (y + 10) + '">' + esc(tv ? (n.n1 || 'норма') : (n.n0 || 'сработал')) + '</text></g>'; }
    if (n.t === 'bus') return '<g class="' + cls + ' bus" data-e="' + n.id + '"><path class="eb" d="M' + n.pts.map(function (p) { return p.join(' '); }).join('L') + '"/>' + (n.d ? '<text class="ed" x="' + (n.pts[0][0] + (n.pts[0][0] === n.pts[1][0] ? 6 : 4)) + '" y="' + (n.pts[0][1] - 4) + '">' + esc(n.d) + '</text>' : '') + '</g>';
    if (n.t === 'src' || n.t === 'box' || n.t === 'psu' || n.t === 'and') {
      var w = n.w, hh = n.h, lines = n.t === 'src' ? [n.n] : wrapText(n.n, Math.floor(w / 5.6));
      h += '<rect class="er' + (n.t === 'src' ? ' src' : '') + (n.dash ? ' dash' : '') + '" x="' + f(x - w / 2) + '" y="' + f(y - hh / 2) + '" width="' + w + '" height="' + hh + '" rx="6"/>';
      if (n.t === 'psu') h += '<path class="ex" d="M' + f(x - w / 2) + ' ' + f(y + hh / 2) + 'L' + f(x - w / 2 + 16) + ' ' + f(y - hh / 2) + '"/>';
      if (n.t === 'src') h += '<text class="en b" x="' + x + '" y="' + (y + 4) + '" text-anchor="middle">' + esc(n.n) + '</text>';
      else {
        var ty = y - hh / 2 + 12;
        h += '<text class="ed" x="' + x + '" y="' + ty + '" text-anchor="middle">' + esc(n.d || '') + (n.t === 'psu' && !stOf(n) ? ' ✕' : '') + '</text>';
        lines.slice(0, 2).forEach(function (l, k) { h += '<text class="en" x="' + x + '" y="' + (ty + 12 + k * 11) + '" text-anchor="middle">' + esc(l) + '</text>'; });
      }
      if (n.fl) { var fv = stOf(n); h += '<text class="en fl' + (fv ? ' bad' : '') + '" x="' + x + '" y="' + f(y + hh / 2 + 11) + '" text-anchor="middle">' + (fv ? '✕ ' : '✓ ') + esc(n.fl[fv]) + '</text>'; return '<g class="' + cls + ' swg' + (fv ? ' fault' : '') + '" data-e="' + n.id + '">' + h + '</g>'; }
      return '<g class="' + cls + '" data-e="' + n.id + '">' + h + '</g>';
    }
    if (n.t === 'sw' || n.t === 'ksw' || n.t === 'estop') {
      var cl = n.t === 'ksw' ? on : stOf(n);
      var kind = swKind(n);
      if (n.hz) {
        h += '<circle class="ep" cx="' + (x - 14) + '" cy="' + y + '" r="2.6"/><circle class="ep" cx="' + (x + 14) + '" cy="' + y + '" r="2.6"/>' +
          '<path class="es" d="M' + (x - 14) + ' ' + y + 'L' + (x + 13) + ' ' + (cl ? y : y - 12) + '"/>';
        if (kind.k) h += '<path class="ex" d="M' + (x + 14) + ' ' + (y - 4.5) + 'a4.5 4.5 0 0 0 0 9"/>';
        if (kind.coil) h += '<rect class="ek" x="' + (x - 6) + '" y="' + (y + 4) + '" width="12" height="7"/><path class="ex" d="M' + (x - 6) + ' ' + (y + 11) + 'L' + (x + 6) + ' ' + (y + 4) + '"/>';

        if (n.t === 'estop') h += '<path class="em" d="M' + x + ' ' + (cl ? y : y - 6) + 'V' + (y - 16) + 'M' + (x - 7) + ' ' + (y - 16) + 'a7 7 0 0 1 14 0z"/>';
        h += '<rect class="hit" x="' + (x - 22) + '" y="' + (y - 18) + '" width="44" height="30"/>' + (n.t === 'estop' ? lbl(x + 22, y - 5, n.d, '', 'start') : ('<text class="ed" x="' + (x - 20) + '" y="' + (y - 14) + '">' + esc(n.d || '') + (n.sh ? '<tspan class="esh" dx="5">' + esc(String(n.sh).split(',')[0]) + '</tspan>' : '') + '</text>')) + '<text class="en" x="' + (x - 20) + '" y="' + (y + 20) + '">' + esc(swName(n, kind)) + '</text>';
      } else {
        h += '<circle class="ep" cx="' + x + '" cy="' + (y - 14) + '" r="2.6"/><circle class="ep" cx="' + x + '" cy="' + (y + 14) + '" r="2.6"/>' +
          '<path class="es" d="M' + x + ' ' + (y + 14) + 'L' + (cl ? x : x - 11) + ' ' + (y - 13) + '"/>';
        if (n.t === 'estop') h += '<path class="em" d="M' + (x + 6) + ' ' + y + 'H' + (x + 18) + 'M' + (x + 18) + ' ' + (y - 7) + 'a7 7 0 0 1 0 14z"/>';
        if (n.t === 'ksw') h += '<rect class="ek" x="' + (x + 8) + '" y="' + (y - 6) + '" width="12" height="12"/>';
        if (kind.k && n.t !== 'ksw') h += '<path class="ex" d="M' + (x - 4.5) + ' ' + (y - 14) + 'a4.5 4.5 0 0 0 9 0"/>';
        var lx = x + (n.t === 'estop' || n.t === 'ksw' ? 26 : 12);
        h += '<rect class="hit" x="' + (x - 18) + '" y="' + (y - 20) + '" width="44" height="40"/>' + lbl(lx, y - 2, n.d, n.t === 'sw' ? swName(n, kind) : n.n) + (n.sh && !n.nosh ? '<text class="esh" x="' + lx + '" y="' + (y + (n.n ? 21 : 10)) + '">' + esc(String(n.sh).split(',')[0]) + '</text>' : '');
      }
      return '<g class="' + cls + ' swg" data-e="' + n.id + '">' + h + '</g>';
    }
    if (n.t === 'fuse' || n.t === 'ef') {
      var ok = stOf(n);
      if (n.t === 'ef') h += '<rect class="er" x="' + (x - 13) + '" y="' + (y - 8) + '" width="26" height="16" rx="3"/><text class="ed" x="' + x + '" y="' + (y + 4) + '" text-anchor="middle">' + esc(n.d) + '</text>' + (ok ? '' : '<path class="ex2" d="M' + (x - 13) + ' ' + (y - 8) + 'L' + (x + 13) + ' ' + (y + 8) + '"/>') + '<text class="en" x="' + (x + 17) + '" y="' + (y - 4) + '">' + esc(n.n) + '</text>';
      else h += '<rect class="er" x="' + (x - 6) + '" y="' + (y - 14) + '" width="12" height="28"/><path class="ex" d="M' + x + ' ' + (y - 18) + 'V' + (y + 18) + '"/>' + (ok ? '' : '<path class="ex2" d="M' + (x - 9) + ' ' + (y - 10) + 'L' + (x + 9) + ' ' + (y + 10) + '"/>') + lbl(x + 12, y - 2, n.d, n.n);
      return '<g class="' + cls + ' swg" data-e="' + n.id + '"><rect class="hit" x="' + (x - 18) + '" y="' + (y - 20) + '" width="36" height="40"/>' + h + '</g>';
    }
    if (n.t === 'res') return '<g class="' + cls + '" data-e="' + n.id + '"><rect class="er" x="' + (x - 7) + '" y="' + (y - 15) + '" width="14" height="30"/>' + (n.la === 'b' ? lbl(x + 8, y + 26, n.d, n.n, 'end') : n.la === 'l' ? lbl(x - 11, y - 2, n.d, n.n, 'end') : lbl(x + 11, y - 2, n.d, n.n)) + '</g>';
    if (n.t === 'dio') return '<g class="' + cls + '" data-e="' + n.id + '"><path class="er" d="M' + (x - 10) + ' ' + (y - 9) + 'H' + (x + 10) + 'L' + x + ' ' + (y + 7) + 'Z"/><path class="ex" d="M' + (x - 10) + ' ' + (y + 8) + 'H' + (x + 10) + 'M' + x + ' ' + (y - 16) + 'V' + (y - 9) + 'M' + x + ' ' + (y + 8) + 'V' + (y + 16) + '"/>' + lbl(x + 16, y - 2, n.d, n.n) + '</g>';
    if (n.t === 'mot') return '<g class="' + cls + (en && !ftOf(n) && (!n.runG || (E.G && E.G.motor)) ? ' spin' + (n.runG && E.G && E.G.run ? ' fast' : '') : '') + (n.rev && R.pass[n.rev] ? ' rev' : '') + '" data-e="' + n.id + '"><circle class="er" cx="' + x + '" cy="' + y + '" r="20"/><text class="ed" x="' + x + '" y="' + (y + 1) + '" text-anchor="middle">M</text><text class="en" x="' + x + '" y="' + (y + 12) + '" text-anchor="middle">3~</text>' +
      '<path class="rot" d="M' + (x - 13) + ' ' + (y - 16) + 'A20 20 0 0 1 ' + (x + 13) + ' ' + (y - 16) + '"/>' + lbl(x + 24, y - 2, n.d, n.n) + (n.sh ? '<text class="esh" x="' + (x + 24) + '" y="' + (y + 21) + '">' + esc(String(n.sh).split(',')[0]) + '</text>' : '') + '</g>';
    return '';
  }
  function svg() {
    var d = dg(), R = solve();
    var w = d.wires.map(function (wr, i) { var a3 = R.wv[i] === 'ac400' || ((/^(ov|drv|lub|tu|pr|kn|bs|jq|pf)$/.test(ST.d) || (D[ST.d] && D[ST.d].ac3)) && (node(wr[0]).v === 'ac400' || node(wr[1]).v === 'ac400')); return '<path class="ew' + (R.hot[i] ? ' hot' : '') + (ST.volt && R.hot[i] && R.wv[i] ? ' v-' + R.wv[i] : '') + '" d="' + wirePath(wr) + '"/>' + (a3 ? ticks(wr) : ''); }).join('');
    return '<svg id="mel-svg" class="mel-svg' + (ST.volt ? ' volt' : '') + '" viewBox="0 0 400 ' + d.h + '" style="width:' + (ST.zoom || 100) + '%" xmlns="http://www.w3.org/2000/svg"><g class="wires">' + w + '</g>' + d.nodes.map(function (n) { var sh = shape(n, R), F = n.t !== 'bus' && ftOf(n); if (F && sh) { sh = sh.replace('class="ee', 'class="ee fault').replace(/<\/g>$/, '<text class="fx" x="' + (n.x - (n.w ? n.w / 2 - 4 : 22)) + '" y="' + (n.y - (n.h ? n.h / 2 - 10 : 14)) + '">⚠</text></g>'); } return sh; }).join('') + '</svg>';
  }

  /* ---------- карточка элемента ---------- */
  var FN = { open: 'НЕИСПРАВЕН: обрыв / нет выхода', short: 'НЕИСПРАВЕН: КЗ', weld: 'НЕИСПРАВЕН: контакт залип', hot: 'НЕИСПРАВЕН: перегрев', trip: 'ОТКАЗ: сработала защита привода' };
  E.FN = FN;
  function stateTxt(n, R) {
    var en = R.en[n.id], ps = R.pass[n.id];
    if (ftOf(n)) return FN[ftOf(n)] || 'неисправен';
    if (n.t === 'src') return 'источник';
    if (n.t === 'tog') return stOf(n) ? (n.n1 || 'норма') : (n.n0 || 'сработал');
    if (n.s1 && n.t === 'sw') return stOf(n) ? n.s1 : n.s0;
    if (!en) return 'обесточен';
    if (n.t === 'sw' || n.t === 'estop' || n.t === 'ksw') return ps ? 'замкнут — ток проходит' : 'разомкнут';
    if (n.t === 'fuse' || n.t === 'ef') return stOf(n) ? 'исправен' : 'сработал / сгорел';
    if (n.t === 'psu') return stOf(n) ? 'работает' : 'неисправен (модель)';
    if (n.t === 'coil') return 'катушка под напряжением — реле/контактор включён';
    if (n.t === 'mot') return n.rev && R.pass[n.rev] ? 'вращается НАЗАД' : 'вращается / под напряжением';
    return 'под напряжением';
  }
  var VN = { ac400: '3×400 В AC', dc600: '≈600 В DC', ac230: '230 В AC', dc24: '24 В DC', sig: 'сигнал / 24 В управления', dc100: '≈100 В DC (тормоз)', bus: 'шина данных (CAN / Ethernet / оптика)', dc300: '≈300 В DC (внутри BCU)' };
  E.VN = VN;
  // 1.38.0: состояние элемента любой схемы (для «Проследить цепь»)
  E.stateOf = function (d, id) { var o = ST.d; ST.d = d; try { var n = node(id), R = E.solveFor(d); return n && R ? { txt: stateTxt(n, R), en: !!R.en[n.id], pass: !!R.pass[n.id], v: R.vol[n.id] || '', ft: ftOf(n) } : null; } finally { ST.d = o; } };
  function links(n) {
    var d = dg(), up = [], dn = [];
    d.wires.forEach(function (w) { if (w[1] === n.id) up.push(w[0]); if (w[0] === n.id) dn.push(w[1]); });
    if (n.ctl) up.push(n.ctl);
    d.nodes.forEach(function (m) { if (m.ctl === n.id) dn.push(m.id); if (m.req && m.req.indexOf(n.id) >= 0) dn.push(m.id); });
    function chip(id) { var m = node(id); return m ? '<button class="chipbtn" data-me="sel" data-v="' + id + '">' + esc(m.d || m.n) + '</button>' : ''; }
    return (up.length ? '<div class="small" style="margin-top:6px">⬆ Питание / управление от: ' + up.map(chip).join(' ') + '</div>' : '') + (dn.length ? '<div class="small" style="margin-top:4px">⬇ Дальше: ' + dn.map(chip).join(' ') + '</div>' : '');
  }
  /* ---------- экспорт: картинка схемы (светлая, со стилями), элемент, вся схема ---------- */
  var PROPS = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'font-size', 'font-weight', 'font-family', 'text-decoration', 'fill-opacity'];
  E.png = function (selId) {
    var o = ST.sel, root = document.documentElement, th = root.getAttribute('data-theme');
    ST.sel = selId || null;
    var holder = document.createElement('div'); holder.style.cssText = 'position:fixed;left:-12000px;top:0;width:900px;pointer-events:none';
    holder.innerHTML = svg(); document.body.appendChild(holder);
    root.setAttribute('data-theme', 'light');
    var sv = holder.querySelector('svg'), all = [sv].concat([].slice.call(sv.querySelectorAll('*'))), box = null;
    var sts = all.map(function (el) { var cs = getComputedStyle(el); return PROPS.map(function (k) { var v = cs.getPropertyValue(k); return v ? k + ':' + v : ''; }).filter(Boolean).join(';'); });
    all.forEach(function (el, i) { el.setAttribute('style', sts[i] + (el === sv ? ';background:#fff' : '')); el.removeAttribute('class'); });
    if (selId) { var g0 = sv.querySelector('[data-e="' + selId + '"]'); if (g0 && g0.getBBox) try { box = g0.getBBox(); } catch (e) { } }
    if (th === null) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', th);
    ST.sel = o;
    var vb = sv.getAttribute('viewBox').split(' ').map(Number), W = 1200, H = Math.round(W * vb[3] / vb[2]);
    sv.setAttribute('width', W); sv.setAttribute('height', H); sv.style.width = W + 'px';
    var data = new XMLSerializer().serializeToString(sv); holder.remove();
    return new Promise(function (res) {
      var im = new Image();
      im.onload = function () {
        var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(im, 0, 0, W, H);
        var out = { full: c.toDataURL('image/png') };
        if (box) {
          var k = W / vb[2], cx = (box.x + box.width / 2) * k, cy = (box.y + box.height / 2) * k, cw = Math.min(W, Math.max(520, box.width * k * 3.2)), ch = Math.min(H, Math.max(300, box.height * k * 3));
          var sx = Math.max(0, Math.min(W - cw, cx - cw / 2)), sy = Math.max(0, Math.min(H - ch, cy - ch / 2)), c2 = document.createElement('canvas');
          c2.width = Math.round(cw); c2.height = Math.round(ch); c2.getContext('2d').drawImage(c, sx, sy, cw, ch, 0, 0, cw, ch);
          var y2 = c2.getContext('2d'); y2.strokeStyle = '#ff1744'; y2.lineWidth = 4; y2.strokeRect(box.x * k - sx - 8, box.y * k - sy - 8, box.width * k + 16, box.height * k + 16);
          out.crop = c2.toDataURL('image/png');
        }
        res(out);
      };
      im.onerror = function () { res({}); };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data);
    });
  };
  var GCHK = {
    sw: ['Положение рукоятки / включён ли аппарат', 'Напряжение на входе и на выходе — по всем трём фазам (для 3×400 В)', 'Не сработал ли расцепитель (I>) — взвести, выяснить причину', 'Затяжка клемм, следы нагрева'],
    st: ['Есть ли 24 В на катушке A1–A2 при команде на включение', 'Притягивается ли контактор (щелчок, флажок)', 'Напряжение после силовых контактов по трём фазам', 'Тепловое реле / расцепитель не сработали, уставка по току двигателя'],
    ksw: ['Замыкается ли контакт при включении катушки / срабатывании датчика', 'Прозвонка контакта в обоих положениях', 'Клеммы и провода цепи'],
    coil: ['Напряжение на катушке A1–A2 при команде', 'Сопротивление катушки (обрыв / межвитковое)', 'Цепь управления: контакты защиты и блокировки в её цепи'],
    fuse: ['Целостность вставки (прозвонка)', 'Номинал по схеме', 'Почему сгорел — КЗ / перегруз ниже по цепи'],
    ef: ['Светодиод канала электронного предохранителя', 'Ток нагрузки канала', 'Сброс после устранения причины'],
    mot: ['Напряжение на клеммах по трём фазам при включённом пускателе', 'Сопротивление обмоток (равенство фаз)', 'Изоляция обмоток мегомметром на корпус', 'Механика: подшипники, свободное вращение, термодатчик'],
    psu: ['Входное напряжение', 'Выходное напряжение под нагрузкой', 'Индикация блока, нагрев, вентиляция'],
    box: ['Питание блока и индикация', 'Сообщения на терминале по этому узлу', 'Разъёмы и кабели'],
    tog: ['Состояние датчика / контакта и его индикация', 'Разъём и кабель датчика', 'Сигнал на входе модуля']
  };
  function chkOf(n) { if (n.chk) return { L: n.chk, gen: false }; var k = n.t === 'sw' && swKind(n).k ? 'st' : n.t; return GCHK[k] ? { L: GCHK[k], gen: true } : null; }
  function nm(id) { var m = node(id); return m ? (m.d || m.id) + (m.n ? ' — ' + m.n : '') + (m.sh ? ' (' + String(m.sh).split(',')[0] + ')' : '') : id; }
  function elDoc(n) {
    var R = solve(), items = [], d = dg();
    items.push({ k: 'mach', h: 'Состояние в модели', md: false, text: stateTxt(n, R) + (R.vol[n.id] && VN[R.vol[n.id]] && R.en[n.id] ? ' · ' + VN[R.vol[n.id]] : '') + (ftOf(n) ? '\nНеисправность задана: ' + (FN[ftOf(n)] || ftOf(n)) : '') });
    if (n.i) items.push({ k: 'info', h: 'Что это и как работает', text: n.i, md: false });
    if (n.bom) items.push({ k: 'src', h: 'По перечню элементов схемы', text: n.bom, md: false });
    var up = [], dn = [];
    d.wires.forEach(function (w) { if (w[1] === n.id) up.push(w[0]); if (w[0] === n.id) dn.push(w[1]); });
    if (n.ctl) up.push(n.ctl);
    d.nodes.forEach(function (m) { if (m.ctl === n.id) dn.push(m.id); if (m.req && m.req.indexOf(n.id) >= 0) dn.push(m.id); });
    if (up.length || dn.length) items.push({ k: 'info', h: 'Связи на схеме «' + d.n + '»', md: false, text: (up.length ? 'Питание / управление от:\n' + up.map(function (x) { return '  ↑ ' + nm(x); }).join('\n') : '') + (dn.length ? (up.length ? '\n' : '') + 'Дальше:\n' + dn.map(function (x) { return '  ↓ ' + nm(x); }).join('\n') : '') });
    if (RC.Circ && RC.Circ.sections) { var sc = RC.Circ.sections({ dk: ST.d, id: n.id }); if (sc) { items.push({ k: 'mach', h: 'Откуда приходит питание (цепь от и до)', md: false, text: sc.up }); items.push({ k: 'fix', h: 'Куда уходит (потребители)', md: false, text: sc.down }); sc.ctl.forEach(function (c) { items.push({ k: 'src', h: c.h, md: false, text: c.t }); }); } }
    var ck = chkOf(n); if (ck) items.push({ k: 'fix', h: 'Что проверить' + (ck.gen ? ' (общие проверки для такого элемента)' : ''), md: false, text: ck.L.map(function (c) { return '• ' + c; }).join('\n') });
    var lid = n.d && /^\+/.test(n.d) ? n.d.split(/[ \/,]/)[0] : '', wi = lid && RC.Where && RC.Where.api ? RC.Where.api.build().byId[(E.machines[E.machOf(ST.d)] || {}).wp + lid] : null;
    items.push({ k: 'src', h: 'Где искать', md: false, text: (n.sh ? 'Лист схемы ' + E.machDoc() + ': ' + n.sh + '\n' : '') + 'Схема в приложении: «' + d.n + '» (листы ' + d.sh + ')' + (wi ? '\nНа станке: ' + wi.zr + (wi.ar && wi.ar !== wi.zr ? ' · ' + wi.ar : '') + (wi.pg && wi.pg.length ? '\nЛисты принципиальной схемы: ' + wi.pg.map(function (p) { return p[0]; }).join(', ') : '') : '') });
    var am = E.activeMsgs ? E.activeMsgs() : [];
    if (am && am.length) items.push({ k: 'err', h: 'Сообщения станка сейчас (в модели)', md: false, text: am.slice(0, 12).map(function (m) { var t = E.cat && m.c ? E.cat(m.c).ru : ''; return (m.c ? m.c + (t ? ' «' + t + '»' : '') + ' — ' : '') + ((m.r && m.r.y) || ''); }).join('\n') });
    var doc = { imgsFirst: true, title: (n.d || n.id) + ' — ' + (n.n || ''), sub: '⚡ Станок · Электрика · схема «' + d.n + '»', meta: ['Тип: ' + ({ sw: swKind(n).k ? 'пускатель / контактор' : 'автомат / выключатель', ksw: 'контакт', coil: 'катушка', fuse: 'предохранитель', ef: 'электронный предохранитель', mot: 'двигатель', psu: 'блок питания', box: 'узел / устройство', tog: 'датчик / контакт', src: 'источник', res: 'резистор', dio: 'диод', estop: 'аварийный стоп', and: 'модуль' }[n.t] || n.t)], items: items, warn: 'Схема «Электрики» упрощена по листам RCi02 97-451736 (три фазы — одной линией с отметкой «///»; клеммы и кабели — в трассе «по документу»). Состояние — по модели, не по реальному станку.', stem: 'el-' + String(n.d || n.id).replace(/[^\w+-]/g, '') };
    return E.png(n.id).then(function (p) { doc.imgs = []; if (p.crop) doc.imgs.push({ src: p.crop, cap: (n.d || n.id) + ' на схеме «' + d.n + '» (фрагмент, элемент обведён)' }); if (p.full) doc.imgs.push({ src: p.full, cap: 'Схема «' + d.n + '» целиком — состояние на момент экспорта' }); return doc; });
  }
  E.elDoc = function (id) { var n = node(id); return n ? elDoc(n) : null; };
  // экспорт всей схемы: картинка, описание, все элементы с состоянием и листами, что отключено, сообщения, обозначения
  E.diagDoc = function () {
    var d = dg(), R = solve(), items = [], off = [];
    items.push({ k: 'info', h: 'Что показывает схема', md: false, text: d.cap + (d.note ? '\n' + d.note : '') });
    var rows = d.nodes.filter(function (n) { return n.t !== 'bus' && (n.d || n.t === 'src'); }).map(function (n) {
      var st = stateTxt(n, R), v = R.vol[n.id] && R.en[n.id] ? VN[R.vol[n.id]] : '';
      if (ftOf(n) || (canTog(n) && !stOf(n))) off.push((n.d || n.id) + ' — ' + st);
      return (n.d || n.n) + (n.n && n.d ? ' — ' + n.n : '') + (n.sh ? '  [' + String(n.sh).split(',')[0] + ']' : '') + '\n    ' + st + (v ? ' · ' + v : '');
    });
    items.push({ k: 'src', h: 'Элементы схемы (' + rows.length + ') — обозначение, лист, состояние', md: false, text: rows.join('\n') });
    items.push({ k: off.length ? 'err' : 'mach', h: off.length ? 'Отключено / неисправно сейчас (' + off.length + ')' : 'Отключённых и неисправных элементов нет', md: false, text: off.join('\n') || 'Все элементы в рабочем положении.' });
    var am = E.activeMsgs ? E.activeMsgs() : [];
    if (am && am.length) items.push({ k: 'err', h: 'Сообщения станка (в модели)', md: false, text: am.slice(0, 20).map(function (m) { var t = E.cat && m.c ? E.cat(m.c).ru : ''; return (m.c ? m.c + (t ? ' «' + t + '»' : '') + ' — ' : '') + ((m.r && m.r.y) || ''); }).join('\n') });
    var used = {}; Object.keys(R.wv).forEach(function (k) { if (R.wv[k]) used[R.wv[k]] = 1; });
    items.push({ k: 'note', h: 'Условные обозначения', md: false, text: '— сплошная линия: провод без напряжения; оранжевая пунктирная: под напряжением\n/// на проводе: три фазы одной линией\nконтакт с дугой: контактор / пускатель; квадрат с диагональю: катушка; «I>»: автомат с расцепителем\nкруг «M 3~»: трёхфазный двигатель; прямоугольник с чертой: предохранитель\n=09/2.1 у элемента: лист и колонка схемы ' + E.machDoc() + (Object.keys(used).length ? '\nНапряжения на схеме: ' + Object.keys(used).map(function (k) { return VN[k]; }).filter(Boolean).join(', ') : '') });
    var doc = { imgsFirst: true, title: 'Схема «' + d.n + '»', sub: '⚡ Станок · Электрика · листы ' + d.sh, items: items, warn: 'Упрощено по электросхеме ' + E.machDoc() + '. Состояние — по модели на момент экспорта.', stem: 'shema-' + ST.d };
    return E.png(ST.sel).then(function (p) { doc.imgs = p.full ? [{ src: p.full, cap: 'Схема «' + d.n + '» — состояние на момент экспорта' + (ST.sel ? ', выбранный элемент выделен' : '') }] : []; return doc; });
  };
  function info() {
    var n = ST.sel && node(ST.sel), R = solve();
    if (!n) return '<div class="card mel-hint small"><b>Долгое нажатие</b> на любой элемент — меню: включить, отключить, неисправен (обрыв, КЗ, залип), исходное состояние. Короткое нажатие — карточка: что это, данные из перечня схемы, лист, что проверить, связи «откуда питание / куда дальше». <b>Автоматы, кнопки, предохранители, блоки питания и датчики-«флажки»</b> переключаются прямо на схеме. Ниже — <b>🩺 диагностика по шагам</b> для этой схемы.</div>';
    var sw = canTog(n), en = R.en[n.id] || n.t === 'tog';
    var lid = n.d && /^\+/.test(n.d) ? n.d.split(/[ \/,]/)[0] : (n.lid || '');
    var q = lid ? lid.replace(/^\+[A-Z0-9]+/, '') : '';
    var h = '<div class="card mel-info"><div class="row" style="gap:8px;align-items:flex-start"><span class="chip" style="flex:0 0 auto">' + esc(n.d || n.id) + '</span><b style="flex:1;min-width:0">' + esc(n.n || '') + '</b><button class="small" data-me="close">✕</button></div>' +
      '<div class="small" style="margin-top:6px">Состояние: <b class="' + (en && (n.t !== 'tog' || stOf(n)) ? 'ok-t' : 'bad-t') + '">' + esc(stateTxt(n, R)) + '</b>' + (R.vol[n.id] && VN[R.vol[n.id]] && R.en[n.id] ? ' · <span class="vtag v-' + R.vol[n.id] + '">' + VN[R.vol[n.id]] + '</span>' : '') + '</div>';
    if (n.bom) h += '<div class="bsec bsec-src sm"><div class="bsec-t">📄 По перечню элементов схемы</div><div class="bsec-x">' + esc(n.bom) + '</div></div>';
    if (n.i) h += '<div class="bsec bsec-info sm"><div class="bsec-t">ℹ️ Что это и как работает</div><div class="bsec-x">' + RC.accent(esc(n.i)) + '</div></div>';
    if (n.chk) h += '<div class="bsec bsec-fix sm"><div class="bsec-t">🔧 Что проверить</div><div class="bsec-x">' + n.chk.map(function (c) { return '• ' + RC.accent(esc(c)); }).join('<br>') + '</div></div>';
    if (n.sh) h += '<div class="small muted" style="margin-top:4px">Лист схемы ' + esc(E.machDoc()) + ': <b>' + esc(n.sh) + '</b></div>';
    h += links(n);
    h += '<div class="row wrap" style="gap:6px;margin-top:8px">' + (sw ? '<button class="pri" data-me="tog">' + (n.fl ? '⟳ Состояние: ' + esc(n.fl[(stOf(n) + 1) % n.fl.length]) : n.t === 'fuse' || n.t === 'ef' ? (stOf(n) ? '⚡ Смоделировать срабатывание' : '↺ Заменить / сбросить') : n.t === 'psu' ? (stOf(n) ? '✕ Смоделировать отказ' : '↺ Исправить') : n.t === 'tog' ? (stOf(n) ? '✕ ' + (n.t0 || 'Смоделировать срабатывание') : '↺ Вернуть норму') : n.t === 'estop' ? (stOf(n) ? '🛑 Нажать стоп' : '↺ Отжать и сбросить') : (n.t0 && stOf(n) ? '✕ ' + n.t0 : stOf(n) ? '🔴 Выключить' : '🟢 Включить')) + '</button>' : '') +
      (n.go ? '<button data-me="go" data-v="' + n.go + '">→ Схема «' + esc(D[n.go].n) + '»</button>' : '') +
      (lid && RC.Where ? '<button data-me="where" data-v="' + esc(((E.machines[E.machOf(ST.d)] || {}).wp || '') + lid) + '">📍 Где что</button>' : '') +
      (lid && RC.Sig && RC.Sig.has(E.machOf(ST.d), lid) ? '<button data-me="sig" data-v="' + esc(lid) + '">🔌 Сигналы</button>' : '') +
      (q && RC.searchFor ? '<button data-me="find" data-v="' + esc(q) + '">🔍 В документах</button>' : '') +
      (q && RC.Base ? '<button data-bq="' + esc(q.replace(/^-/, '')) + '">🗄 В Базе</button>' : '') +
      (q && RC.TG ? '<button data-tgq="' + esc(q.replace(/^-/, '')) + '">📣 В Случаях</button>' : '') +
      (RC.Circ ? '<button data-me="trace">🧭 Проследить цепь</button>' : '') +
      (RC.Share ? RC.Share.btn(function () { return elDoc(n); }, '📤 Экспорт', '') : '') + '</div></div>';
    return h;
  }

  /* ---------- диагностика по шагам (ветвления) ---------- */
  function trees() { return dg().diag || []; }
  function diagHtml() {
    var T = trees(); if (!T.length) return '';
    var h = '<div class="card mel-diag"><b>🩺 Диагностика по шагам</b>';
    if (!ST.dg) {
      h += '<div class="small muted" style="margin:4px 0 8px">Выберите неисправность — вопросы с ответами «да / нет», нужные элементы подсвечиваются на схеме.</div><div class="mel-dl">' +
        T.map(function (t, i) { return '<button data-me="dgo" data-v="' + i + '">' + esc(t.n) + ' ›</button>'; }).join('') + '</div>';
    } else {
      var t = T[ST.dg.t], st = t.s[ST.dg.k];
      h += '<div class="small" style="margin:4px 0 6px;color:var(--muted)">' + esc(t.n) + ' · шаг ' + (ST.dg.path.length + 1) + '</div>';
      if (st.q) h += '<div class="bsec bsec-info sm"><div class="bsec-t">❓ Вопрос</div><div class="bsec-x">' + RC.accent(esc(st.q)) + (st.tip ? '<div class="small muted" style="margin-top:4px">' + RC.accent(esc(st.tip)) + '</div>' : '') + '</div></div>' +
        '<div class="row" style="gap:8px;margin-top:6px"><button class="pri" data-me="dy">✅ Да</button><button class="pri dno" data-me="dn">❌ Нет</button></div>';
      else h += '<div class="bsec ' + (st.ok ? 'bsec-fix' : 'bsec-cause') + ' sm"><div class="bsec-t">' + (st.ok ? '✅ Вывод' : '🔎 Вероятная причина и что делать') + '</div><div class="bsec-x">' + RC.accent(esc(st.a)) + '</div></div>';
      h += '<div class="row wrap" style="gap:6px;margin-top:8px">' + (st.go ? '<button data-me="dgoto" data-v="' + st.go + '">→ Схема «' + esc(D[st.go].n) + '»</button>' : '') + (ST.dg.path.length ? '<button data-me="dback">← Назад</button>' : '') + '<button data-me="dre">↺ Сначала</button><button data-me="dx">✕ Закрыть</button></div>';
      if (ST.dg.path.length) h += '<div class="small muted" style="margin-top:6px">Ответы: ' + ST.dg.path.map(function (p) { return esc((t.s[p.k].q || '').replace(/\?.*$/, '?').slice(0, 60)) + ' — <b>' + (p.y ? 'да' : 'нет') + '</b>'; }).join('; ') + '</div>';
    }
    return h + '<div class="small muted" style="margin-top:6px">Логика — по цепям схемы ' + esc(E.machDoc()) + ' (что от чего питается и чем управляется); это подсказка, а не инструкция VDW. Измерения — только с соблюдением электробезопасности.</div></div>';
  }
  function setHl() { var T = trees(); ST.hl = ST.dg && T[ST.dg.t] ? (T[ST.dg.t].s[ST.dg.k].hl || []) : null; }

  /* ---------- поиск по всем схемам ---------- */
  function findAll(q) {
    var q0 = q, ex = RC.Exact.on(); // 1.68: точное совпадение — обозначение/название целиком
    q = q.toLowerCase().replace(/\s+/g, ''); var out = [];
    if (q.length < 2) return out;
    var M0 = E.machOf(ST.d), KS = E.ord(M0).concat([].concat.apply([], E.machList.filter(function (m) { return m !== M0; }).map(function (m) { return E.ord(m); })));
    KS.forEach(function (k) { D[k].nodes.forEach(function (n) { var s = ((n.d || '') + ' ' + (n.n || '') + ' ' + (n.bom || '')).toLowerCase().replace(/\s+/g, ''); if (ex ? RC.Exact.test([n.d, n.n, n.bom].join(' \u2022 '), q0) : s.indexOf(q) >= 0) out.push({ d: k, n: n }); }); });
    return out.slice(0, 30);
  }

  /* ---------- вкладка ---------- */
  E.html = function () {
    E.inv(); var d = dg();
    var IC = E.icons || {}, OR = E.ord(), ix = OR.indexOf(ST.d), MC = E.machOf(ST.d), MM = E.machines[MC];
    var msel = E.machList.length > 1 ? '<div class="seg mel-mach" role="tablist" aria-label="Станок">' + E.machList.map(function (m) { return '<button data-me="mach" data-v="' + m + '" class="' + (m === MC ? 'on' : '') + '">' + esc(E.machines[m].n) + '</button>'; }).join('') + '</div>' +
      '<div class="small muted" style="margin:-2px 2px 6px">Электросхема ' + esc(MM.n) + ' ' + esc(MM.doc) + (MM.mach ? ' · ' + esc(MM.mach) : '') + '</div>' : '';
    return '<div class="mel">' + msel + '<div class="mel-pick"><button class="mel-arr" data-me="dprev" aria-label="Предыдущая схема"' + (ix <= 0 ? ' disabled' : '') + '>◀</button>' +
      '<label class="mel-sel"><span class="small muted">Схема ' + (ix + 1) + ' из ' + OR.length + '</span><select id="mel-d" aria-label="Выбор схемы">' + OR.map(function (k, i) { return '<option value="' + k + '"' + (ST.d === k ? ' selected' : '') + '>' + (i + 1) + '. ' + (IC[k] ? IC[k] + ' ' : '') + esc(D[k].n) + '</option>'; }).join('') + '</select></label>' +
      '<button class="mel-arr" data-me="dnext" aria-label="Следующая схема"' + (ix >= OR.length - 1 ? ' disabled' : '') + '>▶</button></div>' +
      '<div id="mel-top">' + (E.top ? E.top() : '') + '</div>' +
      '<div class="row" style="gap:6px;margin-bottom:8px"><input id="mel-q" type="search" placeholder="🔎 Найти на всех схемах: K1, Q04, тормоз, PTC…" value="' + esc(ST.q || '') + '" style="flex:1;min-width:0"></div><div id="mel-qr"></div>' +
      '<div class="card mel-card"><div class="row wrap mel-tb" style="gap:6px;margin-bottom:6px;align-items:center"><button class="small" data-me="zm">−</button><span class="small" id="mel-zv">' + (ST.zoom || 100) + '%</span><button class="small" data-me="zp">+</button>' +
      '<button class="small' + (ST.volt ? ' on' : '') + '" data-me="volt">⚡ Напряжения</button>' + (RC.Share ? RC.Share.btn(function () { return E.diagDoc(); }, '📤 Экспорт схемы', 'small') : '') + '<span class="sp"></span><span class="small muted">Листы ' + esc(d.sh) + '</span></div>' +
      '<div id="mel-leg">' + legend() + '</div>' +
      '<div class="mel-wrap" id="mel-wrap">' + svg() + '</div>' +
      '<div class="row wrap mel-ct" style="gap:6px;margin-top:6px">' + (d.scen ? '<button class="pri" data-me="scen">' + (ST.scen ? '⏸ Пауза' : '▶ ' + (d.scenN || 'Включение по шагам')) + '</button>' : '') + '<button data-me="reset">↺ Исходное состояние</button></div>' +
      '<div class="small mel-cap" id="mel-cap">' + esc(ST.capTxt || d.cap) + '</div>' + (d.note ? '<div class="small muted" style="margin-top:4px">' + esc(d.note) + '</div>' : '') + '</div>' +
      '<div id="mel-info">' + info() + '</div>' +
      '<div id="mel-diag">' + diagHtml() + '</div>' +
      '<div class="card small"><b>Элементы схемы</b><div class="mel-list">' + d.nodes.filter(function (n) { return n.d || n.t === 'src'; }).map(function (n) { return '<button class="chipbtn' + (ST.sel === n.id ? ' on' : '') + '" data-me="sel" data-v="' + n.id + '">' + esc(n.d || n.n) + '</button>'; }).join('') + '</div></div>' +
      '<div class="small muted" style="margin:8px 2px">Упрощённые схемы по электросхеме ' + esc(E.machDoc()) + ' (три фазы — одной линией; клеммы, кабели, экраны опущены). Позиции, номиналы и листы — из схемы и её перечня элементов. Переключения — только модель на экране; на станке работайте по схеме и с соблюдением электробезопасности.</div></div>';
  };
  function legend() {
    if (!ST.volt) return '';
    var R = solve(), used = {}; Object.keys(R.wv).forEach(function (k) { if (R.wv[k]) used[R.wv[k]] = 1; });
    var ks = Object.keys(VN).filter(function (k) { return used[k]; });
    return ks.length ? '<div class="mel-legend">' + ks.map(function (k) { return '<span class="vtag v-' + k + '">' + VN[k] + '</span>'; }).join('') + '</div>' : '';
  }
  function redraw(view) {
    E.inv(); setHl();
    var tp = view.querySelector('#mel-top'); if (tp && E.top) tp.innerHTML = E.top();
    var w = view.querySelector('#mel-wrap'); if (w) w.innerHTML = svg();
    var i = view.querySelector('#mel-info'); if (i) i.innerHTML = info();
    var dd = view.querySelector('#mel-diag'); if (dd) dd.innerHTML = diagHtml();
    var lg = view.querySelector('#mel-leg'); if (lg) lg.innerHTML = legend();
    var z = view.querySelector('#mel-zv'); if (z) z.textContent = (ST.zoom || 100) + '%';
    var vb = view.querySelector('[data-me=volt]'); if (vb) vb.classList.toggle('on', !!ST.volt);
    var c = view.querySelector('#mel-cap'); if (c) c.textContent = ST.capTxt || dg().cap;
    [].forEach.call(view.querySelectorAll('.mel-list [data-me=sel]'), function (b) { b.classList.toggle('on', b.getAttribute('data-v') === ST.sel); });
    if (E.after) E.after(view);
  }
  E.redraw = redraw;
  function stopScen() { if (ST.scen) { clearTimeout(ST.scen); ST.scen = null; } }
  function runScen(view, k) {
    var d = dg(); if (!d.scen) return;
    if (k >= d.scen.length) { ST.scen = null; var b = view.querySelector('[data-me=scen]'); if (b) b.textContent = '▶ ' + (d.scenN || 'Включение по шагам'); return; }
    var s = d.scen[k];
    E.inv(); Object.keys(s.s).forEach(function (id) { ST.st[key(id)] = s.s[id]; });
    ST.capTxt = s.t; ST.sel = s.sel || ST.sel; redraw(view);
    ST.scen = setTimeout(function () { if (!document.getElementById('mel-svg')) { ST.scen = null; return; } runScen(view, k + 1); }, 2800);
  }
  function canTog(n) { return n && (/^(sw|estop|fuse|ef|psu|tog)$/.test(n.t) || n.fl); }
  function toggle(n) { E.inv(); if (n.fl) { ST.st[n.alias || key(n.id)] = (stOf(n) + 1) % n.fl.length; ST.capTxt = ''; return; } var v = stOf(n) ? 0 : 1; ST.st[n.alias || key(n.id)] = v; if (v && n.excl) ST.st[key(n.excl)] = 0; ST.capTxt = ''; }
  function resetD() { E.inv(); Object.keys(ST.st).forEach(function (k) { if (k.indexOf(ST.d + ':') === 0) delete ST.st[k]; }); dg().nodes.forEach(function (n) { if (n.alias) delete ST.st[n.alias]; delete ST.ft[fkey(n)]; }); }
  function open(view, d, sel, rerender) { stopScen(); ST.d = d; ST.sel = sel || null; ST.capTxt = ''; ST.dg = null; ST.hl = null; rerender(); setTimeout(function () { var s = document.querySelector('#mel-info .mel-info'); if (s && sel) s.scrollIntoView({ block: 'nearest' }); }, 50); }
  /* ---------- 1.34.0: долгое нажатие → меню действий ---------- */
  function protOf(n) { return n.t === 'fuse' || n.t === 'ef' || n.prot || (n.t === 'sw' && /(^|[-+])(Q\d|F\d)/.test(n.d || '')); }
  // КЗ: ищем ближайшую защиту выше по цепи (или привод, который отключится сам)
  function tripUp(id) {
    var d = dg(), seen = {}, q = [id];
    while (q.length) {
      var cur = q.shift(); if (seen[cur]) continue; seen[cur] = 1;
      var ups = d.wires.filter(function (w) { return w[1] === cur; }).map(function (w) { return w[0]; });
      for (var i = 0; i < ups.length; i++) {
        var u = node(ups[i]); if (!u) continue;
        if (u.drive) { ST.ft[fkey(u)] = 'trip'; return u; }
        if (protOf(u)) { ST.st[fkey(u)] = 0; return u; }
        if (u.t === 'src' && u.ext) { var p = u.ext.split(':'), o = ST.d; ST.d = p[0]; try { var pn = node(p[1]); if (pn && protOf(pn)) { ST.st[fkey(pn)] = 0; return pn; } return tripUp(p[1]); } finally { ST.d = o; } }
        q.push(ups[i]);
      }
    }
    return null;
  }
  function menuOpts(n) {
    var o = [], t = n.t;
    if (t === 'src') return [RC.Circ ? ['trace', '🧭 Проследить цепь'] : null, ['info', 'ℹ️ Подробнее'], n.ext ? ['ext', '→ Питание задаётся на схеме «' + (D[n.ext.split(':')[0]] || {}).n + '»'] : null].filter(Boolean);
    if (n.fl) n.fl.forEach(function (f, i) { o.push(['fl' + i, (i ? '⚠ ' : '✓ ') + f]); });
    else if (t === 'tog') { o.push(['on', '✓ ' + (n.n1 || 'Норма')]); o.push(['off', '⚠ ' + (n.n0 || 'Сработал')]); }
    else if (t === 'estop') { o.push(['on', '↻ Отжать (норма)']); o.push(['off', '🛑 Нажать аварийный стоп']); o.push(['f:open', '⚠ Неисправен: контакт не замыкается']); }
    else if (t === 'sw') { o.push(['on', n.s1 ? '✓ ' + n.s1 : '🟢 Включить / замкнуть']); o.push(['off', n.s0 ? '✕ ' + n.s0 : protOf(n) ? '⚡ Отключить (сработала защита)' : '🔴 Отключить / разомкнуть']); o.push(['f:open', '⚠ Неисправен: не замыкается']); o.push(['f:weld', '⚠ Неисправен: контакты залипли']); }
    else if (t === 'ksw') { o.push(['f:open', '⚠ Неисправен: контакт не замыкается']); o.push(['f:weld', '⚠ Неисправен: контакт залип']); }
    else if (t === 'fuse') { o.push(['on', '✓ Исправен']); o.push(['off', '⚡ Сгорел']); }
    else if (t === 'ef') { o.push(['on', '✓ Норма']); o.push(['off', '⚡ Сработал (перегрузка линии)']); }
    else if (t === 'psu') { o.push(['on', '✓ Работает']); o.push(['off', '⚠ Неисправен: нет выхода 24 В']); o.push(['f:short', '⚠ КЗ на входе (сработает защита)']); }
    else if (t === 'mot') { o.push(['f:open', '⚠ Обрыв обмотки / фазы']); o.push(['f:short', '⚠ КЗ / пробой изоляции (сработает защита)']); o.push(['f:hot', '⚠ Перегрев']); }
    else if (t === 'coil') { o.push(['f:open', '⚠ Обрыв катушки']); o.push(['f:short', '⚠ КЗ катушки (сработает защита)']); }
    else if (t !== 'bus') { o.push(['f:open', '⚠ Неисправен: нет выхода / обрыв']); if (n.drive || t === 'res' || t === 'dio' || t === 'box' || t === 'and') o.push(['f:short', '⚠ КЗ (сработает защита)']); }
    o.push(['rst', '↺ Исходное состояние']); o.push(['info', 'ℹ️ Подробнее']);
    if (RC.Circ && t !== 'bus') o.unshift(['trace', '🧭 Проследить цепь (откуда питание, куда уходит, управление)']);
    return o;
  }
  E.menu = function (view, id) {
    var n = node(id); if (!n) return;
    var R = solve(), opts = menuOpts(n);
    var b = RC.modal('<div class="mel-menu"><div class="row" style="gap:8px;align-items:center"><span class="chip">' + esc(n.d || n.id) + '</span><b style="flex:1">' + esc(n.n || '') + '</b></div>' +
      '<div class="small muted" style="margin:6px 0 10px">Сейчас: <b>' + esc(stateTxt(n, R)) + '</b></div>' +
      opts.map(function (o) { return '<button class="mel-mi' + (/^(off|f:|fl[1-9])/.test(o[0]) ? ' bad' : o[0] === 'on' || o[0] === 'fl0' ? ' good' : '') + '" data-mo="' + o[0] + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>');
    b.onclick = function (e) {
      var x = e.target.closest('[data-mo]'); if (!x) return;
      var a = x.getAttribute('data-mo'), k = fkey(n), note = '';
      RC.closeModal(); E.inv();
      if (a === 'trace') { RC.Circ.open(ST.d, n.id); return; }
      if (a === 'info') { ST.sel = n.id; }
      else if (a === 'ext') { var p = n.ext.split(':'); ST.d = p[0]; ST.sel = p[1]; ST.dg = null; ST.hl = null; if (E.rerender) { E.rerender(); return; } }
      else if (a === 'rst') { delete ST.st[k]; delete ST.ft[k]; }
      else if (a === 'on') { ST.st[k] = 1; delete ST.ft[k]; if (n.excl) ST.st[key(n.excl)] = 0; }
      else if (a === 'off') { ST.st[k] = 0; delete ST.ft[k]; }
      else if (a.indexOf('fl') === 0) { ST.st[k] = +a.slice(2); }
      else if (a.indexOf('f:') === 0) {
        ST.ft[k] = a.slice(2);
        if (a === 'f:short') { var u = tripUp(n.id); note = u ? 'КЗ ' + (n.d || n.n) + ' → ' + (u.drive ? 'привод ' + (u.d || '') + ' отключился по защите' : 'сработала защита ' + (u.d || u.n)) : 'КЗ ' + (n.d || n.n) + ': защита выше по цепи на этой схеме не найдена'; }
      }
      ST.capTxt = note || ''; ST.sel = n.id;
      if (note) RC.toast(note, 3500);
      redraw(view);
    };
  };

  E.wire = function (view, rerender) {
    var qi = view.querySelector('#mel-q');
    function showQ() {
      var r = view.querySelector('#mel-qr'); if (!r) return; ST.q = qi.value;
      var L = findAll(qi.value);
      r.innerHTML = !qi.value.trim() ? '' : '<div class="card small mel-qr">' + (L.length ? L.map(function (x) { return '<button class="chipbtn" data-me="qgo" data-v="' + x.d + '|' + x.n.id + '">' + esc(x.n.d || x.n.n) + ' <span class="muted">· ' + (E.machOf(x.d) !== E.machOf(ST.d) ? esc(E.machines[E.machOf(x.d)].n) + ' · ' : '') + esc(D[x.d].n) + '</span></button>'; }).join('') : 'Не найдено на схемах «Электрики». Попробуйте «📍 Где что» — там все позиции станка.') + '</div>';
    }
    if (qi) { qi.oninput = showQ; if (ST.q) showQ(); }
    if (E.after) E.after(view, true);
    E.rerender = rerender;
    var lp = null, lpFired = false, sx = 0, sy = 0;
    var svgW = view.querySelector('#mel-wrap');
    if (svgW) {
      svgW.addEventListener('pointerdown', function (e) {
        var t0 = e.target.closest && e.target.closest('[data-e]'); if (!t0) return;
        lpFired = false; sx = e.clientX; sy = e.clientY;
        clearTimeout(lp); lp = setTimeout(function () { lpFired = true; try { if (navigator.vibrate) navigator.vibrate(25); } catch (x) { } E.menu(view, t0.getAttribute('data-e')); }, 520);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { svgW.addEventListener(ev, function () { clearTimeout(lp); }); });
      svgW.addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 12) clearTimeout(lp); });
      svgW.addEventListener('contextmenu', function (e) { var t0 = e.target.closest && e.target.closest('[data-e]'); if (t0) { e.preventDefault(); if (!lpFired) E.menu(view, t0.getAttribute('data-e')); lpFired = true; } });
      svgW.addEventListener('click', function (e) { if (lpFired) { e.stopPropagation(); e.preventDefault(); lpFired = false; } }, true);
    }
    var ds = view.querySelector('#mel-d'); if (ds) ds.onchange = function () { open(view, ds.value, null, rerender); };
    view.onclick = function (e) {
      var t = e.target.closest && e.target.closest('[data-me],[data-e]'); if (!t || !view.contains(t)) return;
      var m = t.getAttribute('data-me'), v = t.getAttribute('data-v');
      if (m && E.click && E.click(m, v, t, view, rerender)) return;
      if (!m) { ST.sel = t.getAttribute('data-e'); var n0 = node(ST.sel); if (canTog(n0) && e.target.closest('.swg')) toggle(n0); redraw(view); return; }
      if (m === 'trace') { if (ST.sel && RC.Circ) RC.Circ.open(ST.d, ST.sel); return; }
      if (m === 'sig') { RC.Sig.showDev(E.machOf(ST.d), v); return; }
      if (m === 'd' || m === 'go' || m === 'dgoto') open(view, v, null, rerender);
      else if (m === 'dprev' || m === 'dnext') { var OR = E.ord(), ix = OR.indexOf(ST.d) + (m === 'dnext' ? 1 : -1); if (OR[ix]) open(view, OR[ix], null, rerender); }
      else if (m === 'mach') { if (v !== E.machOf(ST.d)) { ST.lastD[E.machOf(ST.d)] = ST.d; ST.q = ''; open(view, ST.lastD[v] && D[ST.lastD[v]] ? ST.lastD[v] : E.ord(v)[0], null, rerender); } }
      else if (m === 'qgo') { var p = v.split('|'); ST.q = ''; open(view, p[0], p[1], rerender); }
      else if (m === 'sel') { ST.sel = v; redraw(view); var s = view.querySelector('#mel-info .mel-info'); if (s) s.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      else if (m === 'close') { ST.sel = null; redraw(view); }
      else if (m === 'tog') { var n = node(ST.sel); if (n) { toggle(n); redraw(view); } }
      else if (m === 'where') { if (!(RC.Where && RC.Where.open && RC.Where.open(v))) RC.toast('Позиции нет в базе «Где что»', 2500); }
      else if (m === 'find') { RC.searchFor(v); }
      else if (m === 'reset') { stopScen(); resetD(); ST.capTxt = ''; redraw(view); }
      else if (m === 'scen') { var d0 = dg(); if (ST.scen) { stopScen(); t.textContent = '▶ ' + (d0.scenN || 'Включение по шагам'); } else { t.textContent = '⏸ Пауза'; resetD(); runScen(view, 0); } }
      else if (m === 'zp' || m === 'zm') { ST.zoom = Math.max(100, Math.min(250, (ST.zoom || 100) + (m === 'zp' ? 25 : -25))); redraw(view); }
      else if (m === 'volt') { ST.volt = !ST.volt; redraw(view); }
      else if (m === 'dgo') { ST.dg = { t: +v, k: 0, path: [] }; redraw(view); }
      else if (m === 'dy' || m === 'dn') { var st = trees()[ST.dg.t].s[ST.dg.k], nx = m === 'dy' ? st.y : st.n; ST.dg.path.push({ k: ST.dg.k, y: m === 'dy' }); ST.dg.k = nx; redraw(view); }
      else if (m === 'dback') { var pp = ST.dg.path.pop(); if (pp) ST.dg.k = pp.k; redraw(view); }
      else if (m === 'dre') { ST.dg = { t: ST.dg.t, k: 0, path: [] }; redraw(view); }
      else if (m === 'dx') { ST.dg = null; redraw(view); }
      else if (m === 'mode') { stopScen(); RC.Mach.state.mode = v; rerender(); }
    };
  };
  E.stop = stopScen;
  E.open = function (d, sel) { if (D[d]) { ST.d = d; ST.sel = sel || null; ST.dg = null; ST.hl = null; } };
})(window);
