/* «📣 Случаи» (1.29.0): поиск похожих неполадок в истории Telegram-канала бригады.
   Данные: DATA() (js/data/tg_data.js, собирается из экспорта Telegram Desktop), миниатюры фото — tg/p<id>.jpg,
   перцептивные хэши фото — RC.TGHASH (js/data/tg_hash.js).
   Поиск на телефоне: нормализация (рус/узб, латиница→кириллица), простое снятие окончаний, синонимы, нечёткое совпадение
   по триграммам (опечатки), BM25 по сообщениям → сумма по «случаям» (сессиям переписки). По фото: похожие снимки по хэшу
   (без интернета) + текст с фото (OCR) + по желанию описание снимка ИИ. ИИ по найденным случаям — по кнопке. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc;
  var T = RC.TG = {};
  var ST = T.state = { q: '', solved: false, res: null, open: -1, busy: '', err: '', photo: null, ai: null, aiBusy: false, shown: 20, focus: 0 };

  /* ---------- нормализация ---------- */
  var LAT2CYR = [['sh', 'ш'], ['ch', 'ч'], ['ya', 'я'], ['yo', 'ё'], ['yu', 'ю'], ["o'", 'у'], ['oʻ', 'у'], ["g'", 'г'], ['gʻ', 'г'], ['ts', 'ц'], ['kh', 'х'],
    ['a', 'а'], ['b', 'б'], ['v', 'в'], ['g', 'г'], ['d', 'д'], ['e', 'е'], ['z', 'з'], ['i', 'и'], ['j', 'ж'], ['k', 'к'], ['l', 'л'], ['m', 'м'], ['n', 'н'],
    ['o', 'о'], ['p', 'п'], ['r', 'р'], ['s', 'с'], ['t', 'т'], ['u', 'у'], ['f', 'ф'], ['x', 'х'], ['h', 'х'], ['q', 'к'], ['c', 'к'], ['y', 'й'], ['w', 'в']];
  function translit(w) {
    var out = '', i = 0;
    while (i < w.length) {
      var hit = false;
      for (var k = 0; k < LAT2CYR.length; k++) { var p = LAT2CYR[k][0]; if (w.substr(i, p.length) === p) { out += LAT2CYR[k][1]; i += p.length; hit = true; break; } }
      if (!hit) { out += w.charAt(i); i++; }
    }
    return out;
  }
  // окончания русского и узбекского (кириллица) — снимаются, если остаётся ≥ 4 букв
  var ENDS = ['ларини', 'ларни', 'лари', 'ларга', 'ларда', 'лардан', 'ами', 'ями', 'ого', 'его', 'ому', 'ему', 'ыми', 'ими', 'ией', 'ией', 'ться', 'тся', 'ется', 'ется', 'ешь', 'ишь', 'ает', 'яет', 'ует', 'ют', 'ят', 'ала', 'ила', 'али', 'или', 'ало', 'ило',
    'ние', 'ния', 'нию', 'нии', 'ой', 'ей', 'ий', 'ый', 'ая', 'яя', 'ое', 'ее', 'ые', 'ие', 'ую', 'юю', 'ом', 'ем', 'ах', 'ях', 'ам', 'ям', 'ов', 'ев', 'ни', 'ни', 'да', 'дан', 'га', 'ни', 'ми', 'ди', 'ти', 'ган', 'ган',
    'а', 'я', 'о', 'е', 'ы', 'и', 'у', 'ю', 'ь', 'й'];
  ENDS.sort(function (a, b) { return b.length - a.length; });
  function stem(w) {
    if (w.length <= 4 || /\d/.test(w)) return w;
    for (var i = 0; i < ENDS.length; i++) { var e = ENDS[i]; if (w.length - e.length >= 4 && w.slice(-e.length) === e) return w.slice(0, -e.length); }
    return w;
  }
  // синонимы (основы после stem): первая — каноническая
  var SYN = [
    ['пускател', 'пускатил', 'контактор', 'контактр', 'пускач', 'магнитн пускател'],
    ['двигател', 'мотор', 'матор', 'движок', 'двигат', 'дигател'],
    ['инвертор', 'инвертр', 'преобразовател', 'частотник', 'частотн', 'инвертер', 'драйв'],
    ['датчик', 'датчег', 'сенсор', 'датчк', 'дачик'],
    ['ошибк', 'ошибка', 'ошиб', 'ошыбк', 'хато', 'еррор', 'авари', 'error'],
    ['не работ', 'ишламаяпт', 'ишламайд', 'ишламад', 'не запуск', 'не включ', 'не крут', 'сломал', 'неисправн', 'не исправ'],
    ['кнопк', 'кнопка', 'тугма'],
    ['предохранител', 'предохранит', 'плавк', 'фьюз', 'сакловч'],
    ['плат', 'плата', 'платы', 'карт', 'платал'],
    ['кабел', 'кабель', 'провод', 'сим', 'шнур'],
    ['автомат', 'автом', 'выключател'],
    ['энкодер', 'енкодер', 'энкодр', 'энкодери'],
    ['монитор', 'терминал', 'экран', 'дисплей', 'табл', 'манитор'],
    ['замыкани', 'замыкан', 'кз', 'короткое', 'кароткий'],
    ['обрыв', 'обрыв', 'узилган', 'оборвал', 'порвал'],
    ['перегрев', 'кизиган', 'кизиб', 'греет', 'нагрев', 'горяч'],
    ['вентилятор', 'вентилятр', 'кулер'],
    ['напряжени', 'вольт', 'кучланиш', 'фаз'],
    ['рапир', 'рапира'],
    ['ремиз', 'ремиск', 'ремизк'],
    ['жаккард', 'жакард', 'жуккард', 'жуд'],
    ['реле', 'рел'],
    ['замен', 'поменя', 'алмаштир', 'замени', 'менял', 'паменя', 'памени'],
    ['устран', 'исправ', 'почини', 'отремонт', 'ремонт', 'тузат', 'сделал']
  ];
  var SYNMAP = {};
  SYN.forEach(function (gp) { gp.forEach(function (w) { if (w.indexOf(' ') < 0) SYNMAP[w] = gp[0]; }); }); // 1.61.0: «не запуск» и т. п. не превращают каждое «не» в «не работ»
  var STOP = { 'и': 1, 'в': 1, 'на': 1, 'не': 0, 'с': 1, 'по': 1, 'к': 1, 'у': 1, 'от': 1, 'за': 1, 'из': 1, 'до': 1, 'что': 1, 'это': 1, 'как': 1, 'так': 1, 'он': 1, 'она': 1, 'они': 1, 'мы': 1, 'вы': 1, 'я': 1, 'ты': 1, 'там': 1, 'тут': 1, 'есть': 1, 'был': 1, 'была': 1, 'было': 1, 'уже': 1, 'еще': 1, 'ещё': 1, 'да': 1, 'нет': 1, 'а': 1, 'но': 1, 'или': 1, 'же': 1, 'бу': 1, 'шу': 1, 'ва': 1, 'хам': 1, 'хем': 1, 'энди': 1, 'ок': 1, 'щас': 1, 'сейчас': 1, 'надо': 1, 'нада': 1, 'кто': 1, 'где': 1, 'когда': 1, 'почему': 1, 'какой': 1, 'какая': 1 };
  // 1.61.0: слова-связки из длинных вопросов («как ты знаешь», «я хочу чтобы ты нашёл», «может не быть») — не признак неполадки
  var FILL = ['знаеш', 'знаю', 'хочу', 'хотел', 'нашел', 'найди', 'найт', 'смотр', 'смотре', 'посмотр', 'может', 'можеш', 'быть', 'бы', 'то', 'его', 'ее', 'их', 'им', 'мне', 'меня', 'тебя', 'тебе', 'имее', 'котор', 'желательн', 'откуд', 'куда', 'сюда', 'туда', 'почем', 'зачем', 'чтобы', 'што', 'шо', 'вот', 'тоже', 'также', 'просто', 'очень', 'всё', 'все', 'весь', 'этот', 'эта', 'эти', 'того', 'тот', 'там', 'сам', 'сама', 'само', 'свой', 'наш', 'ваш', 'пожалуйст', 'спасиб', 'привет', 'ладн', 'хорош', 'давай', 'давайт', 'скаж', 'скажи', 'подскаж', 'объясн', 'расскаж', 'напиш', 'помог', 'помоги', 'нужн', 'надо', 'будет', 'будем', 'был', 'были', 'есть', 'нет', 'да', 'кстати', 'вообщ', 'например', 'какой', 'какие', 'какая', 'какое', 'как', 'так', 'когда', 'сегодн', 'завтр', 'вчер', 'сейчас', 'щас', 'потом', 'опять', 'снова', 'ещё', 'еще', 'уже', 'обознача', 'схем', 'фото', 'пример'];
  var FILLMAP = {}; FILL.forEach(function (w) { FILLMAP[w] = 1; });
  T.isFill = function (t) { return !!FILLMAP[t]; };
  function canon(w) {
    if (SYNMAP[w]) return SYNMAP[w];
    for (var L = Math.min(w.length, 13); L >= 4; L--) { var p = w.slice(0, L); if (SYNMAP[p]) return SYNMAP[p]; }
    return w;
  }
  // токены: обозначения (K75, M26, 24v) как есть; слова — нижний регистр, ё→е, латиница → кириллица, снятие окончаний, синонимы
  function tokens(text, keepStop) {
    var s = String(text || '').toLowerCase().replace(/ё/g, 'е').replace(/[ʻʼ’`']/g, "'");
    var raw = s.match(/[a-zа-яўқғҳ0-9']+/gi) || [], out = [];
    for (var i = 0; i < raw.length; i++) {
      var w = raw[i].replace(/^'+|'+$/g, '');
      if (!w) continue;
      if (/^\d+$/.test(w)) { if (w.length <= 5) out.push('#' + w); continue; }
      if (/^[a-z]{1,3}\d{1,4}[a-z]?$/.test(w)) { out.push(w); continue; } // обозначение латиницей
      if (/[a-z]/.test(w)) w = translit(w.replace(/'/g, "'"));
      w = w.replace(/'/g, '').replace(/ў/g, 'у').replace(/қ/g, 'к').replace(/ғ/g, 'г').replace(/ҳ/g, 'х');
      if (/^[а-я]{1,3}\d{1,4}[а-я]?$/.test(w)) { out.push(lat(w)); continue; }
      if (!keepStop && STOP[w] === 1) continue;
      if (w.length < 2) continue;
      out.push(canon(stem(w)));
    }
    // «не работает» → одна основа
    for (var j = 0; j + 1 < out.length; j++) if (out[j] === 'не' && /^(работ|запуск|включ|крут)/.test(out[j + 1])) { out.splice(j, 2, 'не работ'); }
    return out.filter(function (t) { return t !== 'не'; });
  }
  var CYR = { 'а': 'a', 'в': 'b', 'е': 'e', 'к': 'k', 'м': 'm', 'н': 'h', 'о': 'o', 'р': 'p', 'с': 'c', 'т': 't', 'х': 'x', 'у': 'y' };
  function lat(w) { return w.replace(/[авекмнорстху]/g, function (c) { return CYR[c]; }); }
  T._tokens = tokens;

  /* ---------- данные: встроенные (из APK) + обновление, загруженное на телефоне ---------- */
  var MERGED = null, UPD = null, GAP = 45;
  // S.settings.tgSource: 'both' (по умолчанию) | 'builtin' | 'import'
  function srcMode() { var m = S.settings && S.settings.tgSource; return m === 'builtin' || m === 'import' ? m : 'both'; }
  function DATA() {
    if (MERGED) return MERGED;
    var B = RC.TGDATA_BUILTIN || null, mode = srcMode(), parts = [];
    if (B && mode !== 'import') parts.push({ d: B, src: 'b' });
    if (UPD && mode !== 'builtin') parts.push({ d: UPD, src: 'u' });
    if (!parts.length) return null;
    if (parts.length === 1 && parts[0].src === 'b') { MERGED = B; MERGED.thumbSrc = null; MERGED.ocr = B.ocr || {}; return MERGED; }
    var authors = [], aidx = {}, byId = {}, thumbs = {}, ocr = {};
    parts.forEach(function (p) {
      p.d.m.forEach(function (x) {
        var a = p.d.authors[x[2]] || '—'; if (aidx[a] == null) { aidx[a] = authors.length; authors.push(a); }
        var y = x.slice(); y[2] = aidx[a]; byId[y[0]] = y; // обновление перекрывает встроенное (правки сообщений)
        if (p.src === 'u' && x[4] && p.d.thumbs && p.d.thumbs[x[0]]) thumbs[x[0]] = p.d.thumbs[x[0]];
        if (p.d.ocr && p.d.ocr[x[0]]) ocr[x[0]] = p.d.ocr[x[0]];
      });
    });
    var m = Object.keys(byId).map(function (k) { return byId[k]; }).sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
    var sess = [], st = 0;
    for (var i = 1; i <= m.length; i++) if (i === m.length || m[i][1] - m[i - 1][1] > GAP) { sess.push([st, i - 1]); st = i; }
    var meta = {}; var base = (B || UPD).meta; Object.keys(base).forEach(function (k) { meta[k] = base[k]; });
    meta.first = m.length ? m[0][1] : 0; meta.last = m.length ? m[m.length - 1][1] : 0;
    if (UPD) { meta.updName = UPD.meta.name; meta.updBuilt = UPD.meta.built; if (!meta.chan) meta.chan = UPD.meta.chan; }
    MERGED = { meta: meta, authors: authors, m: m, s: sess, thumbSrc: thumbs, ocr: ocr };
    return MERGED;
  }
  T.data = function () { return DATA(); };
  function reset() { MERGED = null; IX = null; ST.res = null; ST.open = -1; }
  T.reset = reset;
  // хэши фото: встроенные + из обновления
  function HASH() { var h = {}, k; var b = RC.TGHASH || {}; for (k in b) h[k] = b[k]; if (UPD && UPD.hashes && srcMode() !== 'builtin') for (k in UPD.hashes) h[k] = UPD.hashes[k]; if (srcMode() === 'import') { var o = {}; if (UPD && UPD.hashes) for (k in UPD.hashes) o[k] = UPD.hashes[k]; return o; } return h; }
  // загрузка обновления из IndexedDB при старте
  T.ready = (RC.DB ? RC.DB.kvGet('tg_update', null) : Promise.resolve(null)).then(function (u) { if (u && u.m && u.m.length) { UPD = u; reset(); if (S.tab === 'tg') rerender(); } }, function () { });

  /* ---------- индекс ---------- */
  var IX = null;
  function machineOf(text) {
    var m = String(text || '').toLowerCase().match(/(\d{1,2})\s*[-–—]?\s*(?:ый|й|ой|чи|чи)?\s*(?:станок|станка|станке|станку|станк|stanok|stanokda|стан\b)|(?:станок|станка|станке|stanok)\s*№?\s*[-–]?\s*(\d{1,2})\b/);
    if (!m) return 0; var n = +(m[1] || m[2]); return n > 0 && n < 60 ? n : 0;
  }
  var SOLVED = /устранил|устранен|устранин|заменил|заменили|поменял|поменяли|паменял|исправ|отремонт|починил|заработал|запустил|сделал|причин[аы]|оказал|работает норм|всё норм|все норм|в работе|тузатдим|алмаштирдим|ишлаяпти|ishlayapti|ishladi|ишлади|almashtirdim|tuzatdim/i;
  function build() {
    if (IX) return IX;
    var D = DATA(); if (!D) return null;
    var t0 = Date.now(), m = D.m, post = Object.create(null), len = [], tot = 0, sessOf = new Array(m.length), mach = new Array(m.length), solved = new Array(m.length), byId = {};
    D.s.forEach(function (s, si) { for (var i = s[0]; i <= s[1]; i++) sessOf[i] = si; });
    for (var i = 0; i < m.length; i++) {
      byId[m[i][0]] = i;
      var oc = D.ocr && D.ocr[m[i][0]], tk = tokens(m[i][3] + (oc ? ' ' + oc : '')), seen = {};
      len[i] = tk.length; tot += tk.length;
      for (var k = 0; k < tk.length; k++) { var w = tk[k]; if (seen[w]) { seen[w]++; continue; } seen[w] = 1; }
      Object.keys(seen).forEach(function (w) { (post[w] = post[w] || []).push(i, seen[w]); });
      mach[i] = machineOf(m[i][3]); solved[i] = SOLVED.test(m[i][3]) ? 1 : 0;
    }
    // станок и «решение» на уровне случая
    var sMach = [], sSolved = [];
    D.s.forEach(function (s, si) {
      var mm = {}, sv = 0; for (var i = s[0]; i <= s[1]; i++) { if (mach[i]) mm[mach[i]] = 1; if (solved[i]) sv = 1; }
      sMach[si] = Object.keys(mm).map(Number); sSolved[si] = sv;
    });
    var vocab = Object.keys(post), tri = {};
    vocab.forEach(function (w) { if (w.length >= 4 && w.charAt(0) !== '#') grams(w).forEach(function (gm) { (tri[gm] = tri[gm] || []).push(w); }); });
    IX = { post: post, len: len, avg: tot / Math.max(1, m.length), N: m.length, sessOf: sessOf, mach: mach, solved: solved, sMach: sMach, sSolved: sSolved, vocab: vocab, tri: tri, byId: byId, ms: 0 };
    IX.ms = Date.now() - t0;
    return IX;
  }
  function grams(w) { var s = ' ' + w + ' ', out = []; for (var i = 0; i + 3 <= s.length; i++) out.push(s.substr(i, 3)); return out; }
  // варианты слова из словаря: точное (1), префикс (0.75), похожее по триграммам (до 0.7) — для опечаток «пускател/пускатил»
  function expand(w) {
    var res = {}; if (IX.post[w]) res[w] = 1;
    if (w.charAt(0) === '#' || w.length < 4) return res;
    var gw = grams(w), cnt = {};
    gw.forEach(function (gm) { (IX.tri[gm] || []).forEach(function (v) { cnt[v] = (cnt[v] || 0) + 1; }); });
    Object.keys(cnt).forEach(function (v) {
      if (res[v]) return;
      var sim = cnt[v] / (gw.length + grams(v).length - cnt[v]);
      if (v.indexOf(w) === 0) sim = Math.max(sim, 0.75); // «пускател» → «пускателя»
      else if (w.indexOf(v) === 0 && v.length >= 4 && w.length - v.length <= 2) sim = Math.max(sim, 0.6); // короче на 1–2 буквы
      else if (w.indexOf(v) === 0) sim = Math.min(sim, 0.45); // «пуск» ≠ «пускатель»
      if (sim >= 0.5) res[v] = Math.min(0.7, sim) + (v.indexOf(w) === 0 ? 0.05 : 0);
    });
    return res;
  }

  /* search(q, {solved, machine}) → {cases:[{s, score, hits:[i], best, sol:[i], mach, photos:[i]}], terms, ms} */
  T.search = function (q, opt) {
    opt = opt || {};
    if (!build()) return { cases: [], terms: [], ms: 0 };
    var t0 = Date.now(), D = DATA(), qt = tokens(q), want = (opt.exact ? 0 : machineOf(q)) || opt.machine || 0;
    if (want) qt = qt.filter(function (t) { return t !== '#' + want && !/^станок|^станк|^стан$/.test(t); });
    var uniq = []; qt.forEach(function (t) { if (uniq.indexOf(t) < 0 && !FILLMAP[t]) uniq.push(t); });
    if (!uniq.length) qt.forEach(function (t) { if (uniq.indexOf(t) < 0) uniq.push(t); });
    // «сильные» слова: обозначения (a34, x5, k36), номера от 3 цифр (коды ошибок), редкие слова
    var strongW = {};
    uniq.forEach(function (w, wi) {
      var pw = IX.post[w], dfw = pw ? pw.length / 2 : 0;
      if (/^[a-z]{1,3}\d/.test(w) || /^#\d{3,}/.test(w) || (w.charAt(0) !== '#' && w.length >= 5 && dfw > 0 && dfw <= IX.N * 0.002)) strongW[wi] = 1;
    });
    var score = {}, matched = {}, k1 = 1.2, b = 0.75, terms = [];
    // 1.68: точное совпадение — сообщения, где запрос встречается целиком
    if (opt.exact && RC.Exact) {
      var qc = RC.Exact.clean(q); uniq = [qc]; uniq.exact = true; strongW = {}; terms = [qc];
      for (var mi = 0; mi < D.m.length; mi++) { var n0 = (D.m[mi] ? RC.Exact.count((D.m[mi][3] || '') + ' \u2022 ' + ((D.ocr && D.ocr[D.m[mi][0]]) || ''), qc) : 0); if (n0) { score[mi] = 5 + n0; matched[mi] = { 0: 1 }; } }
    } else
    uniq.forEach(function (w, wi) {
      var ex = expand(w), seen = {};
      Object.keys(ex).forEach(function (v) {
        terms.push(v);
        var pl = IX.post[v]; if (!pl) return;
        var df = pl.length / 2, idf = Math.log(1 + (IX.N - df + 0.5) / (df + 0.5)) * (w.charAt(0) === '#' ? 0.35 : 1);
        for (var j = 0; j < pl.length; j += 2) {
          var i = pl[j], tf = pl[j + 1], sc = ex[v] * idf * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * IX.len[i] / IX.avg));
          var key = i + ':' + wi; if (seen[key] && seen[key] >= sc) continue;
          score[i] = (score[i] || 0) - (seen[key] || 0) + sc; seen[key] = sc;
          (matched[i] = matched[i] || {})[wi] = 1;
        }
      });
    });
    // случаи
    var cases = {}, nq = uniq.length || 1;
    Object.keys(score).forEach(function (si0) {
      var i = +si0, cover = Object.keys(matched[i]).length / nq, sc = score[i] * (0.4 + 0.6 * cover);
      var s = IX.sessOf[i], c = cases[s] || (cases[s] = { s: s, score: 0, hits: [], best: i, bestSc: 0, sum: 0 });
      c.hits.push(i); c.sum += sc; if (sc > c.bestSc) { c.bestSc = sc; c.best = i; }
      c.qm = c.qm || {}; Object.keys(matched[i]).forEach(function (wi) { c.qm[wi] = 1; if (strongW[wi]) c.strong = (c.strong || 0) + 1; });
    });
    var list = Object.keys(cases).map(function (k) {
      var c = cases[k], rng = D.s[c.s];
      c.score = c.bestSc + 0.25 * Math.min(c.sum - c.bestSc, c.bestSc * 2);
      c.mach = IX.sMach[c.s];
      // «решение» ищем рядом с найденными сообщениями (в длинном разговоре бывает несколько тем): от первого совпадения −2 до последнего +40
      c.hits.sort(function (a, b2) { return a - b2; });
      var w0 = Math.max(rng[0], c.hits[0] - 2), w1 = Math.min(rng[1], c.hits[c.hits.length - 1] + 40);
      c.sol = [];
      for (var j = w0; j <= w1; j++) if (IX.solved[j] && D.m[j][3].length > 6 && !/\?\s*$/.test(D.m[j][3])) c.sol.push(j);
      c.sol.sort(function (x, y) { var dx = x - c.best, dy = y - c.best; return (dx < 0 ? 100 - dx : dx) - (dy < 0 ? 100 - dy : dy); });
      c.sol = c.sol.slice(0, 3); c.solvedCase = c.sol.length ? 1 : 0;
      if (c.solvedCase) c.score *= 1.15;
      if (want) { if (c.mach.indexOf(want) >= 0) c.score *= 1.6; else if (c.mach.length) c.score *= 0.6; }
      c.photos = [];
      for (var i = Math.max(rng[0], c.best - 6); i <= Math.min(rng[1], c.best + 12); i++) if (D.m[i][4] && c.photos.length < 6) c.photos.push(i);
      return c;
    });
    if (opt.solved) list = list.filter(function (c) { return c.solvedCase; });
    list.sort(function (a, b2) { return b2.score - a.score; });
    var top = list.length ? list[0].score : 0;
    if (!opt.exact) list = list.filter(function (c) { return c.score >= top * 0.12; });
    return { exact: !!opt.exact, cases: list, terms: terms, ms: Date.now() - t0, machine: want, qtok: uniq };
  };

  /* ---------- похожие фото (перцептивный хэш, без интернета) ---------- */
  function popcnt(x) { x = x - ((x >>> 1) & 0x55555555); x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return (((x + (x >>> 4)) & 0x0F0F0F0F) * 0x01010101) >>> 24; }
  function hamHex(a, b) { var d = 0; for (var i = 0; i < a.length; i += 8) d += popcnt((parseInt(a.substr(i, 8), 16) ^ parseInt(b.substr(i, 8), 16)) >>> 0); return d; }
  // dHash 9×8 по яркости + aHash 8×8 → 128 бит (32 hex)
  T.hashCanvas = function (img) {
    function gray(w, h) {
      var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
      var d = x.getImageData(0, 0, w, h).data, out = []; for (var i = 0; i < d.length; i += 4) out.push(d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114); return out;
    }
    var a = gray(9, 8), bits = '', i, j;
    for (j = 0; j < 8; j++) for (i = 0; i < 8; i++) bits += a[j * 9 + i] > a[j * 9 + i + 1] ? '1' : '0';
    var b = gray(8, 8), avg = b.reduce(function (s, v) { return s + v; }, 0) / 64;
    for (i = 0; i < 64; i++) bits += b[i] > avg ? '1' : '0';
    var hex = ''; for (i = 0; i < 128; i += 4) hex += parseInt(bits.substr(i, 4), 2).toString(16);
    return hex;
  };
  T.similarPhotos = function (hex, n) {
    var H = HASH(); if (!build()) return [];
    var out = [];
    Object.keys(H).forEach(function (id) { var d = hamHex(hex, H[id]); if (d <= 40) out.push({ id: +id, d: d }); });
    out.sort(function (a, b) { return a.d - b.d; });
    return out.slice(0, n || 12).map(function (o) { return { i: IX.byId[o.id], id: o.id, d: o.d }; }).filter(function (o) { return o.i != null; });
  };

  /* ---------- вывод ---------- */
  var MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  function dt(min, full) {
    var d = new Date((DATA().meta.epoch + min * 60) * 1000);
    var s = d.getDate() + ' ' + MONTHS[d.getMonth()] + (full || d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '');
    return s + ', ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  // открыть сообщение в Telegram: https://t.me/c/<канал>/<сообщение> (нужно приложение 1.29.2+: t.me в списке разрешённых адресов)
  T.openTg = function (id) {
    var u = T.tgLink(id); if (!u) { RC.toast('Нет номера канала', 2500); return; }
    var okk = false; try { okk = RC.native.openUrl(u); } catch (e) { }
    if (!okk && !(RC.native.available)) { try { g.open(u, '_blank'); okk = true; } catch (e) { } }
    if (!okk) { RC.native.copy ? RC.native.copy(u) : null; RC.toast('Не удалось открыть Telegram. Ссылка скопирована: ' + u, 5000); }
  };
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-t="tgfull"]'); if (t) { e.stopPropagation(); T.openTg(t.getAttribute('data-id')); } }, true);
  T.tgLink = function (msgId) { var c = DATA() && DATA().meta.chan; return c ? 'https://t.me/c/' + c + '/' + msgId : ''; };
  function thumb(i) { var D = DATA(), m = D.m[i]; return (D.thumbSrc && D.thumbSrc[m[0]]) ? 'data:image/jpeg;base64,' + D.thumbSrc[m[0]] : 'tg/p' + m[0] + '.jpg'; }
  var KINDS = { v: '🎤 голосовое', f: '🎬 видео', s: '🙂 стикер', a: '🎵 аудио', d: '📎 файл' };
  // подсветка по основам запроса
  function hl(text, qtok) {
    var h = esc(text); if (!qtok || !qtok.length) return h;
    if (qtok.exact) return RC.Exact.mark(h, qtok[0]);
    return h.replace(/[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ0-9']+/g, function (w) {
      var t = tokens(w, true)[0]; if (!t) return w;
      for (var i = 0; i < qtok.length; i++) { var q = qtok[i]; if (t === q || (q.length >= 4 && (t.indexOf(q) === 0 || q.indexOf(t) === 0 && t.length >= 4))) return '<mark>' + w + '</mark>'; }
      return w;
    });
  }
  function clip(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function ocrOf(id) { var D = DATA(); return (D && D.ocr && D.ocr[id]) || ''; }
  function hasHit(text, qtok) { return /<mark[\s>]/.test(hl(text, qtok)); }
  T.ocrOf = ocrOf;
  function msgLine(i, qtok, n) {
    var m = DATA().m[i], a = DATA().authors[m[2]] || '';
    var t = m[3] ? hl(clip(m[3], n || 220), qtok) : '';
    var extra = (m[4] ? '📷 фото' : '') + (m[6] ? (m[4] ? ' · ' : '') + (KINDS[m[6]] || '') : '');
    var oc = ocrOf(m[0]), ol = oc && qtok && hasHit(oc, qtok) ? ' <span class="small tg-ocr">🔤 на фото: ' + hl(clip(oc, 120), qtok) + '</span>' : '';
    return '<b>' + esc(a) + ':</b> ' + (t || '<span class="muted">' + extra + '</span>') + (t && extra ? ' <span class="muted small">(' + extra + ')</span>' : '') + ol;
  }

  // случай канала → черновик записи «Базы»
  function caseToRec(c) {
    var D = DATA(), m = D.m[c.best], d = new Date((D.meta.epoch + m[1] * 60) * 1000);
    var sol = c.sol.filter(function (i) { return i !== c.best; }).map(function (i) { return D.m[i][3]; });
    return { err: clip(m[3] || T.ocrOf(m[0]) || '', 600), fix: clip(sol.join(' / '), 600), mach: c.mach && c.mach[0] ? String(c.mach[0]) : '', date: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2), src: 'tg:' + m[0] };
  }
  function caseCard(c, qtok, rank) {
    var D = DATA(), rng = D.s[c.s], best = D.m[c.best];
    var h = '<div class="card tgc" data-s="' + c.s + '">';
    h += '<div class="tgc-h"><span class="muted small">' + dt(D.m[rng[0]][1]) + ' · сообщений ' + (rng[1] - rng[0] + 1) + '</span>' +
      (c.mach && c.mach.length ? ' <span class="chip">🏭 станок ' + c.mach.slice(0, 3).join(', ') + '</span>' : '') +
      (c.solvedCase ? ' <span class="chip ok">✅ есть решение</span>' : '') + '</div>';
    h += '<div class="tgc-m">' + msgLine(c.best, qtok, 260) + '</div>';
    var other = c.hits.filter(function (i) { return i !== c.best; }).slice(0, 2);
    other.forEach(function (i) { h += '<div class="tgc-m small">' + msgLine(i, qtok, 140) + '</div>'; });
    var sol = c.sol.filter(function (i) { return i !== c.best && other.indexOf(i) < 0; }).slice(0, 2);
    sol.forEach(function (i) { h += '<div class="tgc-sol small">✅ ' + msgLine(i, qtok, 200) + '</div>'; });
    if (c.photos.length) h += '<div class="tgc-ph">' + c.photos.slice(0, 5).map(function (i) { return '<img loading="lazy" onerror="this.remove()" src="' + thumb(i) + '" data-pi="' + i + '" alt="">'; }).join('') + '</div>';
    h += '<div class="row wrap tgc-a"><button data-t="open" data-s="' + c.s + '" class="pri">Открыть случай</button><button data-t="tg" data-id="' + best[0] + '">✈️ В Telegram</button>' + (RC.Base ? '<button data-bnew="' + RC.Base.newAttr(caseToRec(c)) + '">➕ В базу</button>' : '') + '</div>';
    return h + '</div>';
  }

  function sessionView(si, qtok) {
    var D = DATA(), rng = D.s[si], h = '';
    var from = Math.max(0, rng[0]), to = rng[1];
    h += '<div class="row" style="justify-content:space-between;align-items:center;gap:6px"><button data-t="back">← К результатам</button><span class="muted small" style="flex:1;min-width:0;text-align:center">Случай: ' + dt(D.m[from][1], true) + ' — ' + dt(D.m[to][1]).split(', ')[1] + '</span>' + (RC.Share ? RC.Share.btn(function () { return T.sessionDoc(si); }) : '') + '</div>';
    if (si > 0) h += '<div class="center" style="margin:8px 0"><button data-t="prev" data-s="' + (si - 1) + '" class="small">↑ Предыдущий разговор (' + dt(D.m[D.s[si - 1][0]][1]) + ')</button></div>';
    for (var i = from; i <= to; i++) {
      var m = D.m[i], a = D.authors[m[2]] || '', rep = m[5] && IX.byId[m[5]] != null ? D.m[IX.byId[m[5]]] : null;
      var isSol = IX.solved[i] && m[3].length > 6, isHit = ST.res && ST.res.cases.some(function (c) { return c.s === si && c.hits.indexOf(i) >= 0; });
      h += '<div class="tgm' + (isSol ? ' sol' : '') + (isHit ? ' hit' : '') + '" id="tgm-' + i + '"><div class="tgm-h"><b>' + esc(a) + '</b> <span class="muted small">' + dt(m[1]).split(', ')[1] + '</span>' +
        '<a class="tgm-l small" data-t="tg" data-id="' + m[0] + '">✈️</a></div>';
      if (rep) h += '<div class="tgm-r small">↪ ' + esc(D.authors[rep[2]] || '') + ': ' + esc(clip(rep[3] || (rep[4] ? '📷 фото' : ''), 90)) + '</div>';
      if (m[4]) h += '<img class="tgm-p" loading="lazy" onerror="this.remove()" src="' + thumb(i) + '" data-pi="' + i + '" alt="фото">' + (ocrOf(m[0]) ? '<div class="small tg-ocr">🔤 На фото распознано: ' + hl(clip(ocrOf(m[0]), 300), qtok) + '</div>' : '');
      if (m[3]) h += '<div class="tgm-t">' + hl(m[3], qtok).replace(/\n/g, '<br>') + '</div>';
      if (m[6]) h += '<div class="muted small">' + (KINDS[m[6]] || '') + ' — в приложении не воспроизводится, откройте ✈️ в Telegram</div>';
      h += '</div>';
    }
    if (si + 1 < D.s.length) h += '<div class="center" style="margin:8px 0"><button data-t="prev" data-s="' + (si + 1) + '" class="small">↓ Следующий разговор (' + dt(D.m[D.s[si + 1][0]][1]) + ')</button></div>';
    return h;
  }

  // 1.31.0: разговор канала → документ экспорта (сообщения, решения выделены зелёным, миниатюры фото)
  function toData(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
      return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = function () { res(null); }; fr.readAsDataURL(b); });
    }).catch(function () { return null; });
  }
  T.sessionDoc = function (si) {
    var D = DATA(), rng = D.s[si], items = [], ph = [];
    for (var i = rng[0]; i <= rng[1]; i++) {
      var m = D.m[i], isSol = IX.solved[i] && m[3].length > 6, isHit = ST.res && ST.res.cases.some(function (c) { return c.s === si && c.hits.indexOf(i) >= 0; });
      var t = (m[3] || '') + (ocrOf(m[0]) ? '\n[на фото: ' + clip(ocrOf(m[0]), 300) + ']' : '') + (m[4] && !m[3] ? '📷 фото' : '') + (m[6] ? ' (' + (KINDS[m[6]] || '') + ')' : '');
      if (!t.trim()) continue;
      items.push({ k: isSol ? 'fix' : isHit ? 'err' : 'note', h: (D.authors[m[2]] || '—') + (isSol ? ' — решение' : ''), time: dt(m[1]), text: t, md: false });
      if (m[4] && ph.length < 30) ph.push(i);
    }
    return Promise.all(ph.map(function (k) { return toData(thumb(k)); })).then(function (srcs) {
      return {
        title: 'Случай из канала ' + dt(D.m[rng[0]][1], true), stem: 'Случай ' + dt(D.m[rng[0]][1], true).replace(/[,:]/g, ''),
        sub: '📣 ' + (D.meta.name || 'Telegram-канал') + ' · сообщений: ' + (rng[1] - rng[0] + 1),
        meta: T.tgLink(D.m[rng[0]][0]) ? ['Ссылка: ' + T.tgLink(D.m[rng[0]][0])] : [],
        items: items,
        imgs: srcs.map(function (s0, k) { return s0 ? { src: s0, cap: dt(D.m[ph[k]][1]) + ' · миниатюра' } : null; }).filter(Boolean)
      };
    });
  };

  /* ---------- ИИ по найденным случаям ---------- */
  function aiPick() {
    var prov = S.settings.provider, model = S.settings.model && S.settings.model[prov];
    var ok = function (p) { return RC.AI.PROVIDERS[p] && RC.AI.PROVIDERS[p].kind !== 'manual' && RC.getKey(p); };
    if (prov && ok(prov) && model) return { p: prov, m: model };
    var list = (S.settings.fallback && S.settings.fallback.list) || RC.AI.ORDER || [];
    for (var i = 0; i < list.length; i++) { var p = list[i]; if (ok(p) && S.settings.model[p]) return { p: p, m: S.settings.model[p] }; }
    return null;
  }
  function caseText(c, maxMsgs) {
    var D = DATA(), rng = D.s[c.s], lines = [], i;
    var idx = []; for (i = rng[0]; i <= rng[1]; i++) idx.push(i);
    if (idx.length > maxMsgs) { // вокруг совпадений + решения
      var keep = {}; c.hits.concat(c.sol).forEach(function (h) { for (var k = h - 2; k <= h + 3; k++) keep[k] = 1; });
      idx = idx.filter(function (k) { return keep[k]; }).slice(0, maxMsgs);
    }
    idx.forEach(function (k) { var m = D.m[k]; lines.push('[' + m[0] + '] ' + (D.authors[m[2]] || '') + ': ' + (m[3] ? clip(m[3], 400) : '') + (m[4] ? ' [фото]' : '') + (m[6] ? ' [' + (KINDS[m[6]] || '') + ']' : '')); });
    return 'СЛУЧАЙ ' + dt(D.m[rng[0]][1], true) + (c.mach.length ? ' (станок ' + c.mach.join(', ') + ')' : '') + '\n' + lines.join('\n');
  }
  T.askAI = function (q, photoNote) {
    var pick = aiPick();
    if (!pick) { RC.info('<h3>Нет ИИ с ключом</h3><p>Поиск по случаям работает без ИИ. Чтобы ИИ разобрал найденное, добавьте ключ любого ИИ в настройках.</p>'); return; }
    var r = ST.res; if (!r || !r.cases.length) return;
    var top = r.cases.slice(0, 8), ctx = top.map(function (c) { return caseText(c, 30); }).join('\n\n');
    var sys = 'Ты помогаешь электрикам ковровой фабрики (ткацкие станки Van de Wiele и другое оборудование). Тебе дана переписка их Telegram-канала: найденные «случаи» — ' +
      'обсуждения прошлых неполадок (русский и узбекский, с опечатками). Ответь по-русски, кратко: 1) какие случаи действительно похожи на новую неполадку и чем; ' +
      '2) какие были причины и что помогло (кто и когда сделал); 3) что проверить в первую очередь. Ссылайся на сообщения в формате [номер]. Не выдумывай того, чего нет в переписке; если похожих случаев нет — так и скажи.';
    var user = 'НОВАЯ НЕПОЛАДКА: ' + q + (photoNote ? '\nОПИСАНИЕ ФОТО: ' + photoNote : '') + '\n\nНАЙДЕННЫЕ СЛУЧАИ:\n\n' + ctx;
    ST.aiBusy = true; ST.ai = null; rerender();
    var h = RC.AI.generate({ provider: pick.p, model: pick.m, key: RC.getKey(pick.p), system: sys, messages: [{ role: 'user', text: user }] });
    h.promise.then(function (r2) {
      ST.ai = { text: (r2 && (r2.text || r2)) || '', p: pick.p, m: pick.m }; ST.aiBusy = false; rerender();
    }, function (e) { ST.aiBusy = false; ST.ai = { err: String(e && e.message || e), p: pick.p, m: pick.m }; rerender(); });
  };
  // описание фото ИИ (зрение) → текст для поиска
  function describePhoto(b64) {
    var pick = aiPick(); if (!pick) return Promise.reject(new Error('нет ИИ с ключом'));
    var sys = 'Опиши фото неисправности промышленного оборудования для поиска похожих случаев в переписке электриков. Одной-двумя строками по-русски: что за узел/устройство ' +
      '(шкаф, пускатель, двигатель, плата, датчик, экран терминала и т.п.), видимые надписи, коды ошибок, обозначения, следы повреждений. Только ключевые слова через запятую.';
    var h = RC.AI.generate({ provider: pick.p, model: pick.m, key: RC.getKey(pick.p), system: sys, messages: [{ role: 'user', text: 'Фото неполадки:', images: [b64] }] });
    return h.promise.then(function (r) { return String((r && (r.text || r)) || '').trim(); });
  }

  /* ---------- фото: снять/выбрать → хэш, OCR, (ИИ) → поиск ---------- */
  var A = g.Android || null;
  function camUrl() { return String(RC.native.docBase || '').replace(/docs\/$/, '') + 'cam/last.jpg?t=' + Date.now(); }
  function photoFlow(fn) {
    if (!(A && A[fn])) { RC.toast('Камера и выбор фото доступны только в приложении на телефоне', 3600); return; }
    ST.err = ''; ST.busy = 'Жду снимок…'; rerender();
    RC.native.bk.call(function (id) { A[fn](id); }).then(function (r) {
      if (!r || r.cancel) { ST.busy = ''; rerender(); return; }
      return T.usePhoto(camUrl());
    }).catch(function (e) { ST.busy = ''; ST.err = String(e && e.message || e); rerender(); });
  }
  T.usePhoto = function (url) {
    ST.busy = 'Ищу похожие фото…'; rerender();
    var img = new Image();
    return new Promise(function (res, rej) { img.onload = res; img.onerror = function () { rej(new Error('Не удалось открыть снимок')); }; img.src = url; }).then(function () {
      var hex = T.hashCanvas(img), sim = T.similarPhotos(hex, 12);
      var c = document.createElement('canvas'), k = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      var b64 = c.toDataURL('image/jpeg', 0.8).split(',')[1];
      ST.photo = { url: url, sim: sim, b64: b64, desc: '', ocr: '', ocrBusy: !!RC.OCR };
      ST.busy = ''; rerender();
      // текст на фото — офлайн (Tesseract в приложении), затем поиск по нему
      if (RC.OCR) RC.OCR.image(c, 'eng+rus').then(function (txt) {
        var p = ST.photo; if (!p || p.url !== url) return;
        p.ocrBusy = false; p.ocr = T.cleanOcr(txt);
        if (p.ocr && !ST.q.trim()) { ST.q = p.ocr; runSearch(); } else rerender();
      }, function () { var p = ST.photo; if (p) { p.ocrBusy = false; rerender(); } });
    });
  };
  // из распознанного текста — только похожее на слова/коды (без мусора)
  T.cleanOcr = function (t) {
    var out = [], seen = {};
    String(t || '').split(/\s+/).forEach(function (w) {
      w = w.replace(/^[^A-Za-zА-Яа-яЁё0-9]+|[^A-Za-zА-Яа-яЁё0-9]+$/g, '');
      if (w.length < 3 || w.length > 30) return;
      var letters = (w.match(/[A-Za-zА-Яа-яЁё]/g) || []).length, digits = (w.match(/\d/g) || []).length;
      if (letters + digits < w.length * 0.8) return;
      if (letters && /[A-Za-z]/.test(w) && /[А-Яа-яЁё]/.test(w)) return; // смесь алфавитов — мусор
      if (letters >= 3 && !/[aeiouyаеёиоуыэюяAEIOUYАЕЁИОУЫЭЮЯ]/.test(w)) return; // без гласных — мусор
      if (/^(redmi|note|pro|aape|poco|xiaomi|shot|camera|samsung|galaxy)$/i.test(w)) return; var k = w.toLowerCase(); if (seen[k]) return; seen[k] = 1; out.push(w);
    });
    return out.slice(0, 40).join(' ');
  };
  T.photoText = function () { // ИИ описывает фото → поиск
    var p = ST.photo; if (!p) return;
    ST.busy = 'ИИ описывает фото…'; rerender();
    describePhoto(p.b64).then(function (d) {
      p.desc = d; ST.busy = ''; ST.q = d; runSearch();
    }, function (e) { ST.busy = ''; ST.err = 'ИИ не описал фото: ' + (e && e.message || e); rerender(); });
  };

  /* ---------- обновление из экспорта (zip от «Конвертера случаев» на ПК) ---------- */
  var UPD_FORMAT = 'rci02-tg';
  T.validate = function (u) {
    if (!u || !u.meta || !Array.isArray(u.m) || !Array.isArray(u.authors)) throw new Error('файл не похож на данные канала');
    u.m.forEach(function (x, i) { if (!Array.isArray(x) || typeof x[0] !== 'number' || typeof x[1] !== 'number' || typeof x[3] !== 'string') throw new Error('повреждена запись ' + i); });
    return u;
  };
  T.applyUpdate = function (u) {
    T.validate(u);
    return RC.DB.kvSet('tg_update', u).then(function () { UPD = u; reset(); });
  };
  T.removeUpdate = function () { return RC.DB.kvSet('tg_update', null).then(function () { UPD = null; reset(); }); };
  T.updateInfo = function () { return UPD ? { n: UPD.m.length, name: UPD.meta.name, built: UPD.meta.built, last: UPD.meta.last, thumbs: UPD.thumbs ? Object.keys(UPD.thumbs).length : 0 } : null; };
  T.importFlow = function () {
    var N = RC.native;
    if (!(N.bk && N.bk.ok && N.bk.ok())) { RC.toast('Загрузка обновления доступна только в приложении на телефоне', 3600); return; }
    N.bk.pick().then(function (r) {
      if (!r || r.cancel) return;
      var man = null; try { man = JSON.parse(r.manifest); } catch (e) { }
      if (!man || man.format !== UPD_FORMAT) { N.bk.closeIn(); RC.info('<h3>Это не обновление канала</h3><div class="warnbox">Выберите zip-файл «sluchai-….zip», сделанный «Конвертером случаев» на компьютере.</div>'); return; }
      var txt = N.bk.text('db/telegram.json'); N.bk.closeIn();
      var u = JSON.parse(txt);
      return T.applyUpdate(u).then(function () { RC.toast('Загружено сообщений: ' + u.m.length + (u.thumbs ? ', миниатюр: ' + Object.keys(u.thumbs).length : ''), 4000); rerender(); });
    }).catch(function (e) { try { N.bk.closeIn(); } catch (x) { } RC.info('<h3>Не удалось загрузить</h3><div class="warnbox">' + esc(String(e && e.message || e)) + '</div>'); });
  };
  function sourceHtml() {
    var D = DATA(), B = RC.TGDATA_BUILTIN, ui = T.updateInfo(), mode = srcMode();
    var h = '<details class="card tg-src"><summary>⚙️ Источник данных: ' + (mode === 'both' ? 'встроенные + обновление' : mode === 'builtin' ? 'только встроенные' : 'только обновление') + '</summary>';
    h += '<div class="seg" id="tg-mode" style="margin:8px 0"><button data-m="both" class="' + (mode === 'both' ? 'on' : '') + '">Оба</button><button data-m="builtin" class="' + (mode === 'builtin' ? 'on' : '') + '">Встроенные</button><button data-m="import" class="' + (mode === 'import' ? 'on' : '') + '">Обновление</button></div>';
    h += '<div class="small">📦 <b>Встроенные</b> (в этой версии приложения): ' + (B ? B.m.length + ' сообщений, до ' + dt(B.meta.last, true).split(',')[0] : 'нет') + '.</div>';
    h += '<div class="small">📥 <b>Обновление</b> (загружено на телефоне): ' + (ui ? ui.n + ' сообщений, до ' + dt(ui.last, true).split(',')[0] + (ui.thumbs ? ', миниатюр ' + ui.thumbs : '') : 'нет') + '.</div>';
    h += '<div class="small muted" style="margin-top:6px">Чтобы добавить новые сообщения: на компьютере экспортируйте канал из Telegram Desktop (JSON, можно с фото), откройте «Конвертер случаев» (файл <b>Случаи-конвертер.html</b>), выберите папку экспорта — получится <b>sluchai-….zip</b>. Перенесите его на телефон и нажмите «Загрузить обновление». Одинаковые сообщения не дублируются.</div>';
    h += '<div class="row wrap" style="gap:6px;margin-top:8px"><button id="tg-imp" class="pri">📥 Загрузить обновление</button>' + (ui ? '<button id="tg-delupd">🗑 Удалить обновление</button>' : '') + '</div></details>';
    return h;
  }

  /* ---------- экран ---------- */
  var VIEW = null;
  function rerender() { if (S.tab === 'tg' && VIEW) RC.go('tg', true); }
  function runSearch() {
    ST.open = -1; ST.ai = null; ST.shown = 20;
    ST.res = ST.q.trim() ? T.search(ST.q, { solved: ST.solved, exact: RC.Exact.on() }) : null;
    rerender();
  }
  T.query = function (q) { ST.q = q || ''; runSearch(); };

  RC.tabs.tg = function (view) {
    VIEW = view;
    var D = DATA();
    if (!D) { view.innerHTML = '<div class="empty"><div class="big">📣</div><h3>Нет данных канала</h3><p>Выбранный источник пуст. Загрузите обновление или переключите источник.</p></div>' + sourceHtml(); wire(view); return; }
    build();
    var meta = D.meta, h = '';
    if (ST.open >= 0) { view.innerHTML = '<div class="tgsess">' + sessionView(ST.open, ST.res ? ST.res.qtok : []) + '</div>'; wire(view); var f = document.getElementById('tgm-' + ST.focus); if (f) f.scrollIntoView({ block: 'center' }); return; }
    h += '<div class="card"><div class="row" style="gap:6px"><input id="tg-q" type="search" placeholder="Опишите неполадку: «11 станок пускатель не держит», «ошибка 261», «энкодер»…" value="' + esc(ST.q) + '" style="flex:1;min-width:0"><button class="pri" id="tg-go">🔍</button></div>' +
      '<div class="row wrap" style="margin-top:8px;gap:6px"><button id="tg-shoot">📷 Снять</button><button id="tg-pick">🖼 Фото из галереи</button>' +
      '<label class="row small" style="gap:4px;margin-left:auto"><input type="checkbox" id="tg-sol"' + (ST.solved ? ' checked' : '') + '> только с решением</label></div>' +
      '<div class="small muted" style="margin-top:6px">Канал «' + esc(meta.name) + '»: ' + D.m.length + ' сообщений, ' + D.s.length + ' разговоров, ' + dt(meta.first, true).split(',')[0] + ' — ' + dt(meta.last, true).split(',')[0] + '. Поиск на телефоне, без интернета.</div></div>';
    if (ST.busy) h += '<div class="card"><span class="st-spin-i"></span> ' + esc(ST.busy) + '</div>';
    if (ST.err) h += '<div class="warnbox">' + esc(ST.err) + '</div>';
    if (ST.photo) {
      var p = ST.photo;
      h += '<div class="card"><div class="row" style="gap:10px;align-items:flex-start"><img src="' + esc(p.url) + '" class="tg-qph" alt=""><div style="flex:1;min-width:0"><b>Ваше фото</b>' +
        (p.ocrBusy ? '<div class="small"><span class="st-spin-i"></span> Распознаю текст на фото (без интернета)…</div>' : p.ocr ? '<div class="small">🔤 Текст на фото: <b>' + esc(p.ocr) + '</b> <button class="small" id="tg-ocrq">искать по нему</button></div>' : '<div class="small muted">Текста на фото не распознано.</div>') +
        (p.desc ? '<div class="small">ИИ: ' + esc(p.desc) + '</div>' : '<div class="small muted">Похожие снимки из канала найдены по изображению (без интернета). Чтобы искать по смыслу, ИИ может описать фото.</div>') +
        '<div class="row wrap" style="margin-top:6px;gap:6px">' + (p.desc ? '' : '<button id="tg-desc" class="pri">🤖 Описать фото ИИ и искать</button>') + '<button id="tg-clr">✕ Убрать фото</button></div></div></div>';
      if (p.sim.length) h += '<div class="small muted" style="margin-top:8px">Похожие фото в канале (' + p.sim.length + '):</div><div class="tgc-ph big">' + p.sim.map(function (o) { return '<img loading="lazy" onerror="this.remove()" src="' + thumb(o.i) + '" data-pi="' + o.i + '" data-open="1" title="сходство ' + Math.round(100 - o.d * 100 / 128) + '%" alt="">'; }).join('') + '</div>';
      else h += '<div class="small muted" style="margin-top:8px">Очень похожих снимков в канале нет.</div>';
      h += '</div>';
    }
    var r = ST.res;
    if (r) {
      if (r.exact) h += RC.Exact.note(ST.q);
      if (!r.cases.length) h += '<div class="empty"><p>' + (r.exact ? 'Точного совпадения в канале нет. Снимите галочку «🎯 Точное совпадение» для поиска похожих случаев.' : 'Ничего похожего не нашлось. Попробуйте другие слова: название узла, номер станка, код ошибки.') + '</p></div>';
      else {
        h += '<div class="row" style="justify-content:space-between;align-items:center;margin:4px 2px 8px"><span class="small muted">Найдено случаев: ' + r.cases.length + (r.machine ? ' · станок ' + r.machine + ' — в начале' : '') + ' · ' + r.ms + ' мс</span>' +
          '<button id="tg-ai" style="white-space:nowrap;flex:0 0 auto"' + (ST.aiBusy ? ' disabled' : '') + '>🤖 Разобрать ИИ</button></div>';
        if (ST.aiBusy) h += '<div class="card"><span class="st-spin-i"></span> ИИ читает найденные случаи…</div>';
        if (ST.ai) h += '<div class="card tg-ai">' + (ST.ai.err ? '<div class="warnbox">ИИ не ответил: ' + esc(ST.ai.err) + '</div>' : RC.md(ST.ai.text).replace(/\[(\d{2,6})\]/g, function (m0, id) { return IX.byId[id] != null ? '<a class="tgref" data-id="' + id + '">[' + id + ']</a>' : m0; })) +
          '<div class="meta">' + esc(ST.ai.p + ' · ' + ST.ai.m) + ' · по ' + Math.min(8, r.cases.length) + ' найденным случаям. Проверяйте по переписке.</div></div>';
        if (RC.Base) h += RC.Base.blockHtml(ST.q, { title: 'В вашей базе', exact: r.exact });
        if (RC.Atlas) h += RC.Atlas.blockHtml(ST.q);
        h += r.cases.slice(0, ST.shown).map(function (c, k) { return caseCard(c, r.qtok, k); }).join('');
        if (r.cases.length > ST.shown) h += '<div class="center"><button id="tg-more">Показать ещё (' + (r.cases.length - ST.shown) + ')</button></div>';
      }
    } else if (!ST.photo) {
      h += '<div class="empty"><div class="big">📣</div><p>Напишите неполадку своими словами — приложение найдёт похожие разговоры в канале: что случилось, кто что делал и что помогло.<br>Можно по-русски или по-узбекски, с опечатками. Номер станка поднимает случаи этого станка наверх.<br>Или сфотографируйте неисправность — найдутся похожие снимки.</p></div>';
    }
    h += sourceHtml();
    view.innerHTML = h;
    wire(view);
  };

  function openCase(si, focus) { ST.open = si; ST.focus = focus != null ? focus : DATA().s[si][0]; RC.go('tg'); }
  function wire(view) {
    var q = $('#tg-q', view);
    if (q) {
      q.onkeydown = function (e) { if (e.key === 'Enter') { ST.q = q.value; runSearch(); } };
      $('#tg-go', view).onclick = function () { ST.q = q.value; runSearch(); };
      $('#tg-sol', view).onchange = function () { ST.solved = this.checked; ST.q = q.value; runSearch(); };
      $('#tg-shoot', view).onclick = function () { photoFlow('cameraShoot'); };
      $('#tg-pick', view).onclick = function () { photoFlow('cameraPick'); };
    }
    var b;
    if ((b = $('#tg-imp', view))) b.onclick = function () { T.importFlow(); };
    if ((b = $('#tg-delupd', view))) b.onclick = function () { RC.confirm('Удалить обновление?', 'Останутся только встроенные в приложение сообщения.', 'Удалить', true).then(function (ok) { if (ok) T.removeUpdate().then(rerender); }); };
    [].forEach.call(view.querySelectorAll('#tg-mode button'), function (bt) { bt.onclick = function () { S.settings.tgSource = bt.getAttribute('data-m'); RC.saveSettings(); reset(); if (ST.q) runSearch(); else rerender(); }; });
    if ((b = $('#tg-ai', view))) b.onclick = function () { T.askAI(ST.q, ST.photo && ST.photo.desc); };
    if ((b = $('#tg-more', view))) b.onclick = function () { ST.shown += 20; rerender(); };
    if ((b = $('#tg-desc', view))) b.onclick = function () { T.photoText(); };
    if ((b = $('#tg-ocrq', view))) b.onclick = function () { ST.q = ST.photo.ocr; runSearch(); };
    if ((b = $('#tg-clr', view))) b.onclick = function () { ST.photo = null; rerender(); };
    view.onclick = function (e) {
      var t = e.target.closest ? e.target.closest('[data-t],[data-pi],.tgref') : null; if (!t) return;
      if (t.classList.contains('tgref')) { var i0 = IX.byId[t.getAttribute('data-id')]; if (i0 != null) openCase(IX.sessOf[i0], i0); return; }
      var a = t.getAttribute('data-t');
      if (a === 'open' || a === 'prev') openCase(+t.getAttribute('data-s'));
      else if (a === 'back') { ST.open = -1; RC.go('tg'); }
      else if (a === 'tg') T.openTg(t.getAttribute('data-id'));
      else if (t.hasAttribute('data-pi')) {
        var i = +t.getAttribute('data-pi');
        if (t.getAttribute('data-open') || ST.open < 0) openCase(IX.sessOf[i], i);
        else { RC.info('<img src="' + thumb(i) + '" style="width:100%;border-radius:8px">' + (ocrOf(DATA().m[i][0]) ? '<p class="small">🔤 ' + esc(ocrOf(DATA().m[i][0])) + '</p>' : '') + '<p class="small muted">Миниатюра. Полное фото — в Telegram.</p><p><button class="pri" data-t="tgfull" data-id="' + DATA().m[i][0] + '">✈️ Открыть в Telegram</button></p>'); }
      }
    };
  }
  T.back = function () { if (S.tab === 'tg' && ST.open >= 0) { ST.open = -1; RC.go('tg'); return true; } return false; };
  // для ИИ-чата: похожие случаи по вопросу (только сильные совпадения)
  T.related = function (q, n) {
    if (!DATA() || S.settings.tgInChat === false) return [];
    var r = T.search(q); if (!r.cases.length) return [];
    var cut = r.cases[0].score * 0.6;
    var nq = (r.qtok || []).length;
    return r.cases.filter(function (c) {
      var qn = Object.keys(c.qm || {}).length;
      if (!(c.score >= cut && c.score >= 6)) return false;
      if (nq <= 4) return true; // короткий вопрос — как раньше
      return qn >= Math.max(3, Math.ceil(nq * 0.3)) || (c.strong && qn >= 2); // длинный: много общих слов или редкое/обозначение
    }).slice(0, n || 3);
  };
  // карточка «📣 Было в канале» для других разделов (Поиск, Где что, Ошибки). opt: {min, n, title}
  T.blockHtml = function (q, opt) {
    opt = opt || {};
    if (!q || !DATA() || S.settings.tgInApp === false) return '';
    var r; try { r = T.search(q, { exact: !!opt.exact }); } catch (e) { return ''; }
    if (!r.cases.length) return '';
    var min = opt.min != null ? opt.min : 5, cut = opt.exact ? 0 : Math.max(min, r.cases[0].score * 0.45);
    // 1.53.2: must — регулярное выражение, которое обязано встретиться в разговоре (например, номер кода ошибки)
    if (opt.must) { var D0 = DATA(); r = { cases: r.cases.filter(function (c) { var g = D0.s[c.s]; for (var i = g[0]; i <= g[1]; i++) if (opt.must.test(String(D0.m[i] && D0.m[i][3] || ''))) { c.best = i; return true; } return false; }), qtok: r.qtok }; cut = 0; if (!r.cases.length) return ''; }
    var list = r.cases.filter(function (c) { return c.score >= cut; }).slice(0, opt.n || 3);
    if (!list.length) return '';
    return '<div class="card tgblk"><div class="row" style="justify-content:space-between;align-items:center"><b>📣 ' + esc(opt.title || 'Было в канале') + '</b><button class="small" data-tgq="' + esc(q) + '">Все случаи (' + r.cases.length + ') →</button></div>' +
      list.map(function (c) { var D = DATA(); return '<div class="tgblk-i" data-tgcase="' + c.s + '" data-tgi="' + c.best + '"><span class="muted small">' + dt(D.m[D.s[c.s][0]][1]) + (c.mach.length ? ' · станок ' + c.mach.slice(0, 2).join(', ') : '') + (c.solvedCase ? ' · ✅' : '') + '</span><br>' + msgLine(c.best, r.qtok, 150) + '</div>'; }).join('') + '</div>';
  };
  // контекст для ИИ-чата: до 3 похожих случаев (компактно)
  T.aiContext = function (q) {
    if (!DATA() || S.settings.tgToAI === false) return '';
    var rel = T.related(q, 3); if (!rel.length) return '';
    return '\n\nЖУРНАЛ НЕПОЛАДОК (Telegram-канал бригады электриков; переписка на русском/узбекском, с опечатками; это опыт людей, а не документация — используй как подсказку, ссылайся «по журналу канала, ДАТА»):\n\n' +
      rel.map(function (c) { return caseText(c, 18); }).join('\n\n');
  };
  // для «Распознать»: миниатюра и переход к сообщению с фото
  T.thumb = function (i) { return thumb(i); };
  T.msgText = function (i) { var D = DATA(); return D && D.m[i] ? String(D.m[i][3] || '') : ''; };
  T.openMsg = function (i) { if (!build()) return; var s = IX.sessOf[i]; if (s == null) return; openCase(s, i); };
  // переходы из любых разделов
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-tgq],[data-tgcase]'); if (!t) return;
    if (t.hasAttribute('data-tgq')) { ST.q = t.getAttribute('data-tgq'); ST.open = -1; runSearch0(); RC.go('tg'); }
    else { ST.open = +t.getAttribute('data-tgcase'); ST.focus = +t.getAttribute('data-tgi'); RC.go('tg'); }
    e.stopPropagation();
  }, true);
  function runSearch0() { ST.ai = null; ST.shown = 20; ST.res = ST.q.trim() ? T.search(ST.q, { solved: ST.solved }) : null; }
  T.openFromChat = function (si, i) { ST.q = ST.q || ''; openCase(si, i); };
  T.caseLabel = function (c) { var D = DATA(); return dt(D.m[D.s[c.s][0]][1]) + (c.mach.length ? ' · станок ' + c.mach[0] : '') + ' — ' + clip(D.m[c.best][3] || 'фото', 70); };
})(window);
