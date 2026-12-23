/* Вкладка «Чат с ИИ»: беседы (сохраняемые диалоги) по одному или нескольким документам (PDF, JPG, PNG) */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$;
  var busy = null; // {handle, cancelled, key}

  function provName(p) { return RC.AI.PROVIDERS[p] ? RC.AI.PROVIDERS[p].name : p; }
  function readyDocs() { return S.docs.filter(function (d) { return d.status === 'ready'; }); }

  /* ---------- Область (набор документов) ---------- */
  // 1.61.0: обозначения элементов в тексте вопроса: A34, X5, K36, -X100F (кириллица-«двойники» → латиница); названия станков не считаются
  RC.Chat = RC.Chat || {};
  RC.Chat.desigOf = function (text) {
    var out = [], m, re = /(^|[^0-9A-Za-zА-Яа-яЁё])[-+]?([A-ZА-ЯЁ]{1,3}\d{1,4}[A-ZА-ЯЁ]?)(?![0-9A-Za-zА-Яа-яЁё])/g, t = String(text || '');
    while ((m = re.exec(t))) {
      var k = RC.fixLook(m[2]).toUpperCase();
      if (!/^[A-Z]{1,3}\d{1,4}[A-Z]?$/.test(k)) continue; // остались не похожие на латиницу буквы (Б, Г, Д…) — не обозначение
      if (/^(CRX|CRP|CRT|RCI|RCE|SRX|CLX|SLX|UCL|UCX|HLX|USX|MLC|HMI|RS|USB|COM|VDW|JCQ|SMC|KW|HZ|MM|CM|GB|MB|KB|ST)\d/.test(k)) continue; // станки, интерфейсы, единицы, «ст» (станок)
      if (out.indexOf(k) < 0) out.push(k);
    }
    return out.slice(0, 8);
  };
  var MAXDOCS = 30;      // 1.59.0: в беседе до 30 документов (было 6); список выбора показывает ВСЕ документы
  var SENDDOCS = 6;      // в один запрос к ИИ уходят не более 6 самых подходящих к вопросу (остальные ждут своих вопросов)
  var pend = [], sendPics = []; // 1.59.0: фото к вопросу — ещё не отправленные / уходящие с текущим вопросом
  var autoSend = null, autoPics = null;   // вопрос из раздела «Ткач»: отправляется сразу после открытия чата
  var draft = '';        // черновик вопроса сохраняется при смене режима/области

  /* ====================  БЕСЕДЫ  ====================
     Беседа — самостоятельный сохраняемый диалог: свой набор документов (docIds, режим current/selected), свой ИИ (provider/model),
     своя история. Добавление документов и смена ИИ беседу НЕ сбрасывают. Запись: store «chats», v:2. */
  S.convs = S.convs || {};
  var convsReady = null;

  function convFirstQ(c) { var m = (c.messages || []).filter(function (x) { return x.role === 'user'; })[0]; return m ? m.text.replace(/\s+/g, ' ').trim() : ''; }
  function convTitle(c) { return (c.weaver ? '🧵 ' : '') + ((c.title && c.title.trim()) || convFirstQ(c).slice(0, 48) || 'Новая беседа'); }
  function saveConv(c) {
    c.updated = Date.now(); c.messages = S.msgs[c.id] || c.messages || [];
    return RC.DB.put('chats', c);
  }
  function saveMsgs(key) { var c = S.convs[key]; return c ? saveConv(c) : Promise.resolve(); }

  function newConvRecord(extra) {
    var c = { id: 'c' + RC.uid(), v: 2, title: '', mode: 'current', docIds: [], provider: '', model: '', route: 'one', quality: 'auto', created: Date.now(), updated: Date.now(), messages: [] };
    Object.keys(extra || {}).forEach(function (k) { c[k] = extra[k]; });
    S.convs[c.id] = c; S.msgs[c.id] = c.messages; return c;
  }
  // прежние диалоги (ключ = id документа или id через «+») превращаются в беседы
  function migrateLegacy(old) {
    var ids = String(old.id).split('+').filter(function (id) { return RC.getDoc(id); });
    var ms = old.messages || [];
    var c = newConvRecord({ mode: 'selected', docIds: ids.slice(0, MAXDOCS), created: ms.length ? ms[0].ts || Date.now() : Date.now() });
    c.messages = S.msgs[c.id] = ms; c.updated = ms.length ? ms[ms.length - 1].ts || Date.now() : Date.now();
    return RC.DB.put('chats', c).then(function () { return RC.DB.del('chats', old.id); });
  }
  function loadConvs() {
    if (convsReady) return convsReady;
    convsReady = RC.DB.all('chats').then(function (all) {
      var legacy = [];
      all.forEach(function (c) { if (c.v === 2) { S.convs[c.id] = c; S.msgs[c.id] = c.messages = c.messages || []; } else if (c.messages && c.messages.length) legacy.push(c); else RC.DB.del('chats', c.id); });
      return Promise.all(legacy.map(migrateLegacy));
    }).then(function () {
      if (!S.convs[S.settings.convId]) {
        var list = convList();
        if (list.length) S.settings.convId = list[0].id;
        else { var c = newConvRecord({}); S.settings.convId = c.id; saveConv(c); }
        RC.saveSettings();
      }
    });
    return convsReady;
  }
  function convList() { return Object.keys(S.convs).map(function (k) { return S.convs[k]; }).sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); }); }
  function curConv() { return S.convs[S.settings.convId]; }
  function setConv(id) { S.settings.convId = id; RC.saveSettings(); }

  // ИИ беседы: собственный, иначе общий из настроек
  function convAI(c) {
    var prov = (c && c.provider && RC.AI.PROVIDERS[c.provider]) ? c.provider : S.settings.provider;
    var model = (c && c.provider === prov && c.model) ? c.model : S.settings.model[prov];
    if (prov === 'manual' && !RC.AI.APPS.some(function (a) { return a.id === model; })) model = 'chatgpt';
    return { prov: prov, model: model };
  }

  function getScope() {
    var c = curConv(), ready = readyDocs(), ids = [], fallback = false, mode = c ? c.mode : 'current';
    if (mode === 'selected') {
      ids = (c.docIds || []).filter(function (id) { return ready.some(function (d) { return d.id === id; }); }).slice(0, MAXDOCS);
      if (!ids.length) fallback = true;
    }
    if (mode === 'auto') ids = (c.autoIds || []).filter(function (id) { return ready.some(function (d) { return d.id === id; }); }).slice(0, MAXDOCS);
    if (mode === 'current' || !ids.length) { var a = RC.activeDoc(); if (a && a.status === 'ready') ids = [a.id]; else if (ready[0]) ids = [ready[0].id]; }
    var docs = ids.map(RC.getDoc);
    var pending = mode === 'selected' ? (c.docIds || []).filter(function (id) { var d = RC.getDoc(id); return d && d.status !== 'ready'; }).map(function (id) { return RC.getDoc(id).name; }) : [];
    var labelled = ids.length > 1 || (docs[0] && docs[0].kind === 'image');
    return { conv: c, mode: mode, ids: ids, docs: docs, key: c ? c.id : '', labelled: labelled, multi: ids.length > 1, fallback: fallback, pending: pending };
  }
  function scopeTitle(sc) {
    if (sc.mode === 'auto') return '📚 Авто-подбор документов' + (sc.docs.length && sc.docs[0] ? ' (' + sc.docs.length + ')' : '');
    if (!sc.docs.length || !sc.docs[0]) return 'Нет документов';
    if (sc.multi) return '☑ Документов в беседе: ' + sc.docs.length + ' из ' + MAXDOCS;
    return (sc.docs[0].kind === 'image' ? '🖼 ' : '📄 ') + sc.docs[0].name;
  }

  function loadMsgs(key) { return loadConvs().then(function () { return S.msgs[key] || []; }); }

  function modelOptions(prov, cur) {
    var man = prov === 'manual', list = man ? RC.AI.APPS.map(function (a) { return { id: a.id }; }) : RC.AI.sorted(prov, S.settings.models[prov] || []), html = '';
    if (cur === undefined) cur = S.settings.model[prov];
    var has = list.some(function (m) { return m.id === cur; });
    function badge(m) { return man ? '' : RC.AI.priceOf(prov, m.id, m); }
    if (cur && !has) { var b0 = badge({ id: cur }); html += '<option value="' + RC.esc(cur) + '" selected>' + RC.esc((b0 ? b0 + ' ' : '') + cur) + '</option>'; }
    list.forEach(function (m) { var b = badge(m); html += '<option value="' + RC.esc(m.id) + '"' + (m.id === cur ? ' selected' : '') + '>' + RC.esc((b ? b + ' ' : '') + (man ? RC.AI.app(m.id).name : m.id)) + '</option>'; });
    if (!html) html = '<option value="">— модель не выбрана (Настройки) —</option>';
    return html;
  }
  function provOptions(cur, rt) {
    var grp = rt && rt !== 'one';
    return RC.AIPlus.ROUTES.map(function (x) { return '<option value="__' + x.id + '"' + (rt === x.id ? ' selected' : '') + '>' + RC.esc(x.n) + '</option>'; }).join('') + RC.AI.ORDER.map(function (k) { var pv = RC.AI.PROVIDERS[k]; return '<option value="' + k + '"' + (k === cur && !grp ? ' selected' : '') + '>' + RC.esc(pv.name) + (k === 'manual' || RC.getKey(k) ? '' : ' ⚠ нет ключа') + '</option>'; }).join('');
  }

  function autosize(ta) { ta.style.height = 'auto'; ta.style.height = Math.min(130, ta.scrollHeight) + 'px'; }

  RC.tabs.chat = function (view) {
    var docs = readyDocs();
    if (!docs.length) {
      view.innerHTML = '<div class="empty"><div class="big">💬</div><h3>Нет готовых документов</h3><p>Добавьте PDF или изображения и дождитесь статуса «Готов к поиску».</p><button class="pri" id="c-go">К документам</button>' + RC.DocAdd.gbtn() + '</div>';
      $('#c-go', view).onclick = function () { RC.go('docs'); }; return;
    }
    view.innerHTML = '<div class="chatwrap"><div class="chatbar" id="c-bar"></div>' +
      '<div class="msgs" id="c-msgs"></div><div class="status" id="c-status" hidden></div><div class="modes" id="c-modes"></div><div id="c-pics"></div>' +
      '<div class="composer"><button id="c-att" title="Прикрепить документ или файл к беседе" aria-label="Прикрепить">📎</button>' + (RC.Voice.enabled() && RC.Voice.available() ? '<button id="c-mic" title="Голосовой ввод" aria-label="Голосовой ввод">🎤</button>' : '') + '<textarea id="c-in" rows="1" placeholder="Вопрос по документам или фото…"></textarea><button class="pri" id="c-send">➤</button></div></div>';
    var ta = $('#c-in', view);
    if (draft) { ta.value = draft; autosize(ta); }
    ta.addEventListener('input', function () { draft = ta.value; autosize(ta); });
    $('#c-send', view).onclick = function () {
      if (busy) { cancelBusy(); return; }
      var q = ta.value.trim(); if (!q && !pend.length) return;
      if (!q) q = pend.length > 1 ? 'Что на этих фото? Объясни по документам: что это, что означает и что проверить.' : 'Что на этом фото? Объясни по документам: что это, что означает и что проверить.';
      sendPics = pend.splice(0); renderPics();
      ta.value = ''; draft = ''; ta.style.height = 'auto'; send(getScope(), q);
    };
    renderPics();
    $('#c-att', view).onclick = function () { attachMenu(); };
    var mic = $('#c-mic', view);
    if (mic) mic.onclick = function () {
      RC.Voice.listen().then(function (r) {
        if (!r || !r.text) return;
        var cur = ta.value.trim(); ta.value = cur ? cur + ' ' + r.text : r.text; draft = ta.value; autosize(ta); ta.focus();
      });
    };
    $('#c-msgs', view).onclick = function (e) { onMsgClick(e, getScope()); };
    bindMsgsGestures($('#c-msgs', view));
    if (busy) setBusyUi(true);
    loadConvs().then(function () { var sc0 = getScope(); return fixOrphan(sc0).then(function () { renderBar(); renderMsgs(getScope()); }); }).then(function () {
      if (!autoSend) return;
      var aq = autoSend, ap = autoPics || []; autoSend = null; autoPics = null;
      if (busy) { ta.value = aq; draft = aq; autosize(ta); RC.chatAddPics(ap); RC.toast('Идёт другой запрос — вопрос вставлен в поле, отправьте его после ответа', 3600); return; }
      sendPics = ap; send(getScope(), aq);
    });
  };

  // Вопрос без ответа, когда запрос не выполняется (система выгрузила приложение из памяти во время ответа): показать понятную ошибку с кнопкой «Повторить»
  function fixOrphan(sc) {
    var msgs = sc && sc.key ? S.msgs[sc.key] : null;
    if (busy || !msgs || !msgs.length) return Promise.resolve();
    var last = msgs[msgs.length - 1];
    if (last.role !== 'user' || last.cancelled || Date.now() - (last.ts || 0) < 15000) return Promise.resolve();
    // что говорит Android о последнем завершении приложения (API 30+)
    var ex = RC.native.lastExit(), exTxt = ex && ex.ts > (last.ts || 0) - 5000 ? exitText(ex) : '';
    var log = S.settings.resumeLog, same = log && log.q === last.text, age = Date.now() - (last.ts || 0);
    if (S.settings.autoResume !== false && age < 30 * 60000 && !(same && log.n >= 2)) {
      // автоматически повторяем вопрос (не более 2 раз подряд), чтобы ответ всё же пришёл
      S.settings.resumeLog = { q: last.text, n: (same ? log.n : 0) + 1, ts: Date.now() }; RC.saveSettings();
      msgs.pop();
      return saveMsgs(sc.key).then(function () {
        RC.toast('Приложение перезапускалось, пока готовился ответ' + (exTxt ? ' (' + exTxt + ')' : '') + ' — повторяю вопрос автоматически', 6000);
        send(sc, last.text);
      });
    }
    return pushMsg(sc, { id: RC.uid(), role: 'assistant', error: true, kind: 'network', text: 'Ответ не получен: приложение было закрыто или выгружено системой, пока готовился ответ.' + (exTxt ? ' По данным Android: ' + exTxt + '.' : '') + ' Нажмите «Повторить».', ts: Date.now() });
  }
  var EXIT = { 1: 'приложение само завершило работу', 2: 'процесс остановлен сигналом (так делают система или оболочка производителя при экономии памяти и заряда)', 3: 'системе не хватило памяти', 4: 'сбой приложения', 5: 'сбой в нативном коде (WebView)', 6: 'приложение не отвечало', 7: 'ошибка запуска', 8: 'изменено разрешение', 9: 'чрезмерное потребление ресурсов', 10: 'приложение закрыто пользователем (смахивание или «Закрыть все»)', 11: 'приложение остановлено в настройках', 12: 'завершился связанный процесс', 13: 'другая причина', 14: 'система заморозила процесс', 15: 'изменилось состояние пакета', 16: 'приложение обновлено' };
  function exitText(ex) {
    var imp = ex.importance <= 100 ? 'на экране' : ex.importance <= 125 ? 'в фоне со службой' : ex.importance <= 230 ? 'видимое' : 'в кэше (фоновое)';
    return (EXIT[ex.reason] || 'код ' + ex.reason) + (ex.desc ? '; «' + String(ex.desc).slice(0, 80) + '»' : '') + '; состояние на момент остановки: ' + imp;
  }
  RC.exitText = exitText;

  /* ---------- Масштаб текста ответов щипком и меню выделения (как в просмотрщике) ---------- */
  var ZMIN = 0.6, ZMAX = 3;
  function zoomNow() { var z = +S.settings.chatZoom; return z >= ZMIN && z <= ZMAX ? z : 1; }
  function bindMsgsGestures(box) {
    box.style.setProperty('--cz', zoomNow());
    var d0 = 0, z0 = 1, pin = false;
    function dist(t) { var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY; return Math.sqrt(dx * dx + dy * dy); }
    box.addEventListener('touchstart', function (e) { if (e.touches.length === 2) { pin = true; d0 = dist(e.touches) || 1; z0 = zoomNow(); hideSel(); } }, { passive: true });
    box.addEventListener('touchmove', function (e) {
      if (!pin || e.touches.length !== 2) return;
      e.preventDefault();
      var z = Math.max(ZMIN, Math.min(ZMAX, z0 * dist(e.touches) / d0)), cur = zoomNow();
      if (Math.abs(z - cur) < 0.01) return;
      S.settings.chatZoom = z; box.style.setProperty('--cz', z.toFixed(3)); box.scrollTop = box.scrollTop * z / cur;
    }, { passive: false });
    function end(e) { if (pin && e.touches.length < 2) { pin = false; S.settings.chatZoom = Math.round(zoomNow() * 100) / 100; RC.saveSettings(); } }
    box.addEventListener('touchend', end, { passive: true }); box.addEventListener('touchcancel', end, { passive: true });
    box.addEventListener('scroll', function () { hideSel(); }, { passive: true });
    bindSelection();
  }
  RC.chatZoomReset = function () { S.settings.chatZoom = 1; RC.saveSettings(); var b = $('#c-msgs'); if (b) b.style.setProperty('--cz', 1); };

  var selEl = null, selText = '', selBound = false, menuHold = 0;
  function hideSel() { if (selEl) selEl.hidden = true; }
  function getSelText() {
    var s = window.getSelection(), box = $('#c-msgs');
    if (!s || s.rangeCount === 0 || s.isCollapsed || !box || !box.contains(s.anchorNode)) return null;
    return { text: s.toString().replace(/\s+/g, ' ').trim(), rect: s.getRangeAt(0).getBoundingClientRect() };
  }
  function selAction(a, text) {
    try { var s0 = window.getSelection(); if (s0) s0.removeAllRanges(); } catch (e) { }
    hideSel(); menuHold = 0;
    if (!text) return;
    if (a === 'copy') RC.native.copy(text).then(function () { RC.toast('Скопировано в буфер обмена'); }, function () { RC.toast('Не удалось скопировать'); });
    else if (a === 'all') RC.searchFor(text, null);
    else if (a === 'doc') { var ids = getScope().ids; RC.searchFor(text, null, ids); }
    else if (a === 'tr') { var r = RC.native.translate(text.slice(0, 5000), S.settings.trPkg); RC.toast(r.note || (r.ok ? 'Текст передан в DeepL' : 'Не удалось открыть DeepL'), r.ok ? 2200 : 4200); }
    else if (a === 'ai') {
      var ta = $('#c-in'); if (!ta) return;
      ta.value = (ta.value ? ta.value.replace(/\s+$/, '') + '\n' : '') + '«' + text.slice(0, 1500) + '»\n'; draft = ta.value; autosize(ta); ta.focus();
      RC.toast('Фрагмент добавлен в строку запроса — допишите вопрос', 2600);
    }
  }
  function bindSelection() {
    if (selBound) return; selBound = true;
    selEl = document.createElement('div'); selEl.id = 'c-sel'; selEl.hidden = true;
    selEl.innerHTML = '<button data-a="all">Поиск</button><button data-a="doc">Поиск-т</button><button data-a="ai">В ИИ</button><button data-a="tr">Перевод</button><button data-a="copy">Копировать</button>';
    document.body.appendChild(selEl);
    function place(rect) {
      selEl.hidden = false;
      var mw = selEl.offsetWidth, mh = selEl.offsetHeight, vw = window.innerWidth, vh = window.innerHeight, top = rect.top - mh - 56;
      if (top < 56) top = Math.min(vh - mh - 70, rect.bottom + 52);
      selEl.style.left = Math.max(6, Math.min(vw - mw - 6, rect.left + rect.width / 2 - mw / 2)) + 'px'; selEl.style.top = Math.max(4, top) + 'px';
    }
    var upd = RC.debounce(function () {
      if (S.tab !== 'chat' || RC.Viewer.isOpen() || RC.modalOpen()) { hideSel(); return; }
      if (Date.now() < menuHold) return;
      var g = getSelText(); if (!g || !g.text) { hideSel(); return; }
      selText = g.text; place(g.rect);
    }, 180);
    document.addEventListener('selectionchange', upd);
    // системное меню выделения скрываем только при выделении в ответах (в строке ввода нужны «Вставить» и др.)
    document.addEventListener('touchstart', function (e) {
      if (RC.Viewer.isOpen()) return;
      var inMsgs = S.tab === 'chat' && !!(e.target.closest && e.target.closest('#c-msgs'));
      RC.native.setSelectionMenu(!inMsgs);
    }, true);
    var tStart = null, lastAct = 0;
    selEl.addEventListener('touchstart', function (e) { e.preventDefault(); e.stopPropagation(); tStart = e.target.closest ? e.target.closest('button[data-a]') : null; menuHold = Date.now() + 1500; }, { passive: false });
    selEl.addEventListener('touchend', function (e) {
      e.preventDefault(); e.stopPropagation();
      var t = e.changedTouches && e.changedTouches[0], btn = tStart;
      if (t) { var u = document.elementFromPoint(t.clientX, t.clientY), ub = u && u.closest ? u.closest('button[data-a]') : null; if (ub !== btn) btn = null; }
      tStart = null; menuHold = 0; if (btn) { lastAct = Date.now(); selAction(btn.getAttribute('data-a'), selText); }
    }, { passive: false });
    selEl.addEventListener('touchcancel', function () { tStart = null; menuHold = 0; });
    selEl.addEventListener('mousedown', function (e) { e.preventDefault(); });
    selEl.addEventListener('click', function (e) { if (Date.now() - lastAct < 700) return; var b = e.target.closest('button[data-a]'); if (b) selAction(b.getAttribute('data-a'), selText); });
    // клавиатура открыта: прячем верхнюю панель и вкладки, чтобы осталось место для ответов
    var baseH = window.innerHeight, baseW = window.innerWidth;
    window.addEventListener('resize', function () {
      if (window.innerWidth !== baseW) { baseW = window.innerWidth; baseH = window.innerHeight; }
      baseH = Math.max(baseH, window.innerHeight);
      document.body.classList.toggle('kb', S.tab === 'chat' && window.innerHeight < baseH - 140);
    });
  }

  // верхняя панель беседы; перерисовывается отдельно от поля ввода и сообщений
  function renderBar() {
    var bar = $('#c-bar'); if (!bar || S.tab !== 'chat') return;
    var sc = getScope(), c = sc.conv; if (!c) return;
    var ai = convAI(c), pv = RC.AI.PROVIDERS[ai.prov];
    var oldStrip = bar.querySelector('.strip'), sl = oldStrip ? oldStrip.scrollLeft : 0, hp = hintParts(sc, pv);
    bar.innerHTML = '<div class="strip">' +
      '<button id="c-conv" title="Список бесед">💬 ' + RC.esc(convTitle(c)) + ' ▾</button><button id="c-new" title="Новая беседа" aria-label="Новая беседа">＋</button><button id="c-more" title="Действия с беседой" aria-label="Действия с беседой">⋯</button>' +
      '<div class="seg" id="c-mode"><button data-m="current" class="' + (sc.mode === 'current' ? 'on' : '') + '">📄 Текущий</button><button data-m="selected" class="' + (sc.mode === 'selected' ? 'on' : '') + '">☑ Выбранные</button></div>' +
      '<button id="c-scope" title="Документы беседы">' + RC.esc(scopeTitle(sc)) + ' ▾</button>' +
      '<select id="c-prov" title="ИИ">' + provOptions(ai.prov, routeOf(c)) + '</select>' + (routeOf(c) !== 'one' ? '' : '<select id="c-model" title="Модель">' + modelOptions(ai.prov, ai.model) + '</select>') +
      (hp.length ? '<button id="c-hint" title="Подсказки" class="' + (hp.some(function (x) { return x.indexOf('⚠') >= 0 || x.indexOf('⏳') >= 0; }) ? 'warnb' : '') + '">' + (hp.some(function (x) { return x.indexOf('⚠') >= 0; }) ? '⚠' : 'ℹ') + '</button>' : '') + '</div>';
    var st = bar.querySelector('.strip'); st.scrollLeft = sl;
    var hb = $('#c-hint', bar);
    if (hb) hb.onclick = function () { var m = RC.modal('<h3 style="margin:0 0 8px">Подсказки</h3><div class="small" style="display:flex;flex-direction:column;gap:8px">' + hp.map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div><div style="margin-top:12px"><button class="pri" id="h-ok" style="width:100%">Понятно</button></div>'); m.querySelector('#h-ok').onclick = RC.closeModal; };
    $('#c-conv', bar).onclick = function () { convListModal(); };
    $('#c-new', bar).onclick = function () { draft = ($('#c-in') || {}).value || ''; startConv(); };
    $('#c-more', bar).onclick = function () { convActions(); };
    [].forEach.call(bar.querySelectorAll('#c-mode button'), function (b) {
      b.onclick = function () {
        var m = b.getAttribute('data-m'), cc = curConv(); if (m === cc.mode && m !== 'selected') return;
        if (m === 'selected') {
          if (!(cc.docIds || []).length) { pickScope(getScope()); return; } // откроем окно выбора; режим включится после «Готово»
          cc.mode = 'selected'; saveConv(cc); renderBar(); renderMsgs(getScope());
        } else { cc.mode = 'current'; saveConv(cc); renderBar(); renderMsgs(getScope()); }
      };
    });
    $('#c-scope', bar).onclick = function () { var cc = getScope(); if (cc.mode === 'selected') pickScope(cc); else pickCurrent(cc); };
    $('#c-prov', bar).onchange = function () {
      var cc = curConv(), v = this.value;
      if (v.indexOf('__') === 0) { cc.route = v.slice(2); cc.routeSet = true; saveConv(cc); RC.toast(RC.AIPlus.routeName(cc.route), 2600); renderBar(); return; }
      if (routeOf(cc) !== 'one') { cc.route = 'one'; cc.routeSet = true; }
      cc.provider = v; cc.model = S.settings.model[v] || ''; saveConv(cc);
      if (v !== 'manual' && !RC.getKey(v)) RC.toast('Для «' + provName(v) + '» ключ не задан — добавьте его в Настройках', 3600);
      renderBar();
    };
    if ($('#c-model', bar)) $('#c-model', bar).onchange = function () { var cc = curConv(), a = convAI(cc); cc.provider = a.prov; cc.model = this.value; saveConv(cc); };
    renderModes();
  }
  // документ удалён: он убирается из наборов бесед, сами беседы и их история остаются
  RC.chatDocRemoved = function (id) {
    return loadConvs().then(function () {
      return Promise.all(Object.keys(S.convs).map(function (k) { var c = S.convs[k]; if ((c.docIds || []).indexOf(id) < 0) return null; c.docIds = c.docIds.filter(function (x) { return x !== id; }); return RC.DB.put('chats', c); }));
    });
  };
  // короткая подсказка под панелью — только когда есть что сказать
  function nKeys() { return RC.AI.ORDER.filter(function (p) { return p !== 'manual' && RC.getKey(p); }).length; }
  function hintParts(sc, pv) {
    var parts = [], rt = routeOf(sc.conv);
    if (rt === 'auto') parts.push('🔄 Авто: если выбранный ИИ не отвечает (лимит, баланс, сбой), приложение само перебирает другие ИИ и модели с ключами (сейчас ключей: ' + nKeys() + ').');
    if (rt === 'probe') parts.push(nKeys() < 2 ? '⚠ «Тест» полезен при ключах минимум у двух ИИ (сейчас: ' + nKeys() + ').' : '🧪 Тест: перед ответом каждому ИИ с ключом уходит короткая проверка «ОК» (без документов), вопрос получает самый быстрый ответивший. Если он перестал отвечать или выдал ошибку — сразу следующий по скорости, и так пока не будет ответа.');
    if (rt === 'race') parts.push(nKeys() < 2 ? '⚠ «Гонка» полезна при ключах минимум у двух ИИ (сейчас: ' + nKeys() + ').' : '🏁 Гонка: вопрос уходит сразу 2–3 самым быстрым рабочим ИИ, берётся первый готовый ответ, остальные отменяются.');
    if (sc.conv && sc.conv.engineer) parts.push('🧑‍🔧 Инженер: ответ по схеме «суть → устройство → диагностика → причины → безопасность», всё со ссылками; затем перекрёстная проверка другим ИИ.');
    if (sc.mode === 'auto') parts.push('📚 Авто-подбор: документы под каждый вопрос выбираются поиском по всем обработанным документам.');
    if (rt === 'multi') parts.push(nKeys() < 2 ? '⚠ «Совет» работает по-настоящему при ключах минимум у двух ИИ (сейчас: ' + nKeys() + ').' : '👥 Совет: вопрос уходит сразу ' + (qualOf(sc.conv) === 'fast' ? 2 : 3) + ' работающим ИИ, ответы объединяются в итог (больше запросов к лимитам).');
    if (sc.pending.length) parts.push('⏳ Ещё обрабатывается: ' + RC.esc(sc.pending.join(', ')) + ' — станет доступен автоматически.');
    if (sc.fallback) parts.push('Документы не выбраны — используется текущий.');
    if (pv && pv.exp) parts.push('⚠ Экспериментальный провайдер.');
    return parts;
  }
  function renderModes() {
    var el = $('#c-modes'); if (!el) return; var c = curConv(); if (!c) return;
    var q = qualOf(c), r = routeOf(c);
    el.innerHTML = '<div class="seg" id="c-qual"><button data-q="auto" class="' + (q === 'auto' ? 'on' : '') + '" title="Приложение само выбирает: короткий вопрос про одну вещь — «Быстро», сложный (почему, как проверить, сравнение) — «Точно»">✨ Авто</button><button data-q="fast" class="' + (q === 'fast' ? 'on' : '') + '" title="Кратко и быстро: меньше страниц, короткий ответ">⚡ Быстро</button><button data-q="precise" class="' + (q === 'precise' ? 'on' : '') + '" title="Подробно и с проверкой: больше страниц, разделение фактов и предположений">🎯 Точно</button></div>' +
      '<select id="c-route" title="Как выбирать ИИ"><option value="one"' + (r === 'one' ? ' selected' : '') + '>Один ИИ</option><option value="auto"' + (r === 'auto' ? ' selected' : '') + '>🔄 Авто: любой работающий</option><option value="race"' + (r === 'race' ? ' selected' : '') + '>🏁 Гонка: самый быстрый ответ</option><option value="probe"' + (r === 'probe' ? ' selected' : '') + '>🧪 Тест: самый быстрый рабочий ИИ</option><option value="multi"' + (r === 'multi' ? ' selected' : '') + '>👥 Совет: несколько → итог</option></select>' +
      '<button id="c-eng" class="' + (c.engineer ? 'pri' : '') + '" title="Режим «Инженер-разработчик»: структурный инженерный ответ (суть, устройство, диагностика по шагам, причины, безопасность), всё со ссылками на страницы; ответ автоматически перепроверяет другой ИИ">🧑‍🔧 Инженер' + (c.engineer ? ' ✓' : '') + '</button>';
    [].forEach.call(el.querySelectorAll('#c-qual button'), function (b) { b.onclick = function () { c.quality = b.getAttribute('data-q'); saveConv(c); renderModes(); renderBar(); }; });
    $('#c-route', el).onchange = function () { c.route = this.value; c.routeSet = true; saveConv(c); renderBar(); };
    $('#c-eng', el).onclick = function () { c.engineer = !c.engineer; saveConv(c); renderModes(); renderBar(); RC.toast(c.engineer ? '🧑‍🔧 Режим «Инженер-разработчик» включён: подробные проверяемые ответы + перекрёстная проверка другим ИИ' : 'Режим «Инженер» выключен', 3200); };
  }
  // 1.70: Настройки → Провайдер ИИ → «🧪 Самый быстрый рабочий ИИ» — режим «Тест» во всех беседах, где способ не выбран вручную
  function routeOf(c) { if (c && c.routeSet) return c.route || 'one'; return (RC.AIPlus && RC.AIPlus.defRoute()) || (c && c.route) || 'one'; }
  function qualOf(c) { return (c && c.quality) || 'precise'; }
  // фактический режим для конкретного вопроса: «Авто» → Быстро/Точно по сложности вопроса
  function effQual(c, q) { var x = qualOf(c); if (c && c.engineer && x === 'auto') return 'precise'; return x === 'auto' ? (RC.Quick ? RC.Quick.autoQuality(q || '') : 'precise') : x; }
  RC.chatBarRefresh = function () { if (S.tab === 'chat' && !RC.modalOpen() && curConv()) { renderBar(); } };

  function startConv(extra) {
    return loadConvs().then(function () {
      var cur = curConv(), a = RC.activeDoc();
      var c = newConvRecord(Object.assign({ mode: 'current', provider: cur ? cur.provider : '', model: cur ? cur.model : '', route: cur ? (cur.route || 'one') : 'one', routeSet: !!(cur && cur.routeSet), quality: cur ? qualOf(cur) : 'auto' }, RC.Machines ? RC.Machines.newConv(MAXDOCS) : {}, extra || {}));
      setConv(c.id); return saveConv(c).then(function () { RC.go('chat'); });
    });
  }

  function fmtConvDate(t) { try { return new Date(t).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }

  RC.chatFill = function (text) { draft = text; var i = $('#c-in'); if (i) { i.value = text; autosize(i); i.focus(); } };

  RC.chatConvs = function () { return loadConvs().then(function () { return convList(); }); };

  function convListModal() {
    var list = convList().filter(function (c) { return c.id === S.settings.convId || !RC.Machines || RC.Machines.convVisible(c); }), cur = S.settings.convId;
    var h = '<h3 style="margin:0 0 4px">Беседы</h3><div class="small muted" style="margin-bottom:8px">Все беседы сохраняются на устройстве. Выберите беседу, чтобы продолжить с места остановки.</div>' +
      '<div class="picklist" id="cv-list">' + list.map(function (c) {
        var ai = convAI(c), n = (c.messages || []).filter(function (m) { return m.role === 'user'; }).length, nd = (c.mode === 'selected' ? (c.docIds || []).length : 1);
        return '<div class="item" data-id="' + c.id + '" style="cursor:pointer;align-items:flex-start"><span style="flex:1;overflow-wrap:anywhere">' + (c.id === cur ? '● ' : '○ ') + '<b>' + RC.esc(convTitle(c)) + '</b><br><span class="small muted">' + n + ' вопр. · ' + (c.mode === 'selected' ? 'документов: ' + nd : 'текущий документ') + ' · ' + RC.esc(provName(ai.prov)) + ' · ' + RC.esc(fmtConvDate(c.updated)) + '</span></span></div>';
      }).join('') + '</div>' +
      '<div class="row wrap" style="margin-top:12px"><button id="cv-new">＋ Новая беседа</button><span class="sp"></span><button id="cv-no">Закрыть</button></div>';
    var b = RC.modal(h); b.classList.add('pickbox');
    b.querySelector('#cv-no').onclick = RC.closeModal;
    b.querySelector('#cv-new').onclick = function () { RC.closeModal(); startConv(); };
    [].forEach.call(b.querySelectorAll('.item[data-id]'), function (it) { it.onclick = function () { draft = ($('#c-in') || {}).value || ''; setConv(it.getAttribute('data-id')); RC.closeModal(); RC.go('chat'); }; });
  }

  function convActions() {
    var c = curConv();
    var b = RC.modal('<h3 style="margin:0 0 8px">' + RC.esc(convTitle(c)) + '</h3>' +
      '<div class="col" style="display:flex;flex-direction:column;gap:8px">' +
      '<button id="ca-ren">✏️ Переименовать</button>' +
      '<button id="ca-tpl">📋 Шаблоны вопросов</button>' +
      '<button id="ca-hc">🩺 Проверка всех ИИ: доступность и скорость</button>' +
      '<button id="ca-share" class="pri">📤 Экспорт и отправка: PDF, HTML, интерактив, Telegram…</button>' +
      '<button id="ca-pdf">📄 Сохранить беседу в PDF (папка «Документы»)</button>' +
      '<button id="ca-pdfas">📄 Сохранить PDF как… (выбрать папку)</button>' +
      '<button id="ca-txt">📝 Сохранить как текст (.txt) в «Документы»</button>' +
      '<button id="ca-zoom">🔠 Размер текста ответов: ' + Math.round(zoomNow() * 100) + '% — сбросить на 100%</button>' +
      '<button id="ca-clr">🧹 Очистить историю беседы</button>' +
      '<button class="danger" id="ca-del">🗑 Удалить беседу</button>' +
      '<button id="ca-no">Закрыть</button></div>');
    b.querySelector('#ca-no').onclick = RC.closeModal;
    b.querySelector('#ca-ren').onclick = function () {
      RC.closeModal();
      RC.prompt('Название беседы', c.title || convTitle(c), 'Название').then(function (v) { if (v === null) return; c.title = v.trim(); saveConv(c).then(function () { renderBar(); }); });
    };
    function exp(kind, as) { RC.closeModal(); if (!RC.Export) { RC.toast('Модуль экспорта недоступен'); return; } RC.Export.conversation(c, kind, as); }
    b.querySelector('#ca-tpl').onclick = function () { RC.closeModal(); RC.Templates.pickQuestion(); };
    b.querySelector('#ca-hc').onclick = function () { RC.closeModal(); setTimeout(function () { RC.AIPlus.healthCheck(); }, 60); };
    b.querySelector('#ca-share').onclick = function () { RC.closeModal(); if (RC.Share) RC.Share.open(chatDoc(c)); };
    b.querySelector('#ca-pdf').onclick = function () { exp('pdf', false); };
    b.querySelector('#ca-pdfas').onclick = function () { exp('pdf', true); };
    b.querySelector('#ca-txt').onclick = function () { exp('txt', false); };
    b.querySelector('#ca-zoom').onclick = function () { RC.closeModal(); RC.chatZoomReset(); RC.toast('Размер текста 100%'); };
    b.querySelector('#ca-clr').onclick = function () {
      RC.closeModal();
      RC.confirm('Очистить историю?', 'Сообщения этой беседы будут удалены (сохранённое в «Избранном» останется). Документы и настройки беседы сохранятся.', 'Очистить', true).then(function (ok) {
        if (ok) { S.msgs[c.id] = c.messages = []; saveConv(c).then(function () { renderMsgs(getScope()); }); }
      });
    };
    b.querySelector('#ca-del').onclick = function () {
      RC.closeModal();
      RC.confirm('Удалить беседу?', '«' + convTitle(c) + '» будет удалена вместе с историей (избранное останется). Документы не удаляются.', 'Удалить', true).then(function (ok) {
        if (!ok) return;
        RC.DB.del('chats', c.id).then(function () {
          delete S.convs[c.id]; delete S.msgs[c.id];
          var rest = convList(); if (rest.length) setConv(rest[0].id); else { var n = newConvRecord({}); setConv(n.id); saveConv(n); }
          RC.go('chat');
        });
      });
    };
  }

  // 📎: добавить документы в ТЕКУЩУЮ беседу — из имеющихся или новый файл; история беседы не меняется
  function attachMenu() {
    var b = RC.modal('<h3 style="margin:0 0 8px">Прикрепить к беседе</h3><div class="small muted" style="margin-bottom:10px">Документ добавляется в эту же беседу: история сохраняется, ИИ увидит и прежние, и новый документ (до ' + MAXDOCS + ' в беседе; к каждому вопросу ИИ получает ' + SENDDOCS + ' самых подходящих). Поддерживаются PDF, JPG и PNG.</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><div class="small"><b>Фото к вопросу</b> — уйдёт ИИ вместе с текстом (или вместо него), до ' + RC.Attach.MAX + ' шт.:</div><button id="at-cam">📷 Снять камерой</button><button id="at-gal">🖼 Фото из галереи</button><div class="small" style="margin-top:6px"><b>Документ в беседу</b> — ИИ будет искать по нему ответы:</div><button id="at-list">📄 Выбрать из имеющихся документов</button><button id="at-new">＋ Добавить новый файл с телефона</button><button id="at-no">Отмена</button></div>');
    b.querySelector('#at-no').onclick = RC.closeModal;
    [['#at-cam', 'cam'], ['#at-gal', 'gal']].forEach(function (x) { b.querySelector(x[0]).onclick = function () { RC.closeModal(); addPic(x[1]); }; });
    b.querySelector('#at-list').onclick = function () { RC.closeModal(); pickScope(getScope()); };
    b.querySelector('#at-new').onclick = function () { RC.closeModal(); addToConv(); };
  }
  // 1.62.0: новые файлы / папка (насовсем или временно) — сразу в документы беседы
  function addToConv() {
      var c0 = curConv();
      RC.DocAdd.dialog({ title: 'в беседу', onAdded: function (docs) {
        var sc = getScope(), have = (c0.mode === 'selected' ? (c0.docIds || []) : sc.ids).slice(), added = 0;
        docs.forEach(function (d) { if (have.indexOf(d.id) < 0 && have.length < MAXDOCS) { have.push(d.id); added++; } });
        c0.docIds = have; c0.mode = 'selected'; saveConv(c0);
        if (added < docs.length) RC.toast('В беседе не больше ' + MAXDOCS + ' документов — добавлено ' + added + ' из ' + docs.length, 4200);
        else RC.toast('Файл добавлен в беседу; после обработки ИИ сможет его использовать', 3600);
        renderBar();
      } });
  }

  // 1.59.0: фото к вопросу
  function addPic(src) {
    if (pend.length >= RC.Attach.MAX) { RC.toast('К одному вопросу — не больше ' + RC.Attach.MAX + ' фото', 2600); return; }
    (src ? RC.Attach.pick(src) : RC.Attach.ask('Фото к вопросу')).then(function (p) { if (!p) return; pend.push(p); renderPics(); var ta = $('#c-in'); if (ta) ta.focus(); }, function (e) { RC.toast(String(e && e.message || e), 3200); });
  }
  function renderPics() {
    var box = $('#c-pics'); if (!box) return;
    box.innerHTML = pend.length ? RC.Attach.strip(pend) + '<div class="small muted" style="padding:2px 8px 0">📷 ' + pend.length + ' фото уйдёт с вопросом' + (pend.length < RC.Attach.MAX ? ' · <a href="#" id="c-pic-more">ещё фото</a>' : '') + '</div>' : '';
    [].forEach.call(box.querySelectorAll('[data-atx]'), function (x) { x.onclick = function () { pend.splice(+x.getAttribute('data-atx'), 1); renderPics(); }; });
    var mo = box.querySelector('#c-pic-more'); if (mo) mo.onclick = function (e) { e.preventDefault(); addPic(); };
  }
  RC.chatAddPics = function (pics) { (pics || []).forEach(function (p) { if (pend.length < RC.Attach.MAX) pend.push(p); }); renderPics(); };

  // 1.53.2: подставить готовый вопрос в поле ввода чата (отправляет пользователь)
  RC.chatDraft = function (pre) {
    loadConvs().then(function () { draft = pre; RC.go('chat'); var ta = $('#c-in'); if (ta) { ta.value = pre; autosize(ta); ta.focus(); } });
  };
  // вызывается из просмотрщика: подставить выделенный фрагмент в поле ввода чата (отправляет пользователь)
  RC.askAbout = function (text, docId, name, page, ask) {
    text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 1500);
    var d = RC.getDoc(docId), img = d && d.kind === 'image';
    var pre = (img ? 'Фрагмент из изображения «' : 'Фрагмент из документа «') + (name || (d && d.name) || '') + '»' + (img ? '' : ', стр. ' + page) + ':\n«' + text + '»\n\n' + (ask ? String(ask) : '');
    loadConvs().then(function () {
      var c = curConv();
      RC.setActive(docId); // открытый документ становится «текущим»
      var go = Promise.resolve();
      if (c.mode === 'selected' && (c.docIds || []).indexOf(docId) < 0) {
        if ((c.docIds || []).length < MAXDOCS) { c.docIds.push(docId); go = saveConv(c); RC.toast('Документ добавлен в беседу', 2200); }
        else { RC.toast('В беседе уже ' + MAXDOCS + ' документов — фрагмент отправлен в новую беседу', 3600); go = startConv({ docIds: [docId], mode: 'current' }); }
      }
      go.then(function () {
        draft = pre; RC.go('chat');
        var ta = $('#c-in');
        if (ta) { ta.value = pre; autosize(ta); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
        RC.toast(ask ? 'Вопрос подготовлен — проверьте и отправьте' : 'Фрагмент вставлен в чат — допишите вопрос и отправьте', 2800);
      });
    });
  };

  // Раздел «Ткач»: вопрос уходит ИИ в отдельную беседу «🧵» с выбранными документами (до MAXDOCS)
  RC.chatWeaver = function (q, docIds, pics) {
    q = String(q || '').trim(); if (!q) return Promise.resolve();
    var ids = (docIds || []).filter(function (id) { var d = RC.getDoc(id); return d && d.status === 'ready'; });
    var cut = ids.length > MAXDOCS; ids = ids.slice(0, MAXDOCS);
    if (!ids.length) { RC.toast('Нет готовых документов для вопроса', 3200); return Promise.resolve(); }
    return loadConvs().then(function () {
      var cur = curConv(), c = cur && cur.weaver ? cur : null;
      if (!c) {
        c = newConvRecord({ weaver: true, mode: 'selected', docIds: ids, provider: cur ? cur.provider : '', model: cur ? cur.model : '', route: cur ? (cur.route || 'one') : 'one', routeSet: !!(cur && cur.routeSet), quality: cur ? qualOf(cur) : 'precise' });
        if (RC.Machines && RC.Machines.active && RC.Machines.active()) c.machineId = RC.Machines.active().id;
      } else { c.mode = 'selected'; c.docIds = ids; }
      setConv(c.id);
      if (cut) RC.toast('В беседу взяты первые ' + MAXDOCS + ' документов из выбранных', 3600);
      autoSend = q; autoPics = pics && pics.length ? pics.slice(0, RC.Attach.MAX) : null;
      return saveConv(c).then(function () { RC.go('chat'); });
    });
  };

  function pickCurrent(cur) {
    var docs = readyDocs(), act = cur.ids[0];
    var h = '<h3>Текущий документ</h3><div class="small muted" style="margin-bottom:8px">Текущим становится документ, который вы открыли в просмотрщике. Здесь его можно выбрать вручную.</div><div style="max-height:55vh;overflow:auto">' +
      docs.map(function (d) { return '<div class="item" data-id="' + d.id + '" style="cursor:pointer"><span style="flex:1;overflow-wrap:anywhere">' + (d.id === act ? '● ' : '○ ') + (d.kind === 'image' ? '🖼 ' : '📄 ') + RC.esc(d.name) + '</span></div>'; }).join('') +
      '</div><div class="row wrap" style="margin-top:12px"><button id="s-auto2"' + (cur.mode === 'auto' ? ' class="pri"' : '') + ' title="Под каждый вопрос приложение само находит до 4 подходящих документов">📚 Авто-подбор под вопрос' + (cur.mode === 'auto' ? ' ✓' : '') + '</button><span class="sp"></span><button id="s-no">Закрыть</button></div>';
    var b = RC.modal(h);
    b.querySelector('#s-auto2').onclick = function () { var cc = curConv(); cc.mode = 'auto'; cc.autoIds = []; draft = ($('#c-in') || {}).value || ''; saveConv(cc); RC.closeModal(); RC.toast('📚 Документы будут подбираться под каждый вопрос автоматически', 3200); RC.go('chat'); };
    b.querySelector('#s-no').onclick = RC.closeModal;
    [].forEach.call(b.querySelectorAll('.item[data-id]'), function (it) { it.onclick = function () { draft = ($('#c-in') || {}).value || ''; var cc = curConv(); RC.setActive(it.getAttribute('data-id')); cc.mode = 'current'; saveConv(cc); RC.closeModal(); RC.go('chat'); }; });
  }

  // Выбор документов: в списке ВСЕ документы (добавленные вручную и из папки-источника), список прокручивается;
  // ограничение MAXDOCS касается только числа отмеченных, а не числа показанных
  function pickScope(cur) {
    var docs = S.docs.slice(), sel = {};
    cur.ids.forEach(function (id) { sel[id] = true; });
    function row(d) {
      var ok = d.status === 'ready', where = d.src && d.src.folder ? ' · из папки' : '';
      var meta = (d.kind === 'image' ? 'изображение' : (d.pages ? d.pages + ' стр.' : 'PDF')) + where + (ok ? '' : ' · не обработан — недоступен');
      return '<label class="item" style="cursor:' + (ok ? 'pointer' : 'default') + ';' + (ok ? '' : 'opacity:.55') + '"><input type="checkbox" data-id="' + d.id + '"' + (sel[d.id] && ok ? ' checked' : '') + (ok ? '' : ' disabled') + '><span style="flex:1;overflow-wrap:anywhere">' + (d.kind === 'image' ? '🖼 ' : '📄 ') + RC.esc(d.name) + '<span class="small muted"> · ' + RC.esc(meta) + '</span></span></label>';
    }
    var h = '<h3 style="margin:0 0 4px">Документы беседы</h3>' +
      '<div class="small muted" style="margin-bottom:8px">Показаны все документы: добавленные вручную и из папки (' + docs.length + '). В беседу можно выбрать до ' + MAXDOCS + '; если их больше ' + SENDDOCS + ', к каждому вопросу ИИ получает ' + SENDDOCS + ' самых подходящих (поиск по индексу на телефоне). <b id="s-cnt"></b></div>' +
      '<input type="search" id="s-find" placeholder="Найти в списке… (например: CRP, схема, RCE2)" style="margin-bottom:6px">' +
      '<div class="row wrap" style="gap:6px;margin-bottom:6px">' + RC.DocAdd.btn('s-addd', '➕ Добавить файлы / папку (насовсем или временно)') + '</div>' +
      '<div class="row wrap" style="gap:6px;margin-bottom:8px"><button class="small" id="s-allv">☑ Выбрать все</button><button class="small" id="s-clr">☐ Снять все</button><button class="small" id="s-inv">⇄ Наоборот</button><span class="small muted" id="s-vis"></span></div>' +
      '<div class="picklist" id="s-list">' + (docs.length ? docs.map(row).join('') : '<div class="empty">Документов пока нет</div>') + '</div>' +
      '<div class="row wrap" style="margin-top:12px"><button id="s-auto" title="Под каждый вопрос приложение само находит до 4 подходящих документов поиском по всем обработанным">📚 Авто-подбор под вопрос</button></div>' +
      '<div class="row wrap" style="margin-top:8px"><button id="s-none">Сбросить</button><span class="sp"></span><button id="s-no">Отмена</button><button class="pri" id="s-ok">Готово</button></div>';
    var b = RC.modal(h); b.classList.add('pickbox');
    function boxes() { return [].slice.call(b.querySelectorAll('input[data-id]')); }
    function checked() { return boxes().filter(function (x) { return x.checked; }); }
    function count() { b.querySelector('#s-cnt').textContent = 'Выбрано: ' + checked().length + ' из ' + MAXDOCS; }
    boxes().forEach(function (x) {
      x.onchange = function () {
        if (x.checked && checked().length > MAXDOCS) { x.checked = false; RC.toast('Можно выбрать не более ' + MAXDOCS + ' документов', 2600); }
        count();
      };
    });
    count();
    b.querySelector('#s-find').oninput = function () {
      var q = this.value.trim().toLowerCase();
      [].forEach.call(b.querySelectorAll('#s-list .item'), function (it) { it.hidden = q && (RC.Exact.on() ? !RC.Exact.test(it.textContent, q) : it.textContent.toLowerCase().indexOf(q) < 0); });
      var nv = visible().length; b.querySelector('#s-vis').textContent = q ? 'показано: ' + [].filter.call(b.querySelectorAll('#s-list .item'), function (it) { return !it.hidden; }).length + ' — кнопки действуют на них' : '';
    };
    b.querySelector('#s-none').onclick = function () { boxes().forEach(function (x) { x.checked = false; }); count(); };
    // 1.61.0: массовый выбор — действует на видимые строки (с учётом строки поиска), не больше MAXDOCS
    function visible() { return boxes().filter(function (x) { var it = x.closest('.item'); return !x.disabled && !(it && it.hidden); }); }
    function capNote(n) { if (n) RC.toast('Можно выбрать не более ' + MAXDOCS + ' документов — не отмечено: ' + n, 3200); }
    b.querySelector('#s-allv').onclick = function () { var skip = 0; visible().forEach(function (x) { if (x.checked) return; if (checked().length >= MAXDOCS) { skip++; return; } x.checked = true; }); count(); capNote(skip); };
    b.querySelector('#s-clr').onclick = function () { visible().forEach(function (x) { x.checked = false; }); count(); };
    b.querySelector('#s-inv').onclick = function () { var skip = 0, vis = visible(); vis.forEach(function (x) { if (x.checked) x.checked = false; else x._inv = 1; }); vis.forEach(function (x) { if (!x._inv) return; x._inv = 0; if (checked().length >= MAXDOCS) { skip++; return; } x.checked = true; }); count(); capNote(skip); };
    b.querySelector('#s-no').onclick = RC.closeModal;
    b.querySelector('#s-auto').onclick = function () { var cc = curConv(); cc.mode = 'auto'; cc.autoIds = []; draft = ($('#c-in') || {}).value || ''; saveConv(cc); RC.closeModal(); RC.toast('📚 Документы будут подбираться под каждый вопрос автоматически', 3200); RC.go('chat'); };
    b.querySelector('#s-addd').onclick = function () { RC.closeModal(); addToConv(); };
    b.querySelector('#s-ok').onclick = function () {
      var ids = checked().map(function (x) { return x.getAttribute('data-id'); });
      if (!ids.length) { RC.toast('Выберите хотя бы один документ'); return; }
      if (ids.length > MAXDOCS) { RC.toast('Можно выбрать не более ' + MAXDOCS + ' документов'); return; }
      var cc = curConv(); cc.docIds = ids; cc.mode = 'selected'; draft = ($('#c-in') || {}).value || ''; saveConv(cc); RC.closeModal(); RC.go('chat');
    };
  }

  /* ---------- Ссылки в ответах ---------- */
  function labelMap(m) { var map = {}; (m.docs || []).forEach(function (d) { map[d.label] = d; }); return map; }

  // Ссылки вида «D2 стр. 12, 13» → интерактивные; ⚠ — страницы вне переданного контекста; несуществующий документ/страница — красным
  function linkMulti(html, m, getDoc) {
    var map = labelMap(m), sent = m.sentBy || {};
    return html.replace(/\b(D\d+)\s+стр\.?\s*(\d+(?:\s*[,;–-]\s*\d+)*)/g, function (all, label, nums) {
      var d = map[label]; if (!d) return '<span class="pg bad">' + all + ' ⚠</span>';
      var doc = getDoc ? getDoc(d.id) : RC.getDoc(d.id);
      var list = nums.split(/\s*[,;]\s*/);
      return list.map(function (x, i) {
        var rng = /^(\d+)\s*[–-]\s*(\d+)$/.exec(x), n = rng ? +rng[1] : +x;
        var shown = (i === 0 ? label + ' стр. ' : '') + x;
        if (!n || (doc && doc.pages && n > doc.pages)) return '<span class="pg bad">' + shown + ' ⚠</span>';
        var ok = (sent[d.id] || []).indexOf(n) >= 0;
        return '<a class="pg' + (ok ? '' : ' unv') + '" data-d="' + (doc ? doc.id : '') + '" data-p="' + n + '">' + shown + (ok ? '' : ' ⚠') + '</a>';
      }).join(', ');
    });
  }
  RC.linkMulti = linkMulti;
  // Все пары (документ, страница), упомянутые в ответе
  function citedMulti(text, m) {
    var map = labelMap(m), out = [], re = /\b(D\d+)\s+стр\.?\s*(\d+(?:\s*[,;–-]\s*\d+)*)/g, x;
    while ((x = re.exec(text))) { var d = map[x[1]]; if (!d) continue; x[2].split(/\s*[,;–-]\s*/).forEach(function (n) { if (+n) out.push({ d: d.id, l: d.label, p: +n }); }); }
    return out;
  }
  RC.citedMulti = citedMulti;

  function allowedSet(m, docId) { var s = {}; ((m.sentBy && docId ? m.sentBy[docId] : m.sent) || []).forEach(function (p) { s[p] = 1; }); return s; }

  var TGREL = {}, BREL = {};
  // 1.72.0: вопрос остался без ответа (приложение закрыли, ушёл в другое приложение ИИ) — кнопка «Спросить ещё раз»
  function noAnswer(sc, i) {
    var L = sc && sc.key ? S.msgs[sc.key] : null; if (!L || !L[i] || (busy && i === L.length - 1)) return false;
    return !L[i + 1] || L[i + 1].role === 'user';
  }
  function msgHtml(m, sc, idx) {
    if (m.role === 'user') return '<div class="msg user" data-i="' + idx + '">' + (m.pics && RC.Attach ? RC.Attach.thumbs(m.pics) : '') + RC.esc(m.text) + (noAnswer(sc, idx) ? '<div class="acts"><button data-a="reask">↻ Спросить ещё раз</button></div>' : '') + '</div>';
    if (m.error) {
      var h = '<div class="msg err" data-i="' + idx + '"><b>Ошибка.</b> ' + RC.esc(m.text) + '<div class="acts"><button data-a="retry">↻ Повторить</button>';
      if (m.kind === 'auth' || m.kind === 'model') h += '<button data-a="settings">Настройки</button>';
      if (m.kind === 'billing') h += '<button data-a="bill">Открыть биллинг</button><button data-a="settings">Сменить провайдера</button>';
      return h + '</div></div>';
    }
    var out, bad = [], more = '', flags = [];
    if (m.docs) { // режим с метками документов
      out = '<div class="msg ai" data-i="' + idx + '">' + RC.accent(linkMulti(RC.md(m.text), m));
      bad = citedMulti(m.text, m).filter(function (c) { return (m.sentBy[c.d] || []).indexOf(c.p) < 0; });
      if (bad.length) flags.push('⚠'); if (bad.length) more += '<div class="warnbox" style="margin-top:8px">⚠ ИИ сослался на страницы, которых не было в переданном контексте (' + bad.map(function (c) { return c.l + ' стр. ' + c.p; }).join(', ') + '). Проверьте эти ссылки по документам — они могут быть неточны.</div>';
      var chips = '';
      m.docs.forEach(function (d) {
        var doc = RC.getDoc(d.id);
        (m.sentBy[d.id] || []).forEach(function (p) { chips += '<a class="pg" data-d="' + (doc ? doc.id : '') + '" data-p="' + p + '">' + d.label + (d.kind === 'image' ? ' 🖼' : ' стр. ' + p) + '</a>'; });
      });
      more += '<div class="meta">Переданные ИИ материалы (' + m.docs.map(function (d) { return d.label + ' = ' + RC.esc(d.name); }).join('; ') + ')' + (m.imgs ? '; изображений отправлено: ' + m.imgs : '') + ':</div><div class="srcs">' + chips + '</div>';
    } else {
      var doc0 = RC.getDoc(m.docId || (sc && sc.ids[0]));
      var html = RC.linkPages(RC.md(m.text), allowedSet(m), doc0 ? doc0.pages : 0);
      html = html.replace(/<a class="pg( unv)?" data-p/g, function (a) { return a.replace('data-p', 'data-d="' + (doc0 ? doc0.id : '') + '" data-p'); });
      html = RC.accent(html);
      out = '<div class="msg ai' + (m.local ? ' local' : '') + '" data-i="' + idx + '">' + (m.local ? '<div class="qbadge">⚡ Ответ без ИИ · из справочников и индекса документов' + (m.ms != null ? ' · ' + (m.ms < 1000 ? m.ms + ' мс' : (m.ms / 1000).toFixed(1) + ' с') : '') + '</div>' : '') + html;
      var cited = RC.extractPages(m.text), bad1 = cited.filter(function (p) { return !allowedSet(m)[p]; });
      if (bad1.length) flags.push('⚠'); if (bad1.length) more += '<div class="warnbox" style="margin-top:8px">⚠ ИИ сослался на страницы, которые не входили в переданный ему контекст (' + bad1.join(', ') + '). Проверьте эти ссылки по документу — они могут быть неточны.</div>';
      if (m.local) out += '<div class="acts qacts"><button data-a="askai" class="pri">🤖 Спросить ИИ подробнее</button>' + (m.whereId && RC.Where ? '<button data-a="where">📍 В «Где что»</button>' : '') + '</div>';
      else if (m.sent && m.sent.length) more += '<div class="meta">Страницы, переданные ИИ' + (m.imgs ? ' (изображения: ' + m.imgs + ')' : '') + ':</div><div class="srcs">' + m.sent.map(function (p) { return '<a class="pg" data-d="' + (doc0 ? doc0.id : '') + '" data-p="' + p + '">стр. ' + p + '</a>'; }).join('') + '</div>';
    }
    if (m.cites && m.cites.length) {
      more += '<details class="parts"><summary>📑 Цитаты из документа (' + m.cites.length + ') — точные фрагменты, на которые опирается ответ</summary>' + m.cites.map(function (c) {
        return '<div class="part"><a class="pg" data-d="' + RC.esc(c.d || '') + '" data-p="' + (+c.p || 0) + '">' + (c.l ? RC.esc(c.l) + ' ' : '') + 'стр. ' + (+c.p || 0) + '</a> «' + RC.esc(c.q || '') + '»</div>';
      }).join('') + '<div class="small muted">Фрагменты возвращает сам API Claude (Citations); проверяйте их по странице.</div></details>';
    }
    if (m.xcheck && RC.AIPlus) { var xh = RC.AIPlus.xcheckHtml(m.xcheck); out += xh; if (m.xcheck.items) { var nc = m.xcheck.items.filter(function (x) { return x.verdict === 'contra'; }).length; flags.push(nc ? '🔍❌' : '🔍✅'); } }
    if (m.verify) { more += RC.Verify.html(m.verify).replace('<details class="parts" open>', '<details class="parts">'); if (m.verify.other.length || m.verify.miss.filter(function (o) { return !o.q; }).length) flags.push('🔍⚠'); }
    if (m.steps && m.steps.length) {
      var ag = m.agent || {};
      more += '<details class="parts"><summary>🧭 Шаги агента (' + m.steps.length + ')' + (ag.req ? ' — запросов к ИИ: ' + ag.req : '') + '</summary>' + m.steps.map(function (s, i) {
        return '<div class="part small"><b>' + (i + 1) + '. ' + RC.esc(s.t) + '</b>' + (s.e ? ' ⚠' : '') + ' — ' + RC.esc(s.r) + '</div>';
      }).join('') + (ag.inT || ag.outT ? '<div class="small muted">Токены по данным сервиса: вход ' + ag.inT + ', выход ' + ag.outT + (ag.cached ? ', из кэша ' + ag.cached : '') + '.</div>' : '') + '<div class="small muted">Агент читает только текст страниц на устройстве; ссылки на страницы, которых он не открывал, помечаются ⚠. Проверяйте ответ по схеме.</div></details>';
    }
    if (m.bm && m.bm.length) {
      flags.push('🔖'); more += '<div class="meta">ИИ предлагает закладки (добавятся только после вашего подтверждения):</div><div class="srcs">' + m.bm.map(function (b, i) { return '<button class="bmadd" data-bi="' + i + '"' + (b.done ? ' disabled' : '') + '>' + (b.done ? '✓ ' : '＋ ') + RC.esc((b.l ? b.l + ' ' : '') + 'стр. ' + b.p + ' — ' + b.t) + '</button>'; }).join('') + '</div>';
    }
    if (m.parts && m.parts.length) {
      more += '<details class="parts"><summary>👥 Ответы отдельных ИИ (' + m.parts.length + ') — проверьте расхождения</summary>' + m.parts.map(function (pt) {
        return '<div class="part"><div class="meta"><b>' + RC.esc(provName(pt.provider)) + '</b> · ' + RC.esc(pt.model || '') + '</div>' + RC.md(pt.text) + '</div>';
      }).join('') + '</details>';
    }
    // 1.28.1: всё служебное (страницы, проверка, цитаты, шаги, примечания, ответы других ИИ) — в свёрнутом блоке «Подробности»
    // 1.30.0: записи «Базы» по вопросу (в «Подробностях», значок 🗄)
    if (RC.Base && sc && sc.key && !m.error) {
      var brel = BREL[m.id];
      if (brel === undefined) { try { brel = BREL[m.id] = RC.Base.related(questionFor(sc.key, idx), 3); } catch (e) { brel = BREL[m.id] = []; } }
      if (brel.length) { flags.push('🗄'); more += '<div class="meta">🗄 В вашей базе:</div><div class="srcs">' + brel.map(function (o) { return '<button class="tgrel" data-bopen="' + o.r.id + '">' + RC.esc(RC.Base.label(o.r)) + '</button>'; }).join('') + '</div>'; }
    }
    // 1.29.0: похожие случаи из Telegram-канала по вопросу (в «Подробностях», значок 📣)
    if (RC.TG && sc && sc.key && !m.error) {
      var rel = TGREL[m.id];
      if (rel === undefined) { try { rel = TGREL[m.id] = RC.TG.related(questionFor(sc.key, idx), 3); } catch (e) { rel = TGREL[m.id] = []; } }
      if (rel.length) { flags.push('📣'); more += '<div class="meta">📣 Похожее было в канале:</div><div class="srcs">' + rel.map(function (c) { return '<button class="tgrel" data-ts="' + c.s + '" data-ti="' + c.best + '">' + RC.esc(RC.TG.caseLabel(c)) + '</button>'; }).join('') + '</div>'; }
    }
    if (m.note) more += '<div class="meta mnote">' + RC.esc(m.note).replace(/; (?=[^;]{3})/g, ';<br>') + '</div>';
    out += '<div class="meta">' + (m.local ? 'Без ИИ: каталог сообщений, «Где что», индекс документов' : RC.esc(provName(m.provider)) + ' · ' + RC.esc(m.model || '')) + ' · ' + RC.fmtDate(m.ts) + '</div>';
    if (more) out += '<details class="more"><summary>ℹ️ Подробности' + (flags.length ? ' <span class="mflags">' + flags.join(' ') + '</span>' : '') + '</summary>' + more + '</details>';
    var bnew = RC.Base && !m.error ? '<button data-bnew="' + RC.Base.newAttr({ err: questionFor(sc.key, idx) || '', fix: String(m.text || '').replace(/\s+/g, ' ').slice(0, 600), src: 'chat' }) + '">🗄 В базу</button>' : '';
    out += '<div class="acts">' + bnew + '<button data-a="copy">Копировать</button><button data-a="share">📤 Экспорт</button><button data-a="print" title="Печать: принтер, PDF, JPG">🖨</button><button data-a="fav">' + (m.favId ? '★ В избранном' : '☆ В избранное') + '</button><button data-a="note">📝 Заметка</button><button data-a="diag">🩺 В журнал</button>' + (RC.AIPlus && !m.error && !m.local && (m.sent || m.sentBy) ? '<button data-a="xcheck">🔍 Перепроверить</button>' : '') + (RC.Voice.enabled() && RC.Voice.ttsAvailable() ? '<button data-a="tts">' + (speakIdx === idx ? '⏹ Стоп' : '🔊 Озвучить') + '</button>' : '') + '</div></div>';
    return out;
  }

  function renderMsgs(sc) {
    var box = $('#c-msgs'); if (!box) return;
    var msgs = S.msgs[sc.key] || [];
    if (!msgs.length) {
      box.innerHTML = '<div class="empty"><div class="big">🛠️</div><p>Задайте вопрос по схеме, например:<br><i>«Как устроена цепь аварийной остановки?»</i><br><i>«Где расположен датчик S50 и на какой странице?»</i>' + (sc.labelled ? '<br><i>«Что изображено на фото и к какой цепи схемы это относится?»</i>' : '') + '</p><p class="small">Ответы ИИ нужно проверять по ссылкам. Это подсказка, а не замена схемы.</p></div>';
    } else box.innerHTML = groupedHtml(msgs, sc);
    wireGroups(box, sc);
    box.scrollTop = box.scrollHeight;
  }
  // 1.50: прошлые вопросы свёрнуты в отдельные блоки «вопрос · дата · кто ответил»; открыт только последний
  var GOPEN = {}, GFIND = {};
  function groupsOf(msgs) {
    var G = [], cur = null;
    msgs.forEach(function (m, i) { if (m.role === 'user' || !cur) { cur = { q: m.role === 'user' ? m : null, items: [] }; G.push(cur); } cur.items.push(i); });
    return G;
  }
  function groupedHtml(msgs, sc) {
    var G = groupsOf(msgs), key = sc.key, op = GOPEN[key] = GOPEN[key] || {}, fq = (GFIND[key] || '').toLowerCase();
    if (G.length <= 1) return msgs.map(function (m, i) { return msgHtml(m, sc, i); }).join('');
    var h = '<div class="xg-bar"><span class="small"><b>📜 Вопросов в беседе: ' + G.length + '</b></span><span class="sp"></span><button class="small" data-xg="open">Развернуть все</button><button class="small" data-xg="close">Свернуть все</button></div>' +
      '<input type="search" class="xg-find" placeholder="Найти среди вопросов и ответов…" value="' + RC.esc(GFIND[key] || '') + '">';
    G.forEach(function (gr, k) {
      var last = k === G.length - 1, q = gr.q, ans = gr.items.map(function (i) { return msgs[i]; }).filter(function (m) { return m.role !== 'user'; }), a = ans[ans.length - 1];
      var body = gr.items.map(function (i) { return msgHtml(msgs[i], sc, i); }).join('');
      if (last) { h += '<div class="xg-last">' + body + '</div>'; return; }
      var hay = ((q ? q.text : '') + ' ' + ans.map(function (m) { return m.text || ''; }).join(' ')).toLowerCase();
      if (fq && (RC.Exact.on() ? !RC.Exact.test(hay, fq) : hay.indexOf(fq) < 0)) return;
      var title = String(q ? q.text : (a && a.text) || '—').replace(/\s+/g, ' ').trim(); if (title.length > 110) title = title.slice(0, 108) + '…';
      var st = !a ? '⏳ без ответа' : a.error ? '⚠ ошибка' : a.local ? '📚 справочник' : '🤖 ' + provName(a.provider);
      var xs = a && a.xcheck && a.xcheck.items ? ' · 🔍 ' + a.xcheck.score : '';
      h += '<details class="xg"' + (op[k] || fq ? ' open' : '') + ' data-g="' + k + '"><summary><span class="xg-n">' + (k + 1) + '</span><span class="xg-t"><b>' + RC.esc(title) + '</b><span class="small muted">' + RC.esc(RC.fmtDate((q || a || {}).ts)) + ' · ' + RC.esc(st) + xs + '</span></span></summary>' + body + '</details>';
    });
    return h;
  }
  function wireGroups(box, sc) {
    var key = sc.key, op = GOPEN[key] = GOPEN[key] || {};
    [].forEach.call(box.querySelectorAll('details.xg'), function (d) { d.addEventListener('toggle', function () { op[d.getAttribute('data-g')] = d.open; }); });
    var f = box.querySelector('.xg-find');
    if (f) f.oninput = function () { var v = this.value, pos = this.selectionStart; GFIND[key] = v; clearTimeout(f._t); f._t = setTimeout(function () { var y = box.scrollTop; box.innerHTML = groupedHtml(S.msgs[key] || [], sc); wireGroups(box, sc); box.scrollTop = y; var f2 = box.querySelector('.xg-find'); if (f2) { f2.focus(); try { f2.setSelectionRange(pos, pos); } catch (e) { } } }, 250); };
    [].forEach.call(box.querySelectorAll('[data-xg]'), function (b) { b.onclick = function () { var on = b.getAttribute('data-xg') === 'open'; groupsOf(S.msgs[key] || []).forEach(function (g0, k) { op[k] = on; }); [].forEach.call(box.querySelectorAll('details.xg'), function (d) { d.open = on; }); }; });
  }

  /* Панель хода работы (1.28.0): этапы, анимация, секундомер. setStatus(текст) сам определяет этап по тексту. */
  var PROG = { t0: 0, stage: -1, text: '', timer: null };
  var STAGES = ['🔎 Поиск', '📄 Страницы', '🤖 ИИ отвечает', '✅ Ответ'];
  function stageOf(t) {
    if (/Ищу ответ в справочниках/.test(t)) return 0;
    if (/Поиск релевантных/.test(t)) return 1;
    if (/Отбор|Подготовка|выбирает страницы|Выбор ИИ/.test(t)) return 2;
    if (/Ожидание|Агент|агент|Спрашиваю|итог|повтор|Нет связи|Шаг|читает|ищет/.test(t)) return 3;
    return PROG.stage < 0 ? 1 : PROG.stage;
  }
  function progTick() {
    var el = $('#c-st-time'); if (!el || !PROG.t0) return;
    var s = Math.floor((Date.now() - PROG.t0) / 1000); el.textContent = s + ' с';
    var h = $('#c-st-hint');
    if (h) h.textContent = PROG.stage === 3 && s >= 60 ? 'Долго: модель перегружена или вопрос большой. Можно подождать или отменить кнопкой ■.' : PROG.stage === 3 && s >= 20 ? 'ИИ читает страницы и думает — в режиме «Точно» и у больших моделей это обычно 20–60 с.' : '';
  }
  function setProgress(o) {
    var s = $('#c-status'); if (!s) return;
    if (!o || !o.text) { s.hidden = true; s.innerHTML = ''; PROG.stage = -1; PROG.t0 = 0; if (PROG.timer) { clearInterval(PROG.timer); PROG.timer = null; } return; }
    if (!PROG.t0) PROG.t0 = Date.now();
    PROG.stage = o.stage; PROG.text = o.text;
    var steps = o.stage === 0 ? '' : '<div class="st-steps">' + STAGES.map(function (n, i) { return '<span class="' + (i < o.stage - 1 ? 'done' : i === o.stage - 1 ? 'on' : '') + '">' + n + '</span>'; }).join('<i>›</i>') + '</div>';
    s.hidden = false;
    s.innerHTML = '<div class="st-row"><span class="st-spin" aria-hidden="true"></span><span class="st-text">' + RC.esc(o.text.replace(/…$/, '')) + '<span class="st-dots"><b>.</b><b>.</b><b>.</b></span></span><span class="st-time" id="c-st-time">0 с</span></div>' + steps + '<div class="st-hint small muted" id="c-st-hint"></div>';
    progTick();
    if (!PROG.timer) PROG.timer = setInterval(function () { if (!$('#c-status') || $('#c-status').hidden) { clearInterval(PROG.timer); PROG.timer = null; return; } progTick(); }, 1000);
  }
  function setStatus(t) { if (!t) return setProgress(null); setProgress({ stage: stageOf(t), text: t }); }
  RC.chatStatus = setStatus;
  function setBusyUi(on) { var b = $('#c-send'); if (b) { b.textContent = on ? '■' : '➤'; b.title = on ? 'Отменить' : 'Отправить'; } if (!on) setStatus(''); else PROG.t0 = Date.now(); }
  function cancelBusy() { if (busy) { busy.cancelled = true; if (busy.handle) busy.handle.cancel(); setStatus('Отмена…'); } }

  // озвучка ответа (1.16.0): одно сообщение за раз; повторное нажатие останавливает
  var speakIdx = -1;
  function ttsButtons() {
    [].forEach.call(document.querySelectorAll('#c-msgs .msg[data-i] button[data-a=tts]'), function (b) {
      var on = speakIdx === +b.closest('.msg').getAttribute('data-i'); b.textContent = on ? '⏹ Стоп' : '🔊 Озвучить';
    });
  }
  function speakMsg(m, i) {
    if (speakIdx === i) { speakIdx = -1; RC.Voice.stop(); ttsButtons(); return; }
    speakIdx = i;
    var ok = RC.Voice.speak(m.text, function (state) { if ((state === 'done' || state === 'error') && speakIdx === i) { speakIdx = -1; ttsButtons(); } });
    if (!ok) speakIdx = -1;
    ttsButtons();
  }

  function onMsgClick(e, sc) {
    var tr = e.target.closest('button.tgrel');
    if (tr) { RC.TG.openFromChat(+tr.getAttribute('data-ts'), +tr.getAttribute('data-ti')); return; }
    var a = e.target.closest('a.pg');
    if (a) {
      var did = a.getAttribute('data-d'), msgEl = a.closest('.msg'), m = msgEl ? (S.msgs[sc.key] || [])[+msgEl.getAttribute('data-i')] : null;
      if (!did) { RC.toast('Исходный документ удалён — страница недоступна', 3500); return; }
      RC.openPage(did, +a.getAttribute('data-p'), m && m.hl); return;
    }
    var bb = e.target.closest('button.bmadd');
    if (bb) {
      var me = bb.closest('.msg'), mm = me ? (S.msgs[sc.key] || [])[+me.getAttribute('data-i')] : null, b0 = mm && mm.bm && mm.bm[+bb.getAttribute('data-bi')];
      if (!b0 || b0.done) return;
      if (!RC.getDoc(b0.d)) { RC.toast('Исходный документ удалён — закладка невозможна', 3500); return; }
      RC.prompt('Закладка на стр. ' + b0.p, b0.t, 'Название закладки').then(function (v) {
        if (v === null) return;
        RC.DB.put('ubm', { id: RC.uid(), docId: b0.d, page: b0.p, title: v.trim() || ('Стр. ' + b0.p), ts: Date.now() }).then(function () { b0.done = true; saveMsgs(sc.key); RC.toast('Закладка добавлена'); renderMsgs(sc); });
      });
      return;
    }
    var b = e.target.closest('button[data-a]'); if (!b) return;
    var msgEl2 = b.closest('.msg'); if (!msgEl2) return;
    var i = +msgEl2.getAttribute('data-i'), m2 = S.msgs[sc.key][i], act = b.getAttribute('data-a');
    if (act === 'copy') RC.native.copy(m2.text).then(function () { RC.toast('Скопировано'); }, function () { RC.toast('Не удалось скопировать'); });
    else if (act === 'share') { if (RC.Share) RC.Share.open(chatDoc(curConv(), i, sc)); }
    else if (act === 'print') { if (RC.Print) { var pd = chatDoc(curConv(), i, sc); RC.Print.dialog({ title: pd.title, doc: pd }); } }
    else if (act === 'fav') toggleFav(sc, i);
    else if (act === 'note') addNote(sc, i);
    else if (act === 'tts') speakMsg(m2, i);
    else if (act === 'xcheck') xcheck(sc, i);
    else if (act === 'diag') RC.Diag.fromMessage(sc.ids[0], sc.multi, m2.text, questionFor(sc.key, i));
    else if (act === 'settings') RC.go('set');
    else if (act === 'askai') { var qq = questionFor(sc.key, i); if (qq && !busy) send(sc, qq, { noQuick: true, again: true }); }
    else if (act === 'where') { if (m2.whereId) RC.Where.open(m2.whereId); }
    else if (act === 'bill') { var pv = RC.AI.PROVIDERS[m2.provider]; if (!pv || !RC.native.openUrl(pv.billUrl)) RC.toast('Не удалось открыть страницу', 3000); }
    else if (act === 'reask') { if (busy) { RC.toast('Дождитесь ответа на текущий вопрос', 2500); return; } var ml = S.msgs[sc.key], qm = ml[i]; if (qm && qm.role === 'user' && qm.pics && qm.pics.length) { RC.chatDraft(qm.text); RC.toast('Текст вопроса вставлен. Фото к нему прикрепите заново: в беседе хранится только миниатюра', 4500); } else if (qm && qm.role === 'user') { ml.splice(i, 1); saveMsgs(sc.key); send(sc, qm.text); } }
    else if (act === 'retry') { var msgs = S.msgs[sc.key]; var q = null; for (var k = i - 1; k >= 0; k--) if (msgs[k].role === 'user') { q = msgs[k].text; msgs.splice(k, msgs.length - k); break; } if (q) { saveMsgs(sc.key); send(sc, q); } }
  }

  // 1.49: перекрёстная проверка ответа другим ИИ по тем же страницам
  function xcheck(sc, i) {
    var m = S.msgs[sc.key][i]; if (!m || (m.xcheck && m.xcheck.busy)) return;
    var q = questionFor(sc.key, i) || '';
    m.xcheck = { busy: true }; renderMsgs(sc);
    RC.AIPlus.crossCheck(q, m).then(function (x) { m.xcheck = x; }, function (e) { m.xcheck = { err: String(e && e.message || e).slice(0, 200) }; }).then(function () { saveMsgs(sc.key); if (S.tab === 'chat') renderMsgs(getScope()); });
  }
  RC.chatXcheck = xcheck;

  /* ---------- Избранное из чата ---------- */
  // 1.31.0: беседа (или один ответ с вопросом) → документ для экспорта (RC.Share)
  function chatDoc(c, onlyIdx, sc) {
    var M = RC.Export.model(c), msgs = (S.msgs[c.id] || c.messages || []).filter(function (m) { return m.text; }), its = M.items;
    if (onlyIdx != null && sc) {
      var all = S.msgs[sc.key] || [], m = all[onlyIdx], q = questionFor(sc.key, onlyIdx);
      var pick = its.filter(function (it, k) { return msgs[k] === m; });
      its = (q ? [{ who: 'Вы', user: true, text: q, time: '' }] : []).concat(pick.length ? pick : [{ who: 'ИИ', text: m.text, time: RC.fmtDate(m.ts) }]);
    }
    return {
      title: onlyIdx != null ? 'Ответ: ' + (its[0] && its[0].user ? its[0].text.replace(/\s+/g, ' ').slice(0, 70) : M.title) : M.title,
      stem: onlyIdx != null ? 'Ответ ' + (its[0] && its[0].user ? its[0].text.slice(0, 40) : '') : 'Беседа ' + M.title,
      sub: onlyIdx != null ? 'Вопрос и ответ из ИИ-чата' : 'Беседа с ИИ' + (M.created ? ' · начата ' + M.created : ''),
      meta: [].concat(M.docs.length ? ['Документы: ' + M.docs.join('; ')] : [], M.ais.length ? ['ИИ: ' + M.ais.join('; ')] : []),
      warn: 'Ответы ИИ — подсказка, а не заключение: проверяйте по схеме и соблюдайте электробезопасность.',
      items: its.map(function (it) {
        return { k: it.error ? 'warn' : it.user ? 'user' : 'ai', h: it.user ? 'Вопрос' : it.error ? 'Ошибка ИИ' : 'Ответ' + (it.who && it.who !== 'ИИ' ? ' — ' + it.who.replace(/^ИИ · /, '') : ''), time: it.time, text: it.text + (it.src ? '\n\nСтраницы, переданные ИИ: ' + it.src : '') + (it.note ? '\n\nПримечание: ' + it.note : '') };
      })
    };
  }
  RC.chatDoc = chatDoc;
  function questionFor(key, i) { var ms = S.msgs[key]; for (var k = i - 1; k >= 0; k--) if (ms[k].role === 'user') return ms[k].text; return ''; }
  function favFromMsg(sc, i, note) {
    var m = S.msgs[sc.key][i], now = Date.now();
    var f = { id: RC.uid(), kind: 'answer', docId: sc.multi ? null : sc.ids[0], docName: sc.docs.map(function (d) { return d.name; }).join(', '), question: questionFor(sc.key, i), answer: m.text, hl: m.hl || [], note: note || '', cat: '', ts: now, mod: now, provider: m.provider, model: m.model };
    if (m.docs) { f.docs = m.docs; f.sentBy = m.sentBy; f.refs = citedMulti(m.text, m); f.pages = []; }
    else { f.pages = RC.extractPages(m.text); f.sent = m.sent || []; }
    return f;
  }
  function toggleFav(sc, i) {
    var m = S.msgs[sc.key][i];
    if (m.favId) { RC.toast('Уже в избранном'); return; }
    var f = favFromMsg(sc, i); m.favId = f.id;
    Promise.all([RC.DB.put('fav', f), saveMsgs(sc.key)]).then(function () { RC.toast('Сохранено в «Избранное»'); renderMsgs(sc); });
  }
  function addNote(sc, i) {
    var m = S.msgs[sc.key][i];
    var cur = m.favId ? RC.DB.get('fav', m.favId) : Promise.resolve(null);
    cur.then(function (f) {
      return RC.prompt('Заметка к ответу', f ? f.note : '', 'Ваша заметка…', true).then(function (v) {
        if (v === null) return;
        if (!f) { f = favFromMsg(sc, i, v); m.favId = f.id; } else { f.note = v; f.mod = Date.now(); }
        return Promise.all([RC.DB.put('fav', f), saveMsgs(sc.key)]).then(function () { RC.toast('Заметка сохранена в «Избранном»'); renderMsgs(sc); });
      });
    });
  }

  /* ---------- Согласие на передачу данных ---------- */
  // Согласие запоминается отдельно для каждого провайдера (прежнее общее согласие распространяется только на Gemini, OpenAI и Claude)
  RC.hasConsent = function (prov) {
    var st = S.settings;
    return !!((st.consentBy && st.consentBy[prov]) || (st.consent && (prov === 'gemini' || prov === 'openai' || prov === 'claude')));
  };
  RC.ensureConsent = function (prov, what) {
    if (RC.hasConsent(prov)) return Promise.resolve(true);
    return new Promise(function (res) {
      var b = RC.modal('<h3>Передача данных ИИ-провайдеру</h3><p>Для ответа приложение отправит выбранному провайдеру (<b>' + RC.esc(provName(prov)) + '</b>) ' + what + ' Файлы целиком не отправляются. Ключ API и данные передаются только этому провайдеру по защищённому соединению; других получателей нет.</p><p class="small muted">Если документы или изображения содержат конфиденциальные сведения, проверьте условия провайдера. Отозвать согласие можно в Настройках.</p><div class="row"><span class="sp"></span><button id="m-no">Отмена</button><button id="m-ok" class="pri">Согласен</button></div>');
      document.getElementById('modal').setAttribute('data-sticky', '1');
      b.querySelector('#m-no').onclick = function () { RC.closeModal(); res(false); };
      b.querySelector('#m-ok').onclick = function () { (S.settings.consentBy = S.settings.consentBy || {})[prov] = true; RC.saveSettings(); RC.closeModal(); res(true); };
    });
  };

  // Отбор страниц с учётом лимита символов: приоритет у порядка в списке
  function fitPages(Sx, pages, maxChars, maxN) {
    var out = [], total = 0, seen = {};
    pages.forEach(function (p) {
      if (seen[p] || p < 1 || p > Sx.index.numPages || out.length >= maxN) return; seen[p] = 1;
      var len = Sx.index.pages[p - 1].text.length;
      if (out.length && total + len > maxChars) return;
      out.push(p); total += len;
    });
    return out;
  }

  // в истории метки D1… прежних ответов заменяются названиями документов (набор документов беседы мог измениться)
  function histText(m) {
    if (!m.docs) return m.text;
    var map = {}; m.docs.forEach(function (d) { map[d.label] = d.name; });
    return m.text.replace(/\b(D\d+)(\s+стр)/g, function (all, l, rest) { return map[l] ? '«' + map[l] + '»' + rest : all; });
  }

  function pushMsg(sc, m) { (S.msgs[sc.key] = S.msgs[sc.key] || []).push(m); return saveMsgs(sc.key).then(function () { if (S.tab === 'chat' && getScope().key === sc.key) renderMsgs(sc); }); }

  function consentWhat(sc, prov) {
    if (prov && S.settings.agent === true && prov !== 'manual' && RC.Agent.supported(prov)) return 'тексты страниц документов, которые ИИ сам запросит инструментами поиска и чтения (режим агента, в пределах лимита текста), ваш вопрос и предыдущие реплики диалога. Изображения страниц в этом режиме не передаются.';
    var hasImg = sc.docs.some(function (d) { return d.kind === 'image'; });
    return 'текст найденных страниц документов' + (hasImg ? ', выбранные изображения целиком (их содержимое и распознанный текст)' : (S.settings.useImages ? ' и изображения главных страниц' : '')) + ', ваш вопрос и предыдущие реплики диалога.';
  }
  function newFb(extra) { return Object.assign({ tried: [], dead: {}, reuse: false, notes: [], multi: null, race: null, cap: null, probe: null }, extra || {}); }

  /* 1.68.1: «🧪 Тест» — перед ответом проверить ИИ с ключами коротким «ОК», взять самый быстрый рабочий;
     если он во время ответа выдал ошибку или завис (нет ответа дольше разумного) — сразу следующий по скорости, пока не будет ответа. */
  var PROBE_CACHE = { at: 0, key: '', list: [] }, PROBE_TTL = 90000;
  function probeLocal(p) { return RC.Usage && RC.Usage.isLocal ? RC.Usage.isLocal(p) : false; }
  function probeAIs(cands, onTick, ctl) {
    var seen = {}, pool = cands.filter(function (c) { if (seen[c.p]) return false; seen[c.p] = 1; return true; }).slice(0, 12);
    var key = pool.map(function (c) { return c.p + '|' + c.m; }).join(',');
    if (PROBE_CACHE.key === key && Date.now() - PROBE_CACHE.at < PROBE_TTL && PROBE_CACHE.list.length) return Promise.resolve({ list: PROBE_CACHE.list, bad: PROBE_CACHE.bad || [], cached: true });
    // 1.69: вопрос уходит сразу первому ответившему на проверку (он и есть самый быстрый) — не ждём медленных (например, Ollama);
    // остальные проверки досчитываются в фоне и пополняют очередь запасных в порядке скорости
    var done = 0, ok = [], bad = [];
    return new Promise(function (resolve) {
      var sent = false;
      function maybe(final) {
        if (sent) return;
        if (ok.length || final) { sent = true; resolve({ list: ok, bad: bad, cached: false, pending: pool.length - done }); }
      }
      pool.forEach(function (c) {
        var t0 = Date.now(), lim = probeLocal(c.p) ? 25000 : 12000, to;
        var h = RC.AI.generate({ provider: c.p, model: c.m, key: RC.getKey(c.p) || '', system: 'Отвечай одним словом.', messages: [{ role: 'user', text: 'Проверка связи. Ответь: ОК' }] });
        ctl.handles.push(h);
        var t = new Promise(function (_, rej) { to = setTimeout(function () { try { h.cancel(); } catch (e) { } rej(Object.assign(new Error('нет ответа за ' + Math.round(lim / 1000) + ' с'), { kind: 'server' })); }, lim); });
        Promise.race([h.promise, t]).then(function (r) {
          clearTimeout(to);
          if (!r || !String(r.text || '').trim()) throw Object.assign(new Error('пустой ответ'), { kind: 'server' });
          ok.push({ p: c.p, m: c.m, ms: Date.now() - t0 });
        }, function (e) { clearTimeout(to); bad.push({ p: c.p, m: c.m, why: (e && e.message) || 'ошибка' }); }).then(function () {
          done++; if (!sent) onTick(done, pool.length, ok.length);
          if (done === pool.length && ok.length) PROBE_CACHE = { at: Date.now(), key: key, list: ok.slice(), bad: bad.slice() };
          maybe(done === pool.length);
        });
      });
    });
  }
  function probeThenRun(sc, q, qual, cands) {
    var ctl = { handles: [], stop: false };
    busy = { cancelled: false, key: sc.key, handle: { cancel: function () { ctl.stop = true; ctl.handles.forEach(function (h) { try { h.cancel(); } catch (e) { } }); } } };
    setBusyUi(true); setStatus('🧪 Проверяю ИИ: какой ответит быстрее…');
    probeAIs(cands, function (d, n, k) { if (!ctl.stop) setStatus('🧪 Проверка ИИ: ' + d + ' из ' + n + ', отвечают: ' + k + '…'); }, ctl).then(function (r) {
      var cancelled = busy && busy.cancelled; busy = null; setBusyUi(false); setStatus(null);
      if (cancelled || ctl.stop) { restore(q); RC.toast('Запрос отменён'); return; }
      if (!r.list.length) {
        restore(q);
        RC.info('<h3 style="margin-top:0">🧪 Ни один ИИ не ответил на проверку</h3><div class="small">' + r.bad.map(function (b) { return '❌ ' + RC.esc(label(b.p, b.m)) + ' — ' + RC.esc(b.why); }).join('<br>') + '</div><div class="small muted" style="margin-top:8px">Проверьте интернет и ключи (⚙️ Настройки → «🩺 Проверить и починить все ИИ»).</div>');
        return;
      }
      var first = r.list[0], note = '🧪 тест ИИ' + (r.cached ? ' (недавний)' : '') + ': ' + r.list.slice(0, 4).map(function (x) { return provName(x.p) + ' ' + (x.ms / 1000).toFixed(1) + ' с'; }).join(', ') + (r.bad.length ? '; не ответили: ' + r.bad.length : '') + (r.pending ? '; ещё проверяются: ' + r.pending : '') + ' → выбран «' + label(first.p, first.m) + '»';
      var askNext = function (i) {
        if (i >= r.list.length) { restore(q); return; }
        var c = r.list[i];
        RC.ensureConsent(c.p, consentWhat(sc, c.p)).then(function (ok) {
          if (!ok) { askNext(i + 1); return; }
          run(sc, c.p, c.m, RC.getKey(c.p), q, newFb({ probe: { list: r.list, ms: c.ms }, notes: [note] }));
        });
      };
      askNext(0);
    });
  }
  // сколько ждать ответа выбранного ИИ, прежде чем считать, что он завис: от скорости на проверке, 60–180 с
  function probeWait(fb, prov) { if (S.settings.probeWaitMs) return S.settings.probeWaitMs; var ms = (fb.probe && fb.probe.ms) || 3000; return Math.max(probeLocal(prov) ? 120000 : 60000, Math.min(180000, ms * 25)) * (S.settings.agent === true ? 2 : 1); }

  // перед отправкой: запрет «не в облако» и лимиты токенов
  function send(sc, q, opts) {
    opts = opts || {};
    // быстрый ответ без ИИ: код сообщения, обозначение, «на какой странице» — из справочников и индекса на телефоне
    if (!opts.noQuick && !sendPics.length && S.settings.quickAnswers !== false && RC.Quick && !(sc.conv && sc.conv.weaver)) {
      setProgress({ stage: 0, text: 'Ищу ответ в справочниках и документах на телефоне…' });
      Promise.all((sc.docs || []).filter(Boolean).map(function (d) { return RC.getSearcher(d.id).then(function (Sx) { return { doc: d, S: Sx }; }, function () { return { doc: d, S: null }; }); })).then(function (arr) {
        return RC.Quick.resolve(q, arr);
      }).then(function (r) {
        setStatus('');
        if (!r) return send(sc, q, { noQuick: true });
        var um = { id: RC.uid(), role: 'user', text: q, ts: Date.now() };
        var am = { id: RC.uid(), role: 'assistant', local: true, kind2: r.kind, text: r.text, ts: Date.now(), hl: r.hl || [], sent: r.sent || [], docId: r.docId || (sc.ids && sc.ids[0]) || null, ms: r.ms, whereId: r.whereId || null, provider: '', model: '' };
        (S.msgs[sc.key] = S.msgs[sc.key] || []).push(um);
        return pushMsg(sc, am);
      }, function () { setStatus(''); send(sc, q, { noQuick: true }); });
      return;
    }
    if (!sc.docs.length || !sc.docs[0]) return send0(sc, q);
    var nc = sc.docs.filter(function (d) { return d && d.noCloud; });
    if (nc.length && !RC.Usage.isLocal(convAI(sc.conv).prov)) {
      RC.info('<h3>🔒 Документ не отправляется в облако</h3><p>Помечены «не отправлять в облако»: <b>' + nc.map(function (d) { return RC.esc(d.name); }).join('</b>, <b>') + '</b>.</p><p>Выберите локальный ИИ — провайдер «➕ Свой сервер» с адресом на этом телефоне (например, Ollama в Termux) — или снимите пометку: Документы → «Свойства». Режим «Через приложения ИИ» тоже считается облачным.</p>');
      restore(q); return;
    }
    RC.Usage.ready().then(function () {
      var ls = RC.Usage.limitState();
      if (ls.lvl === 'over') return RC.confirm('Лимит токенов', ls.text + ' Отправить запрос всё равно?', 'Отправить').then(function (ok) { if (ok) send0(sc, q); else restore(q); });
      if (ls.lvl === 'warn') RC.toast(ls.text, 4200);
      send0(sc, q);
    });
  }
  function send0(sc, q) {
    if (sc.mode === 'auto' && !sc.autoDone && RC.AIPlus) {
      setStatus('📚 Подбираю документы под вопрос…');
      var a0 = RC.activeDoc();
      RC.AIPlus.pickDocs(q, 4, a0 && a0.status === 'ready' ? a0.id : null).then(function (ids) {
        var c = sc.conv; c.autoIds = ids; saveConv(c);
        var sc2 = getScope(); sc2.autoDone = true;
        RC.toast('📚 Документы под вопрос: ' + sc2.docs.map(function (d) { return d && d.name; }).filter(Boolean).join(', '), 3600);
        renderBar(); send0(sc2, q);
      }, function () { var sc2 = getScope(); sc2.autoDone = true; send0(sc2, q); });
      return;
    }
    var ncAny = sc.docs.some(function (d) { return d && d.noCloud; });
    var conv = sc.conv, route = ncAny ? 'one' : routeOf(conv), qual = effQual(conv, q);
    if (!sc.docs.length || !sc.docs[0]) { RC.toast('В беседе нет доступных документов — добавьте документ (📎)', 3600); restore(q); return; }
    var ai = convAI(conv), prov = ai.prov, model = ai.model, manual = prov === 'manual';
    // 1.70.1: выбран способ «Тест / Авто / Гонка / Совет» — он важнее «Через приложения ИИ» (раньше вопрос всё равно уходил в приложение Claude)
    if (route !== 'one' && manual && nKeys() > 0) { manual = false; prov = ''; model = ''; }
    if (route !== 'one' && !manual) {
      var cands = candidates(conv, qual);
      if (!cands.length) { RC.confirm('Нет ИИ с ключом', 'Для режимов «Авто» и «Совет» нужен ключ хотя бы одного ИИ. Открыть настройки (раздел бесплатных ИИ)?', 'Настройки').then(function (ok) { if (ok) RC.go('set'); }); restore(q); return; }
      if (route === 'probe') { probeThenRun(sc, q, qual, cands); return; }
      if (route === 'race') {
        var rpool = cands.slice(0, 8), rn = Math.min(3, rpool.length);
        run(sc, rpool[0].p, rpool[0].m, RC.getKey(rpool[0].p), q, newFb({ race: { n: rn, cands: rpool }, cap: Math.min.apply(null, rpool.slice(0, rn).map(function (c) { return capChars(c.p); })) }));
        return;
      }
      if (route === 'multi') {
        var n = qual === 'fast' ? 2 : 3, pool = cands.slice(0, 8);
        var cap = Math.min.apply(null, pool.slice(0, n).map(function (c) { return capChars(c.p); }));
        run(sc, pool[0].p, pool[0].m, RC.getKey(pool[0].p), q, newFb({ multi: { n: n, cands: pool }, cap: cap }));
        return;
      }
      // авто: первый кандидат (с согласием на передачу данных)
      var askNext = function (i) {
        if (i >= cands.length) { restore(q); return; }
        var c = cands[i];
        RC.ensureConsent(c.p, consentWhat(sc, c.p)).then(function (ok) { if (!ok) askNext(i + 1); else run(sc, c.p, c.m, RC.getKey(c.p), q, newFb()); });
      };
      askNext(0); return;
    }
    var key = manual ? 'manual' : RC.getKey(prov);
    if (!key) { RC.confirm('Нет ключа API', 'Для провайдера «' + provName(prov) + '» ключ не задан. Открыть настройки?', 'Настройки').then(function (ok) { if (ok) RC.go('set'); }); restore(q); return; }
    if (!model) { RC.confirm('Модель не выбрана', 'Загрузите список моделей и выберите модель в настройках.', 'Настройки').then(function (ok) { if (ok) RC.go('set'); }); restore(q); return; }
    if (manual) { run(sc, prov, model, key, q); return; } // данные уходят только когда вы сами вставите запрос в приложение ИИ
    RC.ensureConsent(prov, consentWhat(sc, prov)).then(function (ok) {
      if (!ok) { restore(q); return; }
      run(sc, prov, model, key, q);
    });
  }
  // у провайдеров с жёстким лимитом токенов (бесплатный Groq) текст запроса сокращается
  function capChars(prov) { return Math.min(S.settings.maxChars, (RC.AI.PROVIDERS[prov] || {}).maxChars || 1e9); }
  function restore(q) { var ta = $('#c-in'); if (ta && !ta.value) ta.value = q; }

  // Очередь кандидатов {p, m}: выбранные модели всех провайдеров с ключами, затем запасные модели тех же провайдеров (лимиты часто на модель)
  var FB_KINDS = ['billing', 'rate', 'auth', 'server', 'network', 'model', 'size'];
  var FAST_RE = /flash|mini|lite|haiku|nano|small|instant|8b|20b|air/i;
  var MAXTRY = 8;
  function candidates(conv, quality, localOnly) {
    var ai = convAI(conv), rt = routeOf(conv), order = [];
    if (ai.prov !== 'manual') order.push(ai.prov);
    var base = rt === 'one' ? ((S.settings.fallback && S.settings.fallback.on) ? (S.settings.fallback.list || []) : []) : RC.AI.ORDER;
    base.forEach(function (p) { if (p !== 'manual' && order.indexOf(p) < 0) order.push(p); });
    order = order.filter(function (p) { return RC.AI.PROVIDERS[p] && RC.AI.PROVIDERS[p].kind !== 'manual' && RC.getKey(p) && (!localOnly || RC.Usage.isLocal(p)); });
    var rounds = [[], [], []];
    order.forEach(function (p) {
      var sel = p === ai.prov ? ai.model : S.settings.model[p];
      if (sel) rounds[0].push({ p: p, m: sel });
      if (rt === 'one') return;
      var selPaid = RC.AI.priceOf(p, sel) === '$';
      // запасные модели того же сервиса: от новых и мощных к старым; платные подключаются только если выбранная модель тоже платная
      var list = RC.AI.sorted(p, S.settings.models[p] || []).filter(function (m) { return m.id !== sel && (selPaid || RC.AI.priceOf(p, m.id, m) !== '$'); }).map(function (m) { return m.id; });
      if (quality === 'fast') list = list.filter(function (id) { return FAST_RE.test(id); });
      list.slice(0, 2).forEach(function (id, i) { rounds[i + 1].push({ p: p, m: id }); });
    });
    // 1.49: внутри каждого круга — по «здоровью» (сбойные в последние минуты — в конец, затем по скорости); выбранный ИИ остаётся первым, если он не сбоил только что
    var hs = function (c) { return RC.AI.healthScore ? RC.AI.healthScore(c.p) : 0; };
    rounds.forEach(function (r, ri) { var head = ri === 0 && r.length && r[0].p === ai.prov && hs(r[0]) < 1e5 ? r.shift() : null; r.sort(function (a, b) { return hs(a) - hs(b); }); if (head) r.unshift(head); });
    return rounds[0].concat(rounds[1], rounds[2]);
  }
  function label(p, m) { return provName(p) + (m ? ' · ' + m : ''); }

  // уведомление «ответ готов» (показывается только если приложение свёрнуто или экран выключен)
  function doneNote(ok, text) {
    if (S.settings.bgNotify === false) return;
    var t = String(text || '').replace(/[#*_`>|]/g, '').replace(/\s+/g, ' ').trim();
    if (t.length > 140) t = t.slice(0, 140) + '…';
    RC.native.notifyDone(ok ? 'Ответ готов' : 'Не удалось получить ответ', t);
  }
  function pushMsgN(sc, ok, m) { return pushMsg(sc, m).then(function () { doneNote(ok, m.text); }); }

  function run(sc, prov, model, key, q, fb) {
    fb = fb || newFb();
    fb.tried.push(prov + '|' + model);
    var qual = effQual(sc.conv, q), fast = qual === 'fast';
    function capNow() { return fb.cap || capChars(prov); }
    var pagesMax = fast ? Math.min(4, S.settings.maxPages) : S.settings.maxPages, charsMax = fast ? Math.min(30000, capNow()) : capNow();
    busy = { cancelled: false, handle: null, key: sc.key }; setBusyUi(true);
    // работа в фоне: пока готовится ответ, служба переднего плана не даёт приложению уснуть (парные bgBegin/bgEnd)
    var bgOn = S.settings.bgWork !== false && RC.native.bgBegin('Готовлю ответ: ' + label(prov, model));
    RC.Usage.ctx = { docs: sc.docs.map(function (d) { return d && d.name; }), noCloud: sc.docs.some(function (d) { return d && d.noCloud; }) };
    var wdT = null, wdI = null;
    if (fb.probe) { // сторож: ИИ завис — отменяем его запрос и переходим к следующему
      var wait = probeWait(fb, prov);
      wdT = setTimeout(function () { fb.timedOut = Math.round(wait / 1000); var kill = function () { if (busy && !busy.cancelled && busy.handle) { try { busy.handle.cancel(); } catch (e) { } } }; kill(); wdI = setInterval(kill, 700); }, wait);
    }
    function finish() { if (wdT) clearTimeout(wdT); if (wdI) clearInterval(wdI); wdT = wdI = null; if (bgOn) { bgOn = false; RC.native.bgEnd(); } RC.Usage.ctx = null; busy = null; setBusyUi(false); }
    var curArr = null;
    function onRetry(n, t) { setStatus('Нет связи — повтор ' + n + ' из ' + t + '…'); var s0 = 'связь прерывалась — запрос повторён автоматически'; if (notes.indexOf(s0) < 0) notes.push(s0); }
    var msgs = S.msgs[sc.key] = S.msgs[sc.key] || [];
    var upics = fb.reuse ? (fb.upics || []) : sendPics; sendPics = []; fb.upics = upics;
    // 1.61.0: для режима «Через приложения ИИ» — сам вопрос (без страниц и истории) и фото пользователя
    RC.manualCtx = { q: q, nPics: upics.length, docs: sc.docs.map(function (d) { return d && d.name; }).filter(Boolean) };
    var userMsg = { id: RC.uid(), role: 'user', text: q, ts: Date.now() };
    if (upics.length) userMsg.pics = upics.map(function (p) { return p.th; });
    var notes = fb.notes.slice(), usedImgs = 0, meta = null;
    if (qualOf(sc.conv) === 'auto' && !fb.reuse) notes.push('режим «Авто»: вопрос оценён как ' + (fast ? 'простой → «Быстро»' : 'сложный → «Точно»'));
    // Claude: модель выбирается по режиму — «Быстро» → Haiku, «Точно» → выбранная (Sonnet/Opus)
    if (prov === 'claude' && S.settings.claudeAuto !== false) {
      var mm = RC.AI.claudeModelFor(qual, model, S.settings.models.claude || []);
      if (mm && mm !== model) { notes.push('модель выбрана автоматически по режиму «' + (fast ? 'Быстро' : 'Точно') + '»: ' + mm); model = mm; }
    }
    return (fb.reuse ? Promise.resolve() : pushMsg(sc, userMsg)).then(function () {
      setStatus('Поиск релевантных страниц…');
      return Promise.all(sc.docs.map(function (d) { return RC.getSearcher(d.id).then(function (Sx) { return { doc: d, S: Sx }; }); }));
    }).then(function (arr) {
      arr.forEach(function (x) { if (!x.S) throw new Error('Документ «' + x.doc.name + '» не проиндексирован. Обработайте его на вкладке «Документы».'); });
      curArr = arr;
      var history = msgs.filter(function (m) { return !m.error; }).slice(0, -1).map(function (m) { return { role: m.role, text: m.text }; });
      // история: только завершённые пары, последние 3 пары
      var chat = [], hm = [], prev = msgs.slice(0, -1).filter(function (m) { return !m.error; });
      for (var k = 0; k + 1 < prev.length; k++) if (prev[k].role === 'user' && prev[k + 1].role === 'assistant') hm.push([prev[k], prev[k + 1]]);
      var capped = !!(RC.AI.PROVIDERS[prov] || {}).maxChars;
      hm.slice(capped ? -1 : (fast ? -2 : -3)).forEach(function (p) { chat.push({ role: 'user', text: p[0].text.slice(0, capped ? 600 : 5000) }); chat.push({ role: 'assistant', text: histText(p[1]).slice(0, capped ? 1200 : 5000) }); });
      if (S.settings.agent === true && prov !== 'manual') {
        if (upics.length) notes.push('к вопросу приложены фото — режим агента (он читает только текст) не использован');
        else if (!fb.multi && !fb.race && RC.Agent.supported(prov)) return runAgent(arr, history, chat);
        if (!upics.length) notes.push('режим агента недоступен (' + (fb.multi ? 'в режиме «Совет» он не используется' : (RC.AI.PROVIDERS[prov] || {}).maxChars ? 'у провайдера «' + provName(prov) + '» жёсткий лимит токенов' : '«' + provName(prov) + '» не поддерживает вызов инструментов в приложении') + ') — запрос выполнен обычным способом');
      }
      if (arr.length > SENDDOCS) { arr = rankDocs(arr, q, msgs); curArr = arr; }
      return desigCheck(arr).then(function (a2) { arr = a2; curArr = arr; return sc.labelled ? runLabelled(arr, history, chat) : runSingle(arr[0], history, chat); });
    }).then(function (r) {
      var m = { id: RC.uid(), role: 'assistant', text: r.text, ts: Date.now(), provider: r.provider || prov, model: r.model || model, hl: meta.hl, imgs: usedImgs, note: notes.join('; ') };
      if (r.parts) m.parts = r.parts;
      if (r.cites && r.cites.length) m.cites = r.cites;
      if (r.steps && r.steps.length) { m.steps = r.steps; m.agent = r.agent; }
      if (r.bm && r.bm.length) m.bm = r.bm;
      if (meta.docs) { m.docs = meta.docs; m.sentBy = meta.sentBy; } else { m.sent = meta.sent; m.docId = sc.ids[0]; }
      if (S.settings.verifyOn !== false && curArr && !r.error) {
        try { // локальная проверка обозначений в ответе (без ИИ)
          var sentMap = {}, citedL;
          if (m.docs) { sentMap = m.sentBy || {}; citedL = RC.citedMulti(m.text, m).map(function (c) { return { d: c.d, p: c.p }; }); }
          else { sentMap[sc.ids[0]] = m.sent || []; citedL = RC.extractPages(m.text).map(function (p) { return { d: sc.ids[0], p: p }; }); }
          var vf = RC.Verify.check(m.text, { docs: curArr.map(function (x, i) { return { doc: x.doc, S: x.S, label: 'D' + (i + 1) }; }), labelled: !!m.docs, cited: citedL, sent: sentMap, question: q });
          if (vf) m.verify = vf;
        } catch (ve) { /* проверка необязательна */ }
      }
      return pushMsgN(sc, true, m).then(function () {
        if (sc.conv && sc.conv.engineer && S.settings.autoXcheck !== false && RC.AIPlus && (m.sent || m.sentBy)) { var ix = S.msgs[sc.key].indexOf(m); if (ix >= 0) setTimeout(function () { xcheck(sc, ix); }, 50); }
      });
    }).catch(function (e) {
      if (fb.timedOut && !(busy && busy.cancelled)) { if (wdI) { clearInterval(wdI); wdI = null; } e = Object.assign(new Error('не ответил за ' + fb.timedOut + ' с (завис)'), { kind: 'server' }); }
      if (fb.probe && !(busy && busy.cancelled) && e && e.message !== 'cancelled' && prov !== 'manual') { // 🧪 Тест: любой сбой → следующий по скорости
        var whyP = e.kind === 'rate' ? 'лимит запросов' : e.kind === 'billing' ? 'нет средств/квота' : e.kind === 'auth' ? 'ключ не принят' : e.kind === 'network' ? 'нет связи' : String(e.message || 'ошибка').slice(0, 80);
        var nextP = fb.probe.list.filter(function (x) { return fb.tried.indexOf(x.p + '|' + x.m) < 0 && !fb.dead[x.p]; })[0];
        if (!nextP) nextP = candidates(sc.conv, qual, sc.docs.some(function (d) { return d && d.noCloud; })).filter(function (x) { return fb.tried.indexOf(x.p + '|' + x.m) < 0 && !fb.dead[x.p]; })[0];
        if (nextP && fb.tried.length < 12) {
          if (e.kind === 'billing' || e.kind === 'auth') fb.dead[prov] = 1;
          PROBE_CACHE.at = 0; // в следующий раз — свежая проверка
          return RC.ensureConsent(nextP.p, consentWhat(sc, nextP.p)).then(function (ok) {
            if (!ok) { fb.tried.push(nextP.p + '|' + nextP.m); fb.dead[nextP.p] = 1; return pushMsgN(sc, false, { id: RC.uid(), role: 'assistant', error: true, kind: e.kind || 'bad', text: label(prov, model) + ': ' + whyP + '. Переход на «' + label(nextP.p, nextP.m) + '» отменён (нет согласия на передачу данных).', ts: Date.now() }); }
            if (wdT) { clearTimeout(wdT); wdT = null; }
            RC.toast('🧪 «' + label(prov, model) + '»: ' + whyP + ' — перехожу на «' + label(nextP.p, nextP.m) + '»', 3600);
            finish();
            return run(sc, nextP.p, nextP.m, RC.getKey(nextP.p), q, newFb({ upics: fb.upics, tried: fb.tried, dead: fb.dead, reuse: true, probe: { list: fb.probe.list, ms: nextP.ms }, notes: fb.notes.concat(['🧪 переключение: «' + label(prov, model) + '» (' + whyP + ') → «' + label(nextP.p, nextP.m) + '»']) }));
          });
        }
      }
      if (busy && busy.cancelled || (e && e.message === 'cancelled')) { for (var ci = msgs.length - 1; ci >= 0; ci--) if (msgs[ci].role === 'user') { msgs[ci].cancelled = true; saveMsgs(sc.key); break; } RC.toast('Запрос отменён'); return; }
      // автопереключение на другой ИИ/модель (режим «Авто» или резервные ИИ из настроек)
      if (e && FB_KINDS.indexOf(e.kind) >= 0 && prov !== 'manual' && !fb.multi && !fb.race) {
        if (e.kind === 'billing' || e.kind === 'auth') fb.dead[prov] = 1;
        var why = e.kind === 'billing' ? 'нет средств/квота' : e.kind === 'rate' ? 'лимит запросов' : e.kind === 'auth' ? 'ключ не принят' : e.kind === 'server' ? 'сервис недоступен' : e.kind === 'network' ? 'нет связи' : e.kind === 'size' ? 'запрос слишком большой' : 'модель недоступна';
        var tryNext = function () {
          var c = candidates(sc.conv, qual, sc.docs.some(function (d) { return d && d.noCloud; })).filter(function (x) { return fb.tried.indexOf(x.p + '|' + x.m) < 0 && !fb.dead[x.p]; })[0];
          if (!c || fb.tried.length >= MAXTRY) return null;
          return RC.ensureConsent(c.p, consentWhat(sc, c.p).replace(/\.$/, '') + ' (автопереключение: «' + provName(prov) + '» — ' + why + ').').then(function (ok) {
            if (!ok) { fb.tried.push(c.p + '|' + c.m); fb.dead[c.p] = 1; return tryNext(); }
            RC.toast('«' + label(prov, model) + '»: ' + why + ' — пробую «' + label(c.p, c.m) + '»', 3600);
            return run(sc, c.p, c.m, RC.getKey(c.p), q, newFb({ upics: fb.upics, tried: fb.tried, dead: fb.dead, reuse: true, notes: fb.notes.concat(['автопереключение: «' + label(prov, model) + '» (' + why + ') → «' + label(c.p, c.m) + '»']) }));
          });
        };
        var nxt = tryNext();
        if (nxt) return nxt;
      }
      return pushMsgN(sc, false, { id: RC.uid(), role: 'assistant', error: true, kind: e.kind || 'bad', text: (e.message || String(e)) + (fb.tried.length > 1 ? ' (пробовали: ' + fb.tried.map(function (k) { var a = k.split('|'); return label(a[0], a.slice(1).join('|')); }).join(' → ') + ')' : ''), ts: Date.now(), provider: prov, model: model });
    }).then(finish, function (e) { finish(); throw e; });

    // 1.61.0: проверка обозначений вопроса (A34, X5, K36…) по документам. Если обозначения нет ни в одном документе беседы,
    // а в других документах на телефоне оно есть — эти документы подключаются к вопросу; если нет нигде — ИИ предупреждается не подменять его похожим.
    var desigNote = '';
    function desigCheck(arr) {
      var keys = RC.Chat.desigOf(q);
      if (!keys.length || S.settings.desigCheck === false) return Promise.resolve(arr);
      function has(Sx, k) { if (!Sx) return false; var lk = k.toLowerCase(); return !!(Sx.inv[lk] || (Sx.index.components && Sx.index.components[k])); }
      var pdfs = arr.filter(function (x) { return x.doc.kind !== 'image'; });
      var found = {}; keys.forEach(function (k) { found[k] = pdfs.filter(function (x) { return has(x.S, k); }); });
      var missing = keys.filter(function (k) { return !found[k].length; });
      // документы, где есть обозначения вопроса, — первыми
      if (pdfs.length > 1) { var sc1 = function (x) { return keys.filter(function (k) { return has(x.S, k); }).length; }; arr = arr.slice().sort(function (a, b) { return sc1(b) - sc1(a); }); }
      if (!missing.length) return Promise.resolve(arr);
      var inIds = arr.map(function (x) { return x.doc.id; });
      var others = S.docs.filter(function (d) { return d.status === 'ready' && d.kind !== 'image' && !d.noCloud && inIds.indexOf(d.id) < 0; }).slice(0, 60);
      setStatus('Проверка обозначений ' + missing.join(', ') + ' в других документах…');
      return Promise.all(others.map(function (d) { return RC.getSearcher(d.id).then(function (Sx) { return { doc: d, S: Sx }; }, function () { return { doc: d, S: null }; }); })).then(function (oa) {
        var cand = oa.filter(function (x) { return x.S; }).map(function (x) { x.n = missing.filter(function (k) { return has(x.S, k); }).length; return x; }).filter(function (x) { return x.n; });
        cand.sort(function (a, b) { return b.n - a.n; });
        var lines = [];
        if (cand.length && sc.labelled && S.settings.desigAdd !== false) {
          var add = cand.slice(0, 2), out = arr.concat(add);
          while (out.length > SENDDOCS) { var di = -1; for (var i = out.length - 1; i >= 0; i--) if (add.indexOf(out[i]) < 0 && !keys.some(function (k) { return has(out[i].S, k); })) { di = i; break; } if (di < 0) break; out.splice(di, 1); }
          out = out.slice(0, SENDDOCS);
          var addedNames = add.filter(function (x) { return out.indexOf(x) >= 0; }).map(function (x) { return '«' + x.doc.name + '»'; });
          if (addedNames.length) {
            notes.push('🔎 обозначени' + (missing.length > 1 ? 'й ' : 'я ') + missing.join(', ') + ' нет в документах беседы — к вопросу подключены: ' + addedNames.join(', '));
            RC.toast('🔎 ' + missing.join(', ') + ' нет в документах беседы — подключил ' + addedNames.join(', '), 5200);
            lines.push('Обозначени' + (missing.length > 1 ? 'й ' : 'я ') + missing.join(', ') + ' нет в документах, выбранных пользователем для беседы; приложение нашло ' + (missing.length > 1 ? 'их' : 'его') + ' и подключило документы ' + addedNames.join(', ') + '. Отвечай прежде всего по ним и прямо скажи пользователю, к какому станку относится ответ.');
          }
          arr = out;
        } else if (cand.length) {
          notes.push('🔎 ' + missing.join(', ') + ' нет в документе беседы, но есть в: ' + cand.slice(0, 3).map(function (x) { return '«' + x.doc.name + '»'; }).join(', '));
          RC.toast('🔎 ' + missing.join(', ') + ' есть в «' + cand[0].doc.name + '» — добавьте этот документ в беседу (📎)', 5200);
          lines.push('Обозначени' + (missing.length > 1 ? 'й ' : 'я ') + missing.join(', ') + ' в переданном документе НЕТ; на телефоне ' + (missing.length > 1 ? 'они есть' : 'оно есть') + ' в документах: ' + cand.slice(0, 3).map(function (x) { return '«' + x.doc.name + '»'; }).join(', ') + '. Не подменяй похожими обозначениями из переданного документа; скажи пользователю, какой документ добавить.');
        }
        var still = missing.filter(function (k) { return !arr.some(function (x) { return has(x.S, k); }); });
        if (still.length && !cand.length) {
          notes.push('🔎 обозначени' + (still.length > 1 ? 'й ' : 'я ') + still.join(', ') + ' нет ни в одном документе на телефоне');
          lines.push('Обозначени' + (still.length > 1 ? 'й ' : 'я ') + still.join(', ') + ' нет ни в одном документе на телефоне пользователя. НЕ подменяй ' + (still.length > 1 ? 'их' : 'его') + ' похожими обозначениями из других станков или шкафов (например, клеммник +PK-X5 одного шкафа — не X5 другого устройства); прямо скажи, что для точного ответа нужна схема станка, где есть ' + still.join(', ') + ', и отвечай только общими принципами с пометкой «условно».');
        }
        if (lines.length) desigNote = '\n\n[ПРОВЕРКА ОБОЗНАЧЕНИЙ — выполнена приложением по индексам документов]\n' + lines.join('\n');
        return arr;
      });
    }
    // 1.59.0: документов в беседе больше SENDDOCS — к этому вопросу берём самые подходящие (поиск по индексу на телефоне)
    function rankDocs(arr, q, msgs) {
      var prevIds = [];
      if (q.split(/\s+/).length < 5) for (var i = msgs.length - 2; i >= 0; i--) if (msgs[i].role === 'assistant' && !msgs[i].error) { prevIds = (msgs[i].docs || []).map(function (d) { return d.id; }).concat(msgs[i].docId ? [msgs[i].docId] : []); break; }
      var sc0 = arr.map(function (x, k) {
        var v = 0; try { var r = RC.Search.search(x.S, q, { limit: 4 }); v = r.results.slice(0, 4).reduce(function (a, it, j) { return a + (it.score || 0) / (j + 1); }, 0); } catch (e) { }
        if (prevIds.indexOf(x.doc.id) >= 0) v += 1e6;
        return { x: x, v: v, k: k };
      }).sort(function (a, b) { return b.v - a.v || a.k - b.k; });
      var out = sc0.slice(0, SENDDOCS).map(function (o) { return o.x; });
      notes.push('в беседе ' + arr.length + ' документов — к этому вопросу взяты ' + out.length + ' самых подходящих: ' + out.map(function (x) { return '«' + x.doc.name + '»'; }).join(', '));
      return out;
    }
    function modeSuffix() {
      return (sc.conv && sc.conv.engineer && RC.AIPlus ? RC.AIPlus.ENGINEER : '') + (sc.conv && sc.conv.weaver && RC.Weaver ? '\n\n' + RC.Weaver.RULES : '') + (fast ? '\n\nРЕЖИМ «БЫСТРО»: ответь кратко и по делу (до 6–8 предложений или короткий список): сначала ответ, затем ссылки на страницы; без вступлений и общих рассуждений.'
        : '\n\nРЕЖИМ «ТОЧНО»: отвечай подробно и проверяй себя: сверяй факты по всем переданным страницам, явно разделяй подтверждённое документом и предположения, указывай страницы-основания; если данных недостаточно — так и скажи.');
    }
    function gen(system, chat, prompt, imgs, citeObj) {
      system += modeSuffix();
      if (upics.length) {
        var pn = '[ФОТО ПОЛЬЗОВАТЕЛЯ] К вопросу приложено фото: ' + upics.length + ' шт. — это ПЕРВЫЕ ' + upics.length + ' изображения в запросе (снимки с телефона: экран терминала, шкаф, плата, станок). Сначала опиши, что на них видно (тексты, номера, обозначения), затем ответь по документам. Если на фото не удаётся что-то прочитать — так и скажи.\n\n';
        prompt = pn + prompt; if (citeObj) citeObj.prompt = pn + citeObj.prompt;
        imgs = upics.map(function (p) { return { b64: p.b64, note: 'фото пользователя' }; }).concat(imgs || []);
        notes.push('к вопросу приложено фото: ' + upics.length);
      }
      var gl = RC.Glossary.block(prompt + '\n' + q, false, sc.docs);
      if (gl) { prompt += gl; if (citeObj) citeObj.prompt += gl; notes.push('применён глоссарий: терминов в запросе — ' + (gl.split('\n').length - 2)); }
      var bsc = RC.Base && RC.Base.aiContext ? RC.Base.aiContext(q) : '';
      if (bsc) { prompt += bsc; if (citeObj) citeObj.prompt += bsc; notes.push('добавлены записи из «Базы»: ' + (bsc.match(/\n- /g) || []).length); }
      if (desigNote) { prompt += desigNote; if (citeObj) citeObj.prompt += desigNote; }
      var tgc = RC.TG && RC.TG.aiContext ? RC.TG.aiContext(q) : '';
      if (tgc) { prompt += tgc; if (citeObj) citeObj.prompt += tgc; notes.push('добавлены похожие случаи из Telegram-канала: ' + (tgc.match(/СЛУЧАЙ /g) || []).length); }
      var rf = RC.Where && RC.Where.refBlock ? RC.Where.refBlock(q) : '';
      if (rf) { prompt += rf; if (citeObj) citeObj.prompt += rf; notes.push('добавлена справка из встроенного справочника устройств/настроек станка'); }
      if (fb.multi) return multiGen(system, chat, prompt, imgs);
      if (fb.race) return raceGen(system, chat, prompt, imgs);
      system = RC.AI.withUserPrompt(system, prov);
      if (prov === 'manual') notes.push('ответ вставлен вручную из приложения «' + RC.AI.app(model).name + '» — приложение не может проверить его происхождение и полноту');
      if (upics.length && !RC.AI.supportsImages(prov, model)) RC.toast('⚠ «' + provName(prov) + '» / эта модель не принимает изображения — фото не будет учтено. Выберите ИИ со зрением (Gemini, Claude, GPT-4o…)', 5200);
      if (imgs.length && !RC.AI.supportsImages(prov, model)) { notes.push('«' + provName(prov) + '» / эта модель не принимает изображения — ответ построен по тексту (в т.ч. распознанному OCR)'); imgs = []; }
      function call(withImgs) {
        var m = chat.concat([{ role: 'user', text: citeObj ? citeObj.prompt : prompt, cite: citeObj ? citeObj.docs : null, images: withImgs ? imgs.map(function (i) { return i.b64; }) : [] }]);
        setStatus('Ожидание ответа ' + provName(prov) + '…');
        var h = RC.AI.generate({ provider: prov, model: model, key: key, system: system, messages: m, onRetry: onRetry }); busy.handle = h;
        return h.promise.then(function (r) { usedImgs = withImgs ? imgs.length : 0; return r; });
      }
      return call(imgs.length > 0).catch(function (e) {
        // цитаты API недоступны для этой модели/запроса — повторяем обычным способом (страницы текстом в запросе)
        if (!busy.cancelled && citeObj && (e.kind === 'bad' || e.kind === 'model')) {
          notes.push('цитаты API недоступны (' + String(e.message || '').slice(0, 70) + ') — запрос выполнен обычным способом');
          citeObj = null; return call(imgs.length > 0);
        }
        throw e;
      }).catch(function (e) {
        if (!busy.cancelled && imgs.length && (e.kind === 'vision' || e.kind === 'size')) {
          notes.push('изображения отклонены моделью — ответ построен только по тексту (в т.ч. распознанному OCR)');
          return call(false);
        }
        throw e;
      });
    }

    // «Совет ИИ»: вопрос уходит нескольким работающим ИИ одновременно, затем один из них объединяет ответы в итог
    // 1.49: «Гонка» — вопрос сразу 2–3 самым быстрым рабочим ИИ, берётся первый готовый ответ, остальные отменяются
    function raceGen(system, chat, prompt, imgs) {
      var rc = fb.race, pool = rc.cands.slice(), handles = [], done = false, errs = [], t0 = Date.now();
      busy.handle = { cancel: function () { handles.forEach(function (h) { try { h.cancel(); } catch (e) { } }); } };
      function next() { // следующий кандидат с согласием, по возможности другой сервис
        var used = {}; handles.forEach(function (h) { used[h.p] = 1; });
        var i = -1, k; for (k = 0; k < pool.length; k++) if (!used[pool[k].p] && !fb.dead[pool[k].p]) { i = k; break; }
        if (i < 0) for (k = 0; k < pool.length; k++) if (!fb.dead[pool[k].p]) { i = k; break; }
        if (i < 0) return Promise.resolve(null);
        var c = pool.splice(i, 1)[0];
        return RC.ensureConsent(c.p, consentWhat(sc)).then(function (ok) { if (!ok) { fb.dead[c.p] = 1; return next(); } return c; });
      }
      return new Promise(function (res, rej) {
        var live = 0, started = 0;
        function launch(c) {
          if (!c || done) return;
          started++; live++; if (fb.tried.indexOf(c.p + '|' + c.m) < 0) fb.tried.push(c.p + '|' + c.m);
          var useImgs = imgs.length && RC.AI.supportsImages(c.p, c.m);
          var m = chat.concat([{ role: 'user', text: prompt, images: useImgs ? imgs.map(function (i) { return i.b64; }) : [] }]);
          var h = RC.AI.generate({ provider: c.p, model: c.m, key: RC.getKey(c.p), system: RC.AI.withUserPrompt(system, c.p), messages: m }); h.p = c.p; handles.push(h);
          h.promise.then(function (r) {
            live--; if (done) return;
            if (!r || !String(r.text || '').trim()) { errs.push(label(c.p, c.m) + ' — пустой ответ'); return refill(); }
            done = true; usedImgs = useImgs ? imgs.length : 0;
            handles.forEach(function (o) { if (o !== h) { try { o.cancel(); } catch (e) { } } });
            notes.push('🏁 гонка: первым ответил «' + label(c.p, c.m) + '» за ' + ((Date.now() - t0) / 1000).toFixed(1) + ' с; участвовали: ' + handles.map(function (o) { return provName(o.p); }).join(', ') + (errs.length ? '; не ответили: ' + errs.join('; ') : ''));
            res({ text: r.text, provider: c.p, model: c.m, cites: r.cites });
          }, function (e) {
            live--; if (done) return;
            if (busy && busy.cancelled) { done = true; return rej(new Error('cancelled')); }
            if (e && (e.kind === 'billing' || e.kind === 'auth')) fb.dead[c.p] = 1;
            errs.push(label(c.p, c.m) + ' — ' + String(e && e.message || 'ошибка').slice(0, 80));
            refill(e);
          });
        }
        function refill(e) {
          if (done) return;
          if (started >= MAXTRY) { if (!live) { done = true; rej(e || new Error('Ни один ИИ не ответил: ' + errs.join('; '))); } return; }
          next().then(function (c) { if (c) launch(c); else if (!live) { done = true; rej(e || new Error('Ни один ИИ не ответил: ' + errs.join('; '))); } });
        }
        setStatus('🏁 Гонка: спрашиваю сразу ' + rc.n + ' ИИ…');
        (function start(k) { if (k <= 0) return; next().then(function (c) { if (!c) { if (!started) { done = true; rej(new Error('Нет согласия на передачу данных ни одному ИИ.')); } return; } launch(c); start(k - 1); }); })(rc.n);
      });
    }
    function multiGen(system, chat, prompt, imgs) {
      var mc = fb.multi, picked = [], skipped = [], lastErr = null, pool = mc.cands.slice();
      var handles = []; busy.handle = { cancel: function () { handles.forEach(function (h) { try { h.cancel(); } catch (e) { } }); } };
      function pickNext() { // следующий кандидат с согласием на передачу данных; провайдеры по возможности разные
        var used = {}; picked.forEach(function (c) { used[c.p] = 1; });
        var i = -1, k;
        for (k = 0; k < pool.length; k++) if (!used[pool[k].p] && !fb.dead[pool[k].p]) { i = k; break; }
        if (i < 0) for (k = 0; k < pool.length; k++) if (!fb.dead[pool[k].p]) { i = k; break; }
        if (i < 0) return Promise.resolve(null);
        var c = pool.splice(i, 1)[0];
        return RC.ensureConsent(c.p, consentWhat(sc)).then(function (ok) { if (!ok) { fb.dead[c.p] = 1; skipped.push(provName(c.p) + ' — нет согласия'); return pickNext(); } return c; });
      }
      function pickAll(k) { return k <= 0 ? Promise.resolve() : pickNext().then(function (c) { if (!c) return; picked.push(c); return pickAll(k - 1); }); }
      function ask(c) {
        var useImgs = imgs.length && RC.AI.supportsImages(c.p, c.m);
        function call(withImgs) {
          var m = chat.concat([{ role: 'user', text: prompt, images: withImgs ? imgs.map(function (i) { return i.b64; }) : [] }]);
          var h = RC.AI.generate({ provider: c.p, model: c.m, key: RC.getKey(c.p), system: RC.AI.withUserPrompt(system, c.p), messages: m, onRetry: onRetry }); handles.push(h);
          return h.promise.then(function (r) { return { p: c.p, m: c.m, text: r.text, img: withImgs }; });
        }
        return call(!!useImgs).catch(function (e) {
          if (!busy.cancelled && useImgs && (e.kind === 'vision' || e.kind === 'size')) return call(false);
          throw e;
        }).catch(function (e) {
          if (busy.cancelled) throw new Error('cancelled');
          lastErr = e; skipped.push(label(c.p, c.m) + ' — ' + (e.message || 'ошибка').slice(0, 90));
          if (e.kind === 'billing' || e.kind === 'auth') fb.dead[c.p] = 1;
          if (FB_KINDS.indexOf(e.kind) < 0 || fb.tried.length >= MAXTRY + 2) return null;
          return pickNext().then(function (n) { if (!n) return null; fb.tried.push(n.p + '|' + n.m); return ask(n); }); // замена отказавшего ИИ следующим
        });
      }
      setStatus('Выбор ИИ для совета…');
      return pickAll(mc.n).then(function () {
        if (!picked.length) throw lastErr || new Error('Нет согласия на передачу данных ни одному ИИ.');
        picked.forEach(function (c) { if (fb.tried.indexOf(c.p + '|' + c.m) < 0) fb.tried.push(c.p + '|' + c.m); });
        setStatus('Спрашиваю одновременно: ' + picked.map(function (c) { return provName(c.p); }).join(', ') + '…');
        return Promise.all(picked.map(ask));
      }).then(function (res) {
        if (busy.cancelled) throw new Error('cancelled');
        var ok = res.filter(Boolean);
        if (!ok.length) throw lastErr || new Error('Ни один ИИ не ответил.');
        usedImgs = ok.some(function (r) { return r.img; }) ? imgs.length : 0;
        var parts = ok.map(function (r) { return { provider: r.p, model: r.m, text: r.text }; });
        if (skipped.length) notes.push('не ответили: ' + skipped.join('; '));
        if (ok.length === 1) { notes.push('совет: ответил только один ИИ — итог не составлялся'); return { text: ok[0].text, provider: ok[0].p, model: ok[0].m }; }
        var syn = ok[0]; // обобщает первый успешный ИИ (по порядку очереди); при отказе пробуем следующих
        var sp = 'ВОПРОС ПОЛЬЗОВАТЕЛЯ:\n' + q + '\n\nНиже ответы нескольких ИИ на этот вопрос по одним и тем же материалам документа.\n\n' +
          ok.map(function (r, i) { return '=== ОТВЕТ ' + (i + 1) + ' (' + provName(r.p) + ') ===\n' + r.text.slice(0, 9000); }).join('\n\n') +
          '\n\nЗАДАЧА: составь ИТОГОВЫЙ ответ на русском языке. Правила: (1) используй ТОЛЬКО то, что есть в ответах выше; ничего не добавляй от себя и не придумывай страницы, контакты, соединения; (2) сохрани ссылки на страницы («стр. N» / «[D1 стр. N]») как в исходных ответах; (3) сначала общий вывод, затем «Где ответы совпадают» и «Где расходятся» (если расходятся — покажи оба варианта и скажи, что нужно проверить по схеме); (4) отдельно отметь предположения и электробезопасность, если они упомянуты; (5) если ответы противоречат друг другу в фактах, не выбирай наугад.' + (fast ? ' Итог — краткий.' : '');
        function synth(i) {
          var c = ok[i]; if (!c) return Promise.resolve(null);
          setStatus('Составляю итог (' + provName(c.p) + ')…');
          var h = RC.AI.generate({ provider: c.p, model: c.m, key: RC.getKey(c.p), system: 'Ты редактор-аналитик: объединяешь ответы нескольких ИИ в один итоговый, ничего не выдумывая. Отвечай только по-русски.', messages: [{ role: 'user', text: sp, images: [] }] });
          handles.push(h);
          return h.promise.then(function (r) { return { text: r.text, c: c }; }).catch(function (e) { if (busy.cancelled) throw new Error('cancelled'); return synth(i + 1); });
        }
        return synth(0).then(function (sr) {
          if (!sr) { // итог не удался — показываем сами ответы
            notes.push('итог составить не удалось — ниже ответы отдельных ИИ');
            return { text: '**Итог не составлен.** Ответы отдельных ИИ:\n\n' + ok.map(function (r, i) { return '### ' + provName(r.p) + ' · ' + r.m + '\n\n' + r.text; }).join('\n\n'), provider: syn.p, model: syn.m, parts: parts };
          }
          notes.push('итог по ответам ' + ok.length + ' ИИ составил ' + provName(sr.c.p));
          return { text: sr.text, provider: sr.c.p, model: sr.c.m, parts: parts };
        });
      });
    }

    // Режим агента: ИИ сам ищет и читает страницы инструментами (RC.Agent); читать может только текст индекса на устройстве
    function runAgent(arr, history, chat) {
      var labelled = sc.labelled, maxSteps = fast ? 6 : 10, maxCalls = fast ? 8 : 16, budget = Math.min(fast ? 30000 : 80000, capNow());
      var info = arr.map(function (x, i) { return 'D' + (i + 1) + ' = «' + x.doc.name + '»' + (x.doc.kind === 'image' ? ' (изображение, только распознанный OCR-текст)' : ' (PDF, страниц: ' + x.S.index.pages.length + ')'); }).join('; ');
      var prompt = 'Вопрос пользователя: ' + q + RC.Glossary.block(q, true, sc.docs) + '\n\nДокументов в области поиска: ' + arr.length + '. ' + info + '.' + (arr.length === 1 ? ' Документ один — параметр doc можно не указывать.' : '') + '\nСтраницы в запрос не приложены: найди нужные страницы инструментами, прочитай их и ответь по правилам.';
      if (S.settings.useImages) notes.push('изображения страниц в режиме агента не передаются — ответ построен по тексту страниц');
      var system = RC.AI.withUserPrompt(RC.Profiles.systemFor(sc.docs, labelled) + modeSuffix() + '\n\n' + RC.Agent.SYSTEM_ADD, prov);
      setStatus('Агент приступает к поиску…');
      return RC.Agent.run({ prov: prov, model: model, key: key, system: system, chat: chat.concat([{ role: 'user', text: prompt }]), arr: arr, labelled: labelled, budget: budget, maxSteps: maxSteps, maxCalls: maxCalls, busy: busy, setStatus: setStatus, onRetry: onRetry }).then(function (r) {
        var num = function (a, b) { return a - b; };
        if (labelled) {
          var sb = {}; arr.forEach(function (x) { sb[x.doc.id] = (r.read[x.doc.id] || []).slice().sort(num); });
          meta = { hl: r.terms, docs: arr.map(function (x, i) { return { label: 'D' + (i + 1), id: x.doc.id, name: x.doc.name, kind: x.doc.kind }; }), sentBy: sb };
        } else meta = { hl: r.terms, sent: (r.read[arr[0].doc.id] || []).slice().sort(num) };
        usedImgs = 0;
        var text = r.text;
        if (!r.readN) { text = '⚠ **Агент не открыл ни одной страницы документа — ответ не опирается на схему.**\n\n' + text; }
        notes.push('режим агента: запросов к ИИ — ' + r.requests + ', вызовов инструментов — ' + r.calls + ', страниц прочитано — ' + r.readN);
        return { text: text, steps: r.steps, bm: r.bm, agent: { req: r.requests, calls: r.calls, read: r.readN, inT: r.usage.inT, outT: r.usage.outT, cached: r.usage.cached } };
      }, function (e) {
        if (e && e.agentUnsupported && !busy.cancelled) {
          notes.push('сервис не принял вызов инструментов (' + String(e.message || '').slice(0, 70) + ') — режим агента не использован, запрос выполнен обычным способом');
          return labelled ? runLabelled(arr, history, chat) : runSingle(arr[0], history, chat);
        }
        throw e;
      });
    }

    // Один PDF: прежний режим со ссылками «стр. N», планировщик страниц
    function runSingle(x, history, chat) {
      var doc = x.doc, Sx = x.S;
      var planP = Promise.resolve(null);
      if (S.settings.planner && prov !== 'manual' && !fast && !fb.multi && !RC.AI.FREE.some(function (f) { return f.id === prov; }) && RC.AI.canPlan(Sx.index)) { // на бесплатных уровнях лишний запрос планировщика не тратится
        setStatus('ИИ выбирает страницы по оглавлению…');
        var ph = RC.AI.plan({ provider: prov, model: model, key: key, index: Sx.index, question: q, history: history });
        busy.handle = ph;
        planP = ph.promise.catch(function (e) { if (busy.cancelled || e.kind === 'billing' || e.kind === 'auth') throw e; notes.push('планировщик страниц недоступен: ' + (e.message || '').slice(0, 80)); return null; });
      }
      return planP.then(function (plan) {
        if (busy.cancelled) throw new Error('cancelled');
        setStatus('Отбор страниц…');
        var wv = sc.conv && sc.conv.weaver && RC.Weaver;
        var rt = RC.Search.retrieve(Sx, q, history, { maxPages: pagesMax, maxChars: charsMax, extraWords: (plan ? plan.keywords.join(' ') : '') + (wv ? ' ' + RC.Weaver.keywords(q) : '') });
        var order = (plan ? plan.pages : []).concat(wv ? RC.Weaver.pagesFor(Sx, q, Math.min(4, pagesMax)) : []).concat(rt.pages);
        if (q.split(/\s+/).length < 6) { for (var i = msgs.length - 2; i >= 0; i--) if (msgs[i].role === 'assistant' && !msgs[i].error) { order = order.concat((msgs[i].sent || []).filter(function (p) { return RC.extractPages(msgs[i].text).indexOf(p) >= 0; }).slice(0, 3)); break; } }
        var sent = fitPages(Sx, order, charsMax, pagesMax + 3);
        if (!sent.length) throw new Error('Не удалось подобрать страницы для ответа. Уточните вопрос.');
        meta = { hl: rt.terms, sent: sent };
        var imgP = Promise.resolve([]);
        if ((S.settings.useImages || prov === 'manual') && !fast) {
          setStatus('Подготовка изображений страниц…');
          imgP = Promise.all(sent.slice(0, 2).map(function (p) { return RC.Pdf.renderJpeg(doc.id, p, 1700, 0.8).then(function (b) { return { b64: b }; }).catch(function () { return null; }); })).then(function (a) { return a.filter(Boolean); });
        }
        return imgP.then(function (imgs) {
          var bm = { doc: doc, S: Sx, question: q, pages: sent, devices: rt.devices };
          var ct = prov === 'claude' && S.settings.claudeCite !== false && !fb.multi ? { docs: RC.AI.citeDocs({ doc: doc, S: Sx, pages: sent }), prompt: RC.AI.buildUserMessage(Object.assign({ cite: true }, bm)) } : null;
          return gen(RC.Profiles.systemFor(sc.docs, false), chat, RC.AI.buildUserMessage(bm), imgs, ct);
        });
      });
    }

    // Несколько документов и/или изображения: метки D1…Dn, ссылки [D1 стр. N]
    function runLabelled(arr, history, chat) {
      var n = arr.length, nPdf = arr.filter(function (x) { return x.doc.kind !== 'image'; }).length || 1;
      var totalPages = Math.round(pagesMax * (nPdf > 1 ? 1.5 : 1)), perDoc = Math.max(3, Math.ceil(totalPages / nPdf)), perChars = Math.max(8000, Math.floor(charsMax / n));
      setStatus('Отбор страниц по ' + n + ' документам…');
      var docs = [], sentBy = {}, hl = [], labels = [];
      // Обозначения, распознанные на изображениях (K36, S50, -X100F…), добавляются к поиску страниц в PDF — так фото/скриншот связывается со схемой
      var desig = [], seenD = {};
      arr.forEach(function (x) {
        if (x.doc.kind !== 'image') return;
        (x.S.index.pages[0].text.match(/[-+=]?\b[A-Z]{1,3}\d{2,4}[A-Z]?\b/g) || []).forEach(function (t) { var k = t.replace(/^[-+=]/, ''); if (!seenD[k] && desig.length < 8) { seenD[k] = 1; desig.push(k); } });
      });
      var qr = desig.length ? q + ' ' + desig.join(' ') : q;
      if (desig.length && arr.some(function (x) { return x.doc.kind !== 'image'; })) notes.push('при отборе страниц учтены обозначения с изображений: ' + desig.join(', '));
      arr.forEach(function (x, i) {
        var label = 'D' + (i + 1), Sx = x.S, pages, devices = [];
        if (x.doc.kind === 'image') pages = [1];
        else {
          var wv = sc.conv && sc.conv.weaver && RC.Weaver;
          var rt = RC.Search.retrieve(Sx, qr, history, { maxPages: perDoc, maxChars: perChars, extraWords: wv ? RC.Weaver.keywords(q) : '' });
          pages = fitPages(Sx, (wv ? RC.Weaver.pagesFor(Sx, q, Math.min(3, perDoc)) : []).concat(rt.pages), perChars, perDoc + 1); devices = rt.devices; hl = hl.concat(rt.terms);
          if (!pages.length) pages = [1];
        }
        sentBy[x.doc.id] = pages; labels.push({ label: label, id: x.doc.id, name: x.doc.name, kind: x.doc.kind });
        docs.push({ label: label, doc: x.doc, S: Sx, pages: pages, devices: devices });
      });
      meta = { hl: hl, docs: labels, sentBy: sentBy };
      if (S.settings.planner && n > 1) notes.push('предварительный выбор страниц ИИ в режиме нескольких документов не используется');
      // изображения: все приложенные файлы-изображения (до 6) + при включённой опции главная страница каждого PDF (до 4)
      setStatus('Подготовка изображений…');
      var jobs = [];
      docs.forEach(function (d) {
        if (d.doc.kind === 'image' && jobs.length < 6) jobs.push({ label: d.label, id: d.doc.id, page: 1, note: d.label + ' — изображение «' + d.doc.name + '»' });
      });
      if ((S.settings.useImages || prov === 'manual') && !fast) docs.forEach(function (d) {
        if (d.doc.kind !== 'image' && jobs.length < 10 && jobs.filter(function (j) { return j.page !== 1 || j.id !== d.doc.id; }).length < 4) jobs.push({ label: d.label, id: d.doc.id, page: d.pages[0], note: d.label + ' — страница ' + d.pages[0] + ' документа «' + d.doc.name + '»' });
      });
      return Promise.all(jobs.map(function (j) {
        return RC.Pdf.renderJpeg(j.id, j.page, 1600, 0.85).then(function (b) { return { b64: b, note: j.note }; }).catch(function () { notes.push('не удалось подготовить ' + j.label); return null; });
      })).then(function (a) {
        var imgs = a.filter(Boolean);
        if (busy.cancelled) throw new Error('cancelled');
        var prompt = RC.AI.buildMultiMessage({ question: q, docs: docs, images: imgs });
        var ctm = prov === 'claude' && S.settings.claudeCite !== false && !fb.multi ? { docs: RC.AI.citeDocs({ docs: docs }), prompt: RC.AI.buildMultiMessage({ question: q, docs: docs, images: imgs, cite: true }) } : null;
        return gen(RC.Profiles.systemFor(sc.docs, true), chat, prompt, imgs, ctm);
      });
    }
  }
  /* ---------- Режим «Через приложения ИИ»: запрос → приложение ИИ → ответ вставляется обратно ---------- */
  var pendingX = null; // ожидающий ответ запрос {fill(text, auto), focus()}
  // 1.61.0: короткая инструкция для проекта Claude «Вопросы по ткацким» (файлы знаний уже лежат в проекте)
  var PROJ_RULES = 'Вопрос из приложения «Электросхема RCi02 — ИИ-помощник» (электрик NIG, Навои; ткацкие станки Van de Wiele: CRT, CRP, CRX82, RCi02, RCE2+). ' +
    'Отвечай только по-русски. Сначала ищи ответ в файлах проекта «Вопросы по ткацким» (схемы, коды ошибок, сигналы, журнал неполадок бригады), при необходимости — в интернете. ' +
    'Ссылайся на файл и страницу/лист (страница = номер страницы PDF, лист = печатный номер =NN/M). Не выдумывай обозначения, значения и коды; то, что следует из опыта, помечай «(условно)». ' +
    'Для неисправностей: суть → как устроено (обозначения, листы) → диагностика по шагам с ожидаемыми значениями → вероятные причины → безопасность (LOTO).';
  RC.manualExchange = function (o) {
    var last = o.messages[o.messages.length - 1], hist = o.messages.slice(0, -1);
    var mc = RC.manualCtx || null; RC.manualCtx = null;
    var pics = ((last && last.images) || []).slice(0, 8), picsAll = ((last && last.images) || []).length;
    var userPics = mc ? pics.slice(0, Math.min(mc.nPics || 0, pics.length)) : [];
    var appDef = RC.AI.app(o.model), isClaude = appDef.id === 'claude';
    var st = S.settings, fmt = st.manualFmt || (mc ? 'proj' : 'full');
    if (!mc && fmt !== 'full') fmt = 'full';
    function picsFor() { return fmt === 'full' ? pics : userPics; }
    function build(withHist, withPics) {
      var t;
      if (fmt === 'q') t = mc.q + (withPics && userPics.length ? '\n\n(К вопросу приложено фото: ' + userPics.length + ')' : '');
      else if (fmt === 'proj') {
        // 1.63.1: в проект — ровно текст из поля ввода (инструкция и файлы уже в проекте «Вопросы по ткацким»)
        t = mc.q + (withPics && userPics.length ? '\n\n(К вопросу приложено фото: ' + userPics.length + ' — сначала опиши, что на нём.)' : '');
      } else {
        t = '[ИНСТРУКЦИЯ ДЛЯ ИИ]\n' + (o.system || '') + '\n\n';
        if (withHist && hist.length) t += '[ПРЕДЫДУЩИЕ РЕПЛИКИ БЕСЕДЫ]\n' + hist.map(function (m) { return (m.role === 'assistant' ? 'Ассистент: ' : 'Пользователь: ') + m.text; }).join('\n\n') + '\n\n';
        t += '[ЗАПРОС]\n' + (last ? last.text : '');
        if (picsAll && !withPics) t += '\n\n[ПРИМЕЧАНИЕ: изображения страниц к этому сообщению НЕ приложены — отвечайте только по тексту выше и прямо скажите, если по тексту ответить нельзя.]';
        else if (picsAll > pics.length && withPics) t += '\n\n[ПРИМЕЧАНИЕ: приложены только первые ' + pics.length + ' из ' + picsAll + ' изображений.]';
      }
      return t;
    }
    var cancelled = false, rejectFn = null, sentText = null;
    var projUrl = String(st.claudeProjectUrl || '').trim();
    var promise = new Promise(function (res, rej) {
      rejectFn = rej;
      var fmts = mc ? [['proj', 'Для проекта «Вопросы по ткацким»', 'ровно текст из поля ввода (+ пометка о фото); инструкция и данные — в проекте Claude'], ['q', 'Только вопрос', 'ровно то, что вы написали'], ['full', 'Полный', 'инструкция + найденные страницы документов (длинно)']] : [];
      var b = RC.modal('<h3 style="margin:0 0 6px">Запрос для «' + RC.esc(appDef.name) + '»</h3>' +
        '<div class="small muted" style="margin:0 0 6px">Запрос сразу копируется в буфер обмена' + (st.manualAutoSend !== false ? (isClaude && st.claudeTarget !== 'chat' ? ' и открывается проект «Вопросы по ткацким» — вставьте запрос в поле сообщения (долгое нажатие → «Вставить»)' : ' и передаётся в ' + RC.esc(appDef.name) + (isClaude ? ' (текст вставится в новый чат сам)' : '')) : '') + '. Там отправьте его, скопируйте ответ и вернитесь — ответ подхватится из буфера.</div>' +
        (fmts.length ? '<div class="small" id="mx-fmt" style="margin:0 0 6px">' + fmts.map(function (f) { return '<label class="row" style="align-items:flex-start;margin:2px 0"><input type="radio" name="mxf" value="' + f[0] + '"' + (fmt === f[0] ? ' checked' : '') + '> <span><b>' + f[1] + '</b> <span class="muted">— ' + f[2] + '</span></span></label>'; }).join('') + '</div>' : '') +
        (isClaude ? '<div class="small" id="mx-tgt" style="margin:0 0 6px"><b>Куда отправить в Claude:</b>' +
          '<label class="row" style="margin:2px 0"><input type="radio" name="mxt" value="proj"' + (st.claudeTarget !== 'chat' ? ' checked' : '') + '> <span>📁 В проект «Вопросы по ткацким» <span class="muted">— с файлами проекта; запрос вставить из буфера</span></span></label>' +
          '<label class="row" style="margin:2px 0"><input type="radio" name="mxt" value="chat"' + (st.claudeTarget === 'chat' ? ' checked' : '') + '> <span>💬 В новый чат <span class="muted">— текст вставится сам, но без файлов проекта</span></span></label></div>' +
          '<div id="mx-plink" class="card" style="display:none;padding:8px;margin:0 0 6px"><b class="small">Ссылка на проект «Вопросы по ткацким»</b>' +
          '<div class="small muted" style="margin:4px 0">Один раз: откройте проект в браузере на claude.ai (Проекты → «Вопросы по ткацким») и скопируйте адрес страницы — он вида <b>https://claude.ai/project/…</b>. В приложении Claude: проект → ⋯ / «Поделиться» → «Копировать ссылку», если такой пункт есть.</div>' +
          '<div class="row" style="gap:6px"><input id="mx-plin" placeholder="https://claude.ai/project/…" style="flex:1"><button id="mx-plpaste" class="small">📋</button><button id="mx-plsave" class="small pri">Сохранить</button></div></div>' : '') +
        (isClaude ? '<div id="mx-a11y" class="warnbox small" style="display:none;margin:0 0 6px"><b>Автовставка выключена.</b> Чтобы вопрос сам появлялся в поле сообщения Claude, один раз включите службу «RCi02: вопрос → Claude» в «Спецвозможностях» телефона. <div class="row wrap" style="margin-top:6px;gap:6px"><button class="small pri" id="mx-a11yon">⚙ Как включить</button></div><div data-cpbox="mx-cp" style="display:none;margin-top:6px"></div></div>' : '') +
        (isClaude ? '<div id="mx-rep" class="card small" style="display:none;padding:6px 8px;margin:0 0 6px"></div>' : '') +
        '<label class="row small" id="mx-histrow"><input type="checkbox" id="mx-hist"' + (st.manualHist ? ' checked' : '') + '> <span>Добавить историю беседы (обычно не нужно — отправляется только текущий вопрос)</span></label>' +
        '<label class="row small" id="mx-picsrow"><input type="checkbox" id="mx-pics" checked> <span id="mx-picsl"></span></label>' +
        '<div class="small muted" id="mx-len" style="margin:4px 0"></div>' +
        '<div class="row wrap"><button class="pri" id="mx-send">Отправить в ' + RC.esc(appDef.name) + ' ↗</button><button id="mx-copy">Копировать</button>' +
        (isClaude ? '<button id="mx-proj">📁 В проект «Вопросы по ткацким»</button>' : '') + '</div>' +
        '<label class="f">Ответ ИИ</label><textarea id="mx-ans" rows="5" placeholder="Сюда попадёт скопированный ответ"></textarea>' +
        '<div class="row wrap" style="margin-top:8px"><button id="mx-paste">📋 Вставить ответ из буфера</button><span class="sp"></span><button id="mx-no">Отмена</button><button class="pri" id="mx-ok">Готово</button></div>');
      document.getElementById('modal').setAttribute('data-sticky', '1');
      function usePics() { var c = b.querySelector('#mx-pics'); return !!(c && c.checked && picsFor().length); }
      function text() { return build(fmt === 'full' && b.querySelector('#mx-hist').checked, usePics()); }
      function upd() {
        var n = text().length, pf = picsFor();
        b.querySelector('#mx-histrow').style.display = fmt === 'full' && hist.length ? '' : 'none';
        b.querySelector('#mx-picsrow').style.display = pf.length ? '' : 'none';
        b.querySelector('#mx-picsl').textContent = fmt === 'full' ? 'Приложить картинки (' + pf.length + (picsAll > pf.length ? ' из ' + picsAll : '') + ': фото и страницы)' : 'Приложить ваше фото (' + pf.length + ')';
        b.querySelector('#mx-len').innerHTML = 'Размер запроса: ' + n + ' символов.' + (usePics() ? ' Картинки передаются только кнопкой «Отправить».' : '') + (n > 30000 ? ' <b>Длинный запрос</b>: бесплатные версии ИИ могут его не принять — выберите «Для проекта» или «Только вопрос».' : '');
      }
      function copyNow(quiet) { var t = text(); return RC.native.copy(t).then(function () { if (!quiet) RC.toast('Запрос скопирован в буфер (' + t.length + ' симв.)', 2600); }, function () { RC.toast('Не удалось скопировать'); }); }
      [].forEach.call(b.querySelectorAll('input[name=mxf]'), function (r) { r.onchange = function () { fmt = r.value; st.manualFmt = fmt; RC.saveSettings(); upd(); copyNow(true); }; });
      b.querySelector('#mx-hist').onchange = function () { st.manualHist = this.checked; RC.saveSettings(); upd(); copyNow(true); };
      b.querySelector('#mx-pics').onchange = upd; upd();
      b.querySelector('#mx-copy').onclick = function () { copyNow(false); };
      if (b.querySelector('#mx-a11yon')) b.querySelector('#mx-a11yon').onclick = function () { var bx = b.querySelector('[data-cpbox]'); bx.style.display = ''; bx.innerHTML = RC.ClaudePaste.html('mx-cp'); RC.ClaudePaste.wire(bx, 'mx-cp'); };
      if (isClaude && st.claudeTarget !== 'chat' && st.claudeAutoPaste !== false && RC.native.pasteState && RC.native.pasteState() && !RC.ClaudePaste.on()) { var a0 = b.querySelector('#mx-a11y'); if (a0) a0.style.display = ''; }
      function watchReport() {
        var bx = b.querySelector('#mx-rep'); if (!bx) return;
        function upd() { var ps = RC.native.pasteState && RC.native.pasteState(); if (!ps || !document.body.contains(bx)) return; bx.style.display = ''; bx.innerHTML = '<b>Автовставка:</b> ' + (ps.done && Date.now() - ps.done < 300000 ? '✅ вопрос вставлен. ' : ps.pending ? '⏳ ещё ждёт экран проекта. ' : '') + '<div class="small muted" style="white-space:pre-wrap;margin-top:2px">' + RC.esc(ps.report || '') + '</div>'; }
        document.addEventListener('visibilitychange', function f() { if (!document.body.contains(bx)) { document.removeEventListener('visibilitychange', f); return; } if (document.visibilityState === 'visible') upd(); });
      }
      function showLink() { var pl = b.querySelector('#mx-plink'); if (!pl) return; pl.style.display = ''; var i = b.querySelector('#mx-plin'); if (i) { i.value = projUrl; i.focus(); } RC.toast('Укажите один раз ссылку на проект — запрос уже в буфере', 3500); }
      // 1.62.1: любая ссылка проекта claude.ai — обычная (/project/<uuid>) или нового вида (/code/project/chan_…)
      var PRE = /https:\/\/claude\.ai\/(?:[a-z]+\/)?project\/[A-Za-z0-9_-]+/;
      function okUrl(v) { return /^https:\/\/claude\.ai\/(?:[a-z]+\/)?project\/[A-Za-z0-9_-]{8,}/.test(v); }
      [].forEach.call(b.querySelectorAll('input[name=mxt]'), function (r) { r.onchange = function () { st.claudeTarget = r.value; RC.saveSettings(); if (r.value === 'proj' && !projUrl) showLink(); }; });
      if (b.querySelector('#mx-plsave')) {
        b.querySelector('#mx-plpaste').onclick = function () { RC.native.pasteText().then(function (t) { var m = String(t || '').match(PRE); b.querySelector('#mx-plin').value = m ? m[0] : String(t || '').trim(); }); };
        b.querySelector('#mx-plsave').onclick = function () {
          var v = b.querySelector('#mx-plin').value.trim(), m = v.match(PRE); v = m ? m[0] : v;
          if (!okUrl(v)) { RC.toast('Нужна ссылка вида https://claude.ai/project/…', 3500); return; }
          projUrl = st.claudeProjectUrl = v; st.claudeTarget = 'proj'; RC.saveSettings(); b.querySelector('#mx-plink').style.display = 'none';
          RC.toast('Ссылка на проект сохранена — теперь вопросы будут уходить в «Вопросы по ткацким»', 3500);
          b.querySelector('#mx-proj').click();
        };
      }
      if (b.querySelector('#mx-proj')) b.querySelector('#mx-proj').onclick = function () {
        copyNow(true).then(function () {
          sentText = text();
          var pname = String(st.claudeProjName || 'Вопросы по ткацким').trim() || 'Вопросы по ткацким';
          var armed = st.claudeAutoPaste !== false && RC.native.pasteArm(sentText, pname), ps = armed ? RC.native.pasteState() : null, svc = !!(ps && ps.enabled);
          if (armed && !svc) { var ab = b.querySelector('#mx-a11y'); if (ab) ab.style.display = ''; }
          // со службой: открыть Claude и дать службе саму перейти «Проекты → Вопросы по ткацким» (ссылка вида /code/… может открыть не тот раздел)
          var how = st.claudeOpen || 'auto', opened = false;
          if (how === 'url' || (how === 'auto' && !svc)) { if (!projUrl) { showLink(); return; } opened = RC.native.openUrl(projUrl); }
          else opened = RC.native.launchApp('com.anthropic.claude') || (projUrl && RC.native.openUrl(projUrl));
          if (!opened) RC.toast('Не удалось открыть Claude — вопрос в буфере', 3500);
          else RC.toast(svc ? 'Открываю Claude → «' + pname + '». Вопрос вставится в поле сообщения сам — останется нажать «Отправить»' : 'Открываю проект. Вопрос в буфере — вставьте его долгим нажатием (или включите автовставку)', 5000);
          watchReport();
        });
      };
      b.querySelector('#mx-send').onclick = function () {
        var t = text(); sentText = t;
        RC.native.copy(t).catch(function () { }); // копия в буфер всегда — на случай, если приложение не примет текст
        if (t.length > 120000) { RC.toast('Запрос слишком длинный для передачи — он скопирован: откройте ' + appDef.name + ' и вставьте вручную', 5000); RC.native.shareToApp(appDef.pkg, ''); return; }
        var r;
        if (usePics()) {
          r = RC.native.shareToAppImages(appDef.pkg, t, picsFor());
          if (r.indexOf('fail') === 0) { RC.toast('Не удалось передать картинки (' + r.replace(/^fail:?/, '') + ') — передаю только текст.', 5200); sentText = t = build(fmt === 'full' && b.querySelector('#mx-hist').checked, false); RC.native.copy(t).catch(function () { }); r = RC.native.shareToApp(appDef.pkg, t); }
        } else r = RC.native.shareToApp(appDef.pkg, t);
        if (r === 'app') RC.toast('Запрос передан в ' + appDef.name + '. Если поле пустое — вставьте из буфера.', 4200);
        else if (r === 'chooser') RC.toast('Приложение ' + appDef.name + ' не найдено — выберите ИИ-приложение в списке', 4200);
        else if (!RC.native.openUrl(appDef.url)) RC.toast('Не удалось передать запрос. Он скопирован — вставьте вручную.', 4500);
      };
      // сразу: копия в буфер и (по настройке) передача в приложение ИИ
      copyNow(true).then(function () {
        var toProj = isClaude && st.claudeTarget !== 'chat'; // 1.62.0: по умолчанию — в проект «Вопросы по ткацким» (без ссылки — попросит её один раз)
        if (st.manualAutoSend !== false && document.getElementById('mx-send')) setTimeout(function () { var sb = document.getElementById(toProj ? 'mx-proj' : 'mx-send'); if (sb) sb.click(); }, 250);
        else RC.toast('Запрос скопирован в буфер', 2200);
      });
      b.querySelector('#mx-paste').onclick = function () { RC.native.pasteText().then(function (t) { if (!t.trim()) { RC.toast('Буфер обмена пуст — скопируйте ответ в приложении ИИ'); return; } b.querySelector('#mx-ans').value = t; RC.toast('Ответ вставлен (' + t.length + ' символов)', 2400); }); };
      function fill(t, auto) {
        t = String(t || '').trim(); if (!t || (sentText && t === sentText.trim())) return false;
        b.querySelector('#mx-ans').value = t;
        if (auto) { b.querySelector('#mx-ok').click(); return true; }
        var ok = b.querySelector('#mx-ok'); ok.style.outline = '3px solid var(--ok, #2a9)'; RC.toast('Ответ найден в буфере (' + t.length + ' симв.) — проверьте и нажмите «Готово»', 4200);
        return true;
      }
      // вернулись из приложения ИИ: если после отправки в буфере появился новый текст — это, скорее всего, ответ
      function focus() {
        if (!sentText || b.querySelector('#mx-ans').value.trim()) return;
        setTimeout(function () { RC.native.pasteText().then(function (t) { if (document.getElementById('mx-ans')) fill(t, false); }); }, 350);
      }
      pendingX = { fill: fill, focus: focus };
      b.querySelector('#mx-no').onclick = function () { cancelled = true; pendingX = null; RC.closeModal(); rej(new Error('cancelled')); };
      b.querySelector('#mx-ok').onclick = function () {
        var a = b.querySelector('#mx-ans').value.trim();
        if (!a) { RC.toast('Вставьте ответ ИИ'); return; }
        pendingX = null; RC.closeModal(); res({ text: a, usage: null });
      };
    });
    return { promise: promise, cancel: function () { if (!cancelled && rejectFn) { cancelled = true; pendingX = null; try { RC.closeModal(); } catch (e) { } rejectFn(new Error('cancelled')); } } };
  };

  // текст, пришедший из другого приложения («Отправить» / меню выделения «RCi02»)
  RC.onShared = function () {
    var t = RC.native.takeShared(); if (!t || !t.trim()) return;
    if (RC.Pack && RC.Pack.looksLikePack(t)) { RC.Pack.fromText(t); return; }
    if (pendingX && pendingX.fill(t, true)) { RC.toast('Ответ из приложения ИИ принят', 2500); return; }
    var b = RC.modal('<h3 style="margin:0 0 6px">Получен текст из другого приложения</h3><div class="small muted" style="margin-bottom:6px">' + t.length + ' символов</div><div class="small" style="max-height:30vh;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid var(--line,#ccc);border-radius:8px;padding:8px">' + RC.esc(t.slice(0, 1500)) + (t.length > 1500 ? '…' : '') + '</div>' +
      '<div class="small muted" style="margin-top:6px">Нет запроса, ожидающего ответа. Можно вставить этот текст в поле вопроса чата.</div>' +
      '<div class="row wrap" style="margin-top:10px"><button id="sh-no">Закрыть</button><span class="sp"></span><button class="pri" id="sh-ok">В поле вопроса</button></div>');
    b.querySelector('#sh-no').onclick = RC.closeModal;
    b.querySelector('#sh-ok').onclick = function () { RC.closeModal(); draft = (draft ? draft + '\n' : '') + t; RC.go('chat'); };
  };
  RC.onFocus = function () { if (pendingX) pendingX.focus(); };

  RC.chatBusy = function () { return !!busy; };
})(window);
