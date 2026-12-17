/* Учёт расходов ИИ (токены по данным ответов сервисов), лимиты, журнал отправки и запрет «не в облако».
   Числа берутся из полей usage ответов; если сервис их не вернул, считаются только запросы.
   Стоимость — оценка по ценам, которые вводит сам пользователь (приложение цен не знает и не проверяет). */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var data = null, loading = null, logArr = null, logLoading = null;
  var save = null, saveLog = null;

  function S() { return RC.S.settings; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(t) { var d = new Date(t || Date.now()); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fmt(n) { try { return Number(n || 0).toLocaleString('ru-RU'); } catch (e) { return String(n || 0); } }
  function load() {
    if (data) return Promise.resolve(data);
    return loading || (loading = RC.DB.kvGet('usage', null).then(function (v) { data = v && v.days ? v : { days: {} }; return data; }, function () { data = { days: {} }; return data; }));
  }
  function loadLog() {
    if (logArr) return Promise.resolve(logArr);
    return logLoading || (logLoading = RC.DB.kvGet('sendlog', null).then(function (v) { logArr = Array.isArray(v) ? v : []; return logArr; }, function () { logArr = []; return logArr; }));
  }

  // нормализация usage разных сервисов → {i: вход (всего), o: выход, c: из кэша}
  function norm(u) {
    if (!u || typeof u !== 'object') return null;
    var i = 0, o = 0, c = 0;
    if (u.input_tokens != null || u.output_tokens != null) { // Claude: кэш считается отдельно от input_tokens
      c = u.cache_read_input_tokens || 0; i = (u.input_tokens || 0) + c + (u.cache_creation_input_tokens || 0); o = u.output_tokens || 0;
    } else if (u.prompt_tokens != null || u.completion_tokens != null) { // OpenAI и совместимые
      i = u.prompt_tokens || 0; o = u.completion_tokens || 0; c = (u.prompt_tokens_details && u.prompt_tokens_details.cached_tokens) || 0;
    } else if (u.promptTokenCount != null || u.candidatesTokenCount != null) { // Gemini
      i = u.promptTokenCount || 0; o = (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0); c = u.cachedContentTokenCount || 0;
    } else return null;
    return { i: i, o: o, c: c };
  }

  var U = RC.Usage = {
    ctx: null, // {docs:[имена], noCloud:bool} — задаётся чатом на время запроса
    norm: norm, fmt: fmt, dayKey: dayKey,
    isLocal: function (prov) { return prov === 'custom' && RC.AI.isLocalHost(RC.AI.customHostOf(S().customBase)); },
    // проверка запрета «не в облако»: возвращает ошибку или null
    guard: function (o) {
      if (U.ctx && U.ctx.noCloud && !U.isLocal(o.provider)) {
        var e = new Error('Запрос заблокирован: документ помечен «не отправлять в облако». Используйте локальный ИИ («Свой сервер» на этом телефоне) или снимите пометку в Документы → Свойства.');
        e.kind = 'blocked'; return e;
      }
      return null;
    },
    // запись об отправке (журнал): без текста запросов — только провайдер, модель, названия документов и объём
    logSend: function (o) {
      var ch = (o.system || '').length, im = 0;
      (o.messages || []).forEach(function (m) { ch += (m.text || '').length; im += (m.images || []).length; });
      loadLog().then(function (a) {
        a.push({ t: Date.now(), p: o.provider, m: o.model, d: (U.ctx && U.ctx.docs || []).slice(0, 6), ch: ch, im: im });
        if (a.length > 300) a.splice(0, a.length - 300);
        (saveLog || (saveLog = RC.debounce(function () { RC.DB.kvSet('sendlog', logArr); }, 1500)))();
      });
    },
    record: function (o, r) {
      var u = norm(r && r.usage), key = o.provider + '|' + o.model;
      load().then(function (d) {
        var day = d.days[dayKey()] || (d.days[dayKey()] = {}), e = day[key] || (day[key] = [0, 0, 0, 0]);
        e[0]++; if (u) { e[1] += u.i; e[2] += u.o; e[3] += u.c; }
        var ks = Object.keys(d.days).sort(); while (ks.length > 400) delete d.days[ks.shift()];
        (save || (save = RC.debounce(function () { RC.DB.kvSet('usage', data); }, 1500)))();
      });
    },
    // суммы за период: {key: {r,i,o,c}} и итого; days = 0 — всё время
    sum: function (days) {
      var out = {}, tot = { r: 0, i: 0, o: 0, c: 0 }, now = Date.now(), from = days ? dayKey(now - (days - 1) * 86400000) : '';
      Object.keys((data && data.days) || {}).forEach(function (dk) {
        if (from && dk < from) return;
        var day = data.days[dk];
        Object.keys(day).forEach(function (k) {
          var e = out[k] || (out[k] = { r: 0, i: 0, o: 0, c: 0 });
          e.r += day[k][0]; e.i += day[k][1]; e.o += day[k][2]; e.c += day[k][3];
          tot.r += day[k][0]; tot.i += day[k][1]; tot.o += day[k][2]; tot.c += day[k][3];
        });
      });
      return { by: out, tot: tot };
    },
    cost: function (key, e) {
      var pr = (S().prices || {})[key]; if (!pr || pr.i == null) return null;
      var pc = pr.c != null ? pr.c : pr.i;
      return ((e.i - e.c) * pr.i + e.c * pc + e.o * (pr.o || 0)) / 1e6;
    },
    // состояние лимитов перед отправкой
    limitState: function () {
      var lim = S().limits || {}, d = U.sum(1).tot, m = U.sum(31).tot, dayT = d.i + d.o;
      var mFrom = new Date(); mFrom.setDate(1); var mk = dayKey(mFrom.getTime()), mt = 0;
      Object.keys((data && data.days) || {}).forEach(function (dk) { if (dk >= mk) Object.keys(data.days[dk]).forEach(function (k) { mt += data.days[dk][k][1] + data.days[dk][k][2]; }); });
      void m;
      if (lim.day && dayT >= lim.day) return { lvl: 'over', text: 'Дневной лимит токенов исчерпан: ' + fmt(dayT) + ' из ' + fmt(lim.day) + '.' };
      if (lim.month && mt >= lim.month) return { lvl: 'over', text: 'Месячный лимит токенов исчерпан: ' + fmt(mt) + ' из ' + fmt(lim.month) + '.' };
      if (lim.day && dayT >= lim.day * 0.8) return { lvl: 'warn', text: 'Использовано ' + Math.round(dayT / lim.day * 100) + '% дневного лимита токенов (' + fmt(dayT) + ' из ' + fmt(lim.day) + ').' };
      if (lim.month && mt >= lim.month * 0.8) return { lvl: 'warn', text: 'Использовано ' + Math.round(mt / lim.month * 100) + '% месячного лимита токенов.' };
      return { lvl: 'ok', text: '' };
    },
    ready: function () { return load(); },

    /* ---------- Окно «Расходы и лимиты» ---------- */
    show: function (range) {
      range = range === undefined ? 7 : range;
      load().then(function () {
        var cur = S().priceCur || '$', st = S(), lim = st.limits || {}, s = U.sum(range), keys = Object.keys(s.by).sort(function (a, b) { return (s.by[b].i + s.by[b].o) - (s.by[a].i + s.by[a].o); });
        var totCost = 0, anyCost = false;
        var rows = keys.map(function (k) {
          var e = s.by[k], p = k.split('|'), pv = RC.AI.PROVIDERS[p[0]], c = U.cost(k, e);
          if (c != null) { totCost += c; anyCost = true; }
          return '<div style="border-top:1px solid var(--line,#ddd);padding:6px 0"><div><b>' + RC.esc(pv ? pv.name : p[0]) + '</b> <span class="muted small">' + RC.esc(p.slice(1).join('|')) + '</span></div>' +
            '<div class="small">запросов: ' + fmt(e.r) + ' · вход: ' + fmt(e.i) + ' · выход: ' + fmt(e.o) + (e.c ? ' · из кэша: ' + fmt(e.c) : '') + (c != null ? ' · ≈ ' + c.toFixed(3) + ' ' + RC.esc(cur) : '') + ' <button data-pk="' + RC.esc(k) + '" class="ghost">цена</button></div></div>';
        }).join('') || '<div class="muted small" style="padding:8px 0">За выбранный период запросов к облачным ИИ нет.</div>';
        var ls = U.limitState();
        var b = RC.modal('<h3 style="margin:0 0 6px">📊 Расходы и лимиты</h3>' +
          '<div class="seg" id="us-r">' + [[1, 'Сегодня'], [7, '7 дней'], [30, '30 дней'], [0, 'Всё']].map(function (x) { return '<button data-r="' + x[0] + '" class="' + (x[0] === range ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
          '<div style="max-height:34vh;overflow:auto">' + rows + '</div>' +
          '<div style="border-top:2px solid var(--line,#ddd);margin-top:4px;padding-top:6px"><b>Итого:</b> запросов ' + fmt(s.tot.r) + ' · вход ' + fmt(s.tot.i) + ' · выход ' + fmt(s.tot.o) + (s.tot.c ? ' · из кэша ' + fmt(s.tot.c) : '') + (anyCost ? ' · ≈ ' + totCost.toFixed(3) + ' ' + RC.esc(cur) + ' (только модели с ценой)' : '') + '</div>' +
          '<div class="small muted" style="margin-top:6px">Токены берутся из ответов сервисов (если сервис их не вернул, считаются только запросы). Стоимость — оценка по ценам, которые вводите вы («цена» у модели: вход, выход[, кэш] за 1 млн токенов); приложение цен не знает и не проверяет, скидки сервисов не учитываются. Режим «Через приложения ИИ» не учитывается.</div>' +
          '<div class="' + (ls.lvl === 'ok' ? 'okbox' : 'warnbox') + '" style="margin-top:8px">' + RC.esc(ls.text || 'Лимиты не превышены.') + '</div>' +
          '<div class="row wrap" style="margin-top:8px"><label class="small">Лимит токенов в день <input type="number" id="us-ld" min="0" step="10000" value="' + (lim.day || '') + '" style="width:110px"></label><label class="small">в месяц <input type="number" id="us-lm" min="0" step="100000" value="' + (lim.month || '') + '" style="width:120px"></label></div>' +
          '<div class="small muted">При достижении 80% показывается предупреждение, при превышении перед отправкой спрашивается подтверждение. Пусто или 0 — без лимита.</div>' +
          '<div class="row wrap" style="margin-top:10px"><button id="us-cur">Валюта: ' + RC.esc(cur) + '</button><button id="us-log">Журнал отправки</button><button class="danger" id="us-clr">Сбросить учёт</button><span class="sp"></span><button class="pri" id="us-ok">Закрыть</button></div>');
        b.querySelector('#us-ok').onclick = RC.closeModal;
        [].forEach.call(b.querySelectorAll('#us-r button'), function (x) { x.onclick = function () { U.show(+x.getAttribute('data-r')); }; });
        function saveLim() { st.limits = { day: Math.max(0, +b.querySelector('#us-ld').value || 0), month: Math.max(0, +b.querySelector('#us-lm').value || 0) }; RC.saveSettings(); }
        b.querySelector('#us-ld').onchange = saveLim; b.querySelector('#us-lm').onchange = saveLim;
        b.querySelector('#us-cur').onclick = function () { RC.prompt('Обозначение валюты', cur, '$, €, ₽…').then(function (v) { if (v !== null) { st.priceCur = v.trim().slice(0, 4) || '$'; RC.saveSettings(); } U.show(range); }); };
        [].forEach.call(b.querySelectorAll('button[data-pk]'), function (x) {
          x.onclick = function () {
            var k = x.getAttribute('data-pk'), pr = (st.prices || {})[k] || {};
            RC.prompt('Цена за 1 млн токенов: вход, выход[, кэш]', pr.i != null ? [pr.i, pr.o, pr.c].filter(function (v) { return v != null; }).join(', ') : '', 'например: 3, 15, 0.3 (пусто — убрать цену)').then(function (v) {
              if (v === null) return;
              st.prices = st.prices || {};
              // «3, 15, 0.3» или «3 15 0,3»: разделители — пробелы, «;» и «, » (запятая с пробелом); одиночная запятая — десятичный разделитель
              var nums = v.replace(/,\s+/g, ' ').replace(/;/g, ' ').trim().split(/\s+/).map(function (z) { return parseFloat(z.replace(',', '.')); }).filter(function (z) { return !isNaN(z) && z >= 0; });
              if (!nums.length) delete st.prices[k]; else st.prices[k] = { i: nums[0], o: nums.length > 1 ? nums[1] : 0, c: nums.length > 2 ? nums[2] : null };
              RC.saveSettings(); U.show(range);
            });
          };
        });
        b.querySelector('#us-clr').onclick = function () { RC.confirm('Сбросить учёт расходов?', 'Счётчики токенов и запросов будут обнулены (цены и лимиты сохранятся).', 'Сбросить', true).then(function (ok) { if (ok) { data = { days: {} }; RC.DB.kvSet('usage', data); } U.show(range); }); };
        b.querySelector('#us-log').onclick = U.showLog;
      });
    },
    showLog: function () {
      loadLog().then(function (a) {
        var rows = a.slice(-40).reverse().map(function (e) {
          var pv = RC.AI.PROVIDERS[e.p];
          return '<div style="border-top:1px solid var(--line,#ddd);padding:5px 0" class="small"><b>' + RC.esc(pv ? pv.name : e.p) + '</b> · ' + RC.esc(e.m || '') + '<br><span class="muted">' + RC.fmtDate(e.t) + ' · ' + RC.esc((e.d || []).join(', ') || 'без документов') + ' · ' + fmt(e.ch) + ' симв.' + (e.im ? ' · картинок: ' + e.im : '') + '</span></div>';
        }).join('') || '<div class="muted small">Запросов пока не было.</div>';
        var b = RC.modal('<h3 style="margin:0 0 6px">Журнал отправки</h3><div class="small muted">Что и кому уходило: провайдер, модель, названия документов в запросе и объём. Тексты запросов и страниц в журнале не хранятся. Последние 40 из 300. Режим «Через приложения ИИ» (вы сами вставляете запрос) не фиксируется.</div><div style="max-height:56vh;overflow:auto;margin-top:6px">' + rows + '</div>' +
          '<div class="row wrap" style="margin-top:10px"><button class="danger" id="sl-clr">Очистить журнал</button><span class="sp"></span><button class="pri" id="sl-ok">Назад</button></div>');
        b.querySelector('#sl-ok').onclick = function () { U.show(7); };
        b.querySelector('#sl-clr').onclick = function () { logArr = []; RC.DB.kvSet('sendlog', logArr); U.showLog(); };
      });
    }
  };
})(window);
