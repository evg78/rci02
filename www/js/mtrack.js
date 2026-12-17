/* «Учёт ТО»: справочный учёт интервалов обслуживания станка (8 счётчиков контроллера из Settings.xml станка V3002.0693-001).
   Ничего не отправляет на станок и не читает его: наработку вводите вы (с экрана пульта), приложение считает остаток,
   расчётную дату по средней наработке в сутки и ставит напоминание (неточный будильник Android, на 9:00 нужного дня).
   Настройки хранятся в S.settings.mtrack (входят в резервную копию). */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc;
  var M = RC.Mtrack = {};
  var DAY = 864e5;
  /* id, название, интервал (ч), шаблон-чек-лист, пояснение. Названия — перевод имён счётчиков Settings.xml, «условно». */
  var CNT = [
    { id: 'daily', n: 'Ежедневное ТО', en: 'Daily', h: 12, tpl: 'm_daily' },
    { id: 'weekly', n: 'Еженедельное ТО', en: 'Weekly', h: 85, tpl: 'm_weekly' },
    { id: 'jfps', n: 'Фильтры жаккарда и блок питания', en: 'Jacquard Filters and PS', h: 250, tpl: 'm_filters' },
    { id: 'monthly', n: 'Ежемесячное ТО', en: 'Monthly', h: 350, tpl: 'm_monthly' },
    { id: 'bimonth', n: 'ТО раз в два месяца', en: 'Bi-monthly', h: 700, tpl: 'm_monthly' },
    { id: 'half', n: 'Полугодовое ТО', en: 'Half-yearly', h: 2200, tpl: 'm_six' },
    { id: 'h5000', n: 'ТО каждые 5000 ч', en: '5000 Hours', h: 5000, tpl: 'm_h5000' },
    { id: 'biyear', n: 'ТО раз в два года', en: 'Bi-yearly', h: 8500, tpl: 'm_two' }
  ];
  M.COUNTERS = CNT;
  var UI = { open: null };

  function cfg() {
    var m = S.settings.mtrack;
    if (!m || typeof m !== 'object') m = S.settings.mtrack = {};
    if (!Array.isArray(m.log)) m.log = [];
    if (!m.done) m.done = {};
    if (!m.iv) m.iv = {};
    if (!Array.isArray(m.hist)) m.hist = [];
    if (m.remind == null) m.remind = true;
    if (!m.lead) m.lead = 2;
    return m;
  }
  function save() { try { RC.saveSettings(); } catch (e) { } }
  function num(v) { v = parseFloat(String(v).replace(',', '.').replace(/\s/g, '')); return isFinite(v) ? v : null; }
  function fh(h) { return (Math.round(h * 10) / 10).toLocaleString('ru-RU') + ' ч'; }
  function fd(ts) { var d = new Date(ts); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }

  /* средняя наработка в сутки: по показаниям за последние 90 суток (если разброс по времени ≥ 1 суток), иначе введённая вручную */
  M.perDay = function () {
    var m = cfg(), now = Date.now(), l = m.log.filter(function (x) { return now - x.ts <= 90 * DAY; });
    if (l.length >= 2) {
      var a = l[0], b = l[l.length - 1], dd = (b.ts - a.ts) / DAY;
      if (dd >= 1 && b.h > a.h) return { v: (b.h - a.h) / dd, src: 'auto' };
    }
    if (m.perDay > 0) return { v: m.perDay, src: 'manual' };
    return { v: null, src: null };
  };
  M.current = function () { var m = cfg(), l = m.log; return l.length ? l[l.length - 1] : null; };

  /* расчёт по каждому счётчику */
  M.calc = function () {
    var m = cfg(), cur = M.current(), pd = M.perDay().v, now = Date.now();
    var rows = CNT.map(function (c) {
      var iv = m.iv[c.id] > 0 ? m.iv[c.id] : c.h, d = m.done[c.id], r = { c: c, iv: iv, d: d || null, rem: null, days: null, due: null, st: 'none' };
      if (cur && d && d.h != null) {
        r.rem = iv - (cur.h - d.h);
        if (pd) { r.days = r.rem / pd; r.due = now + r.days * DAY; }
        if (r.rem < 0) r.st = 'over';
        else if (r.rem <= iv * 0.1 || (r.days != null && r.days <= m.lead)) r.st = 'soon';
        else r.st = 'ok';
      }
      return r;
    });
    return rows;
  };
  M.summary = function () {
    var rows = M.calc(), o = { over: 0, soon: 0, ok: 0, none: 0, names: [] };
    rows.forEach(function (r) { o[r.st]++; if (r.st === 'over' || r.st === 'soon') o.names.push(r.c.n); });
    return o;
  };

  function nextNine(ts) {
    var d = new Date(ts); d.setHours(9, 0, 0, 0);
    while (d.getTime() <= ts + 3600000) d.setDate(d.getDate() + 1);
    return d.getTime();
  }
  /* поставить/снять напоминания в Android (id 1..8); возвращает список для проверки */
  M.sync = function () {
    var m = cfg(), rows = M.calc(), now = Date.now(), plan = [], N = RC.native;
    rows.forEach(function (r, i) {
      var id = i + 1, when = null;
      if (m.remind && r.rem != null) {
        if (r.st === 'over' || r.st === 'soon' || r.due == null) when = (r.st === 'over' || r.st === 'soon') ? nextNine(now) : null;
        else when = nextNine(Math.max(now, r.due - m.lead * DAY - 12 * 3600000));
        if (when != null && r.due != null && r.st === 'ok' && when > r.due) when = null;
      }
      var txt = r.rem == null ? '' : (r.rem < 0 ? 'Просрочено на ' + fh(-r.rem) : 'Осталось ' + fh(r.rem)) + (r.due && r.rem >= 0 ? ' (около ' + fd(r.due) + ')' : '');
      plan.push({ id: id, name: r.c.n, when: when, text: txt });
      try {
        if (when != null) N && N.scheduleReminder && N.scheduleReminder(id, when, 'ТО станка: ' + r.c.n, txt + '. Интервал ' + fh(r.iv) + '.');
        else N && N.cancelReminder && N.cancelReminder(id);
      } catch (e) { }
    });
    M.lastPlan = plan;
    return plan;
  };

  /* плашка для главного экрана «Где что» */
  M.banner = function () {
    var s = M.summary();
    if (!s.over && !s.soon) return '';
    return '<div class="card" id="w-mtb" style="cursor:pointer;border-left:4px solid ' + (s.over ? 'var(--bad,#d33)' : 'var(--warn,#e90)') + '"><b>🛠 Обслуживание: ' + (s.over ? 'просрочено ' + s.over : '') + (s.over && s.soon ? ', ' : '') + (s.soon ? 'скоро ' + s.soon : '') + '</b><div class="small muted" style="margin-top:2px">' + esc(s.names.join(' · ')) + '</div></div>';
  };

  function addHist(c, d) { var m = cfg(); m.hist.unshift({ id: c.id, n: c.n, ts: d.ts, h: d.h }); if (m.hist.length > 60) m.hist.length = 60; }

  /* ---------- экран ---------- */
  M.draw = function (view) {
    var m = cfg(), cur = M.current(), pd = M.perDay(), rows = M.calc(), W = RC.Where, h = '';
    var ord = { over: 0, soon: 1, ok: 2, none: 3 };
    rows.sort(function (a, b) { return ord[a.st] - ord[b.st] || (a.rem != null && b.rem != null ? a.rem - b.rem : 0) || a.iv - b.iv; });
    h += '<div class="row" style="margin-bottom:8px"><button id="mt-back">← Назад</button></div>';
    h += '<div class="card"><b>🛠 Учёт технического обслуживания</b><div class="small muted" style="margin-top:4px">Восемь интервалов из конфигурации контроллера станка V3002.0693-001 (Settings.xml): 12, 85, 250, 350, 700, 2200, 5000 и 8500 часов. Справочный учёт: приложение <b>ничего не читает со станка и ничего не передаёт на станок</b>. Наработку вы вводите сами (с экрана пульта), остаток и дату приложение считает. Названия интервалов переведены «условно». Если у вас другой станок, интервалы можно поправить (✎).</div></div>';
    h += '<div class="card"><b>Наработка станка</b><div class="row" style="margin-top:6px;gap:6px"><input type="text" inputmode="decimal" id="mt-h" placeholder="Моточасы, ч" value="' + (cur ? esc(String(cur.h)) : '') + '" style="flex:1"><button class="pri" id="mt-hs">Записать</button></div>';
    h += '<div class="small muted" style="margin-top:4px">' + (cur ? 'Последнее показание: <b>' + fh(cur.h) + '</b>, ' + fd(cur.ts) + (Date.now() - cur.ts > 3 * DAY ? ' — <b>давно</b>, обновите, иначе остатки неточны' : '') : 'Введите текущую наработку и нажмите «Записать».') + '</div>';
    h += '<div class="row" style="margin-top:8px;gap:6px"><span class="small" style="flex:0 0 auto">Часов в сутки:</span><input type="text" inputmode="decimal" id="mt-pd" placeholder="' + (pd.src === 'auto' ? 'авто' : 'например 20') + '" value="' + (m.perDay > 0 ? esc(String(m.perDay)) : '') + '" style="width:80px"><button id="mt-pds">OK</button></div>';
    h += '<div class="small muted" style="margin-top:4px">' + (pd.src === 'auto' ? 'Сейчас считается автоматически по вашим показаниям: <b>' + (Math.round(pd.v * 10) / 10) + ' ч/сут</b>.' : pd.src === 'manual' ? 'Используется введённое значение: ' + pd.v + ' ч/сут. После двух показаний с разницей от суток оно считается автоматически.' : 'Без этого значения даты не считаются, только остаток в часах.') + '</div>';
    h += '<div class="row wrap" style="margin-top:8px;gap:6px;align-items:center"><label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="mt-rem"' + (m.remind ? ' checked' : '') + '> Напоминать уведомлением</label><span class="small muted">за</span><select id="mt-lead">' + [1, 2, 3, 7].map(function (x) { return '<option value="' + x + '"' + (m.lead === x ? ' selected' : '') + '>' + x + ' дн.</option>'; }).join('') + '</select></div>';
    h += '<div class="small muted" style="margin-top:4px">Уведомление приходит в 9:00 через системный будильник Android (неточный, без особых разрешений). После перезагрузки телефона оно восстановится при первом запуске приложения; если не открывать приложение дольше срока, напоминание может не прийти.</div></div>';

    rows.forEach(function (r) {
      var c = r.c, col = r.st === 'over' ? 'var(--bad,#d33)' : r.st === 'soon' ? 'var(--warn,#e90)' : r.st === 'ok' ? 'var(--ok,#2a7)' : 'var(--muted,#888)';
      var pct = r.rem == null ? 0 : Math.max(0, Math.min(100, (r.iv - r.rem) / r.iv * 100));
      var stTxt = r.st === 'none' ? (cur ? 'нет отметки о выполнении' : 'нет данных') : r.st === 'over' ? 'просрочено на ' + fh(-r.rem) : 'осталось ' + fh(r.rem);
      h += '<div class="card"><div class="row" style="align-items:flex-start;gap:8px"><div style="flex:1;min-width:0"><b>' + esc(c.n) + '</b><div class="small muted">каждые ' + fh(r.iv) + (r.iv !== c.h ? ' (изменено; по умолчанию ' + c.h + ' ч)' : '') + ' · счётчик «' + esc(c.en) + '»</div></div><span class="chip" style="flex:0 0 auto;border-color:' + col + ';color:' + col + '">' + esc(stTxt) + '</span></div>';
      h += '<div style="height:6px;background:rgba(128,128,128,.25);border-radius:3px;margin:8px 0 4px"><div style="height:6px;width:' + pct + '%;background:' + col + ';border-radius:3px"></div></div>';
      h += '<div class="small muted">' + (r.d ? 'Выполнено: ' + fd(r.d.ts) + (r.d.h != null ? ' на ' + fh(r.d.h) : '') : 'Выполнение не отмечено') + (r.due && r.rem >= 0 ? ' · следующее около <b>' + fd(r.due) + '</b>' : '') + '</div>';
      h += '<div class="row wrap" style="gap:6px;margin-top:8px"><button class="pri mt-done" data-id="' + c.id + '"' + (cur ? '' : ' disabled') + '>✔ Выполнено сейчас</button><button class="mt-steps" data-id="' + c.id + '">📋 Что делать</button><button class="mt-ed" data-id="' + c.id + '">✎</button></div>';
      if (UI.open === 'e:' + c.id) {
        h += '<div style="margin-top:8px" class="small"><div class="row" style="gap:6px;align-items:center"><span style="flex:0 0 130px">Интервал, ч</span><input type="text" inputmode="decimal" class="mt-iv" value="' + r.iv + '" style="flex:1"></div>' +
          '<div class="row" style="gap:6px;align-items:center;margin-top:6px"><span style="flex:0 0 130px">Выполнено на, ч</span><input type="text" inputmode="decimal" class="mt-dh" value="' + (r.d && r.d.h != null ? r.d.h : '') + '" placeholder="наработка при прошлом ТО" style="flex:1"></div>' +
          '<div class="row" style="gap:6px;margin-top:6px"><button class="pri mt-edsave" data-id="' + c.id + '">Сохранить</button><button class="mt-edreset" data-id="' + c.id + '">Сбросить интервал</button></div></div>';
      }
      if (UI.open === 's:' + c.id) {
        var t = RC.Templates && RC.Templates.get(c.tpl);
        h += '<div style="margin-top:8px" class="small">' + (t ? '<b>' + esc(t.name) + '</b><ol style="margin:4px 0 0 18px;padding:0">' + String(t.text).split('\n').filter(function (x) { return x.trim(); }).map(function (x) { return '<li>' + esc(x.replace(/^\s*(\d+[.)]|[-•])\s*/, '')) + '</li>'; }).join('') + '</ol>' + (c.id === 'bimonth' ? '<div class="muted" style="margin-top:4px">Общий чек-лист с ежемесячным ТО (по руководству «раз в месяц / раз в два месяца»).</div>' : '') : '<span class="muted">Чек-лист не найден в шаблонах.</span>') + '</div>';
      }
      h += '</div>';
    });

    if (m.hist.length) {
      h += '<div class="card"><b>История выполнения</b>';
      m.hist.slice(0, 15).forEach(function (x) { h += '<div class="small" style="margin-top:4px">' + fd(x.ts) + ' · ' + esc(x.n) + (x.h != null ? ' · ' + fh(x.h) : '') + '</div>'; });
      h += '<div class="row" style="margin-top:8px"><button id="mt-hclr">Очистить историю и отметки</button></div></div>';
    }
    h += '<div class="small muted" style="margin:6px 2px 14px">Интервалы и названия счётчиков — из Settings.xml контроллера MLC; порядок и содержание работ — из руководства по обслуживанию (раздел «Обзор интервалов»). Сверяйтесь с документацией и счётчиками на пульте: для станка с другими настройками интервалы отличаются.</div>';
    view.innerHTML = h;

    function back() { if (W) W.state.mt = false; RC.go('where'); }
    function re() { M.sync(); RC.go('where', true); }
    $('#mt-back', view).onclick = back;
    $('#mt-hs', view).onclick = function () {
      var v = num($('#mt-h', view).value); if (v == null || v < 0) { RC.toast('Введите наработку числом (часы)', 2200); return; }
      var l = m.log, last = l.length ? l[l.length - 1] : null;
      if (last && v < last.h) { RC.toast('Показание меньше прежнего (' + fh(last.h) + ') — проверьте', 3000); return; }
      if (last && Date.now() - last.ts < 3600000 && v - last.h < 1) { last.h = v; last.ts = Date.now(); } else l.push({ ts: Date.now(), h: v });
      if (l.length > 120) l.splice(0, l.length - 120);
      save(); RC.toast('Записано', 1200); re();
    };
    $('#mt-pds', view).onclick = function () { var v = num($('#mt-pd', view).value); m.perDay = v > 0 && v <= 24 ? v : 0; save(); re(); };
    $('#mt-rem', view).onchange = function () { m.remind = this.checked; save(); re(); };
    $('#mt-lead', view).onchange = function () { m.lead = parseInt(this.value, 10) || 2; save(); re(); };
    function byId(id) { return CNT.filter(function (c) { return c.id === id; })[0]; }
    [].forEach.call(view.querySelectorAll('.mt-done'), function (b) { b.onclick = function () {
      var c = byId(b.getAttribute('data-id')), cu = M.current(); if (!cu) return;
      var d = { ts: Date.now(), h: cu.h }; m.done[c.id] = d; addHist(c, d); save(); RC.toast('Отмечено: ' + c.n, 1800); re(); }; });
    [].forEach.call(view.querySelectorAll('.mt-steps'), function (b) { b.onclick = function () { var k = 's:' + b.getAttribute('data-id'); UI.open = UI.open === k ? null : k; RC.go('where', true); }; });
    [].forEach.call(view.querySelectorAll('.mt-ed'), function (b) { b.onclick = function () { var k = 'e:' + b.getAttribute('data-id'); UI.open = UI.open === k ? null : k; RC.go('where', true); }; });
    [].forEach.call(view.querySelectorAll('.mt-edsave'), function (b) { b.onclick = function () {
      var c = byId(b.getAttribute('data-id')), card = b.closest('.card'), iv = num($('.mt-iv', card).value), dh = num($('.mt-dh', card).value);
      if (iv != null && iv > 0) { if (iv === c.h) delete m.iv[c.id]; else m.iv[c.id] = iv; }
      if (dh != null && dh >= 0) { var o = m.done[c.id]; m.done[c.id] = { ts: o && o.ts ? o.ts : Date.now(), h: dh }; }
      UI.open = null; save(); re(); }; });
    [].forEach.call(view.querySelectorAll('.mt-edreset'), function (b) { b.onclick = function () { delete m.iv[b.getAttribute('data-id')]; UI.open = null; save(); re(); }; });
    var hc = $('#mt-hclr', view); if (hc) hc.onclick = function () { RC.confirm('Очистить?', 'Будут удалены история и все отметки о выполнении ТО. Показания наработки останутся.', 'Очистить', true).then(function (ok) { if (ok) { m.hist = []; m.done = {}; save(); re(); } }); };
  };

  /* при запуске: пересчитать и обновить напоминания; один раз за сеанс — подсказка, если что-то подошло */
  var told = false;
  function boot(tries) {
    if (!S.settings || !S.settings.mtrack) { if (tries < 4) setTimeout(function () { boot(tries + 1); }, 1500); return; }
    try {
      M.sync();
      var s = M.summary();
      if (!told && (s.over || s.soon)) { told = true; RC.toast('🛠 ТО: ' + (s.over ? 'просрочено ' + s.over : '') + (s.over && s.soon ? ', ' : '') + (s.soon ? 'скоро ' + s.soon : '') + ' — «Где что» → «Учёт ТО»', 5000); }
    } catch (e) { }
  }
  M.boot = boot;
  setTimeout(function () { boot(0); }, 2500);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && S.settings && S.settings.mtrack) { try { M.sync(); } catch (e) { } } });
})(window);
