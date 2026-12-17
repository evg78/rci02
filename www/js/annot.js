/* Пометки на странице документа: маркер, цветная метка, «проверено» + текст. Хранятся на устройстве в отдельном хранилище,
   положение — в долях страницы (не зависит от масштаба). PDF-файл не изменяется. Попадают в резервную копию. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, esc = RC.esc;
  var A = RC.Annot = {};
  var COLORS = { red: ['Красная', '#d32f2f'], yellow: ['Жёлтая', '#f9a825'], green: ['Зелёная', '#2e7d32'], blue: ['Синяя', '#1565c0'] };
  var TYPES = { pin: 'Маркер', dot: 'Метка', ok: 'Проверено' };
  var cache = {}, loaded = false, tool = { type: 'pin', color: 'red' }, cur = { docId: null, page: 1, layer: null };

  function loadAll() {
    if (loaded) return Promise.resolve();
    return RC.DB.all('ann').then(function (a) { cache = {}; (a || []).forEach(function (r) { cache[r.id] = r; }); loaded = true; }, function () { loaded = true; });
  }
  A.list = function (docId, page) {
    return Object.keys(cache).map(function (k) { return cache[k]; }).filter(function (r) { return r.docId === docId && (!page || r.page === page); })
      .sort(function (a, b) { return a.page - b.page || a.ts - b.ts; });
  };
  A.count = function (docId) { return A.list(docId).length; };
  A.reload = function () { loaded = false; return loadAll(); };

  function saveRec(r) { cache[r.id] = r; return RC.DB.put('ann', r); }
  function delRec(id) { delete cache[id]; return RC.DB.del('ann', id); }

  /* ---------- Отрисовка на странице ---------- */
  A.render = function () {
    var L = cur.layer; if (!L) return;
    if (S.settings.annHide) { L.innerHTML = ''; return; }
    var list = A.list(cur.docId, cur.page);
    L.innerHTML = list.map(function (r, i) {
      var c = COLORS[r.color] || COLORS.red;
      return '<b class="am am-' + r.type + '" data-id="' + r.id + '" style="left:' + (r.x * 100).toFixed(3) + '%;top:' + (r.y * 100).toFixed(3) + '%;--c:' + c[1] + '" title="' + esc((TYPES[r.type] || '') + (r.text ? ': ' + r.text : '')) + '">' + (r.type === 'ok' ? '✓' : r.type === 'pin' ? (i + 1) : '') + '</b>';
    }).join('');
  };

  // вызывается просмотрщиком после отрисовки страницы
  A.onRendered = function (docId, page, layer) {
    cur.docId = docId; cur.page = page; cur.layer = layer;
    loadAll().then(function () { if (cur.docId === docId && cur.page === page) A.render(); });
  };

  /* ---------- Режим добавления ---------- */
  var bar = null;
  function barHtml() {
    return '<span class="small" style="padding:0 4px">Коснитесь страницы:</span>' +
      Object.keys(TYPES).map(function (k) { return '<button data-t="' + k + '" class="' + (tool.type === k ? 'on' : '') + '">' + (k === 'pin' ? '📍' : k === 'dot' ? '●' : '✓') + ' ' + TYPES[k] + '</button>'; }).join('') +
      Object.keys(COLORS).map(function (k) { return '<button data-c="' + k + '" class="cc' + (tool.color === k ? ' on' : '') + '" style="--c:' + COLORS[k][1] + '" title="' + COLORS[k][0] + '"></button>'; }).join('') +
      '<button data-x="1" class="pri">Готово</button>';
  }
  A.startMode = function () {
    var V = RC.Viewer; V.annMode = true; S.settings.annHide = false;
    if (!bar) { bar = document.createElement('div'); bar.id = 'v-annbar'; document.getElementById('viewer').appendChild(bar); }
    bar.hidden = false; bar.innerHTML = barHtml();
    bar.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.getAttribute('data-x')) return A.stopMode();
      if (b.getAttribute('data-t')) tool.type = b.getAttribute('data-t');
      if (b.getAttribute('data-c')) tool.color = b.getAttribute('data-c');
      if (tool.type === 'ok' && !b.getAttribute('data-c') && tool.color === 'red') tool.color = 'green';
      bar.innerHTML = barHtml();
    };
    A.render();
  };
  A.stopMode = function () { RC.Viewer.annMode = false; if (bar) bar.hidden = true; };

  // касание страницы в режиме добавления (fx, fy — доли страницы)
  A.onTap = function (fx, fy) {
    if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return;
    var r = { id: 'a' + RC.uid(), docId: cur.docId, page: cur.page, x: +fx.toFixed(4), y: +fy.toFixed(4), type: tool.type, color: tool.color, text: '', ts: Date.now() };
    saveRec(r).then(function () { A.render(); editor(r, true); });
  };

  /* ---------- Редактор метки ---------- */
  function editor(r, isNew) {
    var d = RC.getDoc(r.docId);
    var b = RC.modal('<h3 style="margin:0 0 6px">' + (isNew ? 'Новая пометка' : 'Пометка') + ' · стр. ' + r.page + '</h3>' +
      '<div class="small muted" style="margin-bottom:6px">' + esc(d ? d.name : '') + ' · ' + RC.fmtDate(r.ts) + '</div>' +
      '<textarea id="an-t" rows="3" placeholder="Заметка: что здесь, что проверено, результат">' + esc(r.text) + '</textarea>' +
      '<div class="row wrap" style="margin-top:8px" id="an-ty">' + Object.keys(TYPES).map(function (k) { return '<label class="chip' + (r.type === k ? '' : ' warn') + '" style="cursor:pointer"><input type="radio" name="an-ty" value="' + k + '"' + (r.type === k ? ' checked' : '') + ' style="display:none">' + TYPES[k] + '</label>'; }).join('') + '</div>' +
      '<div class="row wrap" style="margin-top:6px" id="an-co">' + Object.keys(COLORS).map(function (k) { return '<label class="chip" style="cursor:pointer;background:' + COLORS[k][1] + ';color:#fff;' + (r.color === k ? '' : 'opacity:.45') + '"><input type="radio" name="an-co" value="' + k + '"' + (r.color === k ? ' checked' : '') + ' style="display:none">' + COLORS[k][0] + '</label>'; }).join('') + '</div>' +
      '<div class="row wrap" style="margin-top:10px"><button class="danger" id="an-del">Удалить</button><span class="sp"></span><button id="an-no">' + (isNew ? 'Без текста' : 'Отмена') + '</button><button class="pri" id="an-ok">Сохранить</button></div>');
    function sel(name) { var x = b.querySelector('input[name=' + name + ']:checked'); return x ? x.value : null; }
    [].forEach.call(b.querySelectorAll('#an-ty label,#an-co label'), function (lb) {
      lb.onclick = function () { setTimeout(function () { [].forEach.call(b.querySelectorAll('#an-ty label'), function (l) { l.classList.toggle('warn', !l.querySelector('input').checked); }); [].forEach.call(b.querySelectorAll('#an-co label'), function (l) { l.style.opacity = l.querySelector('input').checked ? '' : '.45'; }); }, 0); };
    });
    b.querySelector('#an-no').onclick = RC.closeModal;
    b.querySelector('#an-del').onclick = function () { RC.closeModal(); delRec(r.id).then(function () { A.render(); RC.toast('Пометка удалена', 1800); }); };
    b.querySelector('#an-ok').onclick = function () {
      r.text = b.querySelector('#an-t').value.trim().slice(0, 600); r.type = sel('an-ty') || r.type; r.color = sel('an-co') || r.color; r.ts = Date.now();
      RC.closeModal(); saveRec(r).then(function () { A.render(); });
    };
  }
  // нажатие на метку (вне режима добавления)
  A.onMarker = function (id) { var r = cache[id]; if (r) editor(r, false); };

  /* ---------- Список пометок документа ---------- */
  A.listModal = function (docId, onGo) {
    loadAll().then(function () {
      var d = RC.getDoc(docId), list = A.list(docId);
      var h = '<h3 style="margin:0 0 4px">Пометки · ' + list.length + '</h3><div class="small muted" style="margin-bottom:6px">' + esc(d ? d.name : '') + '</div>';
      h += list.length ? '<div class="picklist">' + list.map(function (r) {
        return '<div class="item" data-id="' + r.id + '" data-p="' + r.page + '" style="cursor:pointer;align-items:flex-start"><span class="am-i" style="--c:' + (COLORS[r.color] || COLORS.red)[1] + '">' + (r.type === 'ok' ? '✓' : r.type === 'pin' ? '📍' : '●') + '</span><span style="flex:1;overflow-wrap:anywhere"><b>стр. ' + r.page + '</b> · ' + TYPES[r.type] + '<br><span class="small">' + (esc(r.text) || '<i class="muted">без текста</i>') + '</span></span></div>';
      }).join('') + '</div>' : '<div class="empty"><p>Пометок нет. Меню «⋯» → «Добавить пометку».</p></div>';
      h += '<div class="row wrap" style="margin-top:10px">' + (list.length ? '<button id="al-copy">Копировать список</button>' : '') + '<span class="sp"></span><button id="al-no">Закрыть</button></div>';
      var b = RC.modal(h); b.classList.add('pickbox');
      b.querySelector('#al-no').onclick = RC.closeModal;
      var cp = b.querySelector('#al-copy');
      if (cp) cp.onclick = function () { RC.native.copy(list.map(function (r) { return 'стр. ' + r.page + ' — ' + TYPES[r.type] + (r.text ? ': ' + r.text : ''); }).join('\n')).then(function () { RC.toast('Скопировано'); }, function () { RC.toast('Не удалось скопировать'); }); };
      [].forEach.call(b.querySelectorAll('.item[data-id]'), function (it) { it.onclick = function () { RC.closeModal(); if (onGo) onGo(+it.getAttribute('data-p')); }; });
    });
  };

  /* ---------- Меню «⋯» в просмотрщике ---------- */
  A.menu = function (docId, page, index) {
    loadAll().then(function () {
      var n = A.count(docId), np = A.list(docId, page).length, pg = index && index.pages && index.pages[page - 1];
      var b = RC.modal('<h3 style="margin:0 0 8px">Стр. ' + page + '</h3><div class="col" style="display:flex;flex-direction:column;gap:8px">' +
        '<button id="vm-add">📍 Добавить пометку на странице' + (np ? ' (здесь уже ' + np + ')' : '') + '</button>' +
        '<button id="vm-list">📋 Пометки документа (' + n + ')</button>' +
        '<button id="vm-vis">' + (S.settings.annHide ? '👁 Показать пометки' : '🙈 Скрыть пометки') + '</button>' +
        '<button id="vm-tr">🧭 Трассировка с этой страницы</button>' +
        '<button id="vm-dg">🩺 Страницу — в журнал диагностики</button>' +
        '<button id="vm-pe">✏️ Править текст страницы (для поиска и ИИ)</button>' +
        '<button id="vm-no">Закрыть</button></div>' +
        '<div class="small muted" style="margin-top:8px">Пометки хранятся только в приложении, PDF-файл не меняется. В резервную копию они попадают.</div>');
      b.querySelector('#vm-no').onclick = RC.closeModal;
      b.querySelector('#vm-add').onclick = function () { RC.closeModal(); A.startMode(); RC.toast('Выберите тип и коснитесь нужного места страницы', 3200); };
      b.querySelector('#vm-list').onclick = function () { RC.closeModal(); A.listModal(docId, function (p) { RC.Viewer.go(p); }); };
      b.querySelector('#vm-vis').onclick = function () { S.settings.annHide = !S.settings.annHide; RC.saveSettings(); RC.closeModal(); A.render(); };
      b.querySelector('#vm-tr').onclick = function () { RC.closeModal(); RC.Trace.openAt(docId, page); };
      b.querySelector('#vm-pe').onclick = function () { RC.closeModal(); RC.PageEdit.open(docId, page); };
      b.querySelector('#vm-dg').onclick = function () { RC.closeModal(); RC.Diag.addPage(docId, page, pg && pg.title); };
    });
  };
})(window);
