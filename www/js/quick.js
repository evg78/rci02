/* Быстрые ответы без ИИ (1.28.0).
   Простые вопросы — код сообщения терминала, обозначение элемента схемы, «на какой странице» —
   закрываются из справочников и индекса документов на телефоне: мгновенно, без интернета и токенов.
   Вопросы с «почему / как проверить / что делать / объясни / сравни…» и всё, что не распознано, уходят ИИ.
   Также: оценка сложности вопроса для режима «Авто» (Быстро/Точно). ES5. */
(function (g) {
  var RC = g.RC, Q = RC.Quick = {};

  var COMPLEX = /почему|зачем|из-за чего|отчего|объясн|сравн|отлича|разниц|расскаж|опиши|подробн|алгоритм|последовательн|по шагам|пошагов|проанализ|как (провер|работа|устро|настро|подключ|исправ|устран|найти|замен|отремонт|сброс|снять|разобр|собрат|выстав|отрегул)|что (делать|проверить|может быть|будет)|в ч[её]м (причин|дело|проблем)|не работа|не запуск|не включа|не крут|выбива|сгор|греет|можно ли|стоит ли|влия|связан/i;
  var ERR_KW = /ошибк|код|сообщен|авари|алярм|alarm|error|fault|неисправн|значит|расшифр|горит|выдал|выда[её]т|пишет|на экране|на табло|на терминал/i;
  var DES_KW = /что так|что это|что за|где|располож|находит|стоит|какой|какая|какое|артикул|номер|страниц|лист|найди|покажи|обознач|расшифр/i;
  var PAGE_KW = /на как(ой|их) (стр|лист)|какая страниц|какие страниц|где (в документ|на схеме|в схеме|найти|посмотреть)|найди|покажи (стр|лист|где)|номер страниц/i;
  var CYR = { 'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'Х': 'X', 'У': 'Y' };

  function lat(s) { return String(s).toUpperCase().replace(/[АВЕКМНОРСТХУ]/g, function (c) { return CYR[c] || c; }); }
  function words(q) { return String(q).trim().split(/\s+/).filter(Boolean); }
  function esc(s) { return String(s == null ? '' : s).replace(/[*`|]/g, ' ').replace(/^#+/, ''); } // RC.md: без экранирования — убираем символы разметки
  function clip(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

  /* ---------- справочник обозначений «Где что» ---------- */
  var LOCI = null;
  function loc() {
    if (LOCI) return LOCI;
    var D = RC.LOC, by = {}, src = {};
    if (!D) return (LOCI = { by: by, src: src });
    (D.sources || []).forEach(function (x) { src[x[0]] = String(x[1]).split(' — ')[0]; });
    D.items.forEach(function (it) {
      var full = it.id.replace(/^[a-z0-9]+\|/, ''), short = it.i || full.split('-').slice(1).join('-') || full;
      [lat(short), lat(full), lat(full.replace(/^\+/, ''))].forEach(function (k) { if (!k) return; (by[k] = by[k] || []); if (by[k].indexOf(it) < 0) by[k].push(it); });
    });
    return (LOCI = { by: by, src: src });
  }
  // обозначения в вопросе: K75, -K1, +MV-S63A, S63A, M26, X109A (кириллица-двойники допускаются: «К75»)
  var DES_RE = /(^|[\s,;:(«"'])([+=]?[A-Za-zА-ЯЁа-яё]{1,3}-)?([-]?[A-Za-zАВЕКМНОРСТХУавекмнорстху]{1,3}\d{1,4}[A-Za-zАВЕКМНОРСТХУ]?\d?)(?=$|[\s,.;:?!)»"'])/g;
  function designations(q, docs) {
    var out = [], seen = {}, m, L = loc();
    DES_RE.lastIndex = 0;
    while ((m = DES_RE.exec(q))) {
      var raw = ((m[2] || '') + m[3]).trim(), key = lat(raw).replace(/^-/, ''), full = lat(raw);
      var items = L.by[full.replace(/^-/, '')] || L.by[key] || [];
      var inDoc = (docs || []).some(function (x) { return x.S && compKeys(x.S, key).length; });
      if (!items.length && !inDoc) continue;
      if (seen[key]) continue; seen[key] = 1;
      out.push({ raw: raw, key: key, items: items });
    }
    return out;
  }
  function compKeys(S, key) {
    var c = S && S.index && S.index.components; if (!c) return [];
    var k = key.toLowerCase(), res = [];
    Object.keys(c).forEach(function (x) { var xl = x.toLowerCase(); if (xl === k || xl.replace(/^[+=]?[a-z0-9]{1,3}-/, '') === k) res.push(x); });
    return res;
  }

  /* ---------- каталог сообщений терминала ---------- */
  function errCatalog() { return RC.ErrorsBuiltin && RC.ErrorsBuiltin.all ? RC.ErrorsBuiltin.all() : []; }
  function errCode(q) {
    var t = q.trim(), m = /^#?\s*(\d{2,5})\s*\??$/.exec(t);
    if (m) return m[1];
    if (!ERR_KW.test(t)) return null;
    var nums = t.match(/(^|[\s#№:(«"])(\d{2,5})(?![\d\/.,A-Za-zА-Яа-яЁё-])/g);
    if (!nums || nums.length !== 1) return null;
    return nums[0].replace(/\D/g, '');
  }
  function sameCode(a, b) { return String(+a) === String(+b) && /^\d+$/.test(a) && /^\d+$/.test(b); }

  /* ---------- оценка сложности (для «Авто» и для быстрого ответа) ---------- */
  Q.isComplex = function (q) {
    var w = words(q).length;
    return COMPLEX.test(q) || w > 14 || (q.match(/\?/g) || []).length > 1 || /\bи\b.*\bи\b/.test(q) && w > 9;
  };
  // 'fast' — короткий вопрос про одну вещь; 'precise' — всё остальное
  Q.autoQuality = function (q) {
    if (Q.isComplex(q)) return 'precise';
    return words(q).length <= 9 ? 'fast' : 'precise';
  };

  /* ---------- ответ ---------- */
  function docHits(docs, key) {
    // страницы в документах беседы, где встречается обозначение; берём первый документ с попаданиями
    for (var i = 0; i < docs.length; i++) {
      var x = docs[i]; if (!x.S) continue;
      var r; try { r = RC.Search.search(x.S, key, { limit: 12 }); } catch (e) { continue; }
      var pages = {}, names = {};
      (r.devices || []).forEach(function (dv) {
        var dk = lat(dv.d).replace(/^[+=]?[A-Z0-9]{1,3}-/, '').replace(/^-/, '');
        if (dk !== key && lat(dv.d) !== key) return;
        names[dv.d] = 1;
        (dv.refs || []).forEach(function (rf) { if (rf[0]) pages[rf[0]] = 1; });
      });
      var pl = Object.keys(pages).map(Number).sort(function (a, b) { return a - b; });
      if (pl.length) return { doc: x.doc, pages: pl, names: Object.keys(names), terms: r.terms || [] };
    }
    return null;
  }
  function itemLines(it, L) {
    var full = it.id.replace(/^[a-z0-9]+\|/, ''), s = it.s || 'rci02', kinds = (RC.LOC && RC.LOC.kinds) || {}, zones = (RC.LOC && RC.LOC.zones) || {};
    var out = ['**' + esc(full) + '** — ' + esc(it.n) + ' *(' + esc(L.src[s] || s) + ')*'];
    if (kinds[it.k]) out.push('- Тип: ' + esc(kinds[it.k]));
    var where = it.zr || zones[it.z] || '';
    if (where || it.ar) out.push('- Где: ' + esc([where, it.ar && it.ar !== where ? it.ar : ''].filter(Boolean).join(' · ')));
    if (it.d && it.d.length) out.push('- По спецификации: ' + esc(clip(it.d.join('; '), 160)));
    if (it.a && it.a.length) out.push('- Артикул Van de Wiele: ' + esc(it.a.join(', ')));
    if (it.pg && it.pg.length) out.push('- Лист схемы: ' + esc(it.pg.slice(0, 4).map(function (p) { return p[0] + (p[2] ? ' (' + clip(p[2], 60) + ')' : ''); }).join('; ')));
    return out;
  }

  function answerError(code, q, docs) {
    var cat = errCatalog().filter(function (e) { return sameCode(e.code, code); });
    var docHit = null;
    return Promise.all(docs.map(function (x) {
      if (!x.S || !RC.Errors || !RC.Errors.get) return null;
      return RC.Errors.get(x.S, x.doc.id).then(function (r) {
        var e = (r.ents || []).filter(function (en) { return sameCode(en.code, code); })[0];
        if (e && !docHit) docHit = { doc: x.doc, e: e };
      }, function () { return null; });
    })).then(function () {
      if (!cat.length && !docHit) return null;
      var t = [], sent = [], docId = null;
      t.push('**Код ' + code + '**');
      cat.slice(0, 3).forEach(function (e) {
        var src = e.k === 'VDW' ? 'каталог сообщений терминала (файлы HMI)' : e.k === 'CRP' ? 'каталог CRP' + (e.page ? ', стр. руководства ' + e.page : '') : e.k;
        t.push('');
        t.push('«' + esc(e.ru || e.en) + '»' + (e.en && e.ru ? ' (EN: ' + esc(e.en) + ')' : '') + ' — *' + src + '*');
        if (e.desc) t.push('- Что означает: ' + esc(clip(e.desc, 600)));
        if (e.acts && e.acts.length && e.acts[0]) t.push('- Что делать: ' + esc(clip(e.acts.join(' '), 700)).replace(/\s- /g, '\n  - '));
      });
      if (docHit) {
        var e2 = docHit.e; docId = docHit.doc.id; sent.push(e2.page);
        t.push('');
        t.push('В документе «' + esc(docHit.doc.name) + '»: **' + esc(e2.code) + ' — ' + esc(clip(e2.title, 140)) + '** (стр. ' + e2.page + ')');
        if (e2.text) t.push('- ' + esc(clip(e2.text, 500)));
      }
      var W = RC.Where, ds = W && W.devsForCode ? W.devsForCode(code) : [];
      if (ds.length) t.push('', 'Устройство контроллера по совпадению названий (условно): ' + ds.slice(0, 3).map(function (d) { return esc(d.n || d.id); }).join('; ') + '.');
      t.push('', '*Номера сообщений на разных станках и версиях ПО терминала могут не совпадать: сверьте текст с экраном.*');
      return { kind: 'error', text: t.join('\n'), sent: sent, docId: docId, hl: [code], code: code };
    });
  }

  function answerDesignation(d, docs) {
    var L = loc(), t = [], hit = docHits(docs, d.key);
    var items = d.items.slice().sort(function (a, b) { return ((a.s || 'rci02') === 'rci02' ? 0 : 1) - ((b.s || 'rci02') === 'rci02' ? 0 : 1); });
    var main = items.filter(function (it) { return (it.s || 'rci02') === 'rci02'; });
    if (!main.length) main = items.slice(0, 1);
    if (!main.length && !hit) return null;
    if (main.length > 1) t.push('Обозначение **' + esc(d.key) + '** есть в нескольких местах схемы (' + main.length + '):');
    main.slice(0, 4).forEach(function (it, i) { if (i || main.length > 1) t.push(''); t = t.concat(itemLines(it, L)); });
    if (main.length > 4) t.push('', '…и ещё ' + (main.length - 4) + ' — см. «Где что».');
    var others = items.filter(function (it) { return main.indexOf(it) < 0; });
    if (others.length) {
      var bySrc = {}; others.forEach(function (it) { var s = L.src[it.s] || it.s; (bySrc[s] = bySrc[s] || []).push(it.n); });
      t.push('', 'На других станках: ' + Object.keys(bySrc).slice(0, 4).map(function (s) { return s + ' — ' + esc(clip(bySrc[s][0], 60)); }).join('; ') + '.');
    }
    var sent = [], docId = null;
    if (hit) {
      docId = hit.doc.id; sent = hit.pages.slice(0, 20);
      t.push('', 'В документе «' + esc(hit.doc.name) + '» (' + esc(hit.names.slice(0, 3).join(', ')) + '): ' + sent.map(function (p) { return 'стр. ' + p; }).join(', ') + (hit.pages.length > sent.length ? ' …' : '') + '.');
    } else if (docs.length) t.push('', '*В документах беседы это обозначение не найдено.*');
    return { kind: 'des', text: t.join('\n'), sent: sent, docId: docId, hl: [d.key].concat(hit ? hit.names : []), whereId: main[0] ? main[0].id : null };
  }

  function answerPages(q, docs) {
    var rest = q.replace(/на\s+как(ой|их)\s+(стр\S*|лист\S*)|как(ая|ие|ой)\s+(страниц\S*|лист\S*)|где\s+(в\s+документе|на\s+схеме|в\s+схеме|найти|посмотреть)|найди|покажи(\s+(стр\S*|лист\S*|где))?|номер\S*\s+(страниц\S*|лист\S*)/gi, ' ').replace(/[?«»"]/g, ' ').replace(/\b(в|на|про|о|об|для|документе|схеме|страниц[аеыу]?)\b/gi, ' ').replace(/\s+/g, ' ').trim();
    if (rest.length < 3) return null;
    for (var i = 0; i < docs.length; i++) {
      var x = docs[i]; if (!x.S) continue;
      var r; try { r = RC.Search.search(x.S, rest, { limit: 6 }); } catch (e) { continue; }
      var res = (r.results || []).filter(function (p) { return p.score >= 4; }).slice(0, 6);
      if (!res.length) continue;
      var t = ['Где в документе «' + esc(x.doc.name) + '» встречается «' + esc(rest) + '» (поиск по индексу, лучшие совпадения):', ''];
      res.forEach(function (p) { t.push('- стр. ' + p.page + (p.printed ? ' (лист ' + esc(p.printed) + ')' : '') + (p.title ? ' — ' + esc(clip(p.title, 90)) : '')); });
      return { kind: 'pages', text: t.join('\n'), sent: res.map(function (p) { return p.page; }), docId: x.doc.id, hl: r.terms || [] };
    }
    return null;
  }

  /* resolve(q, docs[{doc,S}]) → Promise<ответ|null>. null — вопрос для ИИ. */
  Q.resolve = function (q, docs) {
    var t0 = Date.now();
    q = String(q || '').trim(); docs = docs || [];
    if (!q || q.length > 140 || Q.isComplex(q)) return Promise.resolve(null);
    var p = Promise.resolve(null), code = errCode(q);
    if (code) p = answerError(code, q, docs);
    return p.then(function (r) {
      if (r) return r;
      var ds = designations(q, docs);
      if (ds.length === 1 && (DES_KW.test(q) || words(q).length <= 2) && words(q).length <= 9) return answerDesignation(ds[0], docs);
      if (!ds.length && PAGE_KW.test(q)) return answerPages(q, docs);
      return null;
    }).then(function (r) { if (r) r.ms = Date.now() - t0; return r; }, function () { return null; });
  };
  Q._designations = designations; Q._errCode = errCode;
})(window);
