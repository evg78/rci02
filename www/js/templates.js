/* Шаблоны: вопросы к ИИ с подстановкой ({обозначение}, {код}…) и чек-листы для журнала диагностики.
   Встроенные шаблоны — общие заготовки, не содержимое какого-либо документа: чек-листы нужно привести в соответствие с регламентом вашего предприятия. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, esc = RC.esc;
  var T = RC.Templates = {};

  var BUILTIN = [
    { id: 'q1', kind: 'q', name: 'Где используется обозначение', text: 'Найди все страницы, где встречается {обозначение}. Для каждой коротко опиши, что это за цепь и какую роль в ней играет это обозначение.' },
    { id: 'q2', kind: 'q', name: 'Питание и сигнал компонента', text: 'Откуда {обозначение} получает питание и управляющий сигнал и куда идёт его выход? Укажи страницы. Что прямо показано на схеме, а что лишь предположение — раздели.' },
    { id: 'q3', kind: 'q', name: 'Контакты реле / контактора', text: 'Какие контакты и клеммы {обозначение} используются и в каких цепях? Для каждого — страница и обозначение клеммы.' },
    { id: 'q4', kind: 'q', name: 'Код неисправности', text: 'Что означает код неисправности {код}? Какие проверки или действия по нему указаны в документе? Приведи точные формулировки и страницы.' },
    { id: 'q5', kind: 'q', name: 'Сравнить две страницы', text: 'Чем отличаются цепи на страницах {первая страница} и {вторая страница}? Перечисли различия только по тексту этих страниц.' },
    { id: 'q6', kind: 'q', name: 'Порядок проверки при симптоме', text: 'Станок остановился с симптомом: {симптом}. Какие проверки логично выполнить по документу и в каком порядке? Ничего не добавляй от себя: то, чего нет в документе, отметь как предположение, а в конце напомни о мерах электробезопасности.' },
    { id: 'c1', kind: 'check', name: 'Осмотр шкафа управления (заготовка)', text: 'Отключить питание, заблокировать и убедиться в отсутствии напряжения по правилам предприятия\nВизуальный осмотр: следы перегрева, влаги, пыли, повреждения изоляции\nПроверить затяжку клемм и разъёмов (по инструкции предприятия)\nПроверить вентиляторы и фильтры шкафа\nСверить маркировку проводов и клемм с документом' },
    { id: 'c2', kind: 'check', name: 'Проверка датчика (заготовка)', text: 'Проверить крепление и положение датчика\nПроверить кабель и разъём датчика на повреждения\nПроверить индикацию датчика (светодиод)\nНайти датчик на схеме и сверить обозначение входа и клемму\nПроверить сигнал на входе управления (по схеме, с соблюдением электробезопасности)' },
    { id: 'c3', kind: 'check', name: 'Нет питания 24 В (заготовка)', text: 'Найти на схеме цепь питания 24 В и её источник\nПроверить защитный автомат и предохранители цепи\nПроверить наличие напряжения на выходе блока питания (с соблюдением электробезопасности)\nПроследить цепь по клеммам и разъёмам до потребителя\nЗаписать результаты измерений в журнал' }
  ];
  // чек-листы обслуживания из руководства по обслуживанию CRPT (раздел A.2 «Overview of maintenance intervals»), данные — js/data/maint_data.js
  (function () {
    var M = g.Sim && g.Sim.MAINT; if (!M || !M.sets) return;
    var names = { daily: 'Ежедневно', weekly: 'Еженедельно', monthly: 'Ежемесячно / раз в два месяца', six: 'Раз в полгода', h5000: 'Каждые 5000 ч (не реже раза в год)', two: 'Раз в два года', motor: 'Смазка главного двигателя (6000 ч)', filters: 'Фильтры жаккарда и PS (250 ч)' };
    Object.keys(names).forEach(function (k) {
      var st = M.sets[k]; if (!st) return;
      BUILTIN.push({ id: 'm_' + k, kind: 'check', name: 'Обслуживание: ' + names[k] + ' (CRPT)', text: ['Перед работами: отключить питание, заблокировать и убедиться в отсутствии напряжения (инструкции станка и предприятия)'].concat(st.items.map(function (it) { return it[0] + ': ' + it[1]; })).join('\n') });
    });
  })();
  T.BUILTIN = BUILTIN;
  function userList() { return Array.isArray(S.settings.templates) ? S.settings.templates : (S.settings.templates = []); }
  T.all = function (kind) { return BUILTIN.concat(userList()).filter(function (t) { return !kind || t.kind === kind; }); };
  T.get = function (id) { var r = null; T.all().forEach(function (t) { if (t.id === id) r = t; }); return r; };

  // плейсхолдеры {…} в порядке появления
  T.placeholders = function (text) { var out = [], m, re = /\{([^{}]{1,40})\}/g; while ((m = re.exec(text))) if (out.indexOf(m[1]) < 0) out.push(m[1]); return out; };
  T.fill = function (text, vals) { return String(text).replace(/\{([^{}]{1,40})\}/g, function (all, k) { return vals[k] != null ? vals[k] : all; }); };
  T.steps = function (text) { return String(text || '').split(/\r?\n/).map(function (l) { return l.replace(/^\s*(?:\d{1,2}[.)]|[-•*])\s*/, '').trim(); }).filter(Boolean).slice(0, 60); };

  // запрос значений плейсхолдеров по очереди; null — отмена
  function askVals(t, names, i, vals) {
    if (i >= names.length) return Promise.resolve(vals);
    return RC.prompt(t.name + ': ' + names[i], '', names[i]).then(function (v) {
      if (v === null) return null;
      vals[names[i]] = v.trim() || '{' + names[i] + '}'; return askVals(t, names, i + 1, vals);
    });
  }
  // применить шаблон вопроса → текст для поля ввода
  T.applyQuestion = function (t) {
    return askVals(t, T.placeholders(t.text), 0, {}).then(function (vals) { return vals ? T.fill(t.text, vals) : null; });
  };

  function pickModal(kind, cb) {
    var list = T.all(kind);
    var b = RC.modal('<h3 style="margin:0 0 6px">' + (kind === 'check' ? '📋 Чек-листы' : '📋 Шаблоны вопросов') + '</h3>' +
      (kind === 'check' ? '<div class="small muted" style="margin-bottom:6px">Заготовки не взяты из вашего документа — приведите их в соответствие с регламентом предприятия.</div>' : '<div class="small muted" style="margin-bottom:6px">Текст подставится в поле ввода, отправить его можно после правки.</div>') +
      '<div class="picklist">' + list.map(function (t) { return '<div class="item" data-id="' + t.id + '" style="cursor:pointer;align-items:flex-start"><span style="flex:1;overflow-wrap:anywhere"><b>' + esc(t.name) + '</b>' + (t.id.charAt(0) === 'u' ? ' <span class="chip">мой</span>' : '') + '<br><span class="small muted">' + esc(t.text.replace(/\s+/g, ' ').slice(0, 90)) + '…</span></span></div>'; }).join('') + '</div>' +
      '<div class="row wrap" style="margin-top:10px"><button id="tp-man">Управление шаблонами</button><span class="sp"></span><button id="tp-no">Закрыть</button></div>');
    b.classList.add('pickbox');
    b.querySelector('#tp-no').onclick = RC.closeModal;
    b.querySelector('#tp-man').onclick = function () { T.manage(); };
    [].forEach.call(b.querySelectorAll('.item[data-id]'), function (it) { it.onclick = function () { var t = T.get(it.getAttribute('data-id')); RC.closeModal(); cb(t); }; });
  }

  // шаблон вопроса → поле ввода чата
  T.pickQuestion = function () {
    pickModal('q', function (t) {
      T.applyQuestion(t).then(function (txt) { if (txt !== null) { if (RC.chatFill) RC.chatFill(txt); else RC.native.copy(txt); } });
    });
  };
  // чек-лист → новая запись журнала диагностики
  T.pickChecklist = function (onDone) {
    pickModal('check', function (t) {
      RC.prompt('Название записи журнала', t.name.replace(/\s*\(заготовка\)/, ''), 'Например: ТО шкафа, станок №3').then(function (title) {
        if (title === null) return;
        RC.Diag.create(title.trim() || t.name, { docId: (RC.activeDoc() || {}).id || null }).then(function (s) {
          return RC.Diag.setSteps(s, T.steps(t.text)).then(function () { S.diagCur = s.id; RC.go('diag'); });
        });
      });
    });
  };

  /* ---------- Управление ---------- */
  function editT(t, isNew) {
    var b = RC.modal('<h3 style="margin:0 0 6px">' + (isNew ? 'Новый шаблон' : 'Шаблон') + '</h3>' +
      '<label class="f">Название</label><input type="text" id="te-n" value="' + esc(t.name) + '" maxlength="80">' +
      '<div class="seg" style="margin:8px 0"><button data-k="q" class="' + (t.kind === 'q' ? 'on' : '') + '">Вопрос к ИИ</button><button data-k="check" class="' + (t.kind === 'check' ? 'on' : '') + '">Чек-лист</button></div>' +
      '<textarea id="te-t" rows="8" placeholder="Вопрос: «Что делает {обозначение}?» — значения в фигурных скобках спросим при использовании. Чек-лист: один шаг в строке.">' + esc(t.text) + '</textarea>' +
      '<div class="row wrap" style="margin-top:10px"><span class="sp"></span><button id="te-no">Отмена</button><button class="pri" id="te-ok">Сохранить</button></div>');
    var kind = t.kind;
    [].forEach.call(b.querySelectorAll('.seg button'), function (x) { x.onclick = function () { kind = x.getAttribute('data-k'); [].forEach.call(b.querySelectorAll('.seg button'), function (y) { y.classList.toggle('on', y === x); }); }; });
    b.querySelector('#te-no').onclick = T.manage;
    b.querySelector('#te-ok').onclick = function () {
      var n = b.querySelector('#te-n').value.trim(), tx = b.querySelector('#te-t').value.trim();
      if (!n || !tx) { RC.toast('Введите название и текст'); return; }
      var rec = { id: t.id, kind: kind, name: n.slice(0, 80), text: tx.slice(0, 4000) }, l = userList(), at = -1;
      l.forEach(function (x, i) { if (x.id === rec.id) at = i; });
      if (at >= 0) l[at] = rec; else l.push(rec);
      RC.saveSettings(); T.manage();
    };
  }
  T.manage = function () {
    var ul = userList();
    var b = RC.modal('<h3 style="margin:0 0 6px">Шаблоны</h3><div class="small muted">Встроенные шаблоны можно копировать для правки. Свои хранятся на устройстве и входят в резервную копию настроек.</div>' +
      '<div class="picklist" style="margin-top:6px">' + T.all().map(function (t) {
        var mine = t.id.charAt(0) === 'u';
        return '<div class="item" style="align-items:flex-start"><span style="flex:1;overflow-wrap:anywhere"><b>' + esc(t.name) + '</b> <span class="chip">' + (t.kind === 'check' ? 'чек-лист' : 'вопрос') + '</span></span>' + (mine ? '<button data-a="edit" data-id="' + t.id + '">✎</button><button class="danger" data-a="del" data-id="' + t.id + '">✕</button>' : '<button data-a="copy" data-id="' + t.id + '">⧉</button>') + '</div>';
      }).join('') + '</div><div class="row wrap" style="margin-top:10px"><button class="pri" id="tm-new">＋ Новый шаблон</button><span class="sp"></span><button id="tm-no">Закрыть</button></div>');
    b.classList.add('pickbox');
    b.querySelector('#tm-no').onclick = RC.closeModal;
    b.querySelector('#tm-new').onclick = function () { editT({ id: 'u' + RC.uid(), kind: 'q', name: '', text: '' }, true); };
    [].forEach.call(b.querySelectorAll('button[data-a]'), function (btn) {
      btn.onclick = function () {
        var t = T.get(btn.getAttribute('data-id')), a = btn.getAttribute('data-a'); if (!t) return;
        if (a === 'copy') editT({ id: 'u' + RC.uid(), kind: t.kind, name: t.name + ' (копия)', text: t.text }, true);
        else if (a === 'edit') editT(JSON.parse(JSON.stringify(t)), false);
        else if (a === 'del') RC.confirm('Удалить шаблон?', t.name, 'Удалить', true).then(function (ok) { if (ok) { S.settings.templates = ul.filter(function (x) { return x.id !== t.id; }); RC.saveSettings(); } T.manage(); });
      };
    });
  };
})(window);
