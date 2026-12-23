/* Ядро приложения: состояние, диалоги, библиотека документов, индексация, открытие страниц */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };

  var DEFAULTS = {
    provider: 'gemini', model: { gemini: '', openai: '', claude: '' }, models: { gemini: [], openai: [], claude: [] },
    viewer: 'builtin', extPkg: 'com.flyersoft.moonreaderp', maxPages: 8, maxChars: 60000,
    useImages: false, planner: true, consent: false, activeDoc: null, tab: 'docs', folder: null, scope: [], scopeMode: null, prompts: {}, consentBy: {}, convId: null, orFree: false, fallback: { on: false, list: [] }, bgWork: true, bgNotify: true, autoResume: true, resumeLog: null, claudeCite: true, claudeAuto: true, agent: false, customBase: '', profiles: [], defaultProfile: 'rci02', glossary: [], prices: {}, priceCur: '$', limits: { day: 0, month: 0 }, verifyOn: true, machines: [], machine: null, templates: [], machineAll: false, machineAllConvs: false, annHide: false, mtrack: null
  };
  var S = RC.S = { settings: JSON.parse(JSON.stringify(DEFAULTS)), docs: [], searchers: {}, indexing: {}, tab: 'docs', msgs: {}, syncing: null };
  RC.$ = $;

  /* ---------- Интерфейс: тосты и диалоги ---------- */
  var toastT = null;
  RC.toast = function (t, ms) {
    var el = $('#toast'); el.textContent = t; el.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, ms || 2600);
  };
  RC.modal = function (html) {
    var m = $('#modal'); m.innerHTML = '<div class="box">' + html + '</div>'; m.hidden = false;
    m.onclick = function (e) { if (e.target === m && !m.getAttribute('data-sticky')) RC.closeModal(); };
    return m.firstChild;
  };
  RC.closeModal = function () { var m = $('#modal'); m.hidden = true; m.innerHTML = ''; m.removeAttribute('data-sticky'); };
  RC.modalOpen = function () { return !$('#modal').hidden; };
  RC.confirm = function (title, msg, ok, danger) {
    return new Promise(function (res) {
      var b = RC.modal('<h3>' + RC.esc(title) + '</h3><p>' + RC.esc(msg) + '</p><div class="row"><span class="sp"></span><button id="m-no">Отмена</button><button id="m-ok" class="' + (danger ? 'danger' : 'pri') + '">' + RC.esc(ok || 'OK') + '</button></div>');
      b.querySelector('#m-no').onclick = function () { RC.closeModal(); res(false); };
      b.querySelector('#m-ok').onclick = function () { RC.closeModal(); res(true); };
    });
  };
  RC.prompt = function (title, value, placeholder, multiline) {
    return new Promise(function (res) {
      var inp = multiline ? '<textarea id="m-in" rows="5" placeholder="' + RC.esc(placeholder || '') + '">' + RC.esc(value || '') + '</textarea>' : '<input id="m-in" type="text" value="' + RC.esc(value || '') + '" placeholder="' + RC.esc(placeholder || '') + '">';
      var b = RC.modal('<h3>' + RC.esc(title) + '</h3>' + inp + '<div class="row" style="margin-top:12px"><span class="sp"></span><button id="m-no">Отмена</button><button id="m-ok" class="pri">Сохранить</button></div>');
      var i = b.querySelector('#m-in'); setTimeout(function () { i.focus(); }, 50);
      b.querySelector('#m-no').onclick = function () { RC.closeModal(); res(null); };
      b.querySelector('#m-ok').onclick = function () { var v = i.value; RC.closeModal(); res(v); };
    });
  };
  RC.info = function (html) {
    return new Promise(function (res) {
      var b = RC.modal(html + '<div class="row" style="margin-top:12px"><span class="sp"></span><button class="pri" id="m-ok">Закрыть</button></div>');
      b.querySelector('#m-ok').onclick = function () { RC.closeModal(); res(); };
    });
  };

  /* ---------- Настройки ---------- */
  RC.saveSettings = function () { return RC.DB.kvSet('settings', S.settings); };
  RC.loadSettings = function () {
    return RC.DB.kvGet('settings', null).then(function (s) {
      if (s) { Object.keys(DEFAULTS).forEach(function (k) { if (s[k] !== undefined) S.settings[k] = s[k]; }); S.settings.model = Object.assign({ gemini: '', openai: '', claude: '' }, s.model || {}); S.settings.models = Object.assign({ gemini: [], openai: [], claude: [] }, s.models || {}); ['theme', 'pdfLinks', 'trPkg', 'chatZoom', 'customBase', 'bgWork', 'bgNotify', 'autoResume', 'resumeLog', 'claudeCite', 'claudeAuto', 'agent'].forEach(function (k) { if (s[k] !== undefined) S.settings[k] = s[k]; });
        // 1.31.0: сохраняются и настройки, которых нет в DEFAULTS (меню, «Случаи», «База», быстрые ответы, экспорт…) — раньше они сбрасывались после перезапуска
        Object.keys(s).forEach(function (k) { if (!(k in DEFAULTS) && s[k] !== undefined) S.settings[k] = s[k]; }); }
      // v1.3.1 и раньше по умолчанию стояло com.flyersoft.moonreader (бесплатная версия); у Moon+ Reader Pro пакет com.flyersoft.moonreaderp
      if (S.settings.extPkg === 'com.flyersoft.moonreader') S.settings.extPkg = 'com.flyersoft.moonreaderp';
    });
  };
  RC.getKey = function (prov) { return RC.native.secureGet('key_' + prov); };

  /* ---------- Документы ---------- */
  RC.getDoc = function (id) { for (var i = 0; i < S.docs.length; i++) if (S.docs[i].id === id) return S.docs[i]; return null; };
  RC.saveDoc = function (d) { return RC.DB.put('docs', d); };
  RC.activeDoc = function () { return RC.getDoc(S.settings.activeDoc) || S.docs.filter(function (d) { return d.status === 'ready'; })[0] || S.docs[0] || null; };
  RC.setActive = function (id) { S.settings.activeDoc = id; RC.saveSettings(); };
  RC.loadDocs = function () {
    return RC.DB.all('docs').then(function (arr) {
      arr.sort(function (a, b) { return a.addedAt - b.addedAt; });
      arr.forEach(function (d) {
        if (d.status === 'processing') d.status = 'none';
        if (!RC.native.docExists(d.id)) { d.status = 'error'; d.error = 'Файл документа не найден во внутреннем хранилище. Добавьте PDF заново.'; }
      });
      S.docs = arr;
    });
  };
  RC.statusInfo = function (d) {
    if (S.indexing[d.id]) return { t: 'Обработка', c: 'warn' };
    return { none: { t: 'Не обработан', c: '' }, ready: { t: 'Готов к поиску', c: 'ok' }, error: { t: 'Ошибка обработки', c: 'bad' }, processing: { t: 'Обработка', c: 'warn' } }[d.status] || { t: d.status, c: '' };
  };

  // правки текста страниц (doc.edits) накладываются поверх индекса при каждой загрузке — переиндексация их не теряет
  RC.applyEdits = function (ix, edits) {
    if (!ix || !ix.pages || !edits) return ix;
    Object.keys(edits).forEach(function (n) { var pg = ix.pages[+n - 1]; if (pg && typeof edits[n] === 'string') { pg.origText = pg.text; pg.text = edits[n]; pg.edited = true; } });
    return ix;
  };
  RC.loadIndex = function (id) { return RC.DB.get('index', id).then(function (ix) { var d = RC.getDoc(id); if (ix && d && d.edits) RC.applyEdits(ix, d.edits); return ix; }); };
  // Поисковый объект документа (кэш в памяти)
  RC.getSearcher = function (id) {
    if (S.searchers[id]) return Promise.resolve(S.searchers[id]);
    return RC.loadIndex(id).then(function (ix) {
      if (!ix || ix.version !== RC.Indexer.VERSION) return null;
      return (S.searchers[id] = RC.Search.build(ix));
    });
  };

  function makeDoc(f, src) {
    var base = (f.name || 'document').replace(/\.(pdf|jpe?g|png)$/i, '');
    return { id: f.id, name: base, file: f.name || ('document.' + f.ext), size: f.size || 0, kind: f.kind || 'pdf', ext: f.ext || 'pdf', pages: f.kind === 'image' ? 1 : 0, status: 'none', addedAt: Date.now(), lastPage: 1, src: src || null };
  }
  // Добавление одного или нескольких файлов (PDF, JPG, PNG) через системный выбор
  RC.addFiles = function (opts) {
    var onAdded = opts && typeof opts.onAdded === 'function' ? opts.onAdded : null;
    return RC.native.pickFiles().then(function (r) {
      if (!r) return;
      var docs = r.files.map(function (f) { var d = makeDoc(f, null); if (opts && opts.temp) d.temp = true; return d; });
      docs.forEach(function (d) { S.docs.push(d); });
      return Promise.all(docs.map(function (d) { return RC.saveDoc(d); })).then(function () {
        if (!S.settings.activeDoc && docs[0]) RC.setActive(docs[0].id);
        RC.refresh();
        if (docs.length) RC.toast((opts && opts.temp ? '⏳ временно — до следующего запуска. ' : '') + (docs.length === 1 ? 'Файл добавлен, начинаю обработку…' : 'Добавлено файлов: ' + docs.length + '. Обработка по очереди…'), 3600);
        if (onAdded && docs.length) { try { onAdded(docs); } catch (e) { } }
        docs.forEach(function (d) { RC.indexDoc(d.id); });
        if (r.errors.length) RC.info('<h3>Не все файлы добавлены</h3><p>' + r.errors.map(function (e) { return '<b>' + RC.esc(e.name || 'файл') + '</b>: ' + RC.esc(e.msg); }).join('</p><p>') + '</p>');
      });
    }).catch(function (e) { RC.toast('Не удалось добавить файлы: ' + (e && e.message || e), 4000); });
  };
  RC.addPdf = RC.addFiles;

  /* ---------- Папки-источники (1.37.0: несколько папок) ---------- */
  var FKINDS = { docs: ['📘', 'Инструкции и руководства'], schem: ['⚡', 'Электросхемы'], photo: ['📷', 'Фото и снимки'], data: ['🗂', 'Данные, таблицы, прочее'] };
  RC.FKINDS = FKINDS;
  RC.folders = function () {
    var st = S.settings;
    if (!Array.isArray(st.folders)) st.folders = [];
    if (st.folder && st.folder.uri) { if (!st.folders.some(function (f) { return f.uri === st.folder.uri; })) { st.folder.kind = st.folder.kind || 'docs'; st.folders.unshift(st.folder); } st.folder = null; RC.saveSettings(); }
    return st.folders;
  };
  RC.folderOf = function (uri) { return RC.folders().filter(function (f) { return f.uri === uri; })[0] || null; };
  RC.pickFolder = function (kind, opts) {
    opts = opts || {};
    function done(uri) { if (opts.onAdded) { var ds = S.docs.filter(function (d) { return d.src && d.src.folder === uri; }); if (ds.length) try { opts.onAdded(ds); } catch (e) { } } }
    return RC.native.pickFolder().then(function (f) {
      if (!f) return;
      var L = RC.folders(), ex = RC.folderOf(f.uri);
      if (ex) { RC.toast('Папка «' + f.name + '» уже подключена — проверяю её', 3000); return RC.syncFolder(true, f.uri).then(function () { done(f.uri); }); }
      L.push({ uri: f.uri, name: f.name, auto: !opts.temp, last: null, kind: kind || 'docs', added: Date.now(), temp: !!opts.temp });
      RC.saveSettings(); RC.refresh();
      if (opts.temp) RC.toast('⏳ Папка подключена временно — до следующего запуска программы', 3500);
      return RC.syncFolder(true, f.uri).then(function () { done(f.uri); });
    }).catch(function (e) { RC.toast('Папка не подключена: ' + (e && e.message || e), 4500); });
  };
  // выбор назначения → системный выбор папки
  RC.pickFolderDialog = function (opts) {
    if (!RC.native.available) { RC.toast('Подключение папок работает в приложении на телефоне', 3000); return; }
    var b = RC.modal('<h3 style="margin:0 0 6px">📁 Подключить папку</h3><div class="small muted" style="margin-bottom:8px">Что в ней лежит? (можно поменять потом). Затем выберите папку в системном окне и нажмите «Использовать эту папку» → «Разрешить».</div>' +
      Object.keys(FKINDS).map(function (k) { return '<button class="fpk" data-k="' + k + '"><span>' + FKINDS[k][0] + '</span>' + FKINDS[k][1] + '</button>'; }).join('') +
      '<div class="small muted" style="margin-top:8px">Подхватываются PDF, JPG, PNG, в том числе из подпапок. Переводы «… (RU).pdf» сразу появятся в «🗺 Карте станка».</div><div class="row" style="justify-content:flex-end;margin-top:8px"><button data-k="">Отмена</button></div>');
    b.onclick = function (e) { var t = e.target.closest('[data-k]'); if (!t) return; RC.closeModal(); var k = t.getAttribute('data-k'); if (k) RC.pickFolder(k, opts); };
  };
  RC.clearFolder = function (uri) {
    var L = RC.folders(), f = RC.folderOf(uri); if (!f) return;
    RC.native.releaseFolder(f.uri);
    S.settings.folders = L.filter(function (x) { return x.uri !== uri; });
    RC.saveSettings(); RC.refresh();
  };
  // проверить все папки по очереди (auto — только отмеченные «проверять при запуске»)
  RC.syncAll = function (manual) {
    var L = RC.folders().filter(function (f) { return manual || f.auto; });
    return L.reduce(function (p, f) { return p.then(function () { return RC.syncFolder(manual, f.uri); }); }, Promise.resolve());
  };

  // 1.51: «🧹 Очистить» — проверка, что файлы-источники ещё существуют; документы удалённых файлов, удалённых
  // подпапок и недоступных папок удаляются из программы (вместе с индексом, закладками, заметками и связями изучения)
  RC.cleanupScan = function () {
    var F = RC.folders(), res = { gone: [], lost: [], orphan: [], errs: [] }, uris = {};
    F.forEach(function (f) { uris[f.uri] = f; });
    S.docs.forEach(function (d) { if (d.src && d.src.folder && !uris[d.src.folder]) res.orphan.push(d); });
    return F.reduce(function (p, f) {
      return p.then(function () {
        var mine = S.docs.filter(function (d) { return d.src && d.src.folder === f.uri; });
        if (!mine.length) return;
        return RC.native.scanFolder(f.uri).then(function (list) {
          if (!list || !list.length) { res.errs.push(f.name + ': папка пуста или недоступна'); mine.forEach(function (d) { res.lost.push(d); }); return; }
          var seen = {}; list.forEach(function (e) { seen[e.key] = 1; });
          mine.forEach(function (d) { var g0 = !seen[d.src.key]; if (!!d.src.gone !== g0) { d.src.gone = g0; RC.saveDoc(d); } if (g0) res.gone.push(d); });
        }, function (e) { res.errs.push(f.name + ': ' + String(e && e.message || e)); mine.forEach(function (d) { res.lost.push(d); }); });
      });
    }, Promise.resolve()).then(function () { return res; });
  };
  RC.cleanupDialog = function () {
    if (S.syncing) { RC.toast('Дождитесь окончания проверки папки', 2500); return; }
    RC.toast('🧹 Проверяю, какие файлы ещё есть на носителе…', 2500);
    return RC.cleanupScan().then(function (r) {
      var n = r.gone.length + r.lost.length + r.orphan.length;
      if (!n) { RC.toast('✅ Все документы из папок на месте — удалять нечего', 3200); RC.refresh(); return; }
      function list(a) { return '<div class="small" style="max-height:22vh;overflow:auto;margin:4px 0 0 4px">' + a.slice(0, 80).map(function (d) { return '• ' + RC.esc(d.name) + (d.src && d.src.path ? ' <span class="muted">(' + RC.esc(d.src.path) + ')</span>' : ''); }).join('<br>') + (a.length > 80 ? '<br>… и ещё ' + (a.length - 80) : '') + '</div>'; }
      var h = '<h3 style="margin:0 0 6px">🧹 Очистка базы документов</h3><div class="small muted" style="margin-bottom:8px">Удаляются только записи в этой программе (документ, индекс, закладки, заметки, связи изучения). Файлы на телефоне не трогаются. Беседы чата сохраняются — документ просто убирается из их набора.</div>' +
        (r.gone.length ? '<label class="row" style="gap:6px;align-items:flex-start"><input type="checkbox" id="cl-g" checked><span><b>Файл удалён с носителя (или из удалённой подпапки): ' + r.gone.length + '</b>' + list(r.gone) + '</span></label>' : '') +
        (r.lost.length ? '<label class="row" style="gap:6px;align-items:flex-start;margin-top:8px"><input type="checkbox" id="cl-l"><span><b>Папка недоступна: ' + r.lost.length + '</b> <span class="small" style="color:#c62828">— папка удалена, переименована или карта памяти извлечена (' + RC.esc(r.errs.join('; ')) + '). Если карта просто не вставлена — не удаляйте.</span>' + list(r.lost) + '</span></label>' : '') +
        (r.orphan.length ? '<label class="row" style="gap:6px;align-items:flex-start;margin-top:8px"><input type="checkbox" id="cl-o"><span><b>Из отключённых папок: ' + r.orphan.length + '</b> <span class="small muted">— папка больше не прикреплена, проверить файлы нельзя</span>' + list(r.orphan) + '</span></label>' : '') +
        '<div class="row" style="margin-top:12px"><span class="sp"></span><button id="cl-no">Отмена</button><button class="danger" id="cl-ok">🗑 Удалить отмеченные</button></div>';
      var b = RC.modal(h);
      b.querySelector('#cl-no').onclick = RC.closeModal;
      b.querySelector('#cl-ok').onclick = function () {
        var del = [].concat(b.querySelector('#cl-g') && b.querySelector('#cl-g').checked ? r.gone : [], b.querySelector('#cl-l') && b.querySelector('#cl-l').checked ? r.lost : [], b.querySelector('#cl-o') && b.querySelector('#cl-o').checked ? r.orphan : []);
        RC.closeModal(); if (!del.length) return;
        del.reduce(function (p, d) { return p.then(function () { return RC.deleteDoc(d.id); }); }, Promise.resolve()).then(function () {
          if (RC.Learn && RC.Learn.prune) RC.Learn.prune();
          RC.toast('🧹 Удалено из программы документов: ' + del.length, 3500); RC.refresh();
        });
      };
    }, function (e) { RC.toast('Не удалось проверить папки: ' + String(e && e.message || e), 4000); });
  };

  // Сверка папки: новые файлы импортируются, изменённые (размер/дата) заменяются и переиндексируются, неизменённые не трогаются
  RC.syncFolder = function (manual, uri) {
    var f = uri ? RC.folderOf(uri) : RC.folders()[0]; if (!f) return Promise.resolve(null);
    if (S.syncing) return S.syncing.then(function () { return RC.syncFolder(manual, f.uri); });
    S.syncState = '«' + f.name + '»: проверка…'; S.syncUri = f.uri; RC.refresh();
    var sum = { ts: Date.now(), total: 0, added: 0, updated: 0, skipped: 0, errors: [], gone: 0, capped: 0 };
    S.syncing = RC.native.scanFolder(f.uri).then(function (list) {
      sum.total = list.length;
      var byKey = {}, seen = {}, add = [], upd = [];
      S.docs.forEach(function (d) { if (d.src && d.src.folder === f.uri) byKey[d.src.key] = d; });
      list.forEach(function (e) {
        seen[e.key] = 1;
        var d = byKey[e.key];
        if (!d) {
          // тот же файл уже добавлен вручную (имя и размер совпадают) — привязываем к папке без повторного копирования
          var twin = S.docs.filter(function (x) { return !x.src && x.file === e.name && x.size === e.size; })[0];
          if (twin) { twin.src = { folder: f.uri, key: e.key, size: e.size, mod: e.mod, path: e.path }; RC.saveDoc(twin); sum.skipped++; }
          else add.push(e);
        } else if (d.src.size !== e.size || d.src.mod !== e.mod) upd.push([e, d]);
        else sum.skipped++;
      });
      S.docs.forEach(function (d) {
        if (d.src && d.src.folder === f.uri) { var gone = !seen[d.src.key]; if (!!d.src.gone !== gone) { d.src.gone = gone; RC.saveDoc(d); } if (gone) sum.gone++; }
      });
      var limit = manual ? 200 : 25;
      if (add.length > limit) { sum.capped = add.length - limit; add = add.slice(0, limit); }
      var jobs = upd.map(function (u) { return { e: u[0], d: u[1] }; }).concat(add.map(function (e) { return { e: e, d: null }; }));
      var chain = Promise.resolve();
      jobs.forEach(function (j, i) {
        chain = chain.then(function () {
          S.syncState = '«' + f.name + '»: импорт ' + (i + 1) + ' из ' + jobs.length + ': ' + j.e.name; RC.refresh();
          if (j.d) { RC.Pdf.release(j.d.id); delete S.searchers[j.d.id]; if (S.indexing[j.d.id]) S.indexing[j.d.id].cancelled = true; }
          return RC.native.importFolderFile(f.uri, j.e.key, j.d ? j.d.id : null).then(function (r) {
            var src = { folder: f.uri, key: j.e.key, size: j.e.size, mod: j.e.mod, path: j.e.path };
            var d = j.d;
            if (d) {
              d.kind = r.kind; d.ext = r.ext; d.size = r.size; d.file = r.name; d.src = src; d.status = 'none'; d.error = ''; d.pages = r.kind === 'image' ? 1 : 0; d.ocrPages = 0;
              sum.updated++;
              return Promise.all([RC.saveDoc(d), RC.DB.del('index', d.id)]).then(function () { RC.indexDoc(d.id, true); });
            }
            d = makeDoc(r, src); if (f.temp) d.temp = true; S.docs.push(d); sum.added++;
            return RC.saveDoc(d).then(function () { if (!S.settings.activeDoc && r.kind !== 'image') RC.setActive(d.id); RC.indexDoc(d.id); });
          }).catch(function (err) { sum.errors.push(j.e.name + ': ' + (err && err.message || err)); });
        });
      });
      return chain;
    }).then(function () {
      f.last = sum; RC.saveSettings();
      if (manual || sum.added || sum.updated || sum.errors.length) {
        RC.toast('Папка «' + f.name + '»: новых ' + sum.added + ', обновлено ' + sum.updated + (sum.errors.length ? ', ошибок ' + sum.errors.length : '') + (sum.added + sum.updated === 0 && !sum.errors.length ? ' — без изменений' : ''), 4200);
      }
      return sum;
    }).catch(function (e) {
      sum.errors.push(e && e.message || String(e)); f.last = sum; RC.saveSettings();
      RC.toast('Папка «' + f.name + '» недоступна: ' + (e && e.message || e), 5000); return sum;
    }).then(function (r) { S.syncing = null; S.syncState = ''; S.syncUri = null; RC.refresh(); return r; });
    return S.syncing;
  };

  var refreshT = null;
  RC.refresh = function () {
    if (refreshT) return;
    refreshT = setTimeout(function () { refreshT = null; if (RC.tabs && RC.tabs[S.tab] && S.tab === 'docs') RC.go('docs', true); else if (S.tab === 'chat' && RC.chatBarRefresh) RC.chatBarRefresh(); }, 120);
  };

  // Индексация идёт строго по очереди (экономия памяти, особенно при OCR)
  var indexQueue = Promise.resolve();
  RC.indexDoc = function (id, force) {
    var doc = RC.getDoc(id); if (!doc || S.indexing[id]) return Promise.resolve();
    var st = S.indexing[id] = { done: 0, total: doc.pages || 0, stage: 'В очереди', cancelled: false };
    RC.refresh();
    var run = indexQueue.then(function () { return doIndex(id, force, st); });
    indexQueue = run.catch(function () { });
    return run;
  };
  function doIndex(id, force, st) {
    var doc = RC.getDoc(id); if (!doc) { delete S.indexing[id]; return Promise.resolve(); }
    st.stage = 'Загрузка файла'; st.t0 = Date.now();
    // пока идёт обработка большого документа, служба переднего плана не даёт системе выгрузить приложение
    var bg = S.settings.bgWork !== false && RC.native.bgBegin('Обработка документа «' + doc.name + '»');
    var lang = RC.OCR ? RC.OCR.norm(doc.ocrLang) : '';
    return Promise.resolve().then(function () {
      if (st.cancelled) throw new Error('cancelled');
      if (force) { doc.partial = null; RC.DB.del('kv', 'idxpart:' + id); return null; }
      return RC.loadIndex(id);
    }).then(function (ex) {
      if (ex && ex.version === RC.Indexer.VERSION) { doc.status = 'ready'; doc.pages = ex.numPages; doc.error = ''; return null; }
      doc.status = 'processing'; doc.error = ''; RC.refresh();
      delete S.searchers[id];
      RC.Pdf.release(id);
      return RC.Pdf.load(id).then(function (pdf) {
        doc.pages = pdf.numPages; st.total = pdf.numPages;
        return (force ? Promise.resolve(null) : RC.DB.kvGet('idxpart:' + id, null)).then(function (cp) {
          // контрольная точка годится, только если это тот же файл, то же число страниц и тот же язык OCR
          var resume = cp && cp.n === pdf.numPages && cp.size === doc.size && cp.lang === lang && cp.pages && cp.pages.length && cp.pages.length < pdf.numPages ? { pages: cp.pages, ocrPages: cp.ocrPages } : null;
          if (resume) { st.done = resume.pages.length; st.resumed = resume.pages.length; st.stage = 'Продолжение со стр. ' + (resume.pages.length + 1); }
          return RC.Indexer.build(pdf, function (d, n, stage) { st.done = d; st.total = n; st.stage = stage; RC.refresh(); }, function () { return st.cancelled; },
            {
              resume: resume,
              supplement: RC.schOcrFor ? RC.schOcrFor(doc, pdf.numPages) : null,
              hybrid: doc.hybridOcr !== false,
              ocrPage: RC.OCR ? function (pageNo) { st.stage = 'Распознавание (OCR)'; RC.refresh(); return RC.OCR.page(pdf, pageNo, doc.ocrLang); } : null,
              onCheckpoint: function (pages, ocr) {
                if (!pages.length) return;
                doc.partial = { done: pages.length, total: pdf.numPages, ts: Date.now() }; RC.saveDoc(doc);
                return RC.DB.kvSet('idxpart:' + id, { n: pdf.numPages, size: doc.size, lang: lang, pages: pages, ocrPages: ocr, ts: Date.now() });
              }
            });
        });
      }).then(function (idx) {
        idx.id = id; idx.docId = id;
        if (doc.kind === 'image' && idx.pages[0]) idx.pages[0].title = doc.name;
        return RC.DB.put('index', idx).then(function () { doc.status = 'ready'; doc.indexedAt = Date.now(); doc.ocrPages = idx.ocrPages || 0; doc.ocrLangUsed = lang; doc.partial = null; return RC.DB.del('kv', 'idxpart:' + id); });
      });
    }).catch(function (e) {
      if (st.cancelled || (e && e.message === 'cancelled')) { doc.status = 'none'; RC.toast(doc.partial ? 'Обработка остановлена: прогресс сохранён, можно продолжить' : 'Обработка отменена', 3200); }
      else { doc.status = 'error'; doc.error = (e && e.message) || String(e); }
    }).then(function () {
      if (bg) RC.native.bgEnd();
      delete S.indexing[id]; return RC.saveDoc(doc);
    }).then(function () { RC.refresh(); if (S.tab !== 'docs' && RC.tabs[S.tab] && S.tab !== 'chat') RC.go(S.tab, true); });
  }

  RC.deleteDoc = function (id) {
    var doc = RC.getDoc(id); if (!doc) return Promise.resolve();
    if (S.indexing[id]) S.indexing[id].cancelled = true;
    RC.Pdf.release(id); delete S.searchers[id]; delete S.msgs[id];
    RC.native.deleteDoc(id);
    S.docs = S.docs.filter(function (d) { return d.id !== id; });
    if (S.settings.activeDoc === id) { S.settings.activeDoc = S.docs[0] ? S.docs[0].id : null; RC.saveSettings(); }
    S.settings.scope = (S.settings.scope || []).filter(function (x) { return x !== id; });
    // диалоги по наборам документов, в которые входил удаляемый документ, тоже удаляются
    var multi = RC.DB.all('chats').then(function (all) { return Promise.all(all.filter(function (c) { return c.v !== 2 && c.id !== id && c.id.split('+').indexOf(id) >= 0; }).map(function (c) { delete S.msgs[c.id]; return RC.DB.del('chats', c.id); })); });
    // из бесед (v:2) документ просто убирается из набора; сама беседа и её история сохраняются
    var convs = RC.chatDocRemoved ? RC.chatDocRemoved(id) : Promise.resolve();
    return Promise.all([RC.DB.del('docs', id), RC.DB.del('index', id), RC.DB.del('chats', id), RC.DB.delByDoc('ubm', id), RC.DB.delByDoc('ann', id), RC.DB.del('kv', 'idxpart:' + id), multi, convs, RC.saveSettings()]);
    // Избранное сохраняется (оно содержит ответы и заметки), но ссылки на удалённый документ не открываются
  };

  /* ---------- Открытие страницы ---------- */
  RC.openPage = function (docId, page, hl, nav) {
    var doc = RC.getDoc(docId);
    if (!doc) { RC.toast('Исходный документ удалён или заменён — страница не открыта', 3800); return Promise.resolve(); }
    if (!RC.native.docExists(docId)) { RC.toast('Файл документа не найден. Добавьте PDF заново.', 3800); return Promise.resolve(); }
    page = Math.max(1, +page || 1);
    if (doc.kind === 'image') page = 1;
    if (doc.pages && page > doc.pages) { RC.toast('В документе только ' + doc.pages + ' стр.', 3200); return Promise.resolve(); }
    if (S.settings.viewer === 'external' && doc.kind !== 'image') return RC.openExternal(docId, page);
    return RC.loadIndex(docId).then(function (ix) {
      return RC.Viewer.open({ docId: docId, name: doc.name, page: page, hl: hl || [], nav: nav || null, index: ix && ix.version === RC.Indexer.VERSION ? ix : null });
    });
  };
  RC.openExternal = function (docId, page) {
    var doc = RC.getDoc(docId); if (!doc) return Promise.resolve();
    var r = RC.native.openExternal(docId, doc.file || (doc.name + '.pdf'), page, S.settings.extPkg);
    if (!r.ok) {
      RC.toast((r.note || 'Не удалось открыть во внешнем просмотрщике') + ' — открываю встроенный', 3800);
      return RC.loadIndex(docId).then(function (ix) { return RC.Viewer.open({ docId: docId, name: doc.name, page: page, index: ix }); });
    }
    return new Promise(function (res) {
      var b = RC.modal('<h3>Документ открыт во внешнем просмотрщике</h3><p>' + RC.esc(r.note || '') + '</p><p>Нужная страница: <b>' + page + '</b>. Если приложение открыло файл не на ней, перейдите на страницу вручную или откройте её во встроенном просмотрщике.</p><div class="row wrap"><button class="pri" id="m-int">Открыть стр. ' + page + ' во встроенном</button><span class="sp"></span><button id="m-ok">Закрыть</button></div>');
      b.querySelector('#m-ok').onclick = function () { RC.closeModal(); res(); };
      b.querySelector('#m-int').onclick = function () { RC.closeModal(); RC.loadIndex(docId).then(function (ix) { RC.Viewer.open({ docId: docId, name: doc.name, page: page, index: ix }); res(); }); };
    });
  };

  /* ---------- Вкладки ---------- */
  RC.tabs = {};
  var TITLES = { home: 'Главная', quiz: 'Тренажёр', docs: 'Документы', chat: 'Чат с ИИ', search: 'Поиск', bm: 'Закладки документа', fav: 'Избранное', set: 'Настройки', cat: 'Каталог компонентов', trace: 'Трассировка', diag: 'Журнал диагностики', codes: 'Коды и разделы', cmp: 'Сравнение ревизий', cab: 'Фото шкафа', errs: 'Коды ошибок', weaver: 'Ткач', where: 'Где что', map: 'Карта станка', atlas: 'Атлас 3D: RCi02', circ: 'Проследить цепь', sig: 'Сигналы: платы и датчики', rec: 'Распознать по фото', learn: 'Изучение документов папок', sym: 'Обозначения', mach: 'Станок — как работает', tg: 'Случаи из канала', base: 'База решений', net: 'В сети: Van de Wiele', ph: 'Фото оборудования' };
  var SUBTAB = { cat: 'search', trace: 'search', diag: 'search', codes: 'search', cmp: 'search', cab: 'search' }; // подэкраны подсвечивают вкладку «Поиск» и не запоминаются как стартовые
  RC.go = function (tab, keepScroll) {
    var view = $('#view'), top = view.scrollTop;
    S.tab = tab; S.settings.tab = SUBTAB[tab] || tab;
    var navTab = SUBTAB[tab] || tab;
    [].forEach.call(document.querySelectorAll('#tabs button'), function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === navTab); });
    $('#title').textContent = TITLES[tab];
    view.className = tab === 'chat' ? 'chat' : '';
    $('#topright').innerHTML = '';
    view.onclick = null;
    RC.tabs[tab](view);
    if (keepScroll) view.scrollTop = top; else view.scrollTop = 0;
  };

  /* ---------- Вкладка «Документы» ---------- */
  RC.tabs.docs = function (view) {
    var act = RC.activeDoc();
    var html = '<div class="row" style="margin-bottom:10px"><button class="pri" id="d-add">＋ Добавить файлы</button><span class="sp"></span><button id="d-help">Справка</button></div>';
    // карточка папки-источника
    html += RC.Backup && RC.Backup.card ? RC.Backup.card() : '';
    html += RC.Machines.bar();
    var FL = RC.folders();
    html += '<div class="card fcard"><div class="row"><b>📁 Папки на устройстве</b>' + (FL.length ? ' <span class="chip">' + FL.length + '</span>' : '') + '<span class="sp"></span>' + (S.syncing ? '<span class="chip warn">проверка…</span>' : '') + '</div>';
    if (!FL.length) html += '<div class="small muted" style="margin:6px 0">Подключите одну или несколько папок телефона — с инструкциями, схемами, фото, данными. Приложение само подхватит из них PDF, JPG и PNG (вместе с подпапками): при запуске, при возвращении в приложение и по кнопке. Файлы копируются во внутреннее хранилище; изменённые — обновляются и переобрабатываются, неизменённые — не трогаются.</div>';
    FL.forEach(function (fo, i) {
      var lr = fo.last, K = FKINDS[fo.kind] || FKINDS.docs, busy = S.syncUri === fo.uri;
      var n = S.docs.filter(function (d) { return d.src && d.src.folder === fo.uri; }).length;
      html += '<div class="fold" data-fu="' + i + '"><div class="row" style="gap:8px;align-items:center"><span class="fold-ic">' + K[0] + '</span><div style="flex:1;min-width:0"><div class="fold-n">' + (fo.temp ? '⏳ ' : '') + RC.esc(fo.name) + (fo.temp ? ' <span class="chip warn">временно</span>' : '') + '</div><div class="small muted">' + K[1] + ' · документов: ' + n + '</div></div>' + (busy ? '<span class="chip warn">⏳</span>' : '') + '</div>' +
        '<div class="small muted" style="margin-top:3px">' + (busy && S.syncState ? RC.esc(S.syncState) : (lr ? 'Проверено ' + RC.fmtDate(lr.ts) + ': файлов ' + lr.total + ', новых ' + lr.added + ', обновлено ' + lr.updated + (lr.gone ? ', удалено из папки ' + lr.gone : '') + (lr.capped ? ', отложено ' + lr.capped : '') : 'ещё не проверялась')) + '</div>' +
        (lr && lr.errors && lr.errors.length ? '<div class="warnbox" style="margin-top:6px">' + lr.errors.slice(0, 3).map(RC.esc).join('<br>') + '</div>' : '') +
        '<div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap;align-items:center"><select data-fk="' + i + '" class="fold-k">' + Object.keys(FKINDS).map(function (k) { return '<option value="' + k + '"' + (k === (fo.kind || 'docs') ? ' selected' : '') + '>' + FKINDS[k][0] + ' ' + FKINDS[k][1] + '</option>'; }).join('') + '</select>' +
        '<label class="row small" style="gap:4px;align-items:center"><input type="checkbox" data-fa="' + i + '"' + (fo.auto ? ' checked' : '') + '> авто</label></div>' +
        '<div class="row fold-a"><button class="small pri" data-fs="' + i + '"' + (S.syncing ? ' disabled' : '') + '>🔄 Проверить</button><button class="small" data-fl="' + i + '">📄 Файлы папки</button><button class="small danger" data-fx="' + i + '" aria-label="Отключить папку">✕</button></div></div>';
    });
    html += '<div class="acts" style="margin-top:8px"><button class="' + (FL.length ? '' : 'pri') + '" id="f-pick">＋ Подключить папку</button>' + (FL.length || S.docs.some(function (d) { return d.src && d.src.folder; }) ? '<button id="f-clean" title="Проверить, что файлы из папок ещё существуют на носителе, и удалить из программы документы удалённых файлов и папок">🧹 Очистить</button>' : '') + (FL.length ? '<button id="f-learn" title="Фоновое изучение документов папок на 30 мин / 1 ч / 2 ч">🧠 Изучить папки' + (RC.Learn && RC.Learn.running() ? ' ⏳' : '') + '</button>' : '') + (FL.length > 1 ? '<button id="f-scan"' + (S.syncing ? ' disabled' : '') + '>Проверить все</button>' : '') + '</div>';
    if (S.docFolder) { var ff = RC.folderOf(S.docFolder); if (ff) html += '<div class="row small" style="margin-top:8px;gap:6px;align-items:center">Показаны документы папки <b>' + RC.esc(ff.name) + '</b> <button class="small" id="f-clr">показать все</button></div>'; else S.docFolder = null; }
    html += '</div>';
    if (!S.docs.length) {
      html += '<div class="card"><div class="empty"><div class="big">📄</div><h3>Библиотека пуста</h3><p>Импортируйте исходную схему ткацкого станка <b>RCi02</b> (PDF) или любые другие PDF, JPG, PNG — можно сразу несколько. Файлы не встроены в приложение: они копируются во внутреннее хранилище и индексируются на устройстве.</p><button class="pri" id="d-add2">Импортировать схему RCi02</button></div></div>';
    }
    var shownDocs = RC.Machines.visible(S.docs);
    if (S.docFolder) shownDocs = S.docs.filter(function (d) { return d.src && d.src.folder === S.docFolder; });
    if (S.docs.length && !shownDocs.length) html += '<div class="card"><div class="small muted">У рабочего станка нет документов. Откройте «Станки…» и отметьте документы станка, либо включите показ всех документов.</div></div>';
    shownDocs.forEach(function (d) {
      var si = RC.statusInfo(d), ix = S.indexing[d.id], isAct = act && act.id === d.id;
      html += '<div class="card" data-id="' + d.id + '"><div class="row"><div class="t" style="font-weight:700;flex:1;overflow-wrap:anywhere">' + RC.esc(d.name) + '</div>' + (d.temp ? '<span class="chip warn" title="Удалится при следующем запуске программы">⏳ временно</span>' : '') + '<span class="chip ' + si.c + '">' + si.t + '</span></div>' +
        '<div class="small muted">' + (d.kind === 'image' ? '<span class="chip">🖼 Изображение</span> ' : (d.pages ? d.pages + ' стр. · ' : '')) + RC.fmtSize(d.size) + (d.src ? ' · из папки' + (d.src.gone ? ' <span class="chip warn">нет в папке</span>' : '') : '') + ' · добавлен ' + RC.fmtDate(d.addedAt) + (isAct ? ' · <b>активный в чате</b>' : '') + (/RCi\s*0?2/i.test(d.name + d.file) ? ' · <span class="chip">схема RCi02</span>' : '') + ' · <span class="chip" title="Профиль документа">' + RC.esc(RC.Profiles.of(d).name) + '</span>' + (d.noCloud ? ' <span class="chip warn">🔒 не в облако</span>' : '') + '</div>';
      if (ix && ix.total && ix.done >= 8 && ix.t0) { var el = (Date.now() - ix.t0) / 1000, pr = ix.done - (ix.resumed || 0); if (pr >= 4 && el > 5) { var left = Math.round((ix.total - ix.done) * el / pr / 60); ix.eta = left < 1 ? 'осталось меньше минуты' : 'осталось примерно ' + left + ' мин'; } }
      if (d.partial && !ix && d.status !== 'ready') html += '<div class="warnbox" style="margin-top:6px">Обработка не завершена: готово ' + d.partial.done + ' из ' + d.partial.total + ' стр. Прогресс сохранён — кнопка «Продолжить» не начнёт с нуля.</div>';
      if (ix) html += '<div class="small muted" style="margin-top:6px">' + RC.esc(ix.stage) + (ix.total ? ': ' + ix.done + ' / ' + ix.total : '') + (ix.eta ? ' · ' + ix.eta : '') + '</div><div class="bar"><i style="width:' + (ix.total ? Math.round(ix.done / ix.total * 100) : 3) + '%"></i></div>';
      if (d.status === 'error' && d.error) html += '<div class="warnbox" style="margin-top:8px">' + RC.esc(d.error) + '</div>';
      if (d.status === 'ready' && d.ocrPages) html += '<div class="small muted">Распознано OCR страниц: ' + d.ocrPages + (d.ocrLangUsed ? ' (язык: ' + RC.esc(d.ocrLangUsed) + ')' : '') + (d.ocrLang && RC.OCR && RC.OCR.norm(d.ocrLang) !== d.ocrLangUsed ? ' · <b>язык OCR изменён — нажмите «Обработать заново»</b>' : '') + '</div>';
      if (d.edits && Object.keys(d.edits).length) html += '<div class="small muted">Правок текста страниц: ' + Object.keys(d.edits).length + '</div>';
      if (d.status === 'ready' && d.kind === 'image' && !d.ocrPages) html += '<div class="small muted">Текст на изображении не распознан — ИИ будет анализировать только картинку.</div>';
      html += '<div class="acts">';
      if (ix) html += '<button data-a="cancel">Отменить</button>';
      else {
        html += '<button class="pri" data-a="open">Открыть' + (d.lastPage > 1 && d.kind !== 'image' ? ' (стр. ' + d.lastPage + ')' : '') + '</button>';
        if (d.status === 'ready') html += '<button data-a="chat">В чат</button>';
        html += '<button data-a="' + (d.status === 'ready' ? 'reindex' : 'index') + '">' + (d.status === 'ready' ? 'Обработать заново' : (d.partial ? 'Продолжить обработку' : (d.status === 'error' ? 'Повторить обработку' : 'Обработать'))) + '</button>';
        if (d.temp) html += '<button data-a="keep">📌 Оставить насовсем</button>';
        html += '<button data-a="props">Свойства</button><button data-a="rename">Переименовать</button><button class="danger" data-a="del">Удалить</button>';
      }
      html += '</div></div>';
    });
    var pend = S.docs.filter(function (d) { return d.status === 'none' && !S.indexing[d.id]; });
    if (pend.length > 1) html += '<div class="row" style="margin-bottom:10px"><button id="d-all">Обработать все необработанные (' + pend.length + ')</button></div>';
    html += '<p class="small muted">Индексы и документы хранятся только на этом устройстве. Удаление документа удаляет его файл, индекс, историю чата и закладки; записи «Избранного» сохраняются, но ссылки на удалённый документ не открываются.</p>';
    view.innerHTML = html;
    var add = $('#d-add', view); add.onclick = function () { RC.DocAdd.dialog(); };
    var a2 = $('#d-add2', view); if (a2) a2.onclick = function () { RC.DocAdd.dialog(); };
    var fp = $('#f-pick', view); if (fp) fp.onclick = function () { RC.pickFolderDialog(); };
    var fln = $('#f-learn', view); if (fln) fln.onclick = function () { RC.go('learn'); };
    var fcl = $('#f-clean', view); if (fcl) fcl.onclick = function () { RC.cleanupDialog(); };
    var fs = $('#f-scan', view); if (fs) fs.onclick = function () { RC.syncAll(true); };
    var fc = $('#f-clr', view); if (fc) fc.onclick = function () { S.docFolder = null; RC.refresh(); };
    [].forEach.call(view.querySelectorAll('.fold'), function (el) {
      var fo = FL[+el.getAttribute('data-fu')]; if (!fo) return;
      var b = el.querySelector('[data-fs]'); if (b) b.onclick = function () { RC.syncFolder(true, fo.uri); };
      b = el.querySelector('[data-fl]'); if (b) b.onclick = function () { S.docFolder = S.docFolder === fo.uri ? null : fo.uri; RC.refresh(); };
      b = el.querySelector('[data-fa]'); if (b) b.onchange = function () { fo.auto = this.checked; RC.saveSettings(); };
      b = el.querySelector('[data-fk]'); if (b) b.onchange = function () { fo.kind = this.value; RC.saveSettings(); RC.refresh(); };
      b = el.querySelector('[data-fx]'); if (b) b.onclick = function () { RC.confirm('Отключить папку «' + fo.name + '»?', 'Уже импортированные из неё документы останутся в библиотеке. Новые файлы из этой папки подхватываться не будут.', 'Отключить', true).then(function (ok) { if (ok) RC.clearFolder(fo.uri); }); };
    });
    RC.Machines.bindBar(view);
    var da = $('#d-all', view); if (da) da.onclick = function () { pend.forEach(function (d) { RC.indexDoc(d.id); }); };
    $('#d-help', view).onclick = function () { RC.info(RC.HELP.docs + RC.HELP.usage + RC.HELP.safety); };
    [].forEach.call(view.querySelectorAll('.card[data-id]'), function (card) {
      var id = card.getAttribute('data-id');
      [].forEach.call(card.querySelectorAll('button[data-a]'), function (b) {
        b.onclick = function () {
          var a = b.getAttribute('data-a'), d = RC.getDoc(id);
          if (a === 'open') RC.openPage(id, d.lastPage || 1);
          else if (a === 'chat') { RC.setActive(id); S.settings.scopeMode = 'current'; RC.saveSettings(); RC.go('chat'); }
          else if (a === 'index') RC.indexDoc(id, false);
          else if (a === 'reindex') RC.confirm('Обработать заново?', 'Индекс будет перестроен, это займёт некоторое время.', 'Обработать').then(function (ok) { if (ok) RC.indexDoc(id, true); });
          else if (a === 'cancel') { if (S.indexing[id]) S.indexing[id].cancelled = true; }
          else if (a === 'keep') RC.DocAdd.keep(d);
          else if (a === 'props') RC.Profiles.docProps(id);
          else if (a === 'rename') RC.prompt('Название документа', d.name).then(function (v) { if (v && v.trim()) { d.name = v.trim(); RC.saveDoc(d); RC.go('docs', true); } });
          else if (a === 'del') RC.confirm('Удалить документ?', '«' + d.name + '»: будут удалены файл, индекс, история чата и закладки документа.', 'Удалить', true).then(function (ok) { if (ok) RC.deleteDoc(id).then(function () { RC.go('docs', true); }); });
        };
      });
    });
  };

  /* ---------- Привязка к просмотрщику ---------- */
  var pgSave = RC.debounce(function (docId, n) { var d = RC.getDoc(docId); if (d) { d.lastPage = n; RC.saveDoc(d); } }, 600);
  RC.initViewer = function () {
    var V = RC.Viewer; V.init();
    V.onPage = function (docId, n) { pgSave(docId, n); if (S.settings.activeDoc !== docId) { S.settings.activeDoc = docId; RC.saveSettings(); } }; // «текущий документ» для чата — тот, что открыт в просмотрщике
    V.getSearcher = function (docId) { return RC.getSearcher(docId); };
    V.onClose = function () { if (S.tab === 'docs') RC.go('docs', true); };
    V.onMore = function (docId, page, ix) { RC.Annot.menu(docId, page, ix); };
    V.onPageRendered = function (docId, page, layer) { RC.Annot.onRendered(docId, page, layer); };
    V.onMarker = function (id) { RC.Annot.onMarker(id); };
    V.onAnnTap = function (fx, fy) { RC.Annot.onTap(fx, fy); };
    V.onAnnStop = function () { RC.Annot.stopMode(); };
    V.onExternal = function (docId, name, page) { RC.openExternal(docId, page); };
    V.opts.links = S.settings.pdfLinks !== false;
    V.onToggleLinks = function (on) { S.settings.pdfLinks = on; RC.saveSettings(); RC.toast(on ? 'Ссылки PDF подсвечены (бирюзовые — переход по документу, оранжевые — внешние)' : 'Подсветка ссылок выключена', 2600); };
    V.onVisible = function (on) { RC.native.setSelectionMenu(!on); }; // в просмотрщике своё меню выделения вместо системного
    V.onNotice = function (t) { RC.toast(t, 3000); };
    V.onTranslate = function (text) {
      var r = RC.native.translate(text.slice(0, 5000), S.settings.trPkg);
      RC.toast(r.note || (r.ok ? 'Текст передан в DeepL' : 'Не удалось открыть DeepL'), r.ok ? 2200 : 4200);
    };
    V.onCopy = function (text) { RC.native.copy(text).then(function () { RC.toast('Скопировано в буфер обмена'); }, function () { RC.toast('Не удалось скопировать'); }); };
    // выделенный фрагмент → вкладки «Поиск» (все документы) и «Чат с ИИ»
    V.onSearchAll = function (text, docId, page) { V.close(); RC.searchFor(text, { docId: docId, page: page }); };
    V.onToAI = function (text, docId, name, page) { V.close(); RC.askAbout(text, docId, name, page); };
    V.onOpenLink = function (url) {
      if (!/^https?:\/\//i.test(url)) { RC.toast('Ссылка такого типа не открывается', 3000); return; }
      RC.confirm('Открыть внешнюю ссылку?', url + '\n\nСсылка откроется в браузере устройства. Ключи API и содержимое схемы при этом не передаются.', 'Открыть').then(function (ok) {
        if (ok && !RC.native.openLink(url)) RC.toast('Не удалось открыть ссылку', 3000);
      });
    };
    V.onAddBookmark = function (docId, page, pg) {
      var d = RC.getDoc(docId); if (!d) return;
      RC.prompt('Закладка на стр. ' + page, (pg && pg.title) ? pg.title : '', 'Название закладки').then(function (v) {
        if (v === null) return;
        var bm = { id: RC.uid(), docId: docId, page: page, title: v.trim() || ('Стр. ' + page), ts: Date.now() };
        RC.DB.put('ubm', bm).then(function () { RC.toast('Закладка добавлена'); });
      });
    };
  };

  RC.onBack = function () {
    if (RC.Lock && RC.Lock.locked) return false;
    if (RC.modalOpen()) { RC.closeModal(); return true; }
    if (RC.Viewer.isOpen() && RC.Viewer.back()) return true; // 1.61.0: сначала закрывается просмотрщик — список найденного под ним не трогаем
    if (RC.Where && RC.Where.back()) return true;
    if (RC.Sym && RC.Sym.back()) return true;
    if (RC.Mach && RC.Mach.back()) return true;
    if (RC.TG && RC.TG.back()) return true;
    if (RC.Base && RC.Base.back()) return true;
    if (RC.MapTab && RC.MapTab.back()) return true;
    if (RC.Circ && RC.Circ.back()) return true;
    if (S.tab === 'sig' && RC.Sig && (RC.Sig.state.u != null || RC.Sig.state.nat)) return RC.Sig.back();
    if (RC.Viewer.back()) return true;
    if (SUBTAB[S.tab]) { if (S.tab === 'diag' && S.diagCur) { S.diagCur = null; RC.go('diag'); return true; } RC.go('search'); return true; }
    if (S.tab !== 'docs') { RC.go('docs'); return true; }
    return false;
  };
})(window);
