/* «Станок / установка»: объект, объединяющий документы (схема, руководство, каталог запчастей…), свой глоссарий и заметку.
   К станку «привязаны» через его документы закладки и пометки, а явно (поле machineId) — беседы и журналы диагностики.
   Активный станок фильтрует список документов, беседы и журнал; новая беседа создаётся сразу с документами станка. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, esc = RC.esc;
  var M = RC.Machines = {};

  function all() { return Array.isArray(S.settings.machines) ? S.settings.machines : (S.settings.machines = []); }
  M.list = all;
  M.get = function (id) { var a = all(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; };
  M.active = function () { return M.get(S.settings.machine); };
  M.activeId = function () { var m = M.active(); return m ? m.id : null; };
  M.setActive = function (id) { S.settings.machine = id && M.get(id) ? id : null; RC.saveSettings(); };
  M.docs = function (m) { return (m ? m.docIds || [] : []).map(RC.getDoc).filter(Boolean); };
  M.ofDoc = function (docId) { return all().filter(function (m) { return (m.docIds || []).indexOf(docId) >= 0; }); };
  // документы, видимые в списках: у активного станка — его документы (если не включено «показывать все»)
  M.visible = function (docs) {
    var m = M.active(); if (!m || S.settings.machineAll) return docs;
    return docs.filter(function (d) { return (m.docIds || []).indexOf(d.id) >= 0; });
  };
  // к какому станку относится беседа: явная привязка, иначе станок, документы которого включают все документы беседы
  M.ofConv = function (c) {
    if (c.machineId && M.get(c.machineId)) return c.machineId;
    var ids = c.mode === 'selected' ? (c.docIds || []) : [];
    if (!ids.length) return null;
    var hit = all().filter(function (m) { return ids.every(function (id) { return (m.docIds || []).indexOf(id) >= 0; }); });
    return hit.length === 1 ? hit[0].id : null;
  };
  // беседы без привязки к станку (старые) видны всегда; скрываются только беседы, явно относящиеся к другому станку
  M.convVisible = function (c) { var m = M.active(), o = m ? M.ofConv(c) : null; return !m || !!S.settings.machineAllConvs || !o || o === m.id; };
  // поля для новой беседы (документы активного станка)
  M.newConv = function (max) {
    var m = M.active(); if (!m) return {};
    var ids = M.docs(m).filter(function (d) { return d.status === 'ready'; }).map(function (d) { return d.id; }).slice(0, max || 6);
    var r = { machineId: m.id }; if (ids.length) { r.mode = 'selected'; r.docIds = ids; }
    return r;
  };
  // глоссарий станка (разобранный)
  M.glossary = function () { var m = M.active(); return m && m.glossary ? RC.Glossary.parse(m.glossary) : []; };

  M.summary = function (m) {
    var ids = m.docIds || [], inDocs = function (x) { return ids.indexOf(x.docId) >= 0; };
    return Promise.all([RC.chatConvs ? RC.chatConvs() : Promise.resolve([]), RC.DB.all('ubm'), RC.DB.all('ann'), RC.DB.all('diag')]).then(function (r) {
      return {
        docs: M.docs(m).length,
        convs: r[0].filter(function (c) { return M.ofConv(c) === m.id; }).length,
        ubm: r[1].filter(inDocs).length,
        ann: r[2].filter(inDocs).length,
        diag: r[3].filter(function (d) { return d.machineId === m.id; }).length,
        gl: m.glossary ? RC.Glossary.parse(m.glossary).length : 0
      };
    });
  };

  /* ---------- Окна ---------- */
  M.manage = function () {
    var list = all(), act = S.settings.machine;
    var h = '<h3 style="margin:0 0 4px">🏭 Станки / установки</h3><div class="small muted" style="margin-bottom:8px">Станок объединяет документы (схему, руководство, каталог запчастей), свой глоссарий и заметку. Беседы, закладки, пометки и журнал диагностики отбираются по станку. Документы и данные не копируются и не удаляются.</div>';
    if (!list.length) h += '<div class="empty"><p>Станков пока нет. Создайте первый — например, «RCi02 №3» — и отметьте его документы.</p></div>';
    h += '<div class="picklist" id="mh-list">' + list.map(function (m) {
      var nd = M.docs(m).length;
      return '<div class="item" data-id="' + m.id + '" style="align-items:flex-start;cursor:pointer"><div style="flex:1;overflow-wrap:anywhere">' + (m.id === act ? '● ' : '○ ') + '<b>' + esc(m.name) + '</b><br><span class="small muted">документов: ' + nd + (m.note ? ' · ' + esc(m.note.slice(0, 70)) : '') + '</span></div></div>';
    }).join('') + '</div>' +
      (list.length ? '<label class="row" style="margin-top:8px"><input type="checkbox" id="mh-all"' + (S.settings.machineAll ? ' checked' : '') + '> <span class="small">Показывать на вкладке «Документы» все документы, а не только станка</span></label>' +
        '<label class="row" style="margin-top:4px"><input type="checkbox" id="mh-allc"' + (S.settings.machineAllConvs ? ' checked' : '') + '> <span class="small">Показывать беседы всех станков</span></label>' : '') +
      '<div class="row wrap" style="margin-top:10px"><button id="mh-new" class="pri">＋ Новый станок</button><button id="mh-in">📥 Принять пакет</button>' + (act ? '<button id="mh-off">Не выбирать станок</button>' : '') + '<span class="sp"></span><button id="mh-no">Закрыть</button></div>';
    var b = RC.modal(h); b.classList.add('pickbox');
    b.querySelector('#mh-no').onclick = function () { RC.closeModal(); refreshView(); };
    b.querySelector('#mh-new').onclick = function () { M.edit(null); };
    b.querySelector('#mh-in').onclick = function () { RC.Pack.importDialog(); };
    var off = b.querySelector('#mh-off'); if (off) off.onclick = function () { M.setActive(null); M.manage(); };
    var ca = b.querySelector('#mh-all'); if (ca) ca.onchange = function () { S.settings.machineAll = ca.checked; RC.saveSettings(); };
    var cc = b.querySelector('#mh-allc'); if (cc) cc.onchange = function () { S.settings.machineAllConvs = cc.checked; RC.saveSettings(); };
    [].forEach.call(b.querySelectorAll('.item[data-id]'), function (it) { it.onclick = function () { M.card(it.getAttribute('data-id')); }; });
  };

  function refreshView() { if (S.tab === 'docs' || S.tab === 'set') RC.go(S.tab, true); }

  M.card = function (id) {
    var m = M.get(id); if (!m) return M.manage();
    var b = RC.modal('<h3 style="margin:0 0 4px">' + esc(m.name) + '</h3>' + (m.note ? '<div class="small" style="margin-bottom:6px;overflow-wrap:anywhere">' + esc(m.note) + '</div>' : '') +
      '<div class="small muted" id="mc-sum">Считаю…</div>' +
      '<div class="small" style="margin-top:8px"><b>Документы:</b><br>' + (M.docs(m).map(function (d) { return '• ' + esc(d.name); }).join('<br>') || '— нет —') + '</div>' +
      '<div class="col" style="display:flex;flex-direction:column;gap:8px;margin-top:12px">' +
      (S.settings.machine === m.id ? '<div class="chip ok" style="align-self:flex-start">✓ Рабочий станок</div>' : '<button class="pri" id="mc-act">Работаю с этим станком</button>') +
      '<button id="mc-pack">📦 Пакет для коллеги (отправить)</button><button id="mc-edit">✏️ Изменить (название, документы, глоссарий)</button><button class="danger" id="mc-del">🗑 Удалить станок</button><button id="mc-no">← К списку</button></div>');
    b.querySelector('#mc-no').onclick = M.manage;
    var a = b.querySelector('#mc-act'); if (a) a.onclick = function () { M.setActive(m.id); RC.toast('Рабочий станок: ' + m.name, 2400); M.card(m.id); };
    b.querySelector('#mc-pack').onclick = function () { RC.Pack.exportDialog(m.id); };
    b.querySelector('#mc-edit').onclick = function () { M.edit(m.id); };
    b.querySelector('#mc-del').onclick = function () {
      RC.confirm('Удалить станок?', '«' + m.name + '» будет удалён из списка. Документы, беседы, закладки, пометки и журналы остаются.', 'Удалить', true).then(function (ok) {
        if (!ok) return; S.settings.machines = all().filter(function (x) { return x.id !== m.id; }); if (S.settings.machine === m.id) S.settings.machine = null; RC.saveSettings(); M.manage();
      });
    };
    M.summary(m).then(function (s) {
      var el = b.querySelector('#mc-sum'); if (!el) return;
      el.innerHTML = 'Документов: <b>' + s.docs + '</b> · бесед: <b>' + s.convs + '</b> · закладок: <b>' + s.ubm + '</b> · пометок на страницах: <b>' + s.ann + '</b> · записей журнала диагностики: <b>' + s.diag + '</b> · терминов глоссария: <b>' + s.gl + '</b>';
    });
  };

  M.edit = function (id) {
    var m = id ? M.get(id) : null, docs = S.docs.slice();
    var b = RC.modal('<h3 style="margin:0 0 8px">' + (m ? 'Изменить станок' : 'Новый станок') + '</h3>' +
      '<label class="small">Название</label><input id="me-name" value="' + esc(m ? m.name : '') + '" placeholder="Например: RCi02 №3, участок 2">' +
      '<label class="small" style="margin-top:8px;display:block">Заметка (серийный номер, цех…)</label><input id="me-note" value="' + esc(m ? m.note || '' : '') + '">' +
      '<div class="small" style="margin-top:8px"><b>Документы станка</b></div>' +
      (docs.length ? '<div class="picklist" style="max-height:30vh">' + docs.map(function (d) { return '<label class="item" style="gap:8px"><input type="checkbox" class="me-d" value="' + d.id + '"' + (m && (m.docIds || []).indexOf(d.id) >= 0 ? ' checked' : '') + '> <span style="overflow-wrap:anywhere">' + esc(d.name) + '</span></label>'; }).join('') + '</div>' : '<div class="small muted">Документов нет — добавьте их на вкладке «Документы».</div>') +
      '<label class="small" style="margin-top:8px;display:block">Глоссарий станка («термин = перевод», по строке; действует только при выбранном станке)</label><textarea id="me-gl" rows="5">' + esc(m && m.glossary ? m.glossary : '') + '</textarea>' +
      '<div class="row wrap" style="margin-top:10px"><span class="sp"></span><button id="me-no">Отмена</button><button class="pri" id="me-ok">Сохранить</button></div>');
    b.querySelector('#me-no').onclick = function () { if (m) M.card(m.id); else M.manage(); };
    b.querySelector('#me-ok').onclick = function () {
      var name = b.querySelector('#me-name').value.trim(); if (!name) { RC.toast('Введите название станка'); return; }
      var ids = [].map.call(b.querySelectorAll('.me-d:checked'), function (x) { return x.value; });
      var rec = m || { id: 'm' + RC.uid() };
      rec.name = name.slice(0, 80); rec.note = b.querySelector('#me-note').value.trim().slice(0, 200); rec.docIds = ids; rec.glossary = b.querySelector('#me-gl').value.slice(0, 20000);
      if (!m) { all().push(rec); if (!S.settings.machine) S.settings.machine = rec.id; }
      RC.saveSettings(); RC.toast('Станок сохранён'); M.card(rec.id);
    };
  };

  // полоса «Рабочий станок» для вкладки «Документы»
  M.bar = function () {
    var list = all(), m = M.active();
    if (!list.length) return '<div class="card"><div class="row"><b>🏭 Станки / установки</b><span class="sp"></span><button id="m-open">Создать</button></div><div class="small muted" style="margin-top:4px">Объедините документы одного станка и работайте с ним отдельно от остальных.</div></div>';
    return '<div class="card"><div class="row"><b>🏭 ' + (m ? esc(m.name) : 'Станок не выбран') + '</b><span class="sp"></span><button id="m-open">Станки…</button></div>' +
      (m ? '<div class="small muted" style="margin-top:4px">Документов станка: ' + M.docs(m).length + (S.settings.machineAll ? ' · показаны все документы' : ' · показаны только документы станка') + '</div>' : '') + '</div>';
  };
  M.bindBar = function (view) { var o = view.querySelector('#m-open'); if (o) o.onclick = M.manage; };
})(window);
