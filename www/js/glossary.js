/* Глоссарий пользователя: «термин = как называем/перевод». В запрос к ИИ попадают только термины, встретившиеся в тексте запроса. */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var MAXE = 400;

  function globalList() { return (RC.S && RC.S.settings.glossary) || []; }
  // общий глоссарий + глоссарий рабочего станка (термин станка заменяет одноимённый общий)
  function list() {
    var gl = globalList(), mg = RC.Machines ? RC.Machines.glossary() : [];
    if (!mg.length) return gl;
    var seen = {}; mg.forEach(function (e) { seen[e.t.toLowerCase()] = 1; });
    return mg.concat(gl.filter(function (e) { return !seen[e.t.toLowerCase()]; }));
  }
  function parse(text) {
    var out = [], seen = {};
    String(text || '').split(/\r?\n/).forEach(function (ln) {
      ln = ln.trim(); if (!ln || out.length >= MAXE) return;
      var lm = /^\[([A-Za-z]{2,3})\]\s*(.+)$/.exec(ln), lang = ''; // «[de] Schaft = ремизная рама» — термин только для документов на этом языке
      if (lm) { lang = lm[1].toLowerCase(); ln = lm[2]; }
      var m = /^(.+?)\s*(?:=|→|->|—|\t)\s*(.+)$/.exec(ln); if (!m) return;
      var t = m[1].trim().slice(0, 80), tr = m[2].trim().slice(0, 160), k = lang + '|' + t.toLowerCase();
      if (t && tr && !seen[k]) { seen[k] = 1; var e = { t: t, tr: tr }; if (lang) e.l = lang; out.push(e); }
    });
    return out;
  }
  // блок для запроса; all=true — без отбора (режим агента: страницы ещё не прочитаны)
  // docs — документы запроса: термины с пометкой языка применяются только к документам этого языка
  function block(text, all, docs) {
    var gl = list(); if (!gl.length) return '';
    var langs = null; if (docs) { langs = {}; docs.forEach(function (d) { if (d && d.docLang) langs[d.docLang] = 1; }); }
    var low = String(text || '').toLowerCase(), pick = gl.filter(function (e) { return (!e.l || !langs || langs[e.l]) && (all || low.indexOf(e.t.toLowerCase()) >= 0); });
    pick.sort(function (a, b) { return b.t.length - a.t.length; });
    pick = pick.slice(0, 60);
    if (!pick.length) return '';
    return '\n\n[ГЛОССАРИЙ ПОЛЬЗОВАТЕЛЯ — принятые в этой организации названия и переводы терминов. Используй их при переводе и пояснениях, когда термин встречается в тексте; не придумывай другие значения и не считай глоссарий частью документа]\n' + pick.map(function (e) { return '- ' + e.t + ' = ' + e.tr; }).join('\n');
  }
  function edit() {
    var cur = globalList().map(function (e) { return (e.l ? '[' + e.l + '] ' : '') + e.t + ' = ' + e.tr; }).join('\n');
    var b = RC.modal('<h3 style="margin:0 0 6px">📖 Глоссарий терминов</h3>' +
      '<div class="small muted">По одному термину в строке: «термин = как называем у нас / перевод». Например: <i>Heald frame = ремизная рама</i>. Термин только для документов на одном языке (язык задаётся в «Свойствах документа»): <i>[de] Schaft = ремизная рама</i>. В запрос к ИИ попадают только термины, встретившиеся в вашем вопросе и в отправляемом тексте (до 60). Можно вставить список целиком из заметок.</div>' +
      '<textarea id="gl-t" rows="12" style="margin-top:6px" placeholder="Heald frame = ремизная рама">' + RC.esc(cur) + '</textarea>' +
      '<div class="small muted" id="gl-n" style="margin-top:4px"></div>' +
      '<div class="row wrap" style="margin-top:8px"><button id="gl-copy">Копировать список</button><span class="sp"></span><button id="gl-no">Отмена</button><button class="pri" id="gl-ok">Сохранить</button></div>');
    var ta = b.querySelector('#gl-t');
    function upd() { var n = parse(ta.value).length; b.querySelector('#gl-n').textContent = 'Распознано терминов: ' + n + ' (максимум ' + MAXE + ').'; }
    ta.oninput = upd; upd();
    b.querySelector('#gl-copy').onclick = function () { RC.native.copy(ta.value).then(function () { RC.toast('Скопировано'); }, function () { RC.toast('Не удалось скопировать'); }); };
    b.querySelector('#gl-no').onclick = RC.closeModal;
    b.querySelector('#gl-ok').onclick = function () { RC.S.settings.glossary = parse(ta.value); RC.saveSettings(); RC.closeModal(); RC.toast('Глоссарий сохранён: ' + RC.S.settings.glossary.length, 2400); if (RC.S.tab === 'set') RC.go('set', true); };
  }
  RC.Glossary = { list: list, parse: parse, block: block, edit: edit };
})(window);
