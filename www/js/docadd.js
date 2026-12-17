/* 1.62.0: «➕ Добавить документы» — файлы или папка, насовсем или временно (до следующего запуска программы).
   Одна и та же кнопка во всех разделах, где выбираются документы: Поиск, ИИ-чат, «Где что», Ошибки, Коды, Шкафы, Сравнение, Трассировка. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, esc = RC.esc;
  var A = RC.DocAdd = {};

  A.btn = function (id, label) { return '<button class="small" id="' + id + '" title="Добавить файлы или папку — насовсем или временно">' + (label || '➕ Добавить документы') + '</button>'; };
  A.wire = function (root, id, opts) { var b = root && root.querySelector('#' + id); if (b) b.onclick = function () { A.dialog(opts || {}); }; };
  A.isTemp = function (d) { return !!(d && d.temp); };
  A.temps = function () { return S.docs.filter(function (d) { return d.temp; }); };

  // окно выбора: что добавить и как надолго
  A.dialog = function (opts) {
    opts = opts || {};
    var nat = RC.native.available;
    var b = RC.modal('<h3 style="margin:0 0 6px">➕ Добавить документы' + (opts.title ? ' — ' + esc(opts.title) : '') + '</h3>' +
      '<div class="small muted" style="margin-bottom:8px">PDF, JPG, PNG. <b>Насовсем</b> — документ остаётся в базе программы. <b>Временно</b> — документ доступен во всех разделах до следующего запуска программы, затем удаляется вместе с индексом (сам файл на телефоне не трогается). Временный документ можно оставить насовсем в «Документах» (📌).</div>' +
      '<div class="fpgrid" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
      '<button class="pri" data-a="f">📄 Файлы<br><span class="small">насовсем</span></button>' +
      '<button data-a="ft">📄 Файлы<br><span class="small">⏳ временно</span></button>' +
      '<button class="pri" data-a="d"' + (nat ? '' : ' disabled') + '>📁 Папка<br><span class="small">насовсем, с подпапками</span></button>' +
      '<button data-a="dt"' + (nat ? '' : ' disabled') + '>📁 Папка<br><span class="small">⏳ временно</span></button></div>' +
      (opts.hint ? '<div class="small" style="margin-top:8px">' + opts.hint + '</div>' : '') +
      '<div class="small muted" style="margin-top:8px">Новые документы обрабатываются (индекс для поиска) по очереди — статус виден в «Документах». Документы, уже добавленные в программу, выбираются в списке раздела.</div>' +
      '<div class="row" style="margin-top:10px"><span class="sp"></span><button id="da-no">Отмена</button></div>');
    b.querySelector('#da-no').onclick = RC.closeModal;
    b.onclick = function (e) {
      var t = e.target.closest('[data-a]'); if (!t || t.disabled) return;
      var a = t.getAttribute('data-a'); RC.closeModal();
      var temp = a === 'ft' || a === 'dt';
      if (a === 'f' || a === 'ft') RC.addFiles({ temp: temp, onAdded: opts.onAdded });
      else RC.pickFolderDialog({ temp: temp, onAdded: opts.onAdded });
    };
    return b;
  };

  // при запуске: удалить временные документы и временные папки прошлого сеанса
  A.purge = function () {
    var ds = A.temps(), F = RC.folders ? RC.folders() : [], tf = F.filter(function (f) { return f.temp; });
    tf.forEach(function (f) { try { RC.native.releaseFolder(f.uri); } catch (e) { } });
    if (tf.length) { S.settings.folders = F.filter(function (f) { return !f.temp; }); RC.saveSettings(); }
    if (!ds.length) return Promise.resolve(0);
    return ds.reduce(function (p, d) { return p.then(function () { return RC.deleteDoc(d.id); }).catch(function () { }); }, Promise.resolve()).then(function () { return ds.length; });
  };
  // оставить временный документ насовсем (и его папку, если она временная)
  A.keep = function (d) {
    if (!d) return;
    d.temp = false; RC.saveDoc(d);
    if (d.src && d.src.folder) { var f = RC.folderOf(d.src.folder); if (f && f.temp) { f.temp = false; RC.saveSettings(); S.docs.forEach(function (x) { if (x.src && x.src.folder === f.uri && x.temp) { x.temp = false; RC.saveDoc(x); } }); } }
    RC.toast('📌 «' + d.name + '» оставлен насовсем', 2500); RC.refresh();
  };
})(window);
(function (g) {
  'use strict';
  var RC = g.RC, A = RC.DocAdd;
  // кнопка без особой привязки (пустые экраны разделов): открывает то же окно «Добавить документы»
  A.gbtn = function (label) { return '<button data-docadd="1" style="margin-left:6px">' + (label || '➕ Добавить файлы / папку') + '</button>'; };
  document.addEventListener('click', function (e) { var t = e.target && e.target.closest && e.target.closest('[data-docadd]'); if (t) { e.preventDefault(); A.dialog({ title: t.getAttribute('data-docadd-title') || '' }); } });
})(window);
/* 1.63.0: автовставка вопроса в приложение Claude — шаги включения службы «Спецвозможности» */
(function (g) {
  'use strict';
  var RC = g.RC, P = RC.ClaudePaste = {};
  P.state = function () { return RC.native.pasteState ? RC.native.pasteState() : null; };
  P.on = function () { var s = P.state(); return !!(s && s.enabled); };
  P.html = function (id) {
    var s = P.state(), on = !!(s && s.enabled), nat = !!s;
    return '<div id="' + id + '">' +
      '<div class="small" style="margin-bottom:4px">Состояние: ' + (!nat ? '<b>только в приложении на телефоне</b>' : on ? '<b style="color:#2e7d32">✅ служба включена — вопрос вставляется в поле Claude сам</b>' : '<b style="color:#c62828">❌ служба выключена</b>') + '</div>' +
      (on ? '' : '<ol class="small" style="padding-left:18px;margin:4px 0">' +
        '<li><b>Android 13 и новее</b> (программа установлена из APK): сначала «О приложении» → меню ⋮ вверху → <b>«Разрешить ограниченные настройки»</b> (иначе переключатель службы будет серым). <button class="small" data-cp="app">Открыть «О приложении»</button></li>' +
        '<li>Настройки → <b>Спецвозможности</b> → «Установленные приложения» (или «Скачанные службы») → <b>«RCi02: вопрос → Claude»</b> → включить. <button class="small pri" data-cp="a11y">Открыть «Спецвозможности»</button></li>' +
        '<li>Вернитесь сюда — состояние обновится. <button class="small" data-cp="chk">↻ Проверить</button></li></ol>') +
      (s && s.report ? '<div class="small" style="margin:4px 0"><b>Последний отчёт службы:</b><div class="muted" style="white-space:pre-wrap">' + RC.esc(s.report) + '</div></div>' : '') +
      '<div class="small muted">Служба работает только с приложением Claude и только 3 минуты после того, как вы отправили вопрос из программы: находит поле сообщения и вставляет текст один раз. Сама ничего не отправляет и не читает ваши переписки.</div></div>';
  };
  P.wire = function (root, id, redraw) {
    var box = root.querySelector('#' + id); if (!box) return;
    box.onclick = function (e) {
      var t = e.target.closest('[data-cp]'); if (!t) return;
      var a = t.getAttribute('data-cp');
      if (a === 'app') { if (!RC.native.openAppSettings()) RC.toast('Откройте: Настройки → Приложения → «Электросхема RCi02»', 4000); }
      else if (a === 'a11y') { if (!RC.native.a11ySettings()) RC.toast('Откройте: Настройки → Спецвозможности', 4000); }
      else { RC.toast(P.on() ? '✅ Автовставка включена' : 'Служба пока выключена', 2500); if (redraw) redraw(); }
    };
  };
  // после возвращения из настроек — обновить блоки состояния
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    [].forEach.call(document.querySelectorAll('[data-cpbox]'), function (el) { var id = el.getAttribute('data-cpbox'); el.innerHTML = P.html(id); P.wire(el, id); });
  });
  P.guide = function () { };
})(window);
