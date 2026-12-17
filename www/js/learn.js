/* 1.50.0 — «🧠 Изучение»: по кнопке на 30 мин / 1 ч / 2 ч приложение в фоне изучает документы прикреплённых папок.
   Шаги: 1) проверка папок — новые и изменённые файлы импортируются; 2) обработка (индекс, OCR) необработанных;
   3) офлайн-разбор каждого документа: станки (RCi02, CRX82, CRP92, RCE2+, CRT83), обозначения устройств из перечней
      «Сигналов» и номера сообщений терминала — с номерами страниц (связи появляются в карточках устройств и сообщений);
   4) по желанию — ИИ: краткая справка по документу и «находки» (неисправность → причина → устранение, настройки,
      процедуры) строго по тексту страниц; каждая находка проверяется программой по странице (слова находки должны быть
      на этой странице), непроверенные отбрасываются. Находки попадают во «Входящие» — в «Базу» только после вашего решения.
   Работа идёт со службой фона (приложение не засыпает), остановить можно в любой момент; прогресс сохраняется. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, L = RC.Learn = {};
  var KEY = 'learn:v1', DATA = null, RUN = null;
  var MACH = [['rci02', /\bRCi\s?-?0?2\b/i, 'RCi02'], ['crx82', /\bCRX\s?-?82\b/i, 'CRX82'], ['crp92', /\bCRP\s?-?92\b/i, 'CRP92'], ['rce2s', /\bRCE\s?-?2\+?/i, 'RCE2+'], ['crt83', /\bCRT\s?-?83\b/i, 'CRT83']];
  function esc(s) { return RC.esc(s == null ? '' : String(s)); }
  function clip(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function now() { return Date.now(); }
  function load() {
    if (DATA) return Promise.resolve(DATA);
    return RC.DB.kvGet(KEY, null).then(function (d) { DATA = d && d.v === 1 ? d : { v: 1, docs: {}, inbox: [], log: [] }; return DATA; }, function () { DATA = { v: 1, docs: {}, inbox: [], log: [] }; return DATA; });
  }
  var saveT = null;
  function save(soon) { clearTimeout(saveT); if (soon) return RC.DB.kvSet(KEY, DATA); saveT = setTimeout(function () { RC.DB.kvSet(KEY, DATA); }, 800); return Promise.resolve(); }
  L.data = function () { return DATA; };
  L.load = load;
  function log(t) { if (!DATA) return; DATA.log.unshift({ t: now(), m: t }); if (DATA.log.length > 120) DATA.log.length = 120; if (RUN) RUN.msg = t; refresh(); }
  function refresh() { if (RC.S.tab === 'learn' && !RC.modalOpen()) RC.go('learn', true); }
  function folderDocs() { return (RC.S.docs || []).filter(function (d) { return d.src && d.src.folder && !d.src.gone; }); }

  /* ---------- офлайн-разбор документа ---------- */
  var DESRE = /(?:^|[^A-Za-z0-9+\-])([+\-]?[A-Z]{1,4}-[A-Z]{1,3}\d{1,4}[A-Z]{0,3}|-?[A-Z]{1,2}\d{1,4}[A-Z]?)(?=$|[^A-Za-z0-9])/g;
  function knownDevices() {
    if (L._kd) return L._kd;
    var full = {}, short = {}; if (!RC.SIGD) return (L._kd = { full: full, short: short });
    Object.keys(RC.SIGD).forEach(function (m) { Object.keys(RC.SIGD[m].N || {}).forEach(function (dv) { (full[dv] = full[dv] || []).push(m); var sh = dv.replace(/^\+/, '').split('-').pop(); if (/^[A-Z]{1,2}\d/.test(sh)) (short[sh] = short[sh] || {})[dv] = 1; }); });
    return (L._kd = { full: full, short: short });
  }
  function msgNums() { if (L._mn) return L._mn; var o = {}, V = g.Sim && g.Sim.VDWMSG; if (V) V.r.forEach(function (r) { o[r[0]] = 1; }); return (L._mn = o); }
  function analyzeOffline(d, Sx) {
    var K = knownDevices(), MN = msgNums(), res = { v: d.indexedAt || 0, name: d.name, pages: Sx.index.pages.length, mach: {}, dev: {}, msg: {}, ts: now() };
    Sx.index.pages.forEach(function (pg, i) {
      var t = String(pg.text || ''), p = i + 1, m;
      MACH.forEach(function (x) { var c = (t.match(new RegExp(x[1].source, 'gi')) || []).length; if (c) res.mach[x[0]] = (res.mach[x[0]] || 0) + c; });
      DESRE.lastIndex = 0;
      while ((m = DESRE.exec(t))) {
        var tok = m[1].replace(/^-/, ''), hits = K.full[tok] || K.full['+' + tok] ? [K.full[tok] ? tok : '+' + tok] : (/^[+]/.test(tok) ? [] : Object.keys(K.short[tok] || {}));
        if (hits.length > 6) continue; // слишком общее короткое обозначение (S1, K1…) — без привязки
        hits.forEach(function (dv) { var a = res.dev[dv] = res.dev[dv] || []; if (a.indexOf(p) < 0 && a.length < 30) a.push(p); });
      }
      var re = /(?:error|fault|message|msg|alarm|сообщени\w*|ошибк\w*|аварі?\w*|код|code|№|nr\.?|no\.?)\s*[:#№]?\s*(\d{2,5})\b/gi;
      while ((m = re.exec(t))) { var n = +m[1]; if (MN[n]) { var b = res.msg[n] = res.msg[n] || []; if (b.indexOf(p) < 0 && b.length < 20) b.push(p); } }
    });
    // документ явно про определённые станки — оставляем обозначения только этих станков (RCi02 ст.2 — как RCi02)
    var ms = Object.keys(res.mach); if (ms.indexOf('rci02') >= 0) ms.push('rci02b');
    if (ms.length) Object.keys(res.dev).forEach(function (dv) { var mm = K.full[dv] || []; if (!mm.some(function (m) { return ms.indexOf(m) >= 0; })) delete res.dev[dv]; });
    return res;
  }

  /* ---------- ИИ: справка и находки (только по тексту, с проверкой по странице) ---------- */
  function aiPick() {
    var P = RC.AI.PROVIDERS, list = [], seen = {};
    [RC.S.settings.provider].concat((RC.S.settings.fallback && RC.S.settings.fallback.list) || [], RC.AI.ORDER || []).forEach(function (p) {
      if (!p || seen[p] || !P[p] || P[p].kind === 'manual' || !RC.getKey(p)) return; seen[p] = 1;
      var m = RC.S.settings.model && RC.S.settings.model[p]; if (m) list.push({ p: p, m: m });
    });
    list.sort(function (a, b) { return RC.AI.healthScore(a.p) - RC.AI.healthScore(b.p); });
    return list;
  }
  L.aiPick = aiPick;
  var SYS = 'Ты — инженер-электрик по ткацким станкам Van de Wiele. Тебе дан фрагмент технического документа (страницы с номерами). Извлеки ТОЛЬКО то, что прямо написано в тексте; ничего не добавляй от себя, не обобщай и не придумывай. Ответь ТОЛЬКО JSON.';
  function chunkPrompt(d, pages) {
    return 'Документ: «' + d.name + '». Страницы:\n' + pages.map(function (x) { return '=== стр. ' + x.p + ' ===\n' + x.t; }).join('\n\n') +
      '\n\nВерни JSON: {"summary":"о чём эти страницы, 1–2 предложения","machine":"станок, если явно указан, иначе пусто","items":[{"type":"fault|setting|procedure|spec","title":"кратко (до 80 знаков)","problem":"неисправность/ситуация или параметр","cause":"причина (если есть в тексте)","fix":"что делать / значение / порядок действий — как в тексте","devices":["обозначения из текста"],"page":номер_страницы,"quote":"дословная короткая цитата из этой страницы (5–15 слов), подтверждающая находку"}]}. Бери только практичное для электрика: неисправности и устранение, настройки и значения, порядок проверки. Если полезного нет — "items":[]. До 6 находок.';
  }
  function words(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е').split(/[^a-zа-я0-9]+/).filter(function (w) { return w.length >= 4; }); }
  function verify(item, Sx) {
    var pg = Sx.index.pages[(+item.page || 0) - 1]; if (!pg) return false;
    var txt = String(pg.text || '').toLowerCase().replace(/ё/g, 'е'), q = words(item.quote);
    if (q.length >= 3) { var hit = q.filter(function (w) { return txt.indexOf(w) >= 0; }).length; if (hit / q.length >= 0.7) return true; }
    var w = words([item.title, item.problem, item.fix].join(' ')); if (w.length < 3) return false;
    return w.filter(function (x) { return txt.indexOf(x) >= 0; }).length / w.length >= 0.5;
  }
  function aiChunk(d, Sx, from, R) {
    var pages = [], chars = 0, p = from, maxC = 14000;
    while (p <= Sx.index.pages.length && chars < maxC && pages.length < 8) { var t = String(Sx.index.pages[p - 1].text || '').slice(0, 4000); if (t.trim().length > 40) { pages.push({ p: p, t: t }); chars += t.length; } p++; }
    if (!pages.length) return Promise.resolve({ next: p, found: 0 });
    var cands = R.ai, i0 = 0;
    function tryAI(i) {
      var c = cands[i]; if (!c) return Promise.reject(new Error('ни один ИИ не ответил'));
      var h = RC.AI.generate({ provider: c.p, model: c.m, key: RC.getKey(c.p), system: SYS, messages: [{ role: 'user', text: chunkPrompt(d, pages) }], json: true });
      R.h = h;
      return h.promise.catch(function (e) { if (R.stop) throw e; if (i + 1 < Math.min(cands.length, 4)) { log('ИИ «' + c.p + '» не ответил (' + clip(e && e.message, 60) + ') — пробую следующий'); return tryAI(i + 1); } throw e; }).then(function (r) { return { r: r, c: c }; });
    }
    return tryAI(i0).then(function (x) {
      var raw = String((x.r && x.r.text) || ''), mm = /\{[\s\S]*\}/.exec(raw.replace(/```(?:json)?/g, '')), j = null;
      try { j = mm ? JSON.parse(mm[0]) : null; } catch (e) { j = null; }
      var D0 = DATA.docs[d.id], found = 0, drop = 0;
      if (j && j.summary) { D0.sum = D0.sum || []; D0.sum.push({ from: pages[0].p, to: pages[pages.length - 1].p, t: clip(j.summary, 300) }); if (j.machine) D0.aiMach = clip(j.machine, 40); }
      ((j && j.items) || []).slice(0, 6).forEach(function (it) {
        if (!it || !it.title) return;
        if (!verify(it, Sx)) { drop++; return; }
        var dup = DATA.inbox.some(function (z) { return z.doc === d.id && z.page === +it.page && z.title === clip(it.title, 90); }); if (dup) return;
        DATA.inbox.push({ id: RC.uid(), doc: d.id, docName: d.name, page: +it.page, type: String(it.type || 'fact'), title: clip(it.title, 90), problem: clip(it.problem, 400), cause: clip(it.cause, 400), fix: clip(it.fix, 700), devices: (Array.isArray(it.devices) ? it.devices : []).slice(0, 8).map(String), quote: clip(it.quote, 200), mach: D0.aiMach || '', st: 'new', by: x.c.p + ' · ' + x.c.m, ts: now() });
        found++;
      });
      R.stats.ai++; R.stats.found += found; R.stats.drop += drop;
      return { next: p, found: found, drop: drop };
    });
  }

  /* ---------- запуск ---------- */
  L.running = function () { return RUN; };
  L.start = function (minutes, opts) {
    if (RUN) return Promise.resolve();
    opts = opts || {};
    return load().then(function () {
      var ai = opts.ai ? aiPick() : [];
      var go = function () {
        RUN = { t0: now(), until: now() + minutes * 60000, min: minutes, ai: ai, useAI: !!(opts.ai && ai.length), stop: false, msg: 'Запуск…', stats: { synced: 0, indexed: 0, offline: 0, ai: 0, found: 0, drop: 0 } };
        RC.native.bgBegin('🧠 Изучаю документы папок (' + minutes + ' мин)');
        RUN.tick = setInterval(function () { if (!RUN) return; refresh(); }, 20000);
        log('Начато изучение на ' + minutes + ' мин' + (RUN.useAI ? ' (с ИИ: ' + ai.slice(0, 3).map(function (c) { return c.p; }).join(', ') + ')' : ' (без ИИ)'));
        loop().then(finish, function (e) { log('Остановлено: ' + clip(e && e.message, 120)); finish(); });
      };
      if (opts.ai && ai.length) return RC.ensureConsent(ai[0].p, 'текст страниц документов из прикреплённых папок (фоновое изучение).').then(function (ok) { if (!ok) { ai = []; opts.ai = false; } go(); });
      go();
    });
  };
  L.stop = function () { if (!RUN) return; RUN.stop = true; if (RUN.h) { try { RUN.h.cancel(); } catch (e) { } } log('Остановка по команде…'); };
  function finish() {
    if (!RUN) return; var s = RUN.stats;
    log('Готово: импорт/проверка папок — ' + s.synced + ', обработано документов — ' + s.indexed + ', разобрано офлайн — ' + s.offline + (RUN.useAI ? ', запросов к ИИ — ' + s.ai + ', находок — ' + s.found + ' (отброшено непроверенных — ' + s.drop + ')' : ''));
    DATA.last = { t: now(), stats: s, min: RUN.min };
    clearInterval(RUN.tick); RC.native.bgEnd(); RUN = null; L._idx = null; save(true); refresh();
    if (RC.native.notifyDone && RC.S.settings.bgNotify !== false) RC.native.notifyDone('Изучение документов завершено', 'Находок: ' + s.found + ', разобрано документов: ' + s.offline);
  }
  function timeLeft() { return RUN && !RUN.stop && now() < RUN.until; }
  function loop() {
    // 1) папки
    var step = Promise.resolve();
    if (RC.folders && RC.folders().length) step = step.then(function () { log('Проверяю прикреплённые папки…'); return RC.syncAll(true).then(function () { RUN.stats.synced = RC.folders().length; }, function () { }); });
    // 2) обработка необработанных
    step = step.then(function () {
      var todo = folderDocs().filter(function (d) { return d.status !== 'ready'; });
      if (todo.length) log('Обработка (индекс, OCR) документов: ' + todo.length);
      return todo.reduce(function (p, d) { return p.then(function () { if (!timeLeft()) return; if (d.status === 'ready') return; RUN.msg = 'Обработка: ' + d.name; refresh(); return RC.indexDoc(d.id).then(function () { if (RC.getDoc(d.id) && RC.getDoc(d.id).status === 'ready') RUN.stats.indexed++; }, function () { }); }); }, Promise.resolve());
    });
    // 3) офлайн-разбор
    step = step.then(function () {
      var ds = folderDocs().filter(function (d) { return d.status === 'ready' && (!DATA.docs[d.id] || DATA.docs[d.id].v !== (d.indexedAt || 0)); });
      if (ds.length) log('Офлайн-разбор документов: ' + ds.length);
      return ds.reduce(function (p, d) { return p.then(function () { if (!timeLeft()) return; RUN.msg = 'Разбор: ' + d.name; refresh(); return RC.getSearcher(d.id).then(function (Sx) { if (!Sx) return; var old = DATA.docs[d.id]; var r = analyzeOffline(d, Sx); if (old && old.v === r.v) { r.sum = old.sum; r.aiNext = old.aiNext; } DATA.docs[d.id] = r; RUN.stats.offline++; L._idx = null; save(); return new Promise(function (res) { setTimeout(res, 30); }); }); }); }, Promise.resolve());
    });
    // 4) ИИ по страницам, пока есть время
    step = step.then(function () {
      if (!RUN.useAI) return;
      var ds = folderDocs().filter(function (d) { var D0 = DATA.docs[d.id]; return d.status === 'ready' && !d.noCloud && D0 && (D0.aiNext || 1) <= D0.pages; });
      ds.sort(function (a, b) { return Object.keys(DATA.docs[b.id].mach).length - Object.keys(DATA.docs[a.id].mach).length; });
      if (ds.length) log('ИИ изучает документы: ' + ds.length);
      return ds.reduce(function (p, d) { return p.then(function () {
        var D0 = DATA.docs[d.id];
        return RC.getSearcher(d.id).then(function (Sx) {
          if (!Sx) return;
          return (function more() {
            if (!timeLeft() || (D0.aiNext || 1) > D0.pages) return;
            RUN.msg = 'ИИ: «' + d.name + '», стр. ' + (D0.aiNext || 1) + ' из ' + D0.pages; refresh();
            return aiChunk(d, Sx, D0.aiNext || 1, RUN).then(function (x) { D0.aiNext = x.next; save(); if (x.found) log('«' + d.name + '»: находок ' + x.found + (x.drop ? ' (отброшено непроверенных ' + x.drop + ')' : '')); return new Promise(function (res) { setTimeout(res, 3500); }).then(more); },
              function (e) { if (RUN.stop) return; log('«' + d.name + '»: ИИ недоступен — ' + clip(e && e.message, 90)); RUN.useAI = false; });
          })();
        });
      }); }, Promise.resolve());
    });
    return step;
  }

  /* ---------- связи для других разделов ---------- */
  function idx() {
    if (L._idx) return L._idx; var o = { dev: {}, msg: {} }; if (!DATA) return o;
    Object.keys(DATA.docs).forEach(function (id) { var D0 = DATA.docs[id]; if (!RC.getDoc(id)) return;
      Object.keys(D0.dev || {}).forEach(function (dv) { (o.dev[dv] = o.dev[dv] || []).push([id, D0.dev[dv]]); });
      Object.keys(D0.msg || {}).forEach(function (n) { (o.msg[n] = o.msg[n] || []).push([id, D0.msg[n]]); });
    });
    return (L._idx = o);
  }
  function refsHtml(list, terms) {
    return list.slice(0, 6).map(function (x) { var d = RC.getDoc(x[0]); return '<div class="ci-li"><span class="ci-ln">📄 <b>' + esc(d ? d.name : x[0]) + '</b><br><span class="small">' + x[1].slice(0, 12).map(function (p) { return '<a href="#" data-lpg="' + esc(x[0]) + '|' + p + '|' + esc(terms) + '">стр. ' + p + '</a>'; }).join(', ') + '</span></span></div>'; }).join('');
  }
  L.devHtml = function (dv) { var l = idx().dev[dv]; if (!l || !l.length) return ''; return '<div style="margin-top:8px"><b>🧠 В документах папок</b> <span class="small muted">(найдено при изучении)</span>' + refsHtml(l, dv.replace(/^\+/, '').split('-').pop()) + '</div>'; };
  L.msgHtml = function (n) { var l = idx().msg[n]; if (!l || !l.length) return ''; return '<div style="margin-top:8px"><b>🧠 В документах папок / In folder documents</b>' + refsHtml(l, String(n)) + '</div>'; };
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-lpg]'); if (!t) return; e.preventDefault(); e.stopPropagation(); var a = t.getAttribute('data-lpg').split('|'); if (RC.modalOpen()) RC.closeModal(); RC.openPage(a[0], +a[1], a[2] ? [a[2]] : []); }, true);
  load();

  /* ---------- экран ---------- */
  var TYPES = { fault: '⚠ Неисправность', setting: '⚙ Настройка', procedure: '🛠 Порядок работ', spec: '📏 Параметр', fact: 'ℹ Сведения' };
  RC.tabs.learn = function (view) {
    if (!DATA) { view.innerHTML = '<div class="status">Загрузка…</div>'; load().then(function () { RC.go('learn', true); }); return; }
    var F = RC.folders ? RC.folders() : [], fd = folderDocs(), ready = fd.filter(function (d) { return d.status === 'ready'; }).length, studied = fd.filter(function (d) { return DATA.docs[d.id]; }).length;
    var ai = aiPick(), h = '<div class="card"><b style="font-size:16px">🧠 Изучение документов папок</b><div class="small muted" style="margin:4px 0 8px">По кнопке приложение в фоне проверяет прикреплённые папки, обрабатывает новые файлы, разбирает документы (станки, обозначения устройств, номера сообщений терминала — со страницами) и, если включено, с помощью ИИ находит практичное: неисправности и их устранение, настройки, порядок проверки. Каждая находка ИИ проверяется по странице; в «Базу решений» попадает только после вашего решения.</div>' +
      '<div class="small">Папок: <b>' + F.length + '</b> · документов из папок: <b>' + fd.length + '</b> (обработано ' + ready + ', изучено ' + studied + ')</div>';
    if (!F.length) h += '<div class="warnbox" style="margin-top:8px">Нет прикреплённых папок — добавьте папку в «Файлах».</div>';
    if (RUN) {
      var left = Math.max(0, Math.round((RUN.until - now()) / 60000)), s = RUN.stats;
      h += '<div class="status" style="margin-top:10px">⏳ ' + esc(RUN.msg) + '</div><div class="small">Осталось ≈ ' + left + ' мин · обработано ' + s.indexed + ' · разобрано ' + s.offline + (RUN.useAI ? ' · запросов к ИИ ' + s.ai + ' · находок ' + s.found : '') + '</div><div class="row" style="margin-top:8px"><button class="danger" id="ln-stop">⏹ Остановить</button></div>';
    } else {
      h += '<div class="small" style="margin-top:10px"><b>Сколько изучать</b></div><div class="seg" id="ln-min"><button data-v="30">30 мин</button><button data-v="60" class="on">1 час</button><button data-v="120">2 часа</button></div>' +
        '<label class="row small" style="gap:6px;margin-top:8px;align-items:flex-start"><input type="checkbox" id="ln-ai"' + (ai.length ? (RC.S.settings.learnAI !== false ? ' checked' : '') : ' disabled') + '><span>🤖 Использовать ИИ (справки и находки по страницам) — ' + (ai.length ? 'первым: ' + esc((RC.AI.PROVIDERS[ai[0].p] || {}).name || ai[0].p) + '; запросы идут с паузой, чтобы не упираться в бесплатные лимиты; документы с пометкой «не в облако» ИИ не отправляются' : 'нет ИИ с ключом — будет только офлайн-разбор') + '</span></label>' +
        '<div class="row" style="margin-top:10px"><button class="pri" id="ln-go"' + (F.length ? '' : ' disabled') + '>▶ Начать изучение</button></div>' +
        (DATA.last ? '<div class="small muted" style="margin-top:6px">Последний раз: ' + esc(RC.fmtDate(DATA.last.t)) + ' · находок ' + DATA.last.stats.found + ', разобрано ' + DATA.last.stats.offline + '</div>' : '');
    }
    h += '</div>';
    var inbox = DATA.inbox.filter(function (x) { return x.st === 'new'; });
    h += '<div class="card"><b>📥 Находки для проверки: ' + inbox.length + '</b>' + (inbox.length ? '<div class="small muted">Каждая проверена по странице документа. «В Базу» откроет запись для правки и сохранения.</div>' : '<div class="small muted">Пока пусто.</div>') +
      inbox.slice(0, 40).map(function (x) { return '<div class="ln-it"><div><span class="chip">' + (TYPES[x.type] || TYPES.fact) + '</span> <b>' + esc(x.title) + '</b></div>' + (x.problem ? '<div class="small"><b>Что:</b> ' + esc(x.problem) + '</div>' : '') + (x.cause ? '<div class="small"><b>Причина:</b> ' + esc(x.cause) + '</div>' : '') + (x.fix ? '<div class="small"><b>Что делать:</b> ' + esc(x.fix) + '</div>' : '') + (x.devices.length ? '<div class="small">Обозначения: ' + x.devices.map(function (d) { return '<span class="chip">' + esc(d) + '</span>'; }).join(' ') + '</div>' : '') + (x.quote ? '<div class="small muted">«' + esc(x.quote) + '»</div>' : '') +
        '<div class="small muted"><a href="#" data-lpg="' + esc(x.doc) + '|' + x.page + '|">📄 ' + esc(x.docName) + ', стр. ' + x.page + '</a> · ' + esc(x.by) + '</div><div class="row wrap" style="gap:6px;margin-top:4px"><button class="small pri" data-lb="' + x.id + '">🗄 В Базу</button><button class="small" data-lx="' + x.id + '">✕ Отклонить</button></div></div>'; }).join('') + '</div>';
    var ds = fd.filter(function (d) { return DATA.docs[d.id]; });
    if (ds.length) h += '<div class="card"><b>📚 Изученные документы: ' + ds.length + '</b>' + ds.slice(0, 60).map(function (d) { var D0 = DATA.docs[d.id], mc = Object.keys(D0.mach).sort(function (a, b) { return D0.mach[b] - D0.mach[a]; }).map(function (k) { return MACH.filter(function (x) { return x[0] === k; })[0][2]; }); return '<details class="ln-doc"><summary><b>' + esc(d.name) + '</b> <span class="small muted">' + (mc.length ? '· ' + esc(mc.slice(0, 3).join(', ')) : '') + ' · устройств ' + Object.keys(D0.dev).length + ' · сообщений ' + Object.keys(D0.msg).length + (D0.aiNext ? ' · ИИ: стр. ' + Math.min(D0.aiNext - 1, D0.pages) + '/' + D0.pages : '') + '</span></summary>' + ((D0.sum || []).length ? (D0.sum || []).map(function (x) { return '<div class="small">стр. ' + x.from + '–' + x.to + ': ' + esc(x.t) + '</div>'; }).join('') : '<div class="small muted">Справки ИИ пока нет.</div>') + (Object.keys(D0.dev).length ? '<div class="small" style="margin-top:4px">Устройства: ' + Object.keys(D0.dev).slice(0, 40).map(function (dv) { return '<a href="#" data-lpg="' + esc(d.id) + '|' + D0.dev[dv][0] + '|' + esc(dv.split('-').pop()) + '">' + esc(dv) + '</a>'; }).join(', ') + '</div>' : '') + '</details>'; }).join('') + '</div>';
    if (DATA.log.length) h += '<div class="card"><details><summary><b>Журнал</b></summary>' + DATA.log.slice(0, 40).map(function (x) { return '<div class="small">' + esc(RC.fmtDate(x.t)) + ' — ' + esc(x.m) + '</div>'; }).join('') + '</details></div>';
    view.innerHTML = h;
    var e0, mins = 60;
    var segEl = view.querySelector('#ln-min'); if (segEl) [].forEach.call(segEl.querySelectorAll('button'), function (b) { b.onclick = function () { mins = +b.getAttribute('data-v'); [].forEach.call(segEl.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); }); }; });
    if ((e0 = view.querySelector('#ln-ai'))) e0.onchange = function () { RC.S.settings.learnAI = this.checked; RC.saveSettings(); };
    if ((e0 = view.querySelector('#ln-go'))) e0.onclick = function () { var a = view.querySelector('#ln-ai'); L.start(mins, { ai: !!(a && a.checked && !a.disabled) }).then(refresh); };
    if ((e0 = view.querySelector('#ln-stop'))) e0.onclick = function () { L.stop(); };
    view.onclick = function (ev) {
      var t = ev.target.closest('[data-lb]');
      if (t) { var x = DATA.inbox.filter(function (z) { return z.id === t.getAttribute('data-lb'); })[0]; if (!x) return; x.st = 'base'; save(true); RC.Base.newFrom({ err: x.title + (x.problem ? '\n' + x.problem : ''), cause: x.cause, fix: x.fix + '\n\nИсточник: «' + x.docName + '», стр. ' + x.page + (x.quote ? ' — «' + x.quote + '»' : ''), mach: x.mach, src: 'Изучение документов' }); return; }
      t = ev.target.closest('[data-lx]'); if (t) { var y = DATA.inbox.filter(function (z) { return z.id === t.getAttribute('data-lx'); })[0]; if (y) { y.st = 'no'; save(true); refresh(); } }
    };
  };
  L._analyze = analyzeOffline;
  // после удаления документов: убрать их разбор и находки
  L.prune = function () { if (!DATA) return; Object.keys(DATA.docs).forEach(function (id) { if (!RC.getDoc(id)) delete DATA.docs[id]; }); DATA.inbox = DATA.inbox.filter(function (x) { return RC.getDoc(x.doc) || x.st !== 'new'; }); L._idx = null; save(true); };
})(window);
