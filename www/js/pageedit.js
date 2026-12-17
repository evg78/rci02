/* Правка текста страницы в индексе (для сканов и плохого распознавания): меняется только текст для поиска и для ИИ, PDF не изменяется.
   Правки хранятся в записи документа (doc.edits) и накладываются поверх индекса — «Обработать заново» их не стирает. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, esc = RC.esc;
  var PE = RC.PageEdit = {};

  PE.count = function (doc) { return doc && doc.edits ? Object.keys(doc.edits).length : 0; };

  function apply(doc, n, text) {
    doc.edits = doc.edits || {};
    if (text === null) delete doc.edits[n]; else doc.edits[n] = text;
    if (!Object.keys(doc.edits).length) doc.edits = null;
    delete S.searchers[doc.id];
    return RC.saveDoc(doc);
  }

  // docId, page — страница; текущий текст берётся из индекса (с уже применёнными правками)
  PE.open = function (docId, page) {
    var doc = RC.getDoc(docId); if (!doc) return;
    RC.loadIndex(docId).then(function (ix) {
      var pg = ix && ix.pages && ix.pages[page - 1];
      if (!pg) { RC.toast('Документ не проиндексирован — править нечего', 3200); return; }
      var edited = !!pg.edited, orig = edited ? pg.origText : pg.text;
      var b = RC.modal('<h3 style="margin:0 0 4px">Текст страницы ' + page + '</h3>' +
        '<div class="small muted" style="margin-bottom:6px">' + esc(doc.name) + (pg.ocr ? ' · распознано OCR' : ' · текстовый слой PDF') + (edited ? ' · <b>есть правка</b>' : '') + '</div>' +
        '<div class="small" style="margin-bottom:6px">Исправьте ошибки распознавания: так поиск и ИИ получат верный текст. PDF-файл не меняется. Исправленный текст ИИ считает текстом документа — правьте только то, что действительно написано на странице.</div>' +
        '<textarea id="pe-t" rows="12" style="font-family:monospace;font-size:12px">' + esc(pg.text) + '</textarea>' +
        '<div class="small muted" id="pe-n" style="margin-top:4px"></div>' +
        (RC.OCR ? '<div class="row wrap" style="margin-top:8px"><select id="pe-l" style="flex:1">' + [['eng+rus', 'Английский + русский'], ['eng', 'Английский'], ['rus', 'Русский'], ['deu+eng', 'Немецкий + английский'], ['fra+eng', 'Французский + английский'], ['nld+eng', 'Нидерландский + английский'], ['deu+rus', 'Немецкий + русский']].map(function (l) { return '<option value="' + l[0] + '"' + (RC.OCR.norm(doc.ocrLang) === l[0] ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('') + '</select><button id="pe-ocr">Распознать заново</button></div>' : '') +
        '<div class="row wrap" style="margin-top:10px">' + (edited ? '<button id="pe-rev">Вернуть исходный</button>' : '') + '<span class="sp"></span><button id="pe-no">Отмена</button><button class="pri" id="pe-ok">Сохранить</button></div>');
      var ta = b.querySelector('#pe-t');
      function upd() { b.querySelector('#pe-n').textContent = 'Символов: ' + ta.value.length + (ta.value.length > 200000 ? ' — слишком много' : ''); }
      ta.oninput = upd; upd();
      b.querySelector('#pe-no').onclick = RC.closeModal;
      b.querySelector('#pe-ok').onclick = function () {
        var t = ta.value; if (t.length > 200000) { RC.toast('Текст слишком длинный'); return; }
        RC.closeModal();
        apply(doc, page, t === orig ? null : t).then(function () { RC.toast(t === orig ? 'Текст как в исходном' : 'Правка сохранена', 2400); if (S.tab === 'docs') RC.go('docs', true); });
      };
      var rv = b.querySelector('#pe-rev'); if (rv) rv.onclick = function () { RC.closeModal(); apply(doc, page, null).then(function () { RC.toast('Исходный текст возвращён', 2400); if (S.tab === 'docs') RC.go('docs', true); }); };
      var ob = b.querySelector('#pe-ocr');
      if (ob) ob.onclick = function () {
        var lang = b.querySelector('#pe-l').value; ob.disabled = true; ob.textContent = 'Распознаю…';
        RC.Pdf.load(docId).then(function (pdf) { return RC.OCR.page(pdf, page, lang); }).then(function (t) {
          if (!b.isConnected) return; ta.value = (t || '').trim(); upd(); ob.disabled = false; ob.textContent = 'Распознать заново';
          RC.toast('Распознано. Проверьте текст и нажмите «Сохранить»', 3200);
        }).catch(function (e) { ob.disabled = false; ob.textContent = 'Распознать заново'; RC.toast('Не удалось распознать: ' + (e && e.message || e), 4200); });
      };
    });
  };
})(window);
