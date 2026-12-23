/* Утилиты: экранирование, нормализация обозначений, словарь RU<->EN, Markdown-lite, ссылки на страницы */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};

  RC.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  RC.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };
  RC.plural = function (n, one, few, many) { n = Math.abs(n) % 100; var d = n % 10; return n > 10 && n < 20 ? many : d > 1 && d < 5 ? few : d === 1 ? one : many; };
  RC.fmtDate = function (t) {
    if (!t) return '';
    var d = new Date(t), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  };
  RC.fmtSize = function (b) {
    if (!b) return '';
    if (b < 1024 * 1024) return Math.round(b / 1024) + ' КБ';
    return (b / 1024 / 1024).toFixed(1) + ' МБ';
  };
  RC.debounce = function (fn, ms) {
    var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); };
  };
  RC.sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---- Нормализация обозначений: похожие кириллические символы -> латиница ---- */
  var LOOK = {
    'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'Х': 'X', 'У': 'Y',
    'а': 'a', 'в': 'b', 'е': 'e', 'к': 'k', 'м': 'm', 'н': 'h', 'о': 'o', 'р': 'p', 'с': 'c', 'т': 't', 'х': 'x', 'у': 'y'
  };
  RC.fixLook = function (s) { return String(s).replace(/[А-Яа-яЁё]/g, function (ch) { return LOOK[ch] || ch; }); };
  // Ключ компонента: без ведущих -+=, без пробелов/дефисов/подчёркиваний/точек/двоеточий, верхний регистр
  RC.compKey = function (s) {
    return RC.fixLook(String(s)).toUpperCase().replace(/^[\-+=\s]+/, '').replace(/[\s_\-.:]+/g, '');
  };

  /* ---- Токенизация ---- */
  RC.tokenize = function (text) {
    var out = [], m, re = /[0-9A-Za-zА-Яа-яЁё]+/g, t;
    while ((m = re.exec(text))) {
      t = m[0];
      if (/\d/.test(t)) t = RC.fixLook(t);
      t = t.toLowerCase();
      if (t.length < 2 && !/\d/.test(t)) continue;
      out.push(t);
    }
    return out;
  };

  /* ---- Словарь RU -> EN: документ англоязычный, а вопросы задают по-русски ---- */
  var G = [
    [/аварийн[а-яё]*|e-?stop|эстоп/i, 'emergency stop'],
    [/(главн|основн)[а-яё]*\s+(двигател|мотор)[а-яё]*/i, 'main-motor mainmotor control main motor'],
    [/двигател[а-яё]*|мотор[а-яё]*|электропривод[а-яё]*/i, 'motor'],
    [/динамическ[а-яё]*\s+тормоз[а-яё]*/i, 'dynamic brake'],
    [/тормоз[а-яё]*/i, 'brake'],
    [/муфт[а-яё]*/i, 'clutch'],
    [/датчик[а-яё]*|сенсор[а-яё]*|детектор[а-яё]*/i, 'sensor detection detections'],
    [/питани[а-яё]*|электропитани[а-яё]*|запитк[а-яё]*|подач[а-яё]*\s+напряжен[а-яё]*/i, 'supply'],
    [/контактор[а-яё]*/i, 'contactor'],
    [/реле[а-яё]*/i, 'relay'],
    [/преобразовател[а-яё]*\s+частот[а-яё]*|частотн[а-яё]*|инвертор[а-яё]*|привод[а-яё]*/i, 'drive converter inverter frequency'],
    [/контроллер[а-яё]*|плк|plc/i, 'controller module'],
    [/смазк[а-яё]*|смазоч[а-яё]*/i, 'lubrication oil'],
    [/масл[а-яё]*/i, 'oil'],
    [/утк[а-яё]*|уточн[а-яё]*|уток/i, 'weft'],
    [/основ[аыуе](?![а-яё])|нит[а-яё]*\s+основ[а-яё]*/i, 'warp'],
    [/ремиз[а-яё]*/i, 'heald'],
    [/нож[а-яё]*/i, 'knife'],
    [/двер[а-яё]*/i, 'door'],
    [/защит[а-яё]*/i, 'protection safety'],
    [/безопасн[а-яё]*/i, 'safety'],
    [/сирен[а-яё]*|гудок|гудк[а-яё]*|звуков[а-яё]*\s+сигнал[а-яё]*/i, 'horn warning'],
    [/заземлен[а-яё]*|земл[яи](?![а-яё])/i, 'earth PE'],
    [/освещен[а-яё]*|подсветк[а-яё]*/i, 'lighting'],
    [/розетк[а-яё]*/i, 'sockets'],
    [/охлажд[а-яё]*|кулер[а-яё]*|чиллер[а-яё]*/i, 'cooling cooler chiller'],
    [/вентилятор[а-яё]*/i, 'fan'],
    [/жаккард[а-яё]*/i, 'jacquard'],
    [/рапир[а-яё]*/i, 'rapier rapiers'],
    [/товарн[а-яё]*\s+регулятор[а-яё]*|отвод[а-яё]*\s+ткан[а-яё]*/i, 'take-up'],
    [/навой|навои|навойн[а-яё]*/i, 'beam beamstand'],
    [/кнопк[а-яё]*/i, 'button push'],
    [/ошибк[а-яё]*|авари[а-яё]*|неисправн[а-яё]*/i, 'error fault alarm'],
    [/энкодер[а-яё]*/i, 'encoder pulses'],
    [/резольвер[а-яё]*/i, 'resolver'],
    [/клемм[а-яё]*/i, 'terminal'],
    [/разъ[её]м[а-яё]*|коннектор[а-яё]*|штекер[а-яё]*/i, 'connector'],
    [/кабел[а-яё]*|провод[а-яё]*/i, 'cable wire wires'],
    [/can\b|шин[а-яё]*/i, 'CAN-bus bus'],
    [/оптоволокон[а-яё]*|оптическ[а-яё]*/i, 'optic optical'],
    [/панел[а-яё]*\s+оператор[а-яё]*|терминал[а-яё]*|hmi/i, 'HMI terminal'],
    [/фильтр[а-яё]*/i, 'filter'],
    [/предохранител[а-яё]*|автомат[а-яё]*/i, 'fuse breaker circuit'],
    [/главн[а-яё]*\s+выключател[а-яё]*|рубильник[а-яё]*/i, 'main-switch switch'],
    [/клапан[а-яё]*|электроклапан[а-яё]*|соленоид[а-яё]*/i, 'valve valves'],
    [/пневм[а-яё]*|воздух[а-яё]*/i, 'air'],
    [/давлен[а-яё]*/i, 'pressure'],
    [/температур[а-яё]*/i, 'temperature'],
    [/уровен[а-яё]*/i, 'level'],
    [/ножниц[а-яё]*/i, 'scissors'],
    [/питатель[а-яё]*|фидер[а-яё]*/i, 'feeder feeders'],
    [/кромк[а-яё]*/i, 'selvedge selvedges'],
    [/ворс[а-яё]*/i, 'pile'],
    [/ковер|ковр[а-яё]*|ковёр/i, 'carpet'],
    [/реверс[а-яё]*|обратн[а-яё]*\s+ход/i, 'reverse inching'],
    [/толчк[а-яё]*/i, 'inching'],
    [/поиск[а-яё]*\s+(уточн|утк)[а-яё]*|pickfind[а-яё]*/i, 'pickfinding'],
    [/синхрон[а-яё]*/i, 'synchro synchronisation'],
    [/запуск[а-яё]*|пуск[а-яё]*|включен[а-яё]*/i, 'start control'],
    [/останов[а-яё]*|стоп[а-яё]*/i, 'stop'],
    [/сигнализац[а-яё]*|индикац[а-яё]*|лампа|лампы|лампочк[а-яё]*|светодиод[а-яё]*/i, 'signalisation lamp LED'],
    [/палец|пальц[а-яё]*/i, 'finger protection'],
    [/ручн[а-яё]*\s+ход|маховик[а-яё]*/i, 'handmotion'],
    [/спецификац[а-яё]*|перечень\s+элемент[а-яё]*/i, 'bill of material'],
    [/оглавлен[а-яё]*|содержани[а-яё]*/i, 'contents'],
    [/обзор[а-яё]*/i, 'overview'],
    [/регулятор[а-яё]*\s+(утк|пик)[а-яё]*/i, 'pick regulator'],
    [/шкаф[а-яё]*/i, 'cupboard'],
    [/трансформатор[а-яё]*/i, 'transformer'],
    [/блок[а-яё]*\s+питани[а-яё]*|источник[а-яё]*\s+питани[а-яё]*/i, 'supply 24V power supply'],
    [/тормозн[а-яё]*\s+(модул|резистор|блок)[а-яё]*/i, 'brake unit resistor BCU dynamic brake']
  ];
  RC.expandRu = function (q) {
    var out = [];
    G.forEach(function (p) { if (p[0].test(q)) out.push(p[1]); });
    return out.join(' ');
  };

  /* ---- Словарь EN -> RU (русская подпись к оригинальным названиям разделов) ---- */
  var T = [
    ['Machinemovement', 'Движение станка'], ['Optical - Ethernet - CAN', 'Оптика — Ethernet — CAN'], ['Emergency stop', 'Аварийный останов'], ['Programmed stop', 'Программируемый останов'],
    ['Control main-motor', 'Управление главным двигателем'], ['Dynamic brake', 'Динамический тормоз'],
    ['Brake and handmotion', 'Тормоз и ручной ход'], ['Inching reverse', 'Толчок назад'], ['Inching forwards', 'Толчок вперёд'],
    ['Fast continu', 'Быстрый непрерывный ход'], ['pickfinding', 'поиск уточной нити'], ['Signalisation', 'Сигнализация'],
    ['Synchro machine', 'Синхронизация станка'], ['Control auxiliary', 'Управление вспомогательным приводом'], ['clutch', 'муфта'],
    ['Resolver', 'Резольвер'], ['Safety devices', 'Устройства безопасности'], ['Finger protection', 'Защита пальцев'],
    ['warning before movement', 'предупреждение перед движением'], ['Horn', 'Сирена'], ['Safety door sensor', 'Датчик защитной двери'],
    ['Power supply', 'Электропитание'], ['Supply cable calculation', 'Расчёт питающего кабеля'], ['Supply distribution', 'Распределение питания'],
    ['Supply', 'Питание'], ['Earth', 'Заземление'], ['Distribution', 'Распределение'], ['Power on/off line unit', 'Вкл./выкл. питания линии'],
    ['Detections supply', 'Питание датчиков'], ['safety unit', 'модуль безопасности'], ['Overview', 'Обзор'],
    ['Bill of material', 'Спецификация'], ['Contents', 'Содержание'], ['Chapters', 'Разделы'], ['Location overview', 'Схема расположения'],
    ['Colour wires', 'Цвета проводов'], ['Projectdescription', 'Описание проекта'], ['Documentation', 'Документация'],
    ['Cupboard', 'Шкаф'], ['Machine', 'Станок'], ['Terminal', 'Терминал'], ['Optic connections', 'Оптические соединения'],
    ['Ethernet connections', 'Ethernet-соединения'], ['Yarns', 'Нити'], ['Feeders', 'Питатели утка'],
    ['Weft stop motion', 'Уточный стопор'], ['Heald stop motion', 'Ремизный стопор'], ['Warp stop', 'Основной стопор'],
    ['warp stop motion', 'основонаблюдатель'], ['Valves', 'Клапаны'], ['Valve', 'Клапан'], ['rapiers', 'рапиры'], ['weft scissors', 'уточные ножницы'],
    ['weft brake', 'уточный тормоз'], ['air cushion', 'воздушная подушка'], ['Dust suction device', 'Пылеотсос'], ['Carpet', 'Ковёр'],
    ['Take-up', 'Товарный регулятор'], ['Spike-roll', 'Игольчатый валик'], ['selvedge', 'кромка'], ['Lubrication', 'Смазка'],
    ['Central lubrication', 'Центральная смазка'], ['Oil level', 'Уровень масла'], ['Temperature detection', 'Контроль температуры'],
    ['gearbox', 'редуктор'], ['Pick regulator', 'Регулятор плотности (pick)'], ['Safety brake', 'Предохранительный тормоз'],
    ['Encoder pulses', 'Импульсы энкодера'], ['Knife pile', 'Ворсорез'], ['Sharpening stones', 'Заточные камни'], ['Knife stop motion', 'Стопор ножа'],
    ['Fan cooling', 'Вентиляторное охлаждение'], ['Control selvedges', 'Управление кромками'], ['Beamstand', 'Навойная стойка'],
    ['General Inputs', 'Общие входы'], ['Drive controller', 'Контроллер привода'], ['Inputs beam', 'Входы навоя'], ['Control motor beam', 'Управление двигателем навоя'],
    ['Pressure detections', 'Датчики давления'], ['Bobbinstand', 'Шпулярник'], ['Jacquard', 'Жаккард'], ['Cooling', 'Охлаждение'], ['Cooler', 'Охладитель'],
    ['Chiller', 'Чиллер'], ['Customer connections', 'Подключения заказчика'], ['Lighting', 'Освещение'], ['Sockets', 'Розетки'], ['Customer stops', 'Внешние стопы заказчика'],
    ['Connectors', 'Разъёмы'], ['Connector', 'Разъём'], ['Safety module', 'Модуль безопасности'], ['Brake/Clutch Unit', 'Блок тормоза/муфты'],
    ['Drive module', 'Модуль привода'], ['layout', 'размещение'], ['Nodes', 'Узлы шины'], ['Weft module', 'Модуль утка'], ['Dip-switches', 'DIP-переключатели'],
    ['List cables', 'Список кабелей'], ['Sensor/actuator box', 'Коробка датчиков/исполнительных устройств'],
    ['Overview diagrams', 'Обзорные схемы'], ['Control panels', 'Панели управления'], ['Spare parts', 'Запасные части'], ['Terminal array', 'Клеммная сборка'],
    ['Contactor area', 'Зона контакторов'], ['Power distribution', 'Силовое распределение'], ['Line filter', 'Сетевой фильтр'], ['Motorfilter', 'Моторный фильтр'],
    ['Charging circuit', 'Цепь предзаряда'], ['Control', 'Управление'], ['Inputs', 'Входы'], ['Page list', 'Список страниц'],
    ['Page tree', 'Дерево страниц'], ['Device tree', 'Дерево устройств']
  ];
  var TRE = T.map(function (p) { return [new RegExp('\\b' + p[0].replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + 's?\\b', 'ig'), p[1]]; }); // 1.72.0: только целые слова
  RC.translateTitle = function (en) {
    if (!en || /[А-Яа-яЁё]/.test(en)) return '';
    var s = en, n = 0;
    TRE.forEach(function (p) { s = s.replace(p[0], function () { n++; return p[1]; }); });
    return n ? s : '';
  };

  /* ---- Markdown-lite ---- */
  function inline(s) {
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g, '$1<i>$2</i>');
    return s;
  }
  RC.md = function (text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n'), out = [], i = 0, inList = null;
    function closeList() { if (inList) { out.push('</' + inList + '>'); inList = null; } }
    while (i < lines.length) {
      var raw = lines[i], line = RC.esc(raw);
      if (/^\s*```/.test(raw)) {
        closeList(); var code = []; i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) { code.push(RC.esc(lines[i])); i++; }
        out.push('<pre><code>' + code.join('\n') + '</code></pre>'); i++; continue;
      }
      if (/^\s*\|.*\|\s*$/.test(raw) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
        closeList(); var rows = [];
        while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) { rows.push(lines[i]); i++; }
        var cells = function (r) { return r.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); }); };
        var head = cells(rows[0]), html = '<div class="tbl"><table><thead><tr>' + head.map(function (c) { return '<th>' + inline(RC.esc(c)) + '</th>'; }).join('') + '</tr></thead><tbody>';
        for (var r = 2; r < rows.length; r++) html += '<tr>' + cells(rows[r]).map(function (c) { return '<td>' + inline(RC.esc(c)) + '</td>'; }).join('') + '</tr>';
        out.push(html + '</tbody></table></div>'); continue;
      }
      var h = /^(#{1,4})\s+(.*)$/.exec(raw);
      if (h) { closeList(); var lv = Math.min(h[1].length + 2, 5); out.push('<h' + lv + '>' + inline(RC.esc(h[2])) + '</h' + lv + '>'); i++; continue; }
      var ul = /^\s*[-*•]\s+(.*)$/.exec(raw), ol = /^\s*(\d+)[.)]\s+(.*)$/.exec(raw);
      if (ul) { if (inList !== 'ul') { closeList(); out.push('<ul>'); inList = 'ul'; } out.push('<li>' + inline(RC.esc(ul[1])) + '</li>'); i++; continue; }
      if (ol) { if (inList !== 'ol') { closeList(); out.push('<ol>'); inList = 'ol'; } out.push('<li>' + inline(RC.esc(ol[2])) + '</li>'); i++; continue; }
      closeList();
      if (!raw.trim()) { i++; continue; }
      out.push('<p>' + inline(line) + '</p>'); i++;
    }
    closeList();
    return out.join('\n');
  };

  /* ---- 1.31.0: цветовые акценты в тексте (только вне тегов; ссылки, код и уже выделенное не трогаются) ----
     единицы и величины (24 В, 400 V, 10 А, 50 Гц), обозначения (-K12, =A1+S2-Q3, X12:3, S50), предупреждения (Внимание, опасно…) */
  var AC_U = /(^|[^\wА-Яа-яЁё.,])(\d+(?:[.,]\d+)?(?:\s?[-…–]\s?\d+(?:[.,]\d+)?)?\s?(?:кВт|kW|кВ|kV|мА|mA|мВ|mV|VAC|VDC|Гц|Hz|Ом|Ω|°C|бар|bar|об\/мин|rpm|мм|mm|мс|ms|В|V|А|A|Вт|W))(?![\wА-Яа-яЁё])/g;
  var AC_D = /(^|[\s(«"'\/,;:])((?:[=+][A-Z0-9]{1,6})*-?[A-Z]{1,3}\d{1,4}(?:[.:\/][A-Z0-9]{1,4})*)(?![\wА-Яа-яЁё])/g;
  var AC_W = /(^|[^\wА-Яа-яЁё])((?:ВНИМАНИЕ|Внимание|внимание|ОПАСНО|Опасно|опасно|Осторожно|осторожно|под напряжением|отключите питание|Отключите питание|обесточ[а-яё]+|Обесточ[а-яё]+|запрещ[а-яё]+|Запрещ[а-яё]+|не включайте|Не включайте|WARNING|DANGER|Warning|Danger))(?![\wА-Яа-яЁё])/g;
  RC.accent = function (html) {
    if (!html || (RC.S && RC.S.settings && RC.S.settings.accents === false)) return html;
    var parts = String(html).split(/(<[^>]+>)/), skip = 0, spans = [], out = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.charAt(0) === '<') {
        var m = /^<(\/?)([a-z0-9]+)/i.exec(p), close = m && m[1], tag = m ? m[2].toLowerCase() : '';
        if (tag === 'span') {
          if (close) { if (spans.pop()) skip--; }
          else { var sk = /class="(?:ac-|pg|tm)/.test(p); spans.push(sk); if (sk) skip++; }
        } else if (/^(a|code|pre|mark|button|select|textarea|script|style|summary|input)$/.test(tag) && !/\/>$/.test(p)) skip += close ? (skip ? -1 : 0) : 1;
        out.push(p); continue;
      }
      if (skip || !p) { out.push(p); continue; }
      p = p.replace(AC_W, '$1<span class="ac-w">$2</span>');
      p = p.replace(AC_U, '$1<span class="ac-u">$2</span>');
      p = p.replace(AC_D, function (all, pre, d) { return /^[A-Z]{1,3}\d{1,4}$/.test(d) && !/^(?:[KSQFXMYHBRTUVPEAGN][A-Z]?\d|[A-Z]{1,2}\d{2,4})/.test(d) ? all : pre + '<span class="ac-d">' + d + '</span>'; });
      out.push(p);
    }
    return out.join('');
  };

  /* ---- Ссылки на страницы: [стр. 76], (стр. 76, 77), «на стр. 76». Проверка по набору допустимых страниц ---- */
  var PGRE = '(?:стр\\.?|страниц[а-я]*|\\bp\\.|\\bpp\\.|\\bpage)\\s*((?:\\d{1,3})(?:\\s*(?:,|;|и|and)\\s*\\d{1,3})*)';
  RC.extractPages = function (text) {
    var set = {}, m, re = new RegExp(PGRE, 'gi');
    while ((m = re.exec(text))) m[1].split(/\s*(?:,|;|и|and)\s*/).forEach(function (n) { if (n) set[+n] = 1; });
    return Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
  };
  RC.linkPages = function (html, allowed, maxPage) {
    return html.replace(new RegExp(PGRE, 'gi'), function (all, nums) {
      var parts = nums.split(/\s*(?:,|;|и|and)\s*/).filter(Boolean);
      return parts.map(function (n) {
        n = +n;
        var inDoc = !maxPage || (n >= 1 && n <= maxPage);
        var ok = inDoc && (!allowed || allowed[n]);
        if (!inDoc) return '<span class="pg bad" title="Такой страницы нет в документе">стр. ' + n + ' ⚠</span>';
        return '<a class="pg' + (ok ? '' : ' unv') + '" data-p="' + n + '"' + (ok ? '' : ' title="Эта страница не входила в переданный ИИ контекст — проверьте вручную"') + '>стр. ' + n + (ok ? '' : ' ⚠') + '</a>';
      }).join(', ');
    });
  };
})(window);
