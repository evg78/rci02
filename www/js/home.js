/* 1.66.0 — 🏠 «Главная» и ✅ «Тренажёр». Идеи взяты из доработки PRO 2.0 и сделаны полезнее:
   «Главная» — один поиск сразу по кодам ошибок, документам станка, случаям канала; журнал проверки; инструменты.
   Не навязывается при запуске (включается в настройке «Открывать при запуске»).
   «Тренажёр» — вопросы из реального каталога кодов ошибок (CRP / VDW) + основы безопасности. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, esc = RC.esc;
  var H = RC.Home = { state: { q: '', busy: false } }, ST = H.state;

  H.norm = function (v) { return String(v || '').trim().toLowerCase().replace(/ё/g, 'е'); };
  // коды: число сравнивается целиком с учётом ведущих нулей (0264 = 264); текст — все слова в названии/описании
  H.codes = function (q) {
    q = H.norm(q); if (!q || !RC.ErrorsBuiltin) return [];
    var num = /^\d+$/.test(q), words = q.split(/\s+/), ex = RC.Exact.on();
    return RC.ErrorsBuiltin.all().filter(function (e) {
      if (num) return /^\d+$/.test(String(e.code)) && Number(e.code) === Number(q);
      if (ex) return RC.Exact.test([e.code, e.ru, e.en, e.desc].join(' \u2022 '), q);
      var t = H.norm([e.code, e.ru, e.en, e.desc].join(' '));
      return words.every(function (w) { return t.indexOf(w) >= 0; });
    });
  };
  // документы: страницы из готовых документов выбранного станка (или всех), лучшие сверху
  H.docs = function (q, n) {
    var m = RC.Machines && RC.Machines.active();
    var ds = (m ? RC.Machines.docs(m) : S.docs).filter(function (d) { return d.status === 'ready' && d.kind !== 'image'; }).slice(0, 25);
    return Promise.all(ds.map(function (d) {
      return RC.getSearcher(d.id).then(function (Sx) {
        var r = RC.Search.search(Sx, q, RC.Exact.on() ? { exact: true, limit: 30 } : {}); return (r.results || []).slice(0, 3).map(function (x) { return { doc: d, page: x.page, score: x.score || 0, title: x.title || '', printed: x.printed || '', snippet: x.snippet || '', terms: r.terms || [] }; });
      }, function () { return []; });
    })).then(function (a) { return [].concat.apply([], a).sort(function (x, y) { return y.score - x.score; }).slice(0, n || 6); });
  };

  var TOOLS = [['errs', '⚠️', 'Коды ошибок'], ['search', '🔍', 'Поиск в документах'], ['where', '📍', 'Где что'], ['sig', '🔌', 'Сигналы'], ['tg', '📣', 'Случаи канала'], ['base', '🗄', 'База решений'], ['diag', '🩺', 'Журнал проверок'], ['chat', '💬', 'ИИ-чат'], ['quiz', '✅', 'Тренажёр']];
  function steps() { return ['Записать точный текст сообщения, модель и номер станка.', 'Сверить сообщение с документацией именно этой модели.', 'Найти связанные элементы по электросхеме (лист, клеммы, провода).', 'Записать результаты проверок и измерений (значение, точка, условия).', 'Записать подтверждённую причину и что сделано.'].map(function (t) { return { id: RC.uid(), text: t, page: null, docId: null, state: 'todo', result: '', note: '', ts: 0 }; }); }

  function results(view) {
    var out = view.querySelector('#hm-res'); if (!out) return;
    var q = ST.q.trim(); if (!q) { out.innerHTML = ''; return; }
    var hits = H.codes(q), h = RC.Exact.on() ? RC.Exact.note(q) : '';
    h += RC.Overview ? RC.Overview.html(q) : '';
    h += '<div class="card"><b>⚠️ Коды ошибок: ' + hits.length + '</b>' + (hits.length ? hits.slice(0, 6).map(function (e) {
      return '<div class="item tap" data-hm="code" data-c="' + esc(e.code) + '"><div style="flex:1;min-width:0"><b>' + esc(e.code) + '</b> · ' + esc(e.ru || e.en) + '<div class="small muted">' + esc(e.k + (e.page ? ' · печатная стр. ' + e.page : '') + (e.tr ? ' · перевод' : '')) + '</div></div></div>';
    }).join('') + (hits.length > 6 ? '<div class="small muted">и ещё ' + (hits.length - 6) + ' — в «Кодах ошибок»</div>' : '') : '<div class="small muted">Нет в каталоге кодов.</div>') + '<div class="small muted" style="margin-top:4px">Совпадение кода в каталоге другой модели — подсказка, не подтверждение причины.</div></div>';
    h += '<div class="card" id="hm-docs"><b>📄 Документы' + ((RC.Machines && RC.Machines.active()) ? ' станка «' + esc(RC.Machines.active().name) + '»' : '') + '</b><div class="small muted">Ищу…</div></div>';
    h += RC.Atlas ? RC.Atlas.blockHtml(q) : '';
    h += (RC.TG && RC.TG.blockHtml ? RC.TG.blockHtml(q, { title: 'Было в канале', n: 3, exact: RC.Exact.on(), must: RC.Exact.on() ? null : /^\d{3,}$/.test(q) ? new RegExp('(^|\\D)' + q + '(\\D|$)') : null }) : '');
    h += '<div class="row wrap" style="gap:6px;margin:6px 0"><button data-hm="where">📍 Где что</button><button data-hm="base">🗄 База</button><button data-hm="chat">💬 Спросить ИИ</button><button class="pri" data-hm="diag">🩺 Создать журнал проверки</button></div>';
    out.innerHTML = h;
    var tok = ST.tok = {};
    H.docs(q, 6).then(function (L) {
      if (ST.tok !== tok) return;
      var box = view.querySelector('#hm-docs'); if (!box) return;
      box.innerHTML = '<b>📄 Документы: ' + (L.length ? 'лучшие страницы' : 'ничего не найдено') + '</b>' + L.map(function (x, i) {
        return '<div class="item tap" data-hm="page" data-i="' + i + '"><div style="flex:1;min-width:0"><div class="t">' + esc(x.doc.name) + ' · стр. ' + x.page + (x.printed ? ' · лист ' + esc(x.printed) : '') + '</div>' + (x.title ? '<div class="small">' + esc(x.title) + '</div>' : '') + (x.snippet ? '<div class="small muted">' + RC.accent(esc(x.snippet)) + '</div>' : '') + '</div></div>';
      }).join('') + (L.length ? '<button class="small" data-hm="search" style="margin-top:4px">Все результаты в «Поиске»</button>' : '');
      box._hits = L;
    });
  }

  RC.tabs.home = function (view) {
    var M = RC.Machines, m = M && M.active(), ml = M ? M.list() : [];
    view.innerHTML = '<div class="card hm-hero"><div class="row" style="justify-content:space-between;align-items:center"><b style="font-size:18px">🏠 Главная</b>' +
      '<label class="small row" style="gap:4px"><input type="checkbox" id="hm-start"' + (S.settings.homeStart ? ' checked' : '') + '> открывать при запуске</label></div>' +
      (ml.length ? '<label class="f">Станок</label><select id="hm-m"><option value="">Все станки</option>' + ml.map(function (x) { return '<option value="' + esc(x.id) + '"' + (m && m.id === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>' : '') +
      '<form id="hm-f" class="row" style="margin-top:8px;gap:6px"><input id="hm-q" type="search" maxlength="200" placeholder="Код ошибки, обозначение или неисправность" value="' + esc(ST.q) + '" style="flex:1"><button class="pri">Найти</button></form>' +
      '<div class="small muted" style="margin-top:4px">Сразу по каталогу кодов, документам станка и случаям канала. Работает без интернета.</div></div>' +
      '<div id="hm-res"></div>' + (RC.Backup && RC.Backup.card ? RC.Backup.card() : '') +
      '<div class="hm-grid">' + TOOLS.map(function (t) { return '<button data-go="' + t[0] + '"><span>' + t[1] + '</span>' + esc(t[2]) + '</button>'; }).join('') + '</div>' +
      '<div class="card" id="hm-recent"><b>🩺 Последние проверки</b><div class="small muted">Загрузка…</div></div>';
    var sm = view.querySelector('#hm-m'); if (sm) sm.onchange = function () { M.setActive(this.value || null); RC.go('home'); };
    view.querySelector('#hm-start').onchange = function () { S.settings.homeStart = this.checked; RC.saveSettings(); };
    view.querySelector('#hm-f').onsubmit = function (e) { e.preventDefault(); ST.q = view.querySelector('#hm-q').value.trim(); results(view); };
    results(view);
    view.onclick = function (e) {
      var b = e.target.closest('[data-go],[data-hm],[data-sess]'); if (!b) return;
      if (b.hasAttribute('data-go')) { var id = b.getAttribute('data-go'); if (id === 'diag') S.diagCur = null; RC.go(id); return; }
      if (b.hasAttribute('data-sess')) { S.diagCur = b.getAttribute('data-sess'); RC.go('diag'); return; }
      var a = b.getAttribute('data-hm'), q = ST.q;
      if (a === 'code') { RC.Errors.state.src = 'builtin'; Object.assign(RC.ErrorsBuiltin.state, { q: b.getAttribute('data-c'), src: 'all', more: 50, open: {} }); RC.go('errs'); }
      else if (a === 'page') { var x = (view.querySelector('#hm-docs')._hits || [])[+b.getAttribute('data-i')]; if (x) RC.Viewer.open({ docId: x.doc.id, name: x.doc.name, page: x.page, hl: x.terms }); }
      else if (a === 'search') { var mm = M && M.active(), ids = mm ? M.docs(mm).filter(function (d) { return d.status === 'ready'; }).map(function (d) { return d.id; }) : null; RC.searchFor(q, null, ids && ids.length ? ids : null); }
      else if (a === 'where') { Object.assign(RC.Where.state, { q: q, sel: null, f: '', area: '', more: 60 }); RC.go('where'); }
      else if (a === 'base') { Object.assign(RC.Base.state, { q: q, mach: '', edit: null, focus: null }); RC.go('base'); }
      else if (a === 'chat') RC.chatDraft('Станок: ' + ((M && M.active() || {}).name || 'уточнить') + '. ' + q);
      else if (a === 'diag') {
        if (ST.busy) return; ST.busy = true; b.disabled = true;
        RC.Diag.create('Проверка: ' + q, { code: /^\d+$/.test(q) ? q : '', steps: steps() }).then(function (x) { ST.busy = false; S.diagCur = x.id; RC.go('diag'); }, function () { ST.busy = false; b.disabled = false; RC.toast('Не удалось сохранить журнал'); });
      }
    };
    var rc = view.querySelector('#hm-recent');
    if (RC.Diag) RC.Diag.all().then(function (a) {
      if (!document.documentElement.contains(rc)) return;
      var rows = a.filter(function (x) { return !m || !x.machineId || x.machineId === m.id; }).sort(function (x, y) { return y.updated - x.updated; }).slice(0, 5);
      rc.innerHTML = '<b>🩺 Последние проверки</b>' + (rows.map(function (x) { return '<div class="item tap" data-sess="' + esc(x.id) + '"><div style="flex:1"><b>' + esc(x.title) + '</b><div class="small muted">' + (x.status === 'open' ? 'открыта' : 'закрыта') + ' · ' + new Date(x.updated).toLocaleDateString('ru-RU') + '</div></div></div>'; }).join('') || '<div class="small muted">Пока нет. Найдите код или неисправность и нажмите «Создать журнал проверки».</div>');
    }, function () { rc.innerHTML = '<b>🩺 Последние проверки</b><div class="small muted">Журнал недоступен</div>'; });
  };

  /* ---------- ✅ Тренажёр ---------- */
  var BASICS = [
    ['Что означает совпадение кода ошибки в каталоге другой модели?', ['Подтверждённая причина', 'Подсказка — нужна сверка с документацией своей модели', 'Можно сразу менять плату'], 1, 'Код сам по себе не доказывает причину: тексты и причины у моделей отличаются.'],
    ['Что означает NC у контакта?', ['Нормально замкнутый', 'Нет соединения', 'Нормально разомкнутый'], 0, 'NC — замкнут в обычном (не нажатом, обесточенном) состоянии.'],
    ['Что обязательно перед работой в обесточенном шкафу?', ['Нажать «Стоп»', 'Выключить экран', 'Отключить и заблокировать источники (LOTO) и проверить отсутствие напряжения'], 2, 'Учитывайте и остаточную энергию: конденсаторы приводов, пружины, пневматику.'],
    ['Что доказывает анимация электросхемы в программе?', ['Работу учебной модели', 'Реальное напряжение в шкафу', 'Исправность двигателя'], 0, 'Симулятор не получает измерений с реального станка.'],
    ['Что записать после измерения?', ['Только «норма»', 'Значение, единицу, точку и условия измерения', 'Предполагаемую причину как факт'], 1, 'Воспроизводимые записи помогают проверить выводы и пригодятся коллегам.']
  ];
  var QZ = H.quiz = { mode: 'codes', n: 0, ok: 0, cur: null, ans: null, src: 'all' };
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // вопрос из каталога: код → название или название → код; варианты — из того же каталога
  H.codeQuestion = function (src) {
    var all = (RC.ErrorsBuiltin ? RC.ErrorsBuiltin.all() : []).filter(function (e) { return (src === 'all' || e.k === src) && /^\d+$/.test(String(e.code)) && (e.ru || '').length > 6 && !e.tr; });
    if (all.length < 4) return null;
    var e = all[Math.floor(Math.random() * all.length)], pool = all.filter(function (x) { return x.k === e.k && x.code !== e.code && x.ru !== e.ru; });
    var wrong = shuffle(pool.slice()).slice(0, 3), rev = Math.random() < 0.35;
    var opts = shuffle([e].concat(wrong));
    return { e: e, rev: rev, q: rev ? 'Какой код у сообщения «' + e.ru + '»?' : 'Что означает код ' + e.code + ' (' + e.k + ')?', opts: opts.map(function (x) { return rev ? x.code : x.ru; }), right: opts.indexOf(e), why: (e.desc ? e.desc.slice(0, 300) : '') + (e.acts && e.acts[0] ? '\nЧто делать: ' + String(e.acts[0]).slice(0, 220) : '') + (e.page ? '\nКаталог CRP, печатная стр. ' + e.page : '') };
  };
  function nextQ() {
    QZ.ans = null;
    if (QZ.mode === 'basics') { var b = BASICS[QZ.n % BASICS.length]; QZ.cur = { q: b[0], opts: b[1], right: b[2], why: b[3] }; }
    else QZ.cur = H.codeQuestion(QZ.src);
  }
  RC.tabs.quiz = function (view) {
    if (!QZ.cur) nextQ();
    var c = QZ.cur, best = S.settings.quizBest || 0, done = QZ.ans !== null;
    view.innerHTML = '<div class="card"><div class="row wrap" style="gap:6px"><button class="small' + (QZ.mode === 'codes' ? ' pri' : '') + '" data-qm="codes">Коды ошибок</button><button class="small' + (QZ.mode === 'basics' ? ' pri' : '') + '" data-qm="basics">Основы и безопасность</button>' +
      (QZ.mode === 'codes' ? '<select id="qz-src" style="width:auto"><option value="all"' + (QZ.src === 'all' ? ' selected' : '') + '>CRP + VDW</option><option value="CRP"' + (QZ.src === 'CRP' ? ' selected' : '') + '>CRP / RCi / RCe</option><option value="VDW"' + (QZ.src === 'VDW' ? ' selected' : '') + '>VDW (терминал)</option></select>' : '') + '</div>' +
      '<div class="small muted" style="margin-top:6px">Ответов: ' + QZ.n + ' · верно: ' + QZ.ok + (QZ.n ? ' (' + Math.round(QZ.ok * 100 / QZ.n) + '%)' : '') + ' · лучшая серия: ' + best + '</div></div>' +
      (c ? '<div class="card"><h3 style="margin-top:0">' + esc(c.q) + '</h3>' + c.opts.map(function (t, i) { return '<button class="qz-a' + (done ? (i === c.right ? ' ok' : i === QZ.ans ? ' bad' : '') : '') + '" data-a="' + i + '"' + (done ? ' disabled' : '') + '>' + esc(t) + '</button>'; }).join('') +
        (done ? '<div class="small" style="margin-top:8px;white-space:pre-wrap"><b>' + (QZ.ans === c.right ? '✅ Верно.' : '❌ Неверно.') + '</b> ' + esc(c.why || '') + '</div><div class="row" style="margin-top:8px;gap:6px"><button class="pri" id="qz-next">Дальше</button>' + (c.e ? '<button id="qz-open">Открыть в «Кодах ошибок»</button>' : '') + '</div>' : '') + '</div>' : '<div class="card muted">Каталог кодов не загружен.</div>') +
      '<div class="card"><b>⚡ Практика на моделях электрики</b><div class="small muted">Учебные модели программы (условная логика, не цифровой двойник).</div><div class="row wrap" style="gap:6px;margin-top:6px">' +
      (RC.MachEl && RC.MachEl.diagrams ? ['ov', 'p24', 'estop', 'bcu', 'lub', 'pf'].filter(function (k) { return RC.MachEl.diagrams[k]; }).map(function (k) { return '<button class="small" data-dg="' + k + '">' + esc(RC.MachEl.diagrams[k].n) + '</button>'; }).join('') : '') + '</div></div>';
    var sel = view.querySelector('#qz-src'); if (sel) sel.onchange = function () { QZ.src = this.value; nextQ(); RC.go('quiz'); };
    view.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-qm')) { QZ.mode = b.getAttribute('data-qm'); nextQ(); RC.go('quiz'); }
      else if (b.hasAttribute('data-a') && QZ.ans === null) {
        QZ.ans = +b.getAttribute('data-a'); QZ.n++;
        if (QZ.ans === c.right) { QZ.ok++; QZ.streak = (QZ.streak || 0) + 1; if (QZ.streak > (S.settings.quizBest || 0)) { S.settings.quizBest = QZ.streak; RC.saveSettings(); } } else QZ.streak = 0;
        RC.go('quiz');
      }
      else if (b.id === 'qz-next') { nextQ(); RC.go('quiz'); }
      else if (b.id === 'qz-open' && c.e) { RC.Errors.state.src = 'builtin'; Object.assign(RC.ErrorsBuiltin.state, { q: c.e.code, src: 'all', more: 50, open: {} }); RC.go('errs'); }
      else if (b.hasAttribute('data-dg')) RC.Mach.openEl(b.getAttribute('data-dg'));
    };
  };
})(window);
