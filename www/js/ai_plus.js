/* 1.49.0 — ИИ-чат: новые возможности.
   • 🧑‍🔧 Режим «Инженер-разработчик»: структурный инженерный ответ, всё — со ссылкой на страницу или с пометкой «условно».
   • 🔍 Перекрёстная проверка: другой ИИ сверяет каждое утверждение ответа с теми же страницами документов
     (подтверждено / нет в документах / противоречит) — меньше ошибок и «отсебятины».
   • 📚 Авто-подбор документов: приложение само выбирает документы под вопрос (поиск по всем обработанным).
   • 🩺 Проверка всех ИИ: доступность и скорость каждого ИИ с ключом; результат — в «здоровье» ИИ (очередь сортируется).
   ES5. */
(function (g) {
  'use strict';
  var RC = g.RC;
  var P = RC.AIPlus = {};
  function esc(s) { return RC.esc(s == null ? '' : String(s)); }
  function pname(p) { return (RC.AI.PROVIDERS[p] && RC.AI.PROVIDERS[p].name) || p; }

  P.ENGINEER = '\n\nРЕЖИМ «ИНЖЕНЕР-РАЗРАБОТЧИК». Ты — ведущий инженер-электрик и наладчик ткацких станков Van de Wiele, разработчик систем управления. Отвечай как инженер на смене: точно, по делу, проверяемо.\n' +
    'Структура ответа (заголовки — короткие, пропускай пункты, к которым нет данных):\n' +
    '1. **Суть** — 1–2 предложения.\n' +
    '2. **Как устроено** — принцип работы по документам: обозначения (+MV-S67, K36, X17.01), листы схемы, сигналы, платы/модули, логика.\n' +
    '3. **Диагностика по шагам** — что проверить, где именно (обозначение, клемма, разъём, лист), чем (мультиметр, тестер, светодиод платы, меню терминала), какое значение ожидается по документу.\n' +
    '4. **Вероятные причины** — по убыванию вероятности; у каждой основание.\n' +
    '5. **Безопасность** — что отключить и заблокировать перед работой (LOTO), если это уместно.\n' +
    '6. **Чего нет в документах** — честно перечисли, чего не хватает для точного ответа.\n' +
    'ПРАВИЛА ДОСТОВЕРНОСТИ: каждое обозначение, номер, значение, код и настройку подкрепляй ссылкой на страницу из переданных материалов; то, что следует из опыта, а не из документа, помечай «(условно)»; ничего не выдумывай — если данных нет, так и пиши «в переданных страницах нет данных». Не придумывай номера страниц.';

  /* ---------- 📚 авто-подбор документов под вопрос ---------- */
  P.pickDocs = function (q, max, activeId) {
    var docs = (RC.S.docs || []).filter(function (d) { return d.status === 'ready'; }).slice(0, 60);
    max = max || 4;
    return Promise.all(docs.map(function (d) {
      return RC.getSearcher(d.id).then(function (Sx) {
        if (!Sx) return null;
        var r; try { r = RC.Search.search(Sx, q, { limit: 4 }); } catch (e) { return null; }
        var sc = r.results.slice(0, 4).reduce(function (a, it, i) { return a + (it.score || 0) / (i + 1); }, 0);
        return sc > 0 ? { id: d.id, name: d.name, sc: sc } : null;
      }, function () { return null; });
    })).then(function (arr) {
      arr = arr.filter(Boolean).sort(function (a, b) { return b.sc - a.sc; });
      if (!arr.length) return activeId ? [activeId] : (docs[0] ? [docs[0].id] : []);
      var best = arr[0].sc, out = arr.filter(function (x) { return x.sc >= best * 0.3; }).slice(0, max).map(function (x) { return x.id; });
      return out;
    });
  };

  /* ---------- 🔍 перекрёстная проверка другим ИИ ---------- */
  function pagesText(m, budget) {
    // страницы, которые получил ИИ при ответе: m.sentBy {docId: [стр]} (несколько документов) или m.sent + m.docId
    var map = {}; if (m.sentBy) Object.keys(m.sentBy).forEach(function (d) { map[d] = m.sentBy[d] || []; }); else if (m.docId && m.sent) map[m.docId] = m.sent;
    var ids = Object.keys(map); if (!ids.length) return Promise.resolve({ text: '', labels: {} });
    var labels = {}; ids.forEach(function (d, i) { labels[d] = 'D' + (i + 1); });
    return Promise.all(ids.map(function (d) { return RC.getSearcher(d).then(function (Sx) { return { d: d, S: Sx }; }, function () { return { d: d }; }); })).then(function (arr) {
      var parts = [], used = 0, per = Math.max(2500, Math.floor(budget / Math.max(1, ids.reduce(function (a, d) { return a + map[d].length; }, 0))));
      arr.forEach(function (x) {
        if (!x.S) return; var doc = RC.getDoc(x.d) || { name: x.d };
        map[x.d].forEach(function (p) { var pg = x.S.index.pages[p - 1]; if (!pg || used > budget) return; var t = String(pg.text || '').slice(0, per); used += t.length; parts.push('=== ' + labels[x.d] + ' «' + doc.name + '», стр. ' + p + (pg.printed ? ' (page ' + pg.printed + ')' : '') + ' ===\n' + t); });
      });
      return { text: parts.join('\n\n'), labels: labels };
    });
  }
  function pickChecker(exclude) {
    var P0 = RC.AI.PROVIDERS, list = [], seen = {};
    [RC.S.settings.provider].concat((RC.S.settings.fallback && RC.S.settings.fallback.list) || [], RC.AI.ORDER || []).forEach(function (p) {
      if (!p || seen[p] || !P0[p] || P0[p].kind === 'manual' || !RC.getKey(p)) return; seen[p] = 1;
      var m = RC.S.settings.model && RC.S.settings.model[p]; if (m) list.push({ p: p, m: m });
    });
    list.sort(function (a, b) { return RC.AI.healthScore(a.p) - RC.AI.healthScore(b.p); });
    var other = list.filter(function (c) { return c.p !== exclude; });
    return { list: other.length ? other : list, same: !other.length };
  }
  P.crossCheck = function (q, m) {
    var pc = pickChecker(m.provider);
    if (!pc.list.length) return Promise.reject(new Error('Нет ИИ с ключом для проверки.'));
    return pagesText(m, 40000).then(function (ctx) {
      if (!ctx.text) throw new Error('У ответа нет переданных страниц — проверять не по чему (ответ без документов).');
      var sys = 'Ты — строгий технический контролёр. Проверь ответ другого ИИ по страницам документов. Не используй собственные знания для подтверждения: подтверждено только то, что прямо есть в страницах. Ответь ТОЛЬКО JSON.';
      var user = 'ВОПРОС:\n' + q + '\n\nОТВЕТ, КОТОРЫЙ НАДО ПРОВЕРИТЬ:\n' + String(m.text || '').slice(0, 12000) + '\n\nСТРАНИЦЫ ДОКУМЕНТОВ:\n' + ctx.text +
        '\n\nРазбей ответ на проверяемые утверждения (обозначения, значения, номера, действия, причинно-следственные связи; до 15 самых важных) и верни JSON: {"items":[{"claim":"утверждение кратко","verdict":"ok|missing|contra","where":"D1 стр. 12 — если найдено","note":"что именно сказано в документе или почему не найдено"}],"score":0-100,"summary":"1–2 предложения: насколько ответу можно доверять и что перепроверить"}. verdict: ok — прямо подтверждено страницами; missing — в переданных страницах этого нет (может быть опытом или домыслом); contra — страницы говорят иное.';
      function attempt(i) {
        var c = pc.list[i]; if (!c) return Promise.reject(new Error('Ни один ИИ не смог выполнить проверку.'));
        return RC.ensureConsent(c.p, 'вопрос, ответ и страницы документов для проверки (перекрёстная проверка).').then(function (ok) {
          if (!ok) return attempt(i + 1);
          var h = RC.AI.generate({ provider: c.p, model: c.m, key: RC.getKey(c.p), system: sys, messages: [{ role: 'user', text: user }], json: true });
          return h.promise.then(function (r) {
            var raw = String((r && r.text) || ''), mm = /\{[\s\S]*\}/.exec(raw.replace(/```(?:json)?/g, '')), j = null;
            try { j = mm ? JSON.parse(mm[0]) : null; } catch (e) { j = null; }
            if (!j || !Array.isArray(j.items)) throw Object.assign(new Error('Проверяющий ИИ вернул ответ не в том формате'), { kind: 'bad' });
            j.items = j.items.slice(0, 20).map(function (it) { return { claim: String(it.claim || ''), verdict: /^(ok|missing|contra)$/.test(it.verdict) ? it.verdict : 'missing', where: String(it.where || ''), note: String(it.note || '') }; });
            return { p: c.p, m: c.m, same: pc.same, items: j.items, score: Math.max(0, Math.min(100, +j.score || 0)), summary: String(j.summary || ''), ts: Date.now() };
          }, function (e) { if (i + 1 < Math.min(pc.list.length, 4) && e && e.message !== 'cancelled') return attempt(i + 1); throw e; });
        });
      }
      return attempt(0);
    });
  };
  P.xcheckHtml = function (x) {
    if (!x) return '';
    if (x.busy) return '<div class="xchk"><b>🔍 Перекрёстная проверка…</b> <span class="small muted">другой ИИ сверяет ответ со страницами</span></div>';
    if (x.err) return '<div class="xchk"><b>🔍 Перекрёстная проверка не выполнена:</b> <span class="small">' + esc(x.err) + '</span></div>';
    var n = { ok: 0, missing: 0, contra: 0 }; x.items.forEach(function (it) { n[it.verdict]++; });
    var col = x.score >= 80 ? 'ok' : x.score >= 55 ? 'warn' : 'bad';
    return '<details class="xchk ' + col + '"' + (n.contra ? ' open' : '') + '><summary><b>🔍 Проверено другим ИИ: ' + x.score + '/100</b> · ✅ ' + n.ok + ' · ❔ ' + n.missing + ' · ❌ ' + n.contra + '</summary>' +
      (x.summary ? '<div class="small" style="margin:4px 0">' + esc(x.summary) + '</div>' : '') +
      x.items.map(function (it) { return '<div class="xi ' + it.verdict + '">' + (it.verdict === 'ok' ? '✅' : it.verdict === 'contra' ? '❌' : '❔') + ' ' + esc(it.claim) + (it.where ? ' <span class="small muted">— ' + esc(it.where) + '</span>' : '') + (it.note ? '<div class="small muted">' + esc(it.note) + '</div>' : '') + '</div>'; }).join('') +
      '<div class="small muted" style="margin-top:4px">Проверял: ' + esc(pname(x.p)) + ' · ' + esc(x.m) + (x.same ? ' (тот же сервис — другого ИИ с ключом нет)' : '') + '. ❔ — в переданных страницах этого нет: может быть верно по опыту, но документом не подтверждено.</div></details>';
  };

  /* ---------- 🩺 проверка всех ИИ ---------- */
  /* 1.61.0: причина сбоя простыми словами + что делать */
  function why(e) {
    var k = e && e.kind || '', m = String(e && e.message || e || ''), st = e && e.status || 0;
    if (/country|region|location|territor|not available in your|unsupported_country|geo/i.test(m)) return { r: 'сервис недоступен в вашем регионе', fix: 'используйте другой ИИ или «Через приложения ИИ»' };
    if (k === 'auth') return { r: 'ключ не принят (' + st + ')', fix: 'создайте новый ключ на сайте сервиса и сохраните заново' };
    if (k === 'billing') return { r: 'нет средств / закончилась бесплатная квота', fix: 'подождите обновления квоты или выберите другой бесплатный ИИ' };
    if (k === 'rate') return { r: 'лимит запросов (429)', fix: 'бесплатный лимит на минуту/сутки исчерпан — подождите или используйте другой ИИ' };
    if (k === 'model') return { r: 'модель удалена или недоступна', fix: 'подбираю другую модель автоматически' };
    if (k === 'network') return { r: 'нет связи с сервисом', fix: 'проверьте интернет; если остальные работают — сервис может быть заблокирован у провайдера связи' };
    if (k === 'server') return { r: 'сервис временно недоступен', fix: 'повторите позже' };
    if (/пуст/i.test(m)) return { r: 'модель вернула пустой ответ', fix: 'подбираю другую модель автоматически' };
    return { r: m.slice(0, 90), fix: '' };
  }
  P.why = why;
  function ping(p, m) {
    var h = RC.AI.generate({ provider: p, model: m, key: RC.getKey(p) || '', system: 'Отвечай одним словом.', messages: [{ role: 'user', text: 'Проверка связи. Ответь: ОК' }] });
    // 1.68.1: локальному ИИ (Ollama и т. п.) — до 2 мин: первая загрузка модели в память долгая; по таймауту — понятный текст вместо «cancelled»
    var lim = RC.Usage && RC.Usage.isLocal && RC.Usage.isLocal(p) ? 120000 : 30000, late = false;
    var to, t = new Promise(function (_, rej) { to = setTimeout(function () { late = true; var e = new Error('нет ответа за ' + lim / 1000 + ' с' + (lim > 30000 ? ' (модель, возможно, ещё загружается в память — повторите проверку через минуту)' : '')); e.kind = 'server'; rej(e); try { h.cancel(); } catch (x) { } }, lim); });
    return Promise.race([h.promise, t]).then(function (r) { clearTimeout(to); return r; }, function (e) { clearTimeout(to); if (!late && e && e.message === 'cancelled') { e = new Error('соединение прервано до ответа'); e.kind = 'network'; } throw e; });
  }
  P.healthCheck = function () {
    var P0 = RC.AI.PROVIDERS, list = [], st = RC.S.settings;
    (RC.AI.ORDER || Object.keys(P0)).forEach(function (p) {
      var c = P0[p]; if (!c || c.kind === 'manual') return;
      var has = RC.getKey(p) || c.noKey; if (!has) return;
      if (c.noKey && !RC.getKey(p) && !(st.model && st.model[p]) && !st['nk_' + p]) return; // сервисы без ключа — только если ими уже пользовались
      list.push({ p: p, m: st.model && st.model[p] || '', st: 'wait' });
    });
    if (!list.length) { RC.toast('Нет подключённых ИИ — добавьте ключ в Настройках', 3000); return; }
    var b = RC.modal('<h3 style="margin:0 0 6px">🩺 Проверка и ремонт ИИ</h3><div class="small muted" style="margin-bottom:8px">Каждому подключённому ИИ отправляется короткий вопрос «ОК?» (документы не отправляются). Если модель удалена или отвечает пусто — приложение само подберёт рабочую модель этого сервиса (сначала бесплатные) и сохранит её. Время ответа и сбои запоминаются: в режимах «Авто», «Гонка» и «Совет» рабочие ИИ идут первыми.</div><div id="hc-list"></div><div class="small muted" id="hc-sum" style="margin-top:6px"></div><div class="row wrap" style="margin-top:10px;gap:6px"><button id="hc-rst" class="small">Сбросить статистику</button><button id="hc-disc" class="small">🔎 Найти и добавить ИИ</button><span class="sp"></span><button id="hc-no">Закрыть</button></div>');
    function draw() {
      if (!document.body.contains(b)) return;
      var H = RC.AI.health();
      b.querySelector('#hc-list').innerHTML = list.slice().sort(function (a, c) { var o = { ok: 0, fix: 1, wait: 2, err: 3 }; return (o[a.st] - o[c.st]) || ((a.ms || 1e9) - (c.ms || 1e9)); }).map(function (c) {
        var h = H[c.p] || {};
        return '<div class="item" style="gap:8px"><span style="width:22px">' + (c.st === 'wait' ? '⏳' : c.st === 'ok' ? '✅' : c.st === 'fix' ? '🔧' : '❌') + '</span><span style="flex:1;min-width:0"><b>' + esc(pname(c.p)) + '</b><br><span class="small muted">' + esc(c.m || 'модель не выбрана') + (c.note ? ' · ' + esc(c.note) : '') + '</span>' + (c.err ? '<br><span class="small"><b>' + esc(c.err.r) + '</b>' + (c.err.fix ? ' — ' + esc(c.err.fix) : '') + '</span>' : '') + '</span>' + (c.ms ? '<span class="small">' + (c.ms / 1000).toFixed(1) + ' с</span>' : '') + '</div>';
      }).join('');
      var n = { ok: 0, err: 0 }; list.forEach(function (c) { if (c.st === 'ok' || c.st === 'fix') n.ok++; else if (c.st === 'err') n.err++; });
      b.querySelector('#hc-sum').textContent = 'Работают: ' + n.ok + ' из ' + list.length + (n.err ? ' · не работают: ' + n.err : '');
    }
    draw();
    b.querySelector('#hc-no').onclick = RC.closeModal;
    b.querySelector('#hc-disc').onclick = function () { RC.closeModal(); P.discover(); };
    b.querySelector('#hc-rst').onclick = function () { RC.AI.healthReset(); RC.toast('Статистика сброшена'); draw(); };
    function tryAlternatives(c, firstErr) {
      c.note = 'подбираю модель…'; draw();
      return RC.AI.listModels(c.p, RC.getKey(c.p) || '').then(function (ms) {
        var cand = (ms || []).filter(function (x) { return x.id !== c.m; });
        var free = cand.filter(function (x) { return x.free || /:free$|flash|mini|lite|small|8b|instruct|gemma/i.test(x.id) && !/pro|argon|ultra|image|tts|audio|live|embed/i.test(x.id); });
        cand = free.concat(cand.filter(function (x) { return free.indexOf(x) < 0; })).slice(0, 4);
        if (!cand.length) throw firstErr;
        var i = 0;
        function next() {
          if (i >= cand.length) throw firstErr;
          var m = cand[i++].id; c.note = 'пробую ' + m; draw();
          var t0 = Date.now();
          return ping(c.p, m).then(function () { c.ms = Date.now() - t0; return m; }, function (e) { if (e && (e.kind === 'auth' || e.kind === 'network')) throw e; return next(); });
        }
        return next();
      });
    }
    list.forEach(function (c) {
      var t0 = Date.now();
      var first = c.m ? ping(c.p, c.m).then(function () { c.ms = Date.now() - t0; c.st = 'ok'; }) : Promise.reject(Object.assign(new Error('модель не выбрана'), { kind: 'model' }));
      first.catch(function (e) {
        var w = why(e);
        if (e && (e.kind === 'model' || /пуст/i.test(String(e.message || '')) || (e.kind === 'bad' && /model|модел/i.test(String(e.message || ''))))) {
          return tryAlternatives(c, e).then(function (m) {
            st.model = st.model || {}; st.model[c.p] = m; RC.saveSettings();
            c.st = 'fix'; c.note = 'модель заменена: ' + (c.m || '—') + ' → ' + m; c.m = m; c.err = null;
          }, function (e2) { c.st = 'err'; c.note = ''; c.err = why(e2 || e); });
        }
        c.st = 'err'; c.err = w;
      }).then(draw, draw);
    });
  };

  /* ---------- 1.67: 🔎 найти и добавить ИИ (бесплатные сервисы, бесплатные модели, локальные ИИ) ---------- */
  P.LOCAL = [
    { n: '📱 Ollama на этом телефоне', u: 'http://127.0.0.1:11434/v1', m: 'qwen2.5:3b', tip: 'Ollama в Termux: pkg install ollama → ollama serve & → ollama pull qwen2.5:3b. Затем «Подтвердить адрес» и «Сохранить» (ключ не нужен).' },
    { n: '💻 Ollama на ПК в сети', u: 'http://192.168.x.x:11434/v1', m: '', tip: 'Впишите IP компьютера вместо x.x. На ПК: переменная OLLAMA_HOST=0.0.0.0 и разрешите порт 11434 в брандмауэре.' },
    { n: '💻 LM Studio на ПК', u: 'http://192.168.x.x:1234/v1', m: '', tip: 'Впишите IP компьютера вместо x.x. В LM Studio: Developer → Start Server, включите «Serve on Local Network».' },
    { n: '🦙 llama.cpp server', u: 'http://127.0.0.1:8080/v1', m: '', tip: 'llama-server -m модель.gguf --host 0.0.0.0 --port 8080 (на телефоне в Termux — адрес 127.0.0.1, на ПК — его IP).' }
  ];
  function isFreeModel(p, x) { return x.free || /:free$/.test(x.id) || (p === 'gemini' && /flash|gemma/i.test(x.id) && !/image|tts|audio|live|embed|preview-tts/i.test(x.id)) || (p === 'groq' || p === 'cerebras' || p === 'sambanova' || p === 'github' || p === 'nvidia' || p === 'mistral' || p === 'zhipu' && /flash/i.test(x.id)); }
  function connectNoKey(p, note) {
    var st = RC.S.settings;
    note('получаю список моделей…');
    return RC.AI.listModels(p, '').then(function (ms) {
      var cand = (ms || []).filter(function (x) { return isFreeModel(p, x) || RC.AI.PROVIDERS[p].noKey; }).slice(0, 5), i = 0;
      if (!cand.length) throw new Error('у сервиса нет доступных бесплатных моделей');
      function next() {
        if (i >= cand.length) throw new Error('ни одна модель не ответила');
        var m = cand[i++].id; note('пробую ' + m + '…');
        return ping(p, m).then(function () { return m; }, function (e) { if (e && e.kind === 'network') throw e; return next(); });
      }
      return next();
    }).then(function (m) {
      RC.native.secureSet('key_' + p, 'anon'); st.model = st.model || {}; st.model[p] = m; st['nk_' + p] = 1;
      var fb = st.fallback = st.fallback || { on: false, list: [] }; if (fb.list && fb.list.indexOf(p) < 0) fb.list.push(p);
      RC.saveSettings(); return m;
    });
  }
  // сервисы с бесплатным уровнем по ключу (условия — в описании каждого сервиса в Настройках)
  var FREEKEY = ['gemini', 'groq', 'cerebras', 'sambanova', 'nvidia', 'openrouter', 'mistral', 'github', 'zhipu', 'cloudflare', 'cohere', 'huggingface'];
  P.discover = function () {
    var P0 = RC.AI.PROVIDERS, st = RC.S.settings, ORD = RC.AI.ORDER || Object.keys(P0);
    var nokey = ORD.filter(function (p) { return P0[p] && P0[p].noKey && !RC.getKey(p); });
    var freeKey = ORD.filter(function (p) { var c = P0[p]; return c && !c.noKey && !c.custom && c.kind !== 'manual' && !RC.getKey(p) && FREEKEY.indexOf(p) >= 0; });
    var conn = ORD.filter(function (p) { var c = P0[p]; return c && c.kind !== 'manual' && c.kind !== 'pplx' && !c.noList && !c.custom && RC.getKey(p); });
    var b = RC.modal('<h3 style="margin:0 0 6px">🔎 Найти и добавить ИИ</h3><div class="small muted" style="margin-bottom:8px">Бесплатные сервисы и модели, локальные ИИ. Перед добавлением каждая модель проверяется коротким вопросом «ОК?».</div>' +
      '<div class="card"><b>🆓 Без ключа — подключить в одно касание</b>' + (nokey.length ? nokey.map(function (p) { return '<div class="item" style="gap:8px"><span style="flex:1;min-width:0">' + esc(pname(p)) + '<br><span class="small muted" id="dn-' + p + '">' + esc(String(P0[p].note || '').slice(0, 140)) + '</span></span><button class="small pri" data-nk="' + p + '">Подключить</button></div>'; }).join('') : '<div class="small muted">Все сервисы без ключа уже подключены.</div>') + '</div>' +
      '<div class="card"><b>🆓 Бесплатные модели в ваших сервисах</b><div class="small muted">Подключено сервисов с ключом: ' + conn.length + '.</div><div id="ds-free"></div>' + (conn.length ? '<button class="small" id="ds-load" style="margin-top:6px">Показать бесплатные модели</button>' : '') + '</div>' +
      '<div class="card"><b>🔑 Бесплатные сервисы — нужен бесплатный ключ</b>' + (freeKey.length ? freeKey.map(function (p) { return '<div class="item" style="gap:8px"><span style="flex:1;min-width:0">' + esc(pname(p)) + '<br><span class="small muted">' + esc(String(P0[p].note || '').slice(0, 160)) + '</span></span><button class="small" data-fk="' + p + '">Получить ключ</button></div>'; }).join('') : '<div class="small muted">Все бесплатные сервисы уже подключены.</div>') + '</div>' +
      '<div class="card"><b>🏠 Локальные ИИ (без интернета)</b><div class="small muted">OpenAI-совместимый сервер на телефоне (Termux) или на компьютере в вашей сети. Документы не уходят в интернет.</div>' + P.LOCAL.map(function (x, i) { return '<div class="item" style="gap:8px"><span style="flex:1;min-width:0">' + esc(x.n) + '<br><span class="small muted">' + esc(x.u) + '</span></span><button class="small" data-lc="' + i + '">Настроить</button></div>'; }).join('') +
      '<div class="small" style="margin-top:6px"><b>📱 Gemini Nano (AICore, встроен в телефон):</b> для него нужна библиотека Google ML Kit GenAI, в этой сборке её пока нет. Сейчас локально работают Ollama, LM Studio и llama.cpp (на телефоне в Termux или на ПК в сети).</div></div>' +
      '<div class="row" style="margin-top:8px"><span class="sp"></span><button id="ds-no">Закрыть</button></div>');
    b.querySelector('#ds-no').onclick = RC.closeModal;
    [].forEach.call(b.querySelectorAll('[data-nk]'), function (btn) {
      btn.onclick = function () {
        var p = btn.getAttribute('data-nk'), nt = b.querySelector('#dn-' + p); btn.disabled = true;
        RC.ensureConsent(p, 'короткий проверочный вопрос.').then(function (ok) {
          if (!ok) { btn.disabled = false; return; }
          connectNoKey(p, function (t) { nt.textContent = t; }).then(function (m) { nt.innerHTML = '✅ подключено, модель <b>' + esc(m) + '</b>'; btn.textContent = '✓'; }, function (e) { var w = why(e); nt.textContent = '❌ ' + w.r + (w.fix ? ' — ' + w.fix : ''); btn.disabled = false; });
        });
      };
    });
    [].forEach.call(b.querySelectorAll('[data-fk]'), function (btn) { btn.onclick = function () { var p = btn.getAttribute('data-fk'); RC.closeModal(); st.provider = p; RC.saveSettings(); RC.go('set', true); setTimeout(function () { var k = document.getElementById('k-in'); if (k) { k.scrollIntoView({ block: 'center' }); } RC.toast('Нажмите «Получить ключ», создайте ключ на сайте и вставьте его сюда', 5000); }, 200); }; });
    [].forEach.call(b.querySelectorAll('[data-lc]'), function (btn) { btn.onclick = function () { var x = P.LOCAL[+btn.getAttribute('data-lc')]; RC.closeModal(); st.provider = 'custom'; st.customBase = x.u; st.model = st.model || {}; if (x.m && !st.model.custom) st.model.custom = x.m; RC.saveSettings(); RC.go('set', true); setTimeout(function () { var k = document.getElementById('cu-base'); if (k) { k.scrollIntoView({ block: 'center' }); k.focus(); } RC.toast(x.tip, 7000); }, 200); }; });
    var ld = b.querySelector('#ds-load');
    if (ld) ld.onclick = function () {
      ld.disabled = true; var box = b.querySelector('#ds-free'); box.innerHTML = '<div class="small muted">Загружаю списки моделей…</div>';
      Promise.all(conn.map(function (p) { return RC.AI.listModels(p, RC.getKey(p)).then(function (ms) { return { p: p, ms: (ms || []).filter(function (x) { return isFreeModel(p, x) && x.id !== (st.model && st.model[p]); }).slice(0, 8) }; }, function (e) { return { p: p, err: why(e) }; }); })).then(function (rs) {
        var h = rs.map(function (r) {
          if (r.err) return '<div class="small"><b>' + esc(pname(r.p)) + ':</b> ' + esc(r.err.r) + '</div>';
          if (!r.ms.length) return '<div class="small"><b>' + esc(pname(r.p)) + ':</b> других бесплатных моделей нет</div>';
          return '<div class="small" style="margin-top:6px"><b>' + esc(pname(r.p)) + '</b> (сейчас: ' + esc(st.model && st.model[r.p] || '—') + ')</div>' + r.ms.map(function (x) { return '<div class="item" style="gap:8px;padding:4px 0"><span style="flex:1;min-width:0;word-break:break-all" class="small">' + esc(x.id) + '</span><button class="small" data-fm="' + esc(r.p) + '|' + esc(x.id) + '">Проверить и выбрать</button></div>'; }).join('');
        }).join('');
        box.innerHTML = h || '<div class="small muted">Ничего не найдено.</div>';
        [].forEach.call(box.querySelectorAll('[data-fm]'), function (btn) {
          btn.onclick = function () {
            var v = btn.getAttribute('data-fm'), k = v.indexOf('|'), p = v.slice(0, k), m = v.slice(k + 1); btn.disabled = true; btn.textContent = '⏳';
            ping(p, m).then(function () { st.model[p] = m; RC.saveSettings(); btn.textContent = '✅ выбрана'; }, function (e) { var w = why(e); btn.textContent = '❌ ' + w.r.slice(0, 40); });
          };
        });
      });
    };
  };

  /* 1.70: способы выбора ИИ, доступные прямо в списках «Провайдер ИИ» (Настройки) и «ИИ» (шапка чата) */
  P.ROUTES = [
    { id: 'probe', n: '🧪 Самый быстрый рабочий ИИ (проверка перед ответом)', d: 'Перед каждым ответом всем подключённым ИИ уходит короткая проверка «ОК» (без документов и вопроса). Вопрос получает первый ответивший — самый быстрый. Если он во время ответа выдал ошибку или завис — сразу следующий по скорости, и так пока не будет ответа.' },
    { id: 'auto', n: '🔄 Авто: любой работающий ИИ', d: 'Вопрос уходит основному ИИ; если он не отвечает (лимит, ошибка, нет связи) — автоматически следующему работающему.' },
    { id: 'race', n: '🏁 Гонка: самый быстрый ответ', d: 'Вопрос сразу уходит нескольким ИИ одновременно, показывается первый полученный ответ.' },
    { id: 'multi', n: '👥 Совет: несколько ИИ → итог', d: 'Вопрос получают несколько ИИ, их ответы сводятся в один итоговый.' }
  ];
  P.defRoute = function () { var st = RC.S.settings; return st.defRoute || (st.probeAll ? 'probe' : ''); };
  P.routeName = function (id) { for (var i = 0; i < P.ROUTES.length; i++) if (P.ROUTES[i].id === id) return P.ROUTES[i].n; return ''; };
  /* 1.70: карточка под «Провайдер ИИ», когда выбран «🧪 Самый быстрый рабочий ИИ» */
  P.probeCard = function () {
    var P0 = RC.AI.PROVIDERS, st = RC.S.settings, H = RC.AI.health ? RC.AI.health() : {}, prov = st.provider;
    var list = (RC.AI.ORDER || []).filter(function (p) { var c = P0[p]; return c && c.kind !== 'manual' && RC.getKey(p) && st.model && st.model[p]; });
    var rows = list.map(function (p) { var h = H[p] || {}; return '<div class="small">• ' + esc(pname(p)) + ' <span class="muted">· ' + esc(st.model[p]) + (h.ms ? ' · ~' + (h.ms / 1000).toFixed(1) + ' с' : '') + '</span></div>'; }).join('');
    var rt = P.defRoute(), R = P.ROUTES.filter(function (x) { return x.id === rt; })[0] || P.ROUTES[0];
    return '<div class="okbox" style="margin-top:8px"><b>' + esc(R.n) + '.</b> ' + esc(R.d) + ' Действует во всех беседах, где ИИ или способ его выбора не изменён вручную в шапке чата.' +
      '<div style="margin-top:6px"><b>Участвуют (' + list.length + '):</b>' + (rows || '<div class="small">нет ИИ с ключом — добавьте ключ ниже или «🔎 Найти и добавить ИИ»</div>') + (list.length === 1 ? '<div class="small">⚠ Нужно минимум два ИИ, чтобы было из чего выбирать.</div>' : '') + '</div></div>' +
      '<label class="f">Настроить ключ и модель ИИ</label><select id="p-sel2">' + (RC.AI.ORDER || []).map(function (k) { var pv = P0[k]; return '<option value="' + k + '"' + (k === prov ? ' selected' : '') + '>' + esc(pv.name) + (pv.kind !== 'manual' && RC.getKey(k) ? ' ✓' : '') + '</option>'; }).join('') + '</select>';
  };
})(window);
