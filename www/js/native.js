/* Обёртка над нативным мостом Android (WebView JavascriptInterface "Android") */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var A = g.Android || null;
  var pickWait = null, folderWait = null, httpWait = {}, resWait = {}, httpSeq = 0;

  g.__native = {
    // выбор нескольких файлов: onPickFile × N, затем onPickDone
    onPickFile: function (json) { if (pickWait) { try { pickWait.files.push(JSON.parse(json)); } catch (e) { pickWait.errors.push({ name: '', msg: String(e) }); } } },
    onPickFail: function (name, msg) { if (pickWait) pickWait.errors.push({ name: name, msg: msg }); },
    onPickDone: function () { if (pickWait) { var w = pickWait; pickWait = null; w.res({ files: w.files, errors: w.errors }); } },
    onPickCancel: function () { if (pickWait) { var w = pickWait; pickWait = null; w.res(null); } },
    onFolderPicked: function (json, err) {
      if (!folderWait) return; var w = folderWait; folderWait = null;
      if (err === 'cancel') return w.res(null);
      if (err) return w.rej(new Error(err));
      try { w.res(JSON.parse(json)); } catch (e) { w.rej(e); }
    },
    onProgress: function (id, text) { var w = resWait[id]; if (w && w.prog) { try { w.prog(text); } catch (e) { } } },
    onResult: function (id, json, err) {
      var w = resWait[id]; if (!w) return; delete resWait[id];
      if (err) return w.rej(new Error(err));
      try { w.res(JSON.parse(json)); } catch (e) { w.rej(e); }
    },
    onHttp: function (id, status, body, err) {
      var w = httpWait[id]; if (!w) return; delete httpWait[id];
      w({ status: status, body: body, error: err || null });
    },
    // системные события: пришёл текст из другого приложения («Отправить» / меню выделения) и возврат в приложение (окно получило фокус)
    onShared: function () { if (RC.onShared) RC.onShared(); },
    onFocus: function () { if (RC.onFocus) RC.onFocus(); },
    onBack: function () { return RC.onBack ? !!RC.onBack() : false; }
  };

  RC.native = {
    available: !!A,
    docBase: g.__DOC_BASE || 'https://app.local/docs/',
    docUrl: function (id) { var d = RC.getDoc ? RC.getDoc(id) : null; return (g.__DOC_BASE || 'https://app.local/docs/') + id + '.' + ((d && d.ext) || 'pdf'); },

    // Системный выбор нескольких файлов (PDF/JPG/PNG) → {files:[{id,name,size,kind,ext,mime}], errors:[{name,msg}]} или null
    pickFiles: function () {
      if (!A) return Promise.reject(new Error('Нативный мост недоступен'));
      return new Promise(function (res, rej) { pickWait = { res: res, rej: rej, files: [], errors: [] }; A.pickFiles(); });
    },
    // Выбор папки-источника с постоянным доступом → {uri,name} или null
    pickFolder: function () {
      if (!A) return Promise.reject(new Error('Нативный мост недоступен'));
      return new Promise(function (res, rej) { folderWait = { res: res, rej: rej }; A.pickFolder(); });
    },
    // Список PDF/JPG/PNG в папке: [{key,name,path,size,mod}]
    scanFolder: function (uri) {
      if (!A) return Promise.reject(new Error('Нативный мост недоступен'));
      var id = 'r' + (++httpSeq);
      return new Promise(function (res, rej) { resWait[id] = { res: res, rej: rej }; A.scanFolder(uri, id); });
    },
    // Копирование файла из папки в хранилище (existingId — заменить файл существующего документа)
    importFolderFile: function (uri, key, existingId) {
      if (!A) return Promise.reject(new Error('Нативный мост недоступен'));
      var id = 'r' + (++httpSeq);
      return new Promise(function (res, rej) { resWait[id] = { res: res, rej: rej }; A.importFolderFile(uri, key, existingId || '', id); });
    },
    // Сохранение файла: в «Документы/RCi02» (Android 10+) → {where, uri}; saveFileAs — через системный диалог → {where,uri} | {cancel:true}
    saveFile: function (name, mime, b64) {
      if (!A || !A.saveFile) return Promise.reject(new Error('Нативный мост недоступен'));
      var id = 'r' + (++httpSeq);
      return new Promise(function (res, rej) { resWait[id] = { res: res, rej: rej }; A.saveFile(id, name, mime, b64); });
    },
    saveFileAs: function (name, mime, b64) {
      if (!A || !A.saveFileAs) return Promise.reject(new Error('Нативный мост недоступен'));
      var id = 'r' + (++httpSeq);
      return new Promise(function (res, rej) { resWait[id] = { res: res, rej: rej }; A.saveFileAs(id, name, mime, b64); });
    },
    releaseFolder: function (uri) { if (A && A.releaseFolder) A.releaseFolder(uri); },
    deleteDoc: function (id) { if (A) A.deleteDoc(id); },
    // Резервная копия: запись/чтение ZIP потоком на стороне Android (см. MainActivity)
    bk: {
      ok: function () { return !!(A && A.backupBegin); },
      begin: function () { return A.backupBegin(); },
      entry: function (n) { return A.backupEntry(n); },
      write: function (s) { return A.backupWrite(s); },
      discard: function () { try { A.backupDiscard(); } catch (e) { } },
      open: function (n) { return !!A.backupOpen(n); },
      read: function (n) { return A.backupRead(n) || ''; },
      text: function (n) { return A.backupText(n) || ''; },
      closeIn: function () { try { A.backupCloseIn(); } catch (e) { } },
      call: function (fn, prog) { var id = 'r' + (++httpSeq); return new Promise(function (res, rej) { resWait[id] = { res: res, rej: rej, prog: prog }; try { fn(id); } catch (e) { delete resWait[id]; rej(e); } }); },
      finish: function (idsJson, prog) { return RC.native.bk.call(function (id) { A.backupFinish(id, idsJson); }, prog); },
      saveDocuments: function (name) { return RC.native.bk.call(function (id) { A.backupSaveDocuments(id, name); }); },
      saveAs: function (name) { return RC.native.bk.call(function (id) { A.backupSaveAs(id, name); }); },
      pick: function () { return RC.native.bk.call(function (id) { A.backupPick(id); }); },
      extract: function (overwrite, prog) { return RC.native.bk.call(function (id) { A.backupExtract(id, !!overwrite); }, prog); }
    },
    docExists: function (id) { return A ? !!A.docExists(id) : true; },

    // HTTP выполняется нативно (без CORS и без утечки в WebView). Возвращает {promise, cancel}
    http: function (o) {
      var id = (o.b64 ? 'b64h' : 'h') + (++httpSeq); // 1.55.0: id с префиксом b64 — тело ответа приходит в base64 (для скачивания PDF)
      var p = new Promise(function (res) {
        httpWait[id] = res;
        if (!A) { res({ status: 0, body: '', error: 'Нативный мост недоступен' }); return; }
        A.http(id, o.method || 'POST', o.url, JSON.stringify(o.headers || {}), o.body == null ? '' : String(o.body), o.timeout || 180000);
      });
      return { promise: p, cancel: function () { if (A) A.httpCancel(id); } };
    },

    secureSet: function (k, v) { if (A) A.secureSet(k, v); },
    secureGet: function (k) { return A ? (A.secureGet(k) || '') : ''; },
    secureDelete: function (k) { if (A) A.secureDelete(k); },

    isInstalled: function (pkg) { return A ? !!A.isInstalled(pkg) : false; },
    // Открыть PDF во внешнем просмотрщике. Возвращает {ok, via, note}
    openExternal: function (docId, name, page, pkg) {
      if (!A) return { ok: false, note: 'Нативный мост недоступен' };
      try { return JSON.parse(A.openExternal(docId, name || 'document.pdf', page || 1, pkg || '')); }
      catch (e) { return { ok: false, note: String(e) }; }
    },
    // Передать текст в приложение ИИ (pkg пустой/не установлен → системное окно «Отправить»); пустой text — просто запустить приложение
    shareToAppImages: function (pkg, text, imgs) { try { return A && A.shareToAppImages ? String(A.shareToAppImages(pkg || '', text || '', JSON.stringify(imgs || []))) : 'fail:нет моста'; } catch (e) { return 'fail:' + e; } },
    // 1.31.0: отправка файла (PDF/HTML/TXT) в приложение (pkg пустой — системный выбор)
    shareFile: function (pkg, name, mime, b64, text) { try { return A && A.shareFile ? String(A.shareFile(pkg || '', name, mime, b64, text || '')) : 'fail:нет моста'; } catch (e) { return 'fail:' + e; } },
    shareToApp: function (pkg, text) { try { return A && A.shareToApp ? String(A.shareToApp(pkg || '', text || '')) : 'fail:нет моста'; } catch (e) { return 'fail:' + e; } },
    takeShared: function () { try { return A && A.takeShared ? String(A.takeShared() || '') : ''; } catch (e) { return ''; } },
    pasteText: function () {
      if (A && A.pasteText) { try { return Promise.resolve(String(A.pasteText() || '')); } catch (e) { return Promise.resolve(''); } }
      if (navigator.clipboard && navigator.clipboard.readText) return navigator.clipboard.readText().catch(function () { return ''; });
      return Promise.resolve('');
    },
    copy: function (text) {
      if (A && A.copyText) { A.copyText(text); return Promise.resolve(); }
      if (navigator.clipboard) return navigator.clipboard.writeText(text);
      return Promise.reject(new Error('нет буфера обмена'));
    },
    // Перевод выделенного текста приложением DeepL (если установлено): {ok, note}
    translate: function (text, pkg) { try { return A && A.translate ? JSON.parse(A.translate(String(text), pkg || 'com.deepl.mobiletranslator')) : { ok: false, note: 'Доступно только в приложении на телефоне' }; } catch (e) { return { ok: false, note: 'Не удалось передать текст в DeepL' }; } },
    openLink: function (u) { try { return !!(A && A.openLink && A.openLink(u)); } catch (e) { return false; } },
    setSelectionMenu: function (on) { try { if (A && A.setSelectionMenu) A.setSelectionMenu(!!on); } catch (e) { } },
    openUrl: function (u) { try { return !!(A && A.openUrl && A.openUrl(u)); } catch (e) { return false; } },
    isDark: function () { return A && A.isDark ? !!A.isDark() : null; },
    toast: function (t) { if (A && A.toast) A.toast(t); },
    exit: function () { if (A) A.exitApp(); },
    // «Свой сервер»: адрес подтверждается пользователем в системном диалоге (JS подтвердить сам не может)
    hostAllowed: function (h) { try { return !!(A && A.hostAllowed && A.hostAllowed(h)); } catch (e) { return false; } },
    allowHost: function (h) {
      if (!A || !A.allowHost) return Promise.reject(new Error('Подтверждение адреса доступно только в приложении на телефоне'));
      return RC.native.bk.call(function (id) { A.allowHost(id, h); });
    },
    forgetHost: function (h) { try { if (A && A.forgetHost) A.forgetHost(h); } catch (e) { } },
    // работа в фоне (служба переднего плана на время подготовки ответа) и уведомление «ответ готов»
    bgBegin: function (t) { try { if (A && A.bgBegin) { A.bgBegin(t || ''); return true; } } catch (e) { } return false; },
    bgEnd: function () { try { if (A && A.bgEnd) A.bgEnd(); } catch (e) { } },
    bgState: function () { try { return A && A.bgState ? JSON.parse(A.bgState()) : null; } catch (e) { return null; } },
    bgRequestIgnoreBattery: function () { try { return !!(A && A.bgRequestIgnoreBattery && A.bgRequestIgnoreBattery()); } catch (e) { return false; } },
    lastExit: function () { try { var o = A && A.lastExit ? JSON.parse(A.lastExit()) : null; return o && o.reason ? o : null; } catch (e) { return null; } },
    // 1.63.0: автовставка вопроса в приложение Claude — служба «Спецвозможности» PasteService
    pasteArm: function (t, proj) { try { if (A && A.pasteArm2) { A.pasteArm2(t || '', proj || ''); return true; } if (A && A.pasteArm) { A.pasteArm(t || ''); return true; } } catch (e) { } return false; },
    launchApp: function (pkg) { try { return !!(A && A.launchApp && A.launchApp(pkg)); } catch (e) { return false; } },
    pasteState: function () { try { return A && A.pasteState ? JSON.parse(String(A.pasteState())) : null; } catch (e) { return null; } },
    a11ySettings: function () { try { return !!(A && A.a11ySettings && A.a11ySettings()); } catch (e) { return false; } },
    // 1.64.0: печать (системное окно Android: принтер или «Сохранить как PDF»)
    printDoc: function (name, file) { try { return A && A.printDoc ? String(A.printDoc(name || '', file || '')) : 'fail:нет моста'; } catch (e) { return 'fail:' + e; } },
    printPdf: function (name, b64) { try { return A && A.printPdf ? String(A.printPdf(name || '', b64 || '')) : 'fail:нет моста'; } catch (e) { return 'fail:' + e; } },
    openAppSettings: function () { try { return !!(A && A.openAppSettings && A.openAppSettings()); } catch (e) { return false; } },
    notifyDone: function (title, text) { try { if (A && A.notifyDone) A.notifyDone(title || '', text || ''); } catch (e) { } },
    scheduleReminder: function (id, when, title, text) { try { if (A && A.scheduleReminder) { A.scheduleReminder(id, when, title || '', text || ''); return true; } } catch (e) { } return false; },
    cancelReminder: function (id) { try { if (A && A.cancelReminder) A.cancelReminder(id); } catch (e) { } },
    version: function () { return A && A.version ? A.version() : 'web'; }
  };
})(window);
