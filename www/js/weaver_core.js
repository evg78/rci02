/* «Ткач»: поиск по документам обычными словами. Работает на устройстве, без ИИ.
   Что делает: (1) разбирает вопрос («Хочу поменять скорость станка, как это сделать»): убирает служебные слова,
   (2) расширяет слова словарём ткача (разговорные слова → термины русских и английских руководств),
   (3) ищет по страницам нескольких документов (BM25 по основам слов, заголовки и разделы весомее),
   (4) выбирает из страницы самый подходящий фрагмент и подписывает раздел оглавления.
   Результат — указатель на текст документа, а не ответ: показываются только слова из самих документов. */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var W = RC.Weaver = RC.Weaver || {};
  var K1 = 1.2, B = 0.75;

  /* ---------- Слова и основы ---------- */
  function norm(s) { return String(s).toLowerCase().replace(/ё/g, 'е'); }
  // русские слова: отбрасывается одно окончание, затем не больше 6 знаков (скорость/скорости/скоростью → скорос, но «скорое» → скоро);
  // английские: без «s», не больше 6 знаков (lubrication/lubricating → lubric)
  var RU_END = ['ыми', 'ими', 'ого', 'его', 'ому', 'ему', 'ами', 'ями', 'ью', 'ов', 'ев', 'ей', 'ом', 'ем', 'ах', 'ях', 'ия', 'ие', 'ий', 'ые', 'ая', 'яя', 'ое', 'ее', 'ую', 'юю', 'ых', 'их', 'ть', 'ют', 'ут', 'ет', 'ит', 'ат', 'ят', 'ла', 'ли', 'ло', 'ся', 'сь', 'а', 'я', 'о', 'е', 'ы', 'и', 'у', 'ю', 'ь', 'й'];
  function stem(w) {
    if (/^[а-я]+$/.test(w)) {
      if (w.length >= 4) { for (var i = 0; i < RU_END.length; i++) { var e = RU_END[i]; if (w.length - e.length >= 3 && w.slice(-e.length) === e) { w = w.slice(0, -e.length); break; } } }
      if (w === 'уток') w = 'утк';
      else if (w.length >= 6 && /[кц]$/.test(w) && /[оеи][кц]$/.test(w) === false && /о[кц]$/.test(w)) w = w.slice(0, -2) + w.slice(-1);
      else if (/^[а-я]{4,}ок$/.test(w)) w = w.slice(0, -2) + 'к';       // рисунок → рисунк (беглая гласная)
      return w.length > 6 ? w.slice(0, 6) : w;
    }
    if (/^[a-z]+$/.test(w)) { if (w.length > 4 && /s$/.test(w) && !/ss$/.test(w)) w = w.slice(0, -1); return w.length > 6 ? w.slice(0, 6) : w; }
    return w;
  }
  W.stem = stem;
  function words(text) { return (norm(text).match(/[0-9a-zа-я]+/g) || []); }

  // служебные слова вопроса: сами по себе ничего не ищут
  var STOP = {};
  ('как что где когда чем зачем почему какой какая какое какие мне мой моя мое мои хочу хотел хотела хотим надо нужно нужна нужен можно нельзя это этот эта эти тот так там тут здесь ' +
   'сделать делать сделаю делает находится находятся расположен расположена расположены есть быть будет если чтобы для при про или его ее их она они мы вы ли ' +
   'станок станка станке станку станком станки машина машины машине машину ткацкий ткацкого ' +
   'и в во на не но по с со к у о об от до из за над под без через между как-то подскажите подскажи скажите скажи пожалуйста помогите помоги нужно ' +
   'the a an of to in on is are how do i can what where when which').split(/\s+/).forEach(function (w) { STOP[w] = 1; });

  /* ---------- Словарь ткача ----------
     t — признак в вопросе (регулярное выражение по основам слов); ru — слова русских документов; en — слова английских документов.
     Всё это только подсказки для поиска: слова добавляются с меньшим весом, чем слова самого вопроса. */
  var GLOSS = [
    { t: /скорост|оборот|быстре|медленн|разгон|ускор|замедл/, ru: 'скорость желаемая скорость частота', en: 'speed rpm increase decrease' },
    { t: /маслонасос|масляны.{0,3}насос|насос.{0,12}масл|масл.{0,12}насос|насос/, ru: 'насос циркуляции масла смазка масло', en: 'oil pump lubrication central lubrication pump oil circulation' },
    { t: /смазк|смазат|масл/, ru: 'смазка цикл смазки масло', en: 'lubrication lubricating oil central lubrication' },
    { t: /воздух|пневм|сжат|продув|давлен/, ru: 'воздух пневматический давление продувка продувочный клапан', en: 'air pneumatic pressure compressed air blowing valve' },
    { t: /клапан|электроклапан|соленоид/, ru: 'клапан продувочный клапан', en: 'valve' },
    { weak: 1, t: /включ|запуст|запуск|пуск|стартов|старт(?![а-яa-z0-9])|завест|заводит/, ru: 'включение запуск пуск пуск станка включить запуск двигателя непрерывное движение', en: 'start switch on activate starting the machine main motor continuous forward motion' },
    { weak: 1, t: /выключ|останов|остановк|стоп|заглуш|отключ/, ru: 'выключение останов остановка отключение выключить экстренная остановка программируемая остановка остановка двигателя', en: 'stop switch off deactivate emergency stop programmed stop' },
    { weak: 1, t: /поменя|изменит|измени|установит|устанавл|задат|задай|настро|регулир|подстро|выстав|введит|ввод/, ru: 'изменить установить задать настройка ввод', en: 'change set adjust setting configure edit enter' },
    { weak: 1, t: /сброс|обнул|сбрас/, ru: 'сброс обнуление сбросить', en: 'reset clear' },
    { t: /ошибк|авари|неисправ|сообщен|не работ|не включ|горит красн|сломал/, ru: 'ошибка сообщение неисправность авария', en: 'error fault alarm message notification' },
    { t: /уток|уточн|утк/, ru: 'уток уточная нить уточный', en: 'weft pick yarn' },
    { t: /обрыв.{0,10}нит|оборвал/, ru: 'обрыв нити обрыв утка обрыв основы', en: 'yarn break broken thread' },
    { t: /основ|навой|навоя|навои/, ru: 'основа навой навойный', en: 'warp beam beamstand let-off' },
    { t: /ремиз|рам[аыуе]|зев/, ru: 'ремиза рама ремизная зев', en: 'frame shed heald' },
    { t: /рапир|гребен|гребн/, ru: 'рапира рапиры гребень', en: 'rapier rapiers' },
    { t: /ворс|ворсов|пиле/, ru: 'ворс ворсовая нить ворсоподача', en: 'pile' },
    { t: /ковер|ковр|ткан|полотн|материал/, ru: 'ткань полотно ковер', en: 'fabric carpet cloth' },
    { t: /плотност|густот|пики|пик(?![а-яa-z0-9])|утков.{0,6}на/, ru: 'плотность по утку плотность утка', en: 'pick density picks per' },
    { t: /рисун|заказ|программ|задани|артикул/, ru: 'рисунок заказ программа ткачества задание', en: 'weaving schedule pattern order design' },
    { t: /счетчик|счет(?![а-яa-z0-9])|метр|длин|сколько.{0,12}сотк/, ru: 'счетчик длина метры', en: 'counter length meters' },
    { t: /ручн|маховик|толчок|подвиг|проворач|прокрут/, ru: 'ручной ход толчок движение вперед движение назад маховик', en: 'handmotion inching jog manual control' },
    { t: /вперед|назад|реверс|обратн/, ru: 'вперед назад реверс', en: 'forward reverse backward' },
    { t: /разоискан|поиск.{0,8}уто|поиск.{0,8}утк|пикфайнд/, ru: 'поиск утка разоискание', en: 'pickfinding' },
    { t: /нож|обрез|ножниц|резк/, ru: 'нож ножницы уточные ножницы', en: 'knife scissors cutter' },
    { t: /датчик|сенсор|фотоэлемент/, ru: 'датчик', en: 'sensor detector' },
    { t: /кромк|кромоч/, ru: 'кромка кромочный', en: 'selvedge edge' },
    { t: /жаккард/, ru: 'жаккард жаккардовая машина', en: 'jacquard' },
    { t: /накопител|питател|фидер|податчик/, ru: 'накопитель питатель уточный накопитель', en: 'feeder accumulator yarn store' },
    { t: /тормоз/, ru: 'тормоз тормозной', en: 'brake' },
    { t: /двигател|мотор/, ru: 'двигатель главный двигатель', en: 'motor main motor' },
    { t: /терминал|экран|дисплей|панел|меню|кнопк|вкладк|окно|страниц/, ru: 'терминал экран кнопка вкладка', en: 'screen button tab menu terminal hmi' },
    { t: /парол|доступ|вход.{0,8}систем|логин|уровен.{0,6}доступ|оператор.{0,10}ввод/, ru: 'пароль доступ уровень доступа оператор', en: 'password access level user login operator' },
    { t: /язык|русск|английск/, ru: 'язык', en: 'language' },
    { t: /врем[яеи]|дат[аыу]|часы|смен[аыуе]/, ru: 'время дата смена', en: 'time date shift clock' },
    { t: /чистк|почист|очист|пыль|убрат|продуват/, ru: 'чистка очистка пыль', en: 'cleaning clean dust' },
    { t: /обслужив|техобслуж|регламент|профилакт/, ru: 'обслуживание техническое обслуживание', en: 'maintenance service' },
    { t: /заправ|заправк|протян|пропуст|нитк/, ru: 'заправка нити', en: 'threading thread' },
    { t: /безопасн|охран|блокир|травм|опасн|предупрежд|электрик.{0,6}не/, ru: 'безопасность блокировка защита', en: 'safety lockout lock-out tagout protection warning' },
    { t: /питани|напряжен|электричеств/, ru: 'питание напряжение главный выключатель', en: 'power supply voltage main switch' },
    { t: /выключател|рубильн/, ru: 'главный выключатель', en: 'main switch' },
    { t: /вентилятор|охлажд|температур|жара|греет|перегрев/, ru: 'вентилятор охлаждение температура', en: 'fan cooling temperature' },
    { t: /освещен|лампа|свет(?![а-яa-z0-9])|подсветк/, ru: 'освещение лампа', en: 'light lamp lighting' },
    { t: /производительн|кпд|эффективн|простой|остановк.{0,8}причин|статистик|отчет|отчёт/, ru: 'производительность простой причина остановки статистика', en: 'production efficiency stop reason statistics report monitoring' },
    { t: /тест|провер|диагност/, ru: 'проверка тест диагностика', en: 'test check diagnostics' },
    { t: /соедин|подключ|сеть|интернет|связь|wifi|wi-fi/, ru: 'соединение подключение сеть связь', en: 'connection network internet' },
    { t: /сохран|запомн|записат|копир|флешк|usb|загруз|файл/, ru: 'сохранить файл загрузка', en: 'save file load usb copy' },
    { t: /смен[а-я]{0,5}\s*(рисун|артикул|заказ)|нов[а-я]{2,4}\s*(рисун|артикул)|выбрат[а-я]{0,3}\s*рисун|загрузит[а-я]{0,3}\s*рисун/, ru: 'выбор рисунка рисунок', en: 'activate a weaving schedule select pattern' },
    { t: /положен|позици|угол|фаз/, ru: 'положение станка положение угол фаза', en: 'position angle phase' },
    { t: /таймер|задержк|интервал|период/, ru: 'время задержка интервал', en: 'timer delay interval period' }
  ];
  W.GLOSS = GLOSS;
  W.trCache = {};   // нормализованный вопрос → {kw:[…], en:'…'} (перевод вопроса ИИ)
  W.normQ = function (q) { return norm(q).trim(); };

  // → {slots:[{label, v:[{s:основа, w:вес}]}], terms:[слова для подсветки], intent:'how'|'where'|'what'}
  W.parseQuestion = function (q) {
    var low = norm(q), intent = /^\s*(где|в каком|в каком месте|откуда)(?![а-я])|(^|[^а-я])где(?![а-я]).{0,40}(наход|располож)/.test(low) ? 'where' : /^\s*(как|каким образом|что.{0,10}делать|хочу|нужно|надо|можно ли|подскажите как)/.test(low) || /(^|[^а-я])как(?![а-я])/.test(low) ? 'how' : 'what';
    var raw = words(q).filter(function (w) { return !STOP[w] && (w.length > 1 || /\d/.test(w)); });
    var slots = [], seen = {}, terms = [];
    raw.forEach(function (w) {
      var s = stem(w); if (seen[s]) return; seen[s] = 1; terms.push(w);
      slots.push({ label: w, v: [{ s: s, w: 1 }], base: true });
    });
    // составные слова: маслонасос → масло + насос
    raw.forEach(function (w) {
      if (/маслонасос/.test(w)) { addSlotWords(slots, 'насос циркуляции масла смазка', 0.8, 'маслонасос'); }
    });
    var used = [];
    GLOSS.concat(W.DICT || []).forEach(function (gl) {
      if (!gl.t.test(low)) return;
      used.push(gl);
      var vs = [];
      words(gl.ru).concat(words(gl.en)).forEach(function (w) { if (!STOP[w]) vs.push({ s: stem(w), w: gl.weak ? 0.3 : 0.55, t: w }); });
      // расширение привязывается к «слоту» слова, которое его вызвало, чтобы одно понятие не набирало баллы несколько раз
      var host = null;
      slots.forEach(function (sl) { if (!host && gl.t.test(sl.label)) host = sl; });
      if (host) { vs.forEach(function (v) { if (!host.v.some(function (x) { return x.s === v.s; })) host.v.push(v); }); if (gl.weak) host.weak = true; }
      else slots.push({ label: '≈' + gl.ru.split(' ')[0], v: vs, ext: true, weak: !!gl.weak });
    });
    // перевод вопроса на английский (ИИ, кэш W.trCache): каждое понятие — отдельная «ячейка»; общие слова сливаются с уже найденными
    var trc = W.trCache && W.trCache[low.trim()];
    if (trc && trc.kw) trc.kw.forEach(function (k) {
      var vs = [], st = {};
      words(k).forEach(function (w) { if (!STOP[w] && w.length > 1) { var sx = stem(w); if (!st[sx]) { st[sx] = 1; vs.push({ s: sx, w: 0.7, t: w }); } } });
      if (!vs.length) return;
      var host = null;
      slots.forEach(function (sl) { if (!host && sl.ext && sl.v.some(function (x) { return st[x.s]; })) host = sl; });
      if (host) vs.forEach(function (v) { if (!host.v.some(function (x) { return x.s === v.s; })) host.v.push(v); });
      else slots.push({ label: '🌐' + vs[0].t, v: vs, ext: true, tr: true });
    });
    // глаголы в неопределённой форме («сменить», «почистить») в документах почти не встречаются — документ пишет «смена», «чистка»; они слабее существительных
    slots.forEach(function (sl) { if (sl.base && /^[а-я]{4,}(ть|ться|ти|чь|ите|айте)$/.test(sl.label)) sl.weak = true; });
    if (slots.length && slots.every(function (sl) { return sl.weak; })) slots.forEach(function (sl) { sl.weak = false; sl.v.forEach(function (v) { if (v.w < 0.55) v.w = 0.55; }); });
    var errIntent = /ошибк|авари|неисправ|сообщен|код(?![а-яa-z0-9])|коды|горит|мигает|не работает|не запускается|не включается|сломал|error|alarm|fault/.test(low) || /\b\d{3,4}\b/.test(low);
    return { slots: slots, terms: terms, intent: intent, low: low, errIntent: errIntent, hasTr: !!(trc && trc.kw) };
  };
  function addSlotWords(slots, text, w, label) {
    var vs = words(text).map(function (x) { return { s: stem(x), w: w, t: x }; });
    slots.push({ label: '≈' + label, v: vs, ext: true });
  }

  /* ---------- Индекс документа ---------- */
  function flatToc(items, path, out) {
    (items || []).forEach(function (it) {
      var t = String(it.t || '').replace(/\s+/g, ' ').trim();
      var p2 = t ? path.concat([t]) : path;
      if (it.p && t && !/^word bookmarks$/i.test(t) && !/^(ole_link|tw4win|_toc|_ref)/i.test(t)) out.push({ p: it.p, path: p2 });
      if (it.c) flatToc(it.c, p2, out);
    });
    return out;
  }
  var ERRPART = /ошибк|сообщени[яй] об|error message|fault|alarm|неисправн/i;
  var PARTRE = /^(часть|part|chapter|глава|раздел|section)\s*\d+\b/i;
  var STEP = /^\s*(\d{1,2}[.)]\s+\S|[-•–*]\s+\S)/;

  function ntext(l) { return l.replace(/\d+/g, '#'); }
  // строки страницы без колонтитулов (строки, повторяющиеся на многих страницах, цифры не в счёт)
  function cleanDoc(pages) {
    var cnt = {}, N = pages.length, lim = Math.max(4, Math.floor(N * 0.25));
    pages.forEach(function (pg) {
      var seen = {};
      String(pg.text || '').split('\n').forEach(function (l) { l = ntext(l.trim()); if (l && !seen[l]) { seen[l] = 1; cnt[l] = (cnt[l] || 0) + 1; } });
    });
    return pages.map(function (pg) {
      return String(pg.text || '').split('\n').map(function (l) { return l.trim(); }).filter(function (l) {
        if (!l) return false; var n = ntext(l);
        if (cnt[n] >= lim && l.length < 140) return false;
        return !/^[#\d\/:.\s-]+$/.test(n) || l.length > 12;
      });
    });
  }
  // «Части» руководства по разделительным страницам («ЧАСТЬ 3 / СООБЩЕНИЯ ОБ ОШИБКАХ») и их признак «сообщения об ошибках»
  function findParts(clean, pages) {
    var parts = [];
    clean.forEach(function (ls, i) {
      if (ls.length >= 1 && ls.length <= 4 && PARTRE.test(ls[0]) && ls.join(' ').length < 110) parts.push({ p: pages[i].n, name: ls.join(' ').replace(/\s+/g, ' '), err: ERRPART.test(ls.join(' ')) });
    });
    return parts;
  }

  function build(Sx) {
    if (Sx._wv) return Sx._wv;
    var pages = Sx.index.pages, N = pages.length, inv = {}, lens = [], total = 0;
    var clean = cleanDoc(pages), flat = flatToc(Sx.index.toc, [], []), parts = findParts(clean, pages);
    var sec = [], steps = [], head = [], isErr = [], dots = [];
    pages.forEach(function (pg, i) {
      var part = null, tocE = null, j;
      for (j = 0; j < parts.length; j++) if (parts[j].p <= pg.n) part = parts[j];
      for (j = 0; j < flat.length; j++) if (flat[j].p <= pg.n && (!tocE || flat[j].p >= tocE.p)) tocE = flat[j];
      var path = [];
      if (part) path.push(part.name);
      if (tocE && (!part || tocE.p > part.p)) path = path.concat(tocE.path.slice(part && tocE.path[0] === part.name ? 1 : 0));
      sec[i] = path;
      isErr[i] = !!(part && part.err) || (tocE && (!part || tocE.p > part.p) && ERRPART.test(tocE.path.join(' ')) ? true : false);
      var ls = clean[i], hl = [];
      for (j = 0; j < ls.length && hl.length < 2; j++) { if (ls[j].length <= 110 && /[A-Za-zА-Яа-я]{3}/.test(ls[j]) && !/^[=\-_.\s]+$/.test(ls[j])) hl.push(ls[j]); }
      head[i] = hl.join(' ');
      var htext = (pg.title || '') + ' ' + head[i] + ' ' + path.slice(-2).join(' ');
      var toks = words(ls.join(' ')).map(stem), ht = words(htext).map(stem), tf = {};
      toks.forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
      ht.forEach(function (t) { tf[t] = (tf[t] || 0) + 3; });
      var len = toks.length + ht.length * 3; lens[i] = len; total += len;
      Object.keys(tf).forEach(function (t) { (inv[t] || (inv[t] = [])).push([i, tf[t]]); });
      var n = 0; ls.forEach(function (l) { if (STEP.test(l)) n++; }); steps[i] = n;
      dots[i] = (String(pg.text || '').match(/\.{5,}/g) || []).length;
    });
    return (Sx._wv = { inv: inv, lens: lens, avg: total / Math.max(1, N), N: N, sec: sec, steps: steps, head: head, isErr: isErr, dots: dots, clean: clean, parts: parts });
  }
  W.build = build;
  function idf(df, N) { return Math.log(1 + (N - df + 0.5) / (df + 0.5)); }

  // страницы одного документа: [{i, n, score, cov}]
  function scoreDoc(Sx, pq) {
    var ix = build(Sx), sc = {}, cov = {}, covBase = {}, covStrong = {};
    var nb = pq.slots.filter(function (s) { return s.base && !s.weak; }).length;
    pq.slots.forEach(function (sl) {
      var best = {};
      sl.v.forEach(function (v) {
        var post = ix.inv[v.s]; if (!post) return;
        var wi = idf(post.length, ix.N);
        post.forEach(function (pr) {
          var tf = pr[1], dl = ix.lens[pr[0]];
          var s = wi * (tf * (K1 + 1)) / (tf + K1 * (1 - B + B * dl / ix.avg)) * v.w;
          if (!best[pr[0]] || s > best[pr[0]]) best[pr[0]] = s;
        });
      });
      Object.keys(best).forEach(function (p) {
        sc[p] = (sc[p] || 0) + best[p] * (sl.ext ? 0.8 : 1) * (sl.weak ? 0.5 : 1);
        cov[p] = (cov[p] || 0) + (sl.weak ? 0.4 : 1);
        if (sl.base && !sl.weak) covBase[p] = (covBase[p] || 0) + 1;
      });
    });
    var nslots = pq.slots.reduce(function (a, sl) { return a + (sl.weak ? 0.4 : 1); }, 0) || 1, out = [];
    Object.keys(sc).forEach(function (p) {
      var i = +p, pg = Sx.index.pages[i], s = sc[p];
      s *= 0.5 + 1.0 * (cov[p] / nslots);                         // охват слов вопроса
      if (nb > 1 && covBase[p] === nb) s *= 1.3;                   // все существенные слова вопроса есть на странице
      if (pq.intent === 'how' && ix.steps[i] >= 3) s *= 1.1;       // вопрос «как» — ближе страницы с пошаговым текстом
      if (pq.intent === 'where' && /располож|находит|установлен|located|installed|situated/i.test(pg.text || '')) s *= 1.08;
      if (ix.isErr[i] && !pq.errIntent) s *= 0.4;                  // раздел «Сообщения об ошибках» — не для вопросов «как сделать»
      if (ix.dots[i] > 6) s *= 0.3;                                // оглавление
      if ((pg.text || '').length < 60) s *= 0.4;
      out.push({ i: i, n: pg.n, score: s, cov: cov[p], base: covBase[p] || 0, nb: nb });
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out;
  }

  // лучший фрагмент страницы: окно из нескольких строк с наибольшим числом слов вопроса
  function passage(Sx, pageIdx, pq) {
    var ix = build(Sx), lines = ix.clean[pageIdx];
    var stems = {}; pq.slots.forEach(function (sl, si) { sl.v.forEach(function (v) { if (!stems[v.s] || stems[v.s].w < v.w) stems[v.s] = { w: v.w, si: si }; }); });
    var lineHits = lines.map(function (l) { var hs = {}, sc = 0; words(l).forEach(function (w) { var st = stems[stem(w)]; if (st && !hs[st.si]) { hs[st.si] = 1; sc += st.w; } }); return sc; });
    var WIN = 7, best = -1, bi = 0, i, j;
    for (i = 0; i < lines.length; i++) {
      var s = 0;
      for (j = i; j < Math.min(lines.length, i + WIN); j++) s += lineHits[j] * (1 - (j - i) * 0.06);
      if (s > best) { best = s; bi = i; }
    }
    if (best <= 0) return { text: lines.slice(0, 4).join('\n').slice(0, 360), ok: false };
    var a = Math.max(0, bi - 1), out = [], len = 0;
    for (var k = a; k < lines.length && out.length < 10; k++) { if (len + lines[k].length > 560) break; out.push(lines[k]); len += lines[k].length + 1; }
    return { text: out.join('\n'), ok: true, from: a };
  }
  W.passage = passage;

  /* ---------- Поиск по набору документов ----------
     docs: [{doc, Sx}] → {pq, hits:[{doc, page, score, section, passage}], perDoc:{id:{n,top}}} */
  W.search = function (docs, q, opts) {
    opts = opts || {};
    var pq = W.parseQuestion(q), all = [], tot = pq.slots.reduce(function (a, sl) { return a + (sl.weak ? 0.4 : 1); }, 0) || 1;
    if (!pq.slots.length) return { pq: pq, hits: [], perDoc: {} };
    var perDoc = {};
    docs.forEach(function (x) {
      var arr = scoreDoc(x.Sx, pq), top = arr.length ? arr[0].score : 0;
      perDoc[x.doc.id] = { n: arr.length, top: top };
      arr.slice(0, opts.perDoc || 12).forEach(function (r) { all.push({ doc: x.doc, Sx: x.Sx, i: r.i, n: r.n, raw: r.score, cov: r.cov, base: r.base, nb: r.nb }); });
    });
    // оценки разных документов сравниваются по доле от лучшего результата среди всех
    var gmax = 0; all.forEach(function (h) { if (h.raw > gmax) gmax = h.raw; });
    all.forEach(function (h) { h.score = gmax ? h.raw / gmax : 0; });
    all.sort(function (a, b) { return b.score - a.score; });
    // каждому документу — место: сначала по лучшей(им) странице(ам) каждого документа, затем остальные по общей оценке
    var minS = opts.min || 0.32, spread = opts.spread == null ? 2 : opts.spread, out = [], used = {}, cnt = {}, lim = opts.limit || 40;
    all.forEach(function (h, k) { cnt[h.doc.id] = cnt[h.doc.id] || 0; if (cnt[h.doc.id] < spread && h.score >= Math.max(0.25, minS * 0.8)) { cnt[h.doc.id]++; used[k] = 1; out.push(h); } });
    all.forEach(function (h, k) { if (!used[k] && out.length < lim && (h.score >= minS || out.length < 3)) { used[k] = 1; out.push(h); } });
    out.sort(function (a, b) { return b.score - a.score; });
    out.forEach(function (h) {
      var ix = build(h.Sx), pg = h.Sx.index.pages[h.i];
      h.page = h.n; h.title = pg.title || ix.head[h.i] || ''; h.section = ix.sec[h.i] || []; h.err = !!ix.isErr[h.i]; h.passage = passage(h.Sx, h.i, pq);
      h.sure = pq.hasTr ? h.cov >= tot * 0.75 : (h.nb ? h.base >= h.nb : h.cov >= 1);   // при переводе вопроса русское слово без английского аналога не мешает: достаточно ~3/4 понятий
    });
    return { pq: pq, hits: out, perDoc: perDoc };
  };

  // страницы одного документа для запроса к ИИ: сначала закреплённые (pin), затем лучшие по поиску «Ткача»
  W.pagesFor = function (Sx, q, n, pin) {
    var out = (pin || []).slice(0, n), pq = W.parseQuestion(q);
    if (pq.slots.length) scoreDoc(Sx, pq).slice(0, n + 2).forEach(function (r) { if (out.length < n + 2 && out.indexOf(r.n) < 0) out.push(r.n); });
    return out;
  };

  // дополнительные слова поиска (русские и английские термины из словаря) — для ИИ-поиска страниц
  W.keywords = function (q) {
    var pq = W.parseQuestion(q), out = [];
    pq.slots.forEach(function (sl) { if (sl.ext || sl.v.length > 1) sl.v.forEach(function (v) { if (v.t && v.w >= 0.5 && !sl.weak && out.indexOf(v.t) < 0) out.push(v.t); }); });
    return out.slice(0, 40).join(' ');
  };

  // Правила режима «Ткач» для ИИ (добавляются к системной инструкции беседы «Ткач»)
  W.RULES = [
    'РЕЖИМ «ТКАЧ». Вопрос задаёт ткач-оператор станка простыми словами (например: «как поменять скорость», «включить маслонасос», «где клапан воздуха»). Отвечай как опытный наставник: коротко, по-русски, по шагам. Переданные документы — руководства по терминалу и по эксплуатации станка, а не электросхемы: правила для электросхем здесь не применяются.',
    'Т1. Начни с одной фразы-ответа. Затем блок «Что делать»: нумерованные шаги в порядке выполнения — какой экран открыть, какую кнопку или переключатель нажать, какое значение ввести. Названия экранов, кнопок и переключателей приводи как в документе (если документ английский — в скобках русский перевод).',
    'Т2. Вопрос «где находится…»: укажи, где это описано (документ, раздел, страница) и, если в тексте сказано, где это на станке или на экране. Если расположение в переданных страницах не указано — прямо скажи об этом и не угадывай.',
    'Т3. Разделяй: «написано в документе» (со ссылкой на страницу) и «общая практика / предположение» (пометь «не из документа», держи коротко). Значения параметров, диапазоны и названия не выдумывай.',
    'Т4. Документы относятся к разным терминалам и версиям (CRX HMI, CRP/RCi/RCe, RCE+ HMI, RCE2+). Если шаги отличаются, приведи варианты отдельно с указанием документа; не смешивай экраны разных терминалов. Если непонятно, какой терминал у пользователя, ответь по найденному и в конце коротко спроси, какой терминал на станке.',
    'Т5. Если для действия нужен ключ, пароль, уровень доступа, остановка станка или другая роль (электрик, механик) — так и скажи. Работы с электрооборудованием, ремонт и разборку не расписывай — направляй к электрику или механику, указав страницу документа.',
    'Т6. Перед действиями у движущихся частей, чисткой, регулировкой и заменой напомни одной строкой: остановить станок и заблокировать его так, как требует руководство.',
    'Т7. Документы могут быть на английском. Ответ всегда по-русски, грамотно и точно: переводи нужные фрагменты по смыслу и полностью (шаги, предупреждения, значения, единицы, коды — без изменений), не пересказывай свободно. Названия экранов, кнопок и пунктов меню давай по-русски и в скобках оригинал на английском («Экран скорости (Speed screen)»), чтобы ткач нашёл их на терминале. Если не уверен в переводе термина — оставь английский термин в скобках и скажи об этом.',
    'Т8. Если переданные страницы не содержат ответа, скажи об этом прямо и предложи, что уточнить (какой терминал, какой экран, какое сообщение на экране). Коды ошибок называй с номером.'
  ].join('\n');

  // подсветка слов вопроса в тексте (безопасный HTML)
  W.highlight = function (text, pq) {
    var stems = {}; pq.slots.forEach(function (sl) { sl.v.forEach(function (v) { if (v.w >= 0.9) stems[v.s] = 1; }); });
    var esc = RC.esc || function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    return String(text).split(/([0-9A-Za-zА-Яа-яЁё]+)/).map(function (part) {
      return /^[0-9A-Za-zА-Яа-яЁё]+$/.test(part) && stems[stem(norm(part))] ? '<mark>' + esc(part) + '</mark>' : esc(part);
    }).join('');
  };
})(window);
