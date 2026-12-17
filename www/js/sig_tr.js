/* 1.42.0 — перевод подписей плат и модулей (англ. → рус.) для раздела «🔌 Сигналы».
   Сначала целые фразы, потом слова; обозначения, коды сигналов и номера не переводятся. Перевод по словарю (условно). ES5. */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  // фразы (порядок важен: длинные раньше коротких)
  var PH = [
    [/pickfinding motor/gi, 'двигатель поиска утка'], [/pickfinding clutch/gi, 'муфта поиска утка'], [/auxiliary clutch/gi, 'вспомогательная муфта'],
    [/aux\.& pickf\. clutch/gi, 'вспомогательной муфты и муфты поиска утка'], [/hold ?brake 2 MM/gi, 'стояночный тормоз 2 гл. двигателя'], [/hold ?brake (main-motor|MM)/gi, 'стояночный тормоз гл. двигателя'],
    [/brake release main-motor/gi, 'отпускание тормоза гл. двигателя'], [/main[- ]motor/gi, 'главный двигатель'], [/\bMM\b/g, 'гл. двигатель'],
    [/emergency stop/gi, 'аварийный стоп'], [/upper[- ]structure/gi, 'верхняя конструкция'], [/control panel/gi, 'пульт управления'],
    [/programmed stop/gi, 'программный стоп'], [/customer stop/gi, 'стоп заказчика'], [/pull cable/gi, 'тросовый выключатель'],
    [/take-up supporting yarns false weft/gi, 'товарный вал вспомогательных нитей (ложная кромка)'], [/take-up/gi, 'товарный вал'],
    [/supporting yarns/gi, 'вспомогательные нити'], [/false weft/gi, 'ложная кромка'],
    [/pick regulator/gi, 'регулятор плотности'], [/pick spacing regulator/gi, 'регулятор плотности'], [/knife pile/gi, 'ворсовый нож'], [/pile delivery/gi, 'отвод ворса'],
    [/warp det(\d*)/gi, 'контроль основы $1'], [/warp beam/gi, 'навой'], [/beamstand/gi, 'станина навоев'],
    [/weft scissors?/gi, 'ножницы утка'], [/filling scissor/gi, 'ножницы утка'], [/self-edge scissor/gi, 'ножницы самокромки'], [/selvedge scissor/gi, 'ножницы кромки'],
    [/self-edge/gi, 'самокромка'], [/spike roll/gi, 'игольчатый валик'], [/heald frame/gi, 'ремизная рама'], [/heald stop motion/gi, 'контроль ремиз (останов)'], [/heald stop/gi, 'контроль ремиз'],
    [/rapier gearbox/gi, 'редуктор рапиры'], [/gearbox rapier/gi, 'редуктор рапиры'], [/gearbox pick regulator/gi, 'редуктор регулятора плотности'],
    [/air cushion rapier/gi, 'воздушная подушка рапиры'], [/rapier blowing( system)?/gi, 'обдув рапиры'], [/rapier lubrication/gi, 'смазка рапиры'],
    [/lubr\.rapier disconnection/gi, 'отключение смазки рапиры'], [/central lubrication level/gi, 'уровень центральной смазки'], [/central lubrication/gi, 'центральная смазка'],
    [/lubrication motors?/gi, 'двигатель смазки'], [/oil lubrication/gi, 'масляная смазка'], [/oil level/gi, 'уровень масла'], [/oil filter/gi, 'масляный фильтр'],
    [/temperature oil direct drive/gi, 'температура масла прямого привода'], [/temp\. detection/gi, 'контроль температуры'],
    [/level re[ae]d gearbox/gi, 'уровень (геркон) редуктора'], [/level reed/gi, 'уровень (геркон)'],
    [/air pressure detection/gi, 'контроль давления воздуха'], [/pressure detection/gi, 'контроль давления'], [/pressure on/gi, 'давление на'],
    [/load cell/gi, 'тензодатчик'], [/light ?barrier( actif)?/gi, 'световой барьер'], [/lightswitch/gi, 'световой датчик'],
    [/sensor on door/gi, 'датчик двери'], [/door cupboard/gi, 'дверь шкафа'], [/door switch/gi, 'выключатель двери'], [/safety protection covers/gi, 'защитные кожухи'],
    [/knife safety switch/gi, 'защитный выключатель ножа'], [/sensor knife/gi, 'датчик ножа'], [/knife pile out of limit/gi, 'ворсовый нож вне предела'],
    [/sharp(en)?ing stones/gi, 'точильные камни'], [/rope tension/gi, 'натяжение троса'], [/moveb?le grid/gi, 'подвижная решётка'],
    [/power fail detect(ion|ed)/gi, 'контроль пропадания питания'], [/power fail/gi, 'пропадание питания'], [/line unit/gi, 'сетевой блок'], [/motor unit/gi, 'блок двигателя'],
    [/charging unit/gi, 'зарядный блок'], [/charging contactor/gi, 'зарядный контактор'], [/charging resistor/gi, 'зарядный резистор'], [/brake resistor/gi, 'тормозной резистор'],
    [/drive enable/gi, 'разрешение привода'], [/drive on/gi, 'привод вкл.'], [/hard enable/gi, 'аппаратное разрешение'], [/run enable/gi, 'разрешение хода'],
    [/input ready/gi, 'вход «готов»'], [/output speed setting/gi, 'задание скорости'], [/system watching output/gi, 'выход сторожевого контроля'],
    [/signalisation/gi, 'индикация'], [/job complete/gi, 'задание выполнено'], [/pickfinding possible/gi, 'возможен поиск утка'], [/clinging ends/gi, 'прилипшие концы'],
    [/weft brake/gi, 'тормоз утка'], [/weft selector/gi, 'селектор утка'], [/weft module/gi, 'модуль утка'], [/filling tensioner/gi, 'натяжитель утка'],
    [/dust suction device/gi, 'пылеотсос'], [/cooler in cupboard/gi, 'охладитель шкафа'], [/chiller/gi, 'чиллер'], [/flow switch/gi, 'реле протока'], [/air filter/gi, 'воздушный фильтр'],
    [/supply socket/gi, 'розетка'], [/supply lighting/gi, 'освещение'], [/push button/gi, 'кнопка'], [/µsw hand motion|px hand motion|hand ?motion/gi, 'ручное вращение'],
    [/feedback/gi, 'обратная связь'], [/detection/gi, 'контроль'], [/forwards\/reverse/gi, 'вперёд/назад'], [/rev\/forw/gi, 'назад/вперёд'], [/fast\/slow/gi, 'быстро/медленно'],
    [/CW\/CCW/g, 'направление'], [/connect\/disconnect/gi, 'подключение/отключение'], [/master\/slave/gi, 'ведущий/ведомый'], [/high\/low/gi, 'высоко/низко'], [/high-low/gi, 'высоко-низко'],
    [/foreseen for/gi, 'резерв:'], [/supply/gi, 'питание'], [/power/gi, 'питание'], [/after StD/gi, 'после StD (цепь безопасности)'], [/StD delayed/gi, 'StD с задержкой']
  ];
  var WD = {
    left: 'лев.', right: 'прав.', top: 'верх.', bottom: 'низ.', middle: 'сред.', motor: 'двигатель', sensor: 'датчик', brake: 'тормоз', clutch: 'муфта',
    enable: 'разрешение', ready: 'готов', stop: 'стоп', start: 'пуск', reset: 'сброс', open: 'открыть', close: 'закрыть', closed: 'закрыто', on: 'вкл.', off: 'выкл.',
    fast: 'быстро', slow: 'медленно', forwards: 'вперёд', reverse: 'назад', beam: 'навой', beams: 'навои', warp: 'основа', weft: 'уток', knife: 'нож', pile: 'ворс',
    filter: 'фильтр', selvedge: 'кромка', jacquard: 'жаккард', flow: 'проток', level: 'уровень', temperature: 'температура', control: 'управление', module: 'модуль',
    valve: 'клапан', valves: 'клапаны', safety: 'безопасность', cooler: 'охладитель', horn: 'сирена', lamptest: 'проверка ламп', calibrate: 'калибровка', spare: 'резерв',
    output: 'выход', input: 'вход', out: 'выход', door: 'дверь', switch: 'выключатель', contactor: 'контактор', cable: 'кабель', shield: 'экран', screen: 'экран',
    case: 'корпус', measurement: 'измерение', table: 'стол', ground: 'грунт', wait: 'ожидание', detected: 'обнаружено', sense: 'контроль', whip: 'кнут',
    gearbox: 'редуктор', rapier: 'рапира', lubrication: 'смазка', oil: 'масло', charge: 'заряд', recuperation: 'рекуперация', active: 'активная', dynamic: 'динамический',
    run: 'ход', allowed: 'разрешён', disconnect: 'отключить', mains: 'сеть', distribution: 'распределение', transfo: 'трансформатор', socket: 'розетка', lighting: 'освещение',
    up: 'вверх', down: 'вниз', fan: 'вентилятор', buffer: 'буфер', optic: 'оптика', delayed: 'с задержкой', direct: 'прямой', drive: 'привод', unit: 'блок', line: 'линия',
    heald: 'ремиза', frame: 'рама', light: 'свет', barrier: 'барьер', grid: 'решётка', cushion: 'подушка', air: 'воздух', pressure: 'давление', main: 'главный'
  };
  function ru(s) {
    s = String(s || ''); if (!s) return s;
    var t = s;
    PH.forEach(function (p) { t = t.replace(p[0], p[1]); });
    t = t.replace(/\b([A-Za-z]{2,})\b/g, function (w) { var r = WD[w.toLowerCase()]; return r || w; });
    return t.replace(/\s+/g, ' ').trim();
  }
  var TT = {
    'Drive module': 'Плата привода (Drive module)', 'Drive module (layout)': 'Плата привода — вид', 'Safety module': 'Модуль безопасности', 'Safety module(1)': 'Модуль безопасности',
    'Brake/Clutch Unit': 'Блок тормоза и муфт (BCU)', 'InOutRight': 'Плата входов/выходов справа (IOR)', 'CBI master': 'Плата CBI ведущая (master)', 'CBI slave': 'Плата CBI ведомая (slave)',
    'CBIR right': 'Плата CBIR правая', 'CBIL left': 'Плата CBIL левая', 'Power fail detection': 'Контроль пропадания питания', 'Rectifier brake main motor': 'Выпрямитель тормоза гл. двигателя', 'Pneumatic island A223': 'Пневмоостров A223', 'Pneumatic island': 'Пневмоостров'
  };
  function title(t) {
    if (TT[t]) return TT[t];
    var m;
    if ((m = /^Sensor\/actuator box (.*)$/i.exec(t))) return 'Коробка датчиков / исполнителей ' + m[1];
    if ((m = /^Overview (.*)$/i.exec(t))) return 'Модули ' + m[1];
    if ((m = /^Connectors? (.*)$/i.exec(t))) return 'Разъёмы и клеммы ' + m[1].replace(/\bmodule\b/i, 'модуль').replace(/\bin\b/i, 'в').replace(/Contactor area/i, 'зона контакторов').replace(/Part/i, 'часть').replace(/Power supply/i, 'питание').replace(/Motor control/i, 'управление двигателем').replace(/Door/i, 'дверь').replace(/Cables/i, 'кабели').replace(/Rack/i, 'стойка').replace(/Distribution/i, 'распределение');
    if ((m = /^Distribution connectors (.*)$/i.exec(t))) return 'Распределительные разъёмы ' + m[1];
    return ru(t);
  }
  RC.SigTr = { ru: ru, title: title };
})(window);
