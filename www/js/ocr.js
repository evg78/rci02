/* Офлайн-распознавание текста (Tesseract.js; английский, русский, немецкий, французский, нидерландский) для страниц без текстового слоя.
   Все файлы (скрипт, ядро WASM, языковые данные) лежат внутри приложения, из сети ничего не загружается. */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var base = new URL('js/ocr/', g.location.href).href;
  var loading = null, worker = null, curLang = null;
  var LANGS = [{ id: 'eng', name: 'Английский' }, { id: 'rus', name: 'Русский' }, { id: 'deu', name: 'Немецкий' }, { id: 'fra', name: 'Французский' }, { id: 'nld', name: 'Нидерландский' }];
  var DEFAULT_LANG = 'eng+rus';
  // «eng+deu» → допустимые коды в порядке списка, не более 3; пусто → по умолчанию
  function norm(lang) {
    var want = String(lang || '').split(/[+,\s]+/), out = [];
    LANGS.forEach(function (l) { if (want.indexOf(l.id) >= 0 && out.length < 3) out.push(l.id); });
    return out.length ? out.join('+') : DEFAULT_LANG;
  }

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('Не удалось загрузить модуль OCR')); };
      document.head.appendChild(s);
    });
  }
  function init(lang) {
    lang = norm(lang);
    if (worker && curLang === lang) return Promise.resolve(worker);
    if (loading && curLang === lang) return loading;
    if (worker) { try { worker.terminate(); } catch (e) { } }
    worker = null; curLang = lang;
    var my = loading = (g.Tesseract ? Promise.resolve() : loadScript(base + 'tesseract.min.js')).then(function () {
      return g.Tesseract.createWorker(lang, 1, {
        workerPath: base + 'worker.min.js', corePath: base + 'core/', langPath: base + 'lang/',
        workerBlobURL: false, cacheMethod: 'none', gzip: false, logger: function () { }
      });
    }).then(function (w) { if (loading === my) worker = w; return w; }, function (e) { if (loading === my) { loading = null; curLang = null; } throw e; });
    return my;
  }

  RC.OCR = {
    available: true, LANGS: LANGS, DEFAULT_LANG: DEFAULT_LANG, norm: norm,
    // Распознать страницу pdf.js (номер с 1); lang — например «eng+deu»; возвращает текст
    page: function (pdf, pageNo, lang) {
      return init(lang).then(function (w) {
        return pdf.getPage(pageNo).then(function (page) {
          var v1 = page.getViewport({ scale: 1 }), sc = Math.min(3, 2600 / Math.max(v1.width, v1.height) * 1.0);
          sc = Math.max(1.2, sc);
          var vp = page.getViewport({ scale: sc }), c = document.createElement('canvas');
          c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
          var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
          return page.render({ canvasContext: ctx, viewport: vp }).promise.then(function () {
            page.cleanup();
            return w.recognize(c);
          }).then(function (r) { c.width = c.height = 0; return (r && r.data && r.data.text) || ''; });
        });
      });
    },
    // Распознать готовое изображение (canvas/img/blob) — фото, снимок экрана
    image: function (src, lang) { return init(lang).then(function (w) { return w.recognize(src); }).then(function (r) { return (r && r.data && r.data.text) || ''; }); },
    // 1.67.0: распознать с параметрами: opts.psm (6 — блок, 7 — одна строка, 11 — разреженный текст), opts.white — допустимые символы; → {text, conf}
    image2: function (src, lang, opts) {
      opts = opts || {};
      return init(lang).then(function (w) {
        var P = { tessedit_pageseg_mode: String(opts.psm || 6), tessedit_char_whitelist: opts.white || '', preserve_interword_spaces: '1' };
        return w.setParameters(P).then(function () { return w.recognize(src); }).then(function (r) {
          return w.setParameters({ tessedit_pageseg_mode: '3', tessedit_char_whitelist: '' }).then(function () { return { text: (r && r.data && r.data.text) || '', conf: (r && r.data && r.data.confidence) || 0 }; });
        });
      });
    },
    terminate: function () { if (worker) { worker.terminate(); worker = null; loading = null; curLang = null; } }
  };
})(window);
