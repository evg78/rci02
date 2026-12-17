/* Журнал диагностики неисправности: запись с симптомом/кодом, чек-лист шагов и отметками «проверено / результат / замечание / страница».
   Все отметки ставит человек — приложение ничего не проверяет и не делает выводов. Отчёт сохраняется в PDF или текст. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc;
  var D = RC.Diag = {};
  var STATES = { todo: ['○', 'не проверено', ''], ok: ['✓', 'в норме', 'ok'], fail: ['✗', 'отклонение / неисправно', 'bad'], skip: ['—', 'пропущено', 'warn'] };
  var SAFETY = 'Перед работами в шкафу и на станке: отключите и заблокируйте питание, убедитесь в отсутствии напряжения, соблюдайте правила и допуски вашего предприятия. Подсказки приложения и ИИ не заменяют инструкцию и наряд.';
  var cache = null;

  function load() { return cache ? Promise.resolve(cache) : RC.DB.all('diag').then(function (a) { cache = a || []; return cache; }); }
  function save(s) { s.updated = Date.now(); var i = cache.indexOf(s); if (i < 0) cache.push(s); return RC.DB.put('diag', s); }
  D.all = function () { return load(); };
  D.reset = function () { cache = null; };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(t) { var d = new Date(t || Date.now()); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function newStep(text, page, docId) { return { id: RC.uid(), text: String(text || '').slice(0, 400), page: page || null, docId: docId || null, state: 'todo', result: '', note: '', ts: 0 }; }

  D.create = function (title, extra) {
    var m = RC.Machines && RC.Machines.activeId();
    var s = Object.assign({ id: 'g' + RC.uid(), title: String(title || 'Неисправность').slice(0, 120), code: '', machineId: m || null, docId: null, status: 'open', created: Date.now(), updated: Date.now(), safetyAck: 0, note: '', conclusion: '', steps: [] }, extra || {});
    return load().then(function () { return save(s).then(function () { return s; }); });
  };

  // выбор записи для добавления шагов: открытая запись или новая
  function pickSession(title) {
    return load().then(function (all) {
      var open = all.filter(function (s) { return s.status === 'open'; }).sort(function (a, b) { return b.updated - a.updated; }).slice(0, 8);
      return new Promise(function (resolve) {
        var h = '<h3 style="margin:0 0 6px">🩺 В какую запись журнала?</h3>' + (title ? '<div class="small muted" style="margin-bottom:6px">' + esc(title) + '</div>' : '') +
          '<div class="picklist">' + open.map(function (s) { return '<div class="item" data-id="' + s.id + '" style="cursor:pointer"><span style="flex:1;overflow-wrap:anywhere"><b>' + esc(s.title) + '</b><br><span class="small muted">шагов: ' + s.steps.length + ' · ' + fmt(s.updated) + '</span></span></div>'; }).join('') + '</div>' +
          '<div class="row wrap" style="margin-top:10px"><button class="pri" id="dp-new">＋ Новая запись</button><span class="sp"></span><button id="dp-no">Отмена</button></div>';
        var b = RC.modal(h);
        b.querySelector('#dp-no').onclick = function () { RC.closeModal(); resolve(null); };
        b.querySelector('#dp-new').onclick = function () { RC.closeModal(); RC.prompt('Неисправность / симптом', '', 'Например: ошибка 214, нет сигнала датчика S50').then(function (v) { if (v === null) return resolve(null); D.create(v.trim() || 'Неисправность').then(resolve); }); };
        [].forEach.call(b.querySelectorAll('.item[data-id]'), function (it) { it.onclick = function () { RC.closeModal(); var id = it.getAttribute('data-id'); resolve(open.filter(function (s) { return s.id === id; })[0]); }; });
      });
    });
  }

  // lines: [{page, text}]
  D.addSteps = function (docId, lines, title) {
    lines = (lines || []).filter(function (l) { return l && l.text; }).slice(0, 40);
    if (!lines.length) { RC.toast('Нечего добавлять'); return Promise.resolve(); }
    return pickSession(title).then(function (s) {
      if (!s) return;
      if (!s.docId && docId) s.docId = docId;
      lines.forEach(function (l) { s.steps.push(newStep(l.text, l.page, l.docId || docId)); });
      return save(s).then(function () {
        RC.toast('Добавлено шагов: ' + lines.length, 2400);
        S.diagCur = s.id; if (S.tab === 'diag') RC.go('diag', true);
      });
    });
  };
  D.setSteps = function (s, texts) { (texts || []).forEach(function (t) { s.steps.push(newStep(t, null, s.docId)); }); return save(s); };
  D.addPage = function (docId, page, title) { return D.addSteps(docId, [{ page: page, text: 'Проверить цепь на странице' + (title ? ' — ' + title : '') }]); };

  // шаги из ответа ИИ: строки нумерованного/маркированного списка; страница — первая «стр. N» в строке (только для одного документа)
  D.parseSteps = function (text, withPages) {
    var out = [];
    String(text || '').split(/\r?\n/).forEach(function (ln) {
      var m = /^\s*(?:\d{1,2}[.)]|[-•*])\s+(.+)$/.exec(ln); if (!m || out.length >= 30) return;
      var t = m[1].replace(/\*\*(.+?)\*\*/g, '$1').replace(/__(.+?)__/g, '$1').replace(/`([^`]+)`/g, '$1').trim();
      if (t.length < 6) return;
      var pm = withPages ? /(?:стр(?:аниц\w*)?\.?\s*)(\d{1,3})/i.exec(t) : null;
      out.push({ page: pm ? +pm[1] : null, text: t.slice(0, 300) });
    });
    return out;
  };
  D.fromMessage = function (docId, multi, text, question) {
    var steps = D.parseSteps(text, !multi);
    if (!steps.length) { RC.toast('В ответе нет списка шагов (нумерованных или маркированных пунктов). Можно добавить шаги вручную в журнале.', 4500); return; }
    D.addSteps(multi ? null : docId, steps, question ? question.slice(0, 100) : '');
  };

  /* ---------- Экран ---------- */
  var DS = { all: false };
  RC.tabs.diag = function (view) {
    $('#topright').innerHTML = '';
    load().then(function (all) {
      if (S.tab !== 'diag') return;
      var cur = S.diagCur && all.filter(function (s) { return s.id === S.diagCur; })[0];
      if (cur) return detail(view, cur);
      list(view, all);
    });
  };

  function list(view, all) {
    var m = RC.Machines && RC.Machines.active(), shown = all.filter(function (s) { return !m || DS.all || !s.machineId || !RC.Machines.get(s.machineId) || s.machineId === m.id; }).sort(function (a, b) { return b.updated - a.updated; });
    var h = '<div class="row" style="margin-bottom:8px"><button id="g-back">← Поиск</button><span class="sp"></span><button id="g-tpl">📋 Из чек-листа</button><button class="pri" id="g-new">＋ Новая запись</button></div>' +
      '<div class="warnbox" style="margin-bottom:8px">⚠ ' + esc(SAFETY) + '</div>';
    if (m) h += '<label class="row" style="margin-bottom:6px"><input type="checkbox" id="g-all"' + (DS.all ? ' checked' : '') + '> <span class="small">Показывать записи всех станков (рабочий станок: ' + esc(m.name) + ')</span></label>';
    if (!shown.length) h += '<div class="empty"><div class="big">🩺</div><h3>Записей пока нет</h3><p>Создайте запись о неисправности и ведите по ней чек-лист: что проверено, что измерено, что нашли, на какой странице схемы. Шаги можно добавить из ответа ИИ (кнопка «🩺 В журнал»), из трассировки и из просмотрщика.</p></div>';
    else h += shown.map(function (s) {
      var done = s.steps.filter(function (x) { return x.state !== 'todo'; }).length, bad = s.steps.filter(function (x) { return x.state === 'fail'; }).length;
      return '<div class="card" data-id="' + s.id + '" style="cursor:pointer"><div class="row"><b style="flex:1;overflow-wrap:anywhere">' + esc(s.title) + '</b><span class="chip ' + (s.status === 'open' ? 'warn' : 'ok') + '">' + (s.status === 'open' ? 'открыта' : 'закрыта') + '</span></div>' +
        '<div class="small muted">' + fmt(s.updated) + ' · шагов: ' + s.steps.length + ', проверено: ' + done + (bad ? ', отклонений: ' + bad : '') + (s.code ? ' · код: ' + esc(s.code) : '') + (s.machineId && RC.Machines.get(s.machineId) ? ' · ' + esc(RC.Machines.get(s.machineId).name) : '') + '</div></div>';
    }).join('');
    view.innerHTML = h;
    $('#g-back', view).onclick = function () { RC.go('search'); };
    $('#g-new', view).onclick = function () {
      RC.modal('<h3 style="margin:0 0 8px">Новая запись</h3><label class="small">Что случилось (симптом)</label><input id="gn-t" placeholder="Например: станок встал, нет сигнала утка">' +
        '<label class="small" style="margin-top:8px;display:block">Код ошибки (если есть)</label><input id="gn-c" placeholder="214">' +
        '<div class="row wrap" style="margin-top:10px"><span class="sp"></span><button id="gn-no">Отмена</button><button class="pri" id="gn-ok">Создать</button></div>');
      $('#gn-no').onclick = RC.closeModal;
      $('#gn-ok').onclick = function () {
        var t = $('#gn-t').value.trim(), c = $('#gn-c').value.trim(); if (!t && !c) { RC.toast('Опишите симптом или введите код ошибки'); return; }
        RC.closeModal(); D.create(t || ('Ошибка ' + c), { code: c.slice(0, 40), docId: (RC.activeDoc() || {}).id || null }).then(function (s) { S.diagCur = s.id; RC.go('diag'); });
      };
    };
    $('#g-tpl', view).onclick = function () { RC.Templates.pickChecklist(); };
    var ca = $('#g-all', view); if (ca) ca.onchange = function () { DS.all = ca.checked; RC.go('diag', true); };
    [].forEach.call(view.querySelectorAll('.card[data-id]'), function (c) { c.onclick = function () { S.diagCur = c.getAttribute('data-id'); RC.go('diag'); }; });
  }

  function detail(view, s) {
    var doc = RC.getDoc(s.docId);
    var h = '<div class="row" style="margin-bottom:8px"><button id="g-list">← Журнал</button><span class="sp"></span><button id="g-menu">⋯ Действия</button></div>' +
      '<div class="card"><div class="row"><b style="flex:1;overflow-wrap:anywhere">' + esc(s.title) + '</b><span class="chip ' + (s.status === 'open' ? 'warn' : 'ok') + '">' + (s.status === 'open' ? 'открыта' : 'закрыта') + '</span></div>' +
      '<div class="small muted">Начата ' + fmt(s.created) + (s.code ? ' · код ошибки: ' + esc(s.code) : '') + (doc ? ' · документ: ' + esc(doc.name) : '') + '</div>' +
      (s.note ? '<div class="small" style="margin-top:4px;overflow-wrap:anywhere">' + esc(s.note) + '</div>' : '') + '</div>';
    h += s.safetyAck ? '<div class="small muted" style="margin-bottom:8px">⚠ ' + esc(SAFETY) + ' <i>(принято к сведению ' + fmt(s.safetyAck) + ')</i></div>'
      : '<div class="warnbox" style="margin-bottom:8px">⚠ ' + esc(SAFETY) + '<div style="margin-top:6px"><button id="g-ack">Принято к сведению</button></div></div>';
    if (!s.steps.length) h += '<div class="empty"><p>Шагов пока нет. Добавьте вручную или из ответа ИИ / трассировки / просмотрщика.</p></div>';
    s.steps.forEach(function (st, i) {
      var sd = STATES[st.state];
      h += '<div class="card" data-s="' + st.id + '"><div class="row" style="align-items:flex-start"><span class="chip ' + sd[2] + '" style="min-width:20px;text-align:center">' + (i + 1) + '</span><div style="flex:1;overflow-wrap:anywhere">' + esc(st.text) +
        (st.page ? ' <a class="pg" data-d="' + (st.docId || s.docId || '') + '" data-p="' + st.page + '">стр. ' + st.page + '</a>' : '') + '</div></div>' +
        '<div class="seg" style="margin-top:6px">' + ['todo', 'ok', 'fail', 'skip'].map(function (k) { return '<button data-st="' + k + '" class="' + (st.state === k ? 'on' : '') + '" title="' + STATES[k][1] + '">' + STATES[k][0] + '</button>'; }).join('') + '</div>' +
        '<div class="small muted" style="margin-top:4px">' + sd[1] + (st.ts ? ' · ' + fmt(st.ts) : '') + '</div>' +
        (st.result ? '<div class="small" style="overflow-wrap:anywhere"><b>Результат:</b> ' + esc(st.result) + '</div>' : '') + (st.note ? '<div class="small" style="overflow-wrap:anywhere"><b>Замечание:</b> ' + esc(st.note) + '</div>' : '') +
        '<div class="acts"><button data-a="res">📏 Результат</button><button data-a="note">📝 Замечание</button><button data-a="pg">📄 Страница</button><button data-a="up">↑</button><button data-a="dn">↓</button><button class="danger" data-a="del">✕</button></div></div>';
    });
    h += '<div class="row wrap"><button id="g-add" class="pri">＋ Шаг</button><button id="g-trace">🧭 Трассировка</button></div>';
    if (s.conclusion) h += '<div class="card" style="margin-top:10px"><b>Заключение:</b> <span style="overflow-wrap:anywhere">' + esc(s.conclusion) + '</span></div>';
    view.innerHTML = h;
    var first = function (id) { return $(id, view); };
    first('#g-list').onclick = function () { S.diagCur = null; RC.go('diag'); };
    var ack = first('#g-ack'); if (ack) ack.onclick = function () { s.safetyAck = Date.now(); save(s).then(function () { RC.go('diag', true); }); };
    first('#g-add').onclick = function () { RC.prompt('Что проверить', '', 'Например: напряжение 24 В на клемме X10:3').then(function (v) { if (v && v.trim()) { s.steps.push(newStep(v.trim(), null, s.docId)); save(s).then(function () { RC.go('diag', true); }); } }); };
    first('#g-trace').onclick = function () { var d = RC.getDoc(s.docId) || RC.activeDoc(); if (!d) return; var p = (s.steps.filter(function (x) { return x.page; })[0] || {}).page; if (p) RC.Trace.openAt(d.id, p); else { RC.Trace.state.docId = d.id; RC.Trace.state.mode = 'explore'; RC.go('trace'); } };
    first('#g-menu').onclick = function () { menu(s); };
    view.onclick = function (e) {
      var a = e.target.closest('a.pg[data-p]'); if (a) { var di = a.getAttribute('data-d'); if (di) RC.openPage(di, +a.getAttribute('data-p')); else RC.toast('Документ для этой страницы не указан'); return; }
      var card = e.target.closest('.card[data-s]'); if (!card) return;
      var st = s.steps.filter(function (x) { return x.id === card.getAttribute('data-s'); })[0]; if (!st) return;
      var sb = e.target.closest('button[data-st]');
      if (sb) { st.state = sb.getAttribute('data-st'); st.ts = st.state === 'todo' ? 0 : Date.now(); save(s).then(function () { RC.go('diag', true); }); return; }
      var ab = e.target.closest('button[data-a]'); if (!ab) return;
      var act = ab.getAttribute('data-a'), idx = s.steps.indexOf(st);
      function done() { save(s).then(function () { RC.go('diag', true); }); }
      if (act === 'res') RC.prompt('Результат (что измерено / увидено)', st.result, 'Например: 23,8 В').then(function (v) { if (v !== null) { st.result = v.trim().slice(0, 300); done(); } });
      else if (act === 'note') RC.prompt('Замечание', st.note, 'Что обнаружено').then(function (v) { if (v !== null) { st.note = v.trim().slice(0, 500); done(); } });
      else if (act === 'pg') RC.prompt('Страница схемы (номер, пусто — убрать)', st.page || '', 'Например, 76').then(function (v) { if (v === null) return; var n = parseInt(v, 10); st.page = n >= 1 ? n : null; if (st.page && !st.docId) st.docId = s.docId; done(); });
      else if (act === 'up' && idx > 0) { s.steps.splice(idx - 1, 0, s.steps.splice(idx, 1)[0]); done(); }
      else if (act === 'dn' && idx < s.steps.length - 1) { s.steps.splice(idx + 1, 0, s.steps.splice(idx, 1)[0]); done(); }
      else if (act === 'del') RC.confirm('Удалить шаг?', st.text.slice(0, 120), 'Удалить', true).then(function (ok) { if (ok) { s.steps.splice(idx, 1); done(); } });
    };
  }

  function menu(s) {
    var b = RC.modal('<h3 style="margin:0 0 8px">' + esc(s.title) + '</h3><div class="col" style="display:flex;flex-direction:column;gap:8px">' +
      '<button id="gm-ren">✏️ Симптом, код, примечание</button><button id="gm-pdf">📄 Отчёт в PDF (папка «Документы»)</button><button id="gm-pdfas">📄 Отчёт в PDF как… (выбрать папку)</button><button id="gm-copy">📋 Копировать отчёт текстом</button>' +
      '<button id="gm-st">' + (s.status === 'open' ? '✅ Закрыть запись (с заключением)' : '↩ Открыть снова') + '</button><button class="danger" id="gm-del">🗑 Удалить запись</button><button id="gm-no">Закрыть</button></div>');
    b.querySelector('#gm-no').onclick = RC.closeModal;
    b.querySelector('#gm-ren').onclick = function () {
      RC.closeModal();
      RC.prompt('Симптом / название', s.title).then(function (t) { if (t === null) return; if (t.trim()) s.title = t.trim().slice(0, 120);
        return RC.prompt('Код ошибки', s.code, 'пусто — без кода').then(function (c) { if (c === null) return save(s); s.code = c.trim().slice(0, 40);
          return RC.prompt('Примечание', s.note, '', true).then(function (n) { if (n !== null) s.note = n.trim().slice(0, 1000); return save(s); }); });
      }).then(function () { RC.go('diag', true); });
    };
    b.querySelector('#gm-st').onclick = function () {
      RC.closeModal();
      if (s.status === 'open') RC.prompt('Заключение (причина и что сделано)', s.conclusion, 'Например: заменён датчик S50, ошибка не повторяется', true).then(function (v) { if (v === null) return; s.conclusion = v.trim().slice(0, 1500); s.status = 'closed'; s.closed = Date.now(); save(s).then(function () { RC.go('diag', true); }); });
      else { s.status = 'open'; save(s).then(function () { RC.go('diag', true); }); }
    };
    b.querySelector('#gm-del').onclick = function () { RC.closeModal(); RC.confirm('Удалить запись?', '«' + s.title + '» будет удалена вместе со всеми отметками.', 'Удалить', true).then(function (ok) { if (!ok) return; cache = cache.filter(function (x) { return x !== s; }); S.diagCur = null; RC.DB.del('diag', s.id).then(function () { RC.go('diag'); }); }); };
    b.querySelector('#gm-copy').onclick = function () { RC.closeModal(); RC.native.copy(D.text(s)).then(function () { RC.toast('Отчёт скопирован'); }, function () { RC.toast('Не удалось скопировать'); }); };
    b.querySelector('#gm-pdf').onclick = function () { RC.closeModal(); D.pdf(s, false); };
    b.querySelector('#gm-pdfas').onclick = function () { RC.closeModal(); D.pdf(s, true); };
  }

  /* ---------- Отчёт ---------- */
  function mname(s) { var m = s.machineId && RC.Machines.get(s.machineId); return m ? m.name : ''; }
  D.text = function (s) {
    var doc = RC.getDoc(s.docId), L = [];
    L.push('ЖУРНАЛ ДИАГНОСТИКИ: ' + s.title);
    if (mname(s)) L.push('Станок: ' + mname(s));
    if (s.code) L.push('Код ошибки: ' + s.code);
    if (doc) L.push('Документ: ' + doc.name);
    L.push('Начато: ' + fmt(s.created) + (s.closed ? ' · закрыто: ' + fmt(s.closed) : ''));
    if (s.note) L.push('Примечание: ' + s.note);
    L.push('', 'Электробезопасность: ' + SAFETY, '');
    s.steps.forEach(function (st, i) {
      L.push((i + 1) + '. [' + STATES[st.state][1] + '] ' + st.text + (st.page ? ' (стр. ' + st.page + ')' : ''));
      if (st.result) L.push('   Результат: ' + st.result);
      if (st.note) L.push('   Замечание: ' + st.note);
    });
    if (s.conclusion) L.push('', 'Заключение: ' + s.conclusion);
    L.push('', 'Отметки внесены вручную. Приложение их не проверяло.');
    return L.join('\n');
  };

  function clean(t) { return String(t == null ? '' : t).replace(/\r/g, '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\n\t -~ -ÿЀ-ӿ‐-•…‰←-↓−№≈≠≤≥✓⚠Ωμ]/g, ''); }
  D.buildPdf = function (s) {
    var J = g.jspdf && g.jspdf.jsPDF; if (!J) throw new Error('Библиотека PDF не загружена');
    if (!RC.PDFFONT) throw new Error('Шрифт для PDF не загружен');
    var doc = new J({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
    doc.addFileToVFS('DejaVuSans.ttf', RC.PDFFONT.regular); doc.addFont('DejaVuSans.ttf', 'DV', 'normal');
    doc.addFileToVFS('DejaVuSans-Bold.ttf', RC.PDFFONT.bold); doc.addFont('DejaVuSans-Bold.ttf', 'DV', 'bold');
    doc.setProperties({ title: s.title, subject: 'Журнал диагностики — Электросхема RCi02', creator: 'Электросхема RCi02 — ИИ-помощник' });
    var W = 210, H = 297, ML = 16, MR = 16, MT = 16, MB = 18, CW = W - ML - MR, y = MT;
    var INK = [30, 30, 30], MUTED = [110, 110, 110], RED = [170, 40, 40], GREEN = [20, 110, 70], AMB = [170, 100, 0];
    function font(st, sz) { doc.setFont('DV', st); doc.setFontSize(sz); }
    function need(h) { if (y + h > H - MB) { doc.addPage(); y = MT; } }
    function write(str, st, sz, ind, col, lh) {
      font(st, sz); doc.setTextColor(col[0], col[1], col[2]); lh = lh || sz * 0.5;
      doc.splitTextToSize(clean(str), CW - ind).forEach(function (ln) { need(lh); doc.text(ln, ML + ind, y + lh * 0.78); y += lh; });
    }
    var d0 = RC.getDoc(s.docId);
    write('Журнал диагностики: ' + s.title, 'bold', 15, 0, INK, 7); y += 1;
    write('Электросхема RCi02 — ИИ-помощник · отчёт сформирован ' + fmt(Date.now()), 'normal', 9, 0, MUTED, 4.6);
    if (mname(s)) write('Станок: ' + mname(s), 'normal', 9.5, 0, INK, 4.8);
    if (s.code) write('Код ошибки: ' + s.code, 'normal', 9.5, 0, INK, 4.8);
    if (d0) write('Документ: ' + d0.name, 'normal', 9.5, 0, INK, 4.8);
    write('Начато: ' + fmt(s.created) + (s.closed ? ' · закрыто: ' + fmt(s.closed) : ' · запись открыта'), 'normal', 9.5, 0, INK, 4.8);
    if (s.note) write('Примечание: ' + s.note, 'normal', 9.5, 0, INK, 4.8);
    y += 1; write('Электробезопасность: ' + SAFETY, 'normal', 8.5, 0, RED, 4.4);
    y += 2; doc.setDrawColor(170); doc.setLineWidth(0.3); doc.line(ML, y, W - MR, y); y += 5;
    var cnt = { todo: 0, ok: 0, fail: 0, skip: 0 }; s.steps.forEach(function (st) { cnt[st.state]++; });
    write('Итого шагов: ' + s.steps.length + ' · в норме: ' + cnt.ok + ' · отклонений: ' + cnt.fail + ' · пропущено: ' + cnt.skip + ' · не проверено: ' + cnt.todo, 'bold', 9.5, 0, INK, 5); y += 2;
    s.steps.forEach(function (st, i) {
      need(14);
      var col = st.state === 'ok' ? GREEN : st.state === 'fail' ? RED : st.state === 'skip' ? AMB : MUTED;
      write((i + 1) + '. ' + STATES[st.state][0] + ' ' + STATES[st.state][1] + (st.ts ? ' · ' + fmt(st.ts) : ''), 'bold', 9.5, 0, col, 5);
      write(st.text + (st.page ? ' (стр. ' + st.page + ')' : ''), 'normal', 10, 3, INK, 5);
      if (st.result) write('Результат: ' + st.result, 'normal', 9.5, 3, INK, 4.8);
      if (st.note) write('Замечание: ' + st.note, 'normal', 9.5, 3, INK, 4.8);
      y += 2;
    });
    if (s.conclusion) { y += 1; write('Заключение: ' + s.conclusion, 'bold', 10.5, 0, INK, 5.4); }
    y += 3; write('Отметки внесены вручную исполнителем. Приложение их не проверяло и выводов не делает.', 'normal', 8.5, 0, MUTED, 4.4);
    var n = doc.getNumberOfPages();
    for (var i = 1; i <= n; i++) { doc.setPage(i); font('normal', 8); doc.setTextColor(130, 130, 130); doc.text('Стр. ' + i + ' из ' + n, W - MR, H - 9, { align: 'right' }); doc.text(clean(s.title).slice(0, 70), ML, H - 9); }
    return doc.output('arraybuffer');
  };
  D.pdf = function (s, asFlag) {
    if (!s.steps.length) { RC.toast('В записи нет шагов — отчёт пуст', 3200); return Promise.resolve(); }
    var name = 'Диагностика_' + clean(s.title).replace(/[^\wЀ-ӿ.-]+/g, '_').slice(0, 40) + '_' + fmt(Date.now()).replace(/[: ]/g, '-').replace(/\./g, '') + '.pdf';
    RC.toast('Готовлю отчёт…', 1800);
    return RC.Export.ensureLibs().then(function () { return RC.Export.saveBytes(name, 'application/pdf', new Uint8Array(D.buildPdf(s)), asFlag, 'Отчёт сохранён'); }).catch(function (e) { RC.toast('Не удалось подготовить отчёт: ' + (e && e.message || e), 5000); });
  };
})(window);
