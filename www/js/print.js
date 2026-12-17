/* 1.64.0 — 🖨 Печать из любого раздела: на принтер или «Сохранить как PDF» через системное окно печати Android,
   а также сохранение / отправка в PDF и JPG.
   Источник: { title, doc } — документ экспорта (RC.Share: заголовок, цветные блоки, фото),
             { title, pdf: { docId, page } } — страницы документа из базы (просмотрщик),
             { title, img: { src, cap } } — картинка. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, esc = RC.esc;
  var P = RC.Print = {};
  P.last = null; // для тестов: { how, fmt, pages, name, size }
  var MAXP = 60;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + pad(d.getMinutes()); }
  function safe(t) { return RC.Share ? RC.Share.safeName(t) : String(t || 'печать').slice(0, 60); }
  function toB64(u) { var s = '', CH = 0x8000; for (var i = 0; i < u.length; i += CH) s += String.fromCharCode.apply(null, u.subarray(i, i + CH)); return btoa(s); }
  function b64ToU8(b) { var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function dataUrlBytes(u) { return b64ToU8(String(u).split(',')[1] || ''); }
  function webDownload(name, mime, bytes) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: mime })); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  function getDoc(src) { var d = src.doc; if (typeof d === 'function') d = d(); return Promise.resolve(d); }

  /* ---------- страницы документа ---------- */
  function pageList(src, sel) {
    var p = src.pdf, n = p.total || 1;
    if (sel.what === 'all') { var a = []; for (var i = 1; i <= n; i++) a.push(i); return a; }
    if (sel.what === 'range') {
      var f = Math.max(1, Math.min(n, +sel.from || 1)), t = Math.max(1, Math.min(n, +sel.to || f)), r = [];
      if (t < f) { var x = f; f = t; t = x; }
      for (var j = f; j <= t; j++) r.push(j); return r;
    }
    return [p.page || 1];
  }
  // страница → canvas (белый фон), ширина до maxW пикселей
  function renderPage(docId, n, maxW) {
    return RC.Pdf.load(docId).then(function (pdf) { return pdf.getPage(n); }).then(function (page) {
      var v1 = page.getViewport({ scale: 1 }), sc = Math.min(4, (maxW || 2400) / v1.width), vp = page.getViewport({ scale: sc });
      var c = document.createElement('canvas'); c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      return page.render({ canvasContext: ctx, viewport: vp }).promise.then(function () { page.cleanup(); return { c: c, wpt: v1.width, hpt: v1.height }; });
    });
  }
  function isPdfFile(d) { return d && d.kind !== 'image' && String(d.ext || 'pdf').toLowerCase() === 'pdf'; }
  function originalBytes(docId) { return fetch(RC.native.docUrl(docId)).then(function (r) { if (!r.ok) throw new Error('файл не открылся'); return r.arrayBuffer(); }).then(function (b) { return new Uint8Array(b); }); }

  /* ---------- PDF ---------- */
  // страницы как картинки → PDF (размер листа = размер страницы)
  function imagesToPdf(imgs, title) {
    return RC.Export.ensureLibs().then(function () {
      var J = g.jspdf.jsPDF, pd = null;
      imgs.forEach(function (im) {
        var w = im.wpt || im.w * 0.75, h = im.hpt || im.h * 0.75, o = w > h ? 'l' : 'p';
        if (!pd) pd = new J({ unit: 'pt', format: [w, h], orientation: o, compress: true });
        else pd.addPage([w, h], o);
        pd.addImage(im.src, 'JPEG', 0, 0, w, h);
      });
      pd.setProperties({ title: title || 'Печать', creator: 'Электросхема RCi02 — ИИ-помощник' });
      return new Uint8Array(pd.output('arraybuffer'));
    });
  }
  P.pdfBytes = function (src, sel) {
    if (src.doc) return getDoc(src).then(function (d) { return RC.Share.pdf(d); });
    if (src.img) return imgSize(src.img.src).then(function (s) { return imagesToPdf([{ src: toJpeg(src.img.src, s), w: s.w, h: s.h }], src.title); });
    var d = RC.getDoc(src.pdf.docId);
    if (sel.what === 'all' && isPdfFile(d)) return originalBytes(src.pdf.docId);
    return P.jpgs(src, sel).then(function (js) { return imagesToPdf(js, src.title); });
  };

  /* ---------- JPG ---------- */
  function imgSize(u) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res({ w: i.naturalWidth, h: i.naturalHeight, el: i }); }; i.onerror = function () { res({ w: 1000, h: 1000, el: null }); }; i.src = u; }); }
  function toJpeg(u, s) {
    if (/^data:image\/jpe?g/i.test(u) || !s || !s.el) return u;
    var c = document.createElement('canvas'); c.width = s.w; c.height = s.h; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(s.el, 0, 0);
    return c.toDataURL('image/jpeg', 0.92);
  }
  // → [{ src: dataURL jpeg, w, h, wpt, hpt, n }]
  P.jpgs = function (src, sel) {
    if (src.img) return imgSize(src.img.src).then(function (s) { return [{ src: toJpeg(src.img.src, s), w: s.w, h: s.h, n: 1 }]; });
    if (src.pdf) {
      var list = pageList(src, sel);
      if (list.length > MAXP) return Promise.reject(new Error('слишком много страниц (' + list.length + '). Для картинок — не больше ' + MAXP + '; весь документ печатайте «На принтер или в PDF»'));
      var out = [], i = 0;
      return (function next() {
        if (i >= list.length) return Promise.resolve(out);
        var n = list[i++]; if (list.length > 2) RC.toast('Готовлю страницу ' + n + ' (' + i + ' из ' + list.length + ')…', 1500);
        return renderPage(src.pdf.docId, n, sel.dpiW || 2400).then(function (r) { out.push({ src: r.c.toDataURL('image/jpeg', 0.9), w: r.c.width, h: r.c.height, wpt: r.wpt, hpt: r.hpt, n: n }); r.c.width = 1; return next(); });
      })();
    }
    // документ экспорта: PDF → страницы → JPG
    return P.pdfBytes(src, sel).then(function (bytes) {
      return pdfjsLib.getDocument({ data: bytes, isEvalSupported: false }).promise.then(function (pdf) {
        var out = [], i = 0;
        return (function next() {
          if (i >= pdf.numPages) { pdf.destroy(); return Promise.resolve(out); }
          i++;
          return pdf.getPage(i).then(function (page) {
            var vp = page.getViewport({ scale: 2.2 }), c = document.createElement('canvas'); c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
            var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
            return page.render({ canvasContext: x, viewport: vp }).promise.then(function () { out.push({ src: c.toDataURL('image/jpeg', 0.9), w: c.width, h: c.height, n: i }); return next(); });
          });
        })();
      });
    });
  };
  // несколько страниц → одна высокая картинка (для отправки одним файлом)
  function stack(js) {
    if (js.length === 1) return Promise.resolve(js[0]);
    var W = Math.min(1800, Math.max.apply(null, js.map(function (j) { return j.w; }))), H = 0, gap = 24;
    var hs = js.map(function (j) { var h = Math.round(j.h * W / j.w); H += h + gap; return h; });
    var k = H > 30000 ? 30000 / H : 1;
    var c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round((H - gap) * k);
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    var y = 0;
    return js.reduce(function (p, j, i) { return p.then(function () { return imgSize(j.src).then(function (s) { if (s.el) x.drawImage(s.el, 0, y, c.width, hs[i] * k); y += (hs[i] + gap) * k; }); }); }, Promise.resolve())
      .then(function () { return { src: c.toDataURL('image/jpeg', 0.88), w: c.width, h: c.height }; });
  }

  /* ---------- действия ---------- */
  function baseName(src, sel) {
    var t = safe(src.title || 'Печать');
    if (src.pdf) { var l = pageList(src, sel); t += l.length === 1 ? ' — стр. ' + l[0] : sel.what === 'all' ? '' : ' — стр. ' + l[0] + '-' + l[l.length - 1]; }
    return t + ' ' + stamp();
  }
  function save(name, mime, bytes, how, last) {
    if (!RC.native.available || !RC.native.saveFile) { webDownload(name, mime, bytes); return Promise.resolve({ web: true }); }
    if (last || how === 'saveas') return RC.Export.saveBytes(name, mime, bytes, how === 'saveas', mime === 'application/pdf' ? 'PDF сохранён' : 'Картинка сохранена');
    return RC.native.saveFile(name, mime, toB64(bytes));
  }
  function send(name, mime, bytes, cap) {
    if (!RC.native.available || !RC.native.shareFile) { webDownload(name, mime, bytes); RC.toast('Файл скачан (режим без приложения)', 3000); return { web: true }; }
    var r = RC.native.shareFile('', name, mime, toB64(bytes), cap || '');
    if (String(r).indexOf('fail') === 0) { RC.toast('Отправить не удалось — сохраняю в «Документы»', 3500); return save(name, mime, bytes, 'save', true); }
    return r;
  }
  // how: print | pdf | pdfas | pdfsend | jpg | jpgas | jpgsend
  P.run = function (src, sel, how) {
    sel = sel || { what: 'page' };
    var name = baseName(src, sel);
    P.last = { how: how, name: name };
    if (how === 'print') {
      var d = src.pdf && RC.getDoc(src.pdf.docId);
      if (src.pdf && sel.what === 'all' && isPdfFile(d) && RC.native.available) {
        var r0 = RC.native.printDoc(src.title || d.name, d.id + '.pdf'); P.last.native = 'doc';
        if (r0.indexOf('fail') !== 0) { RC.toast('Открываю окно печати: выберите принтер или «Сохранить как PDF». Страницы можно выбрать там же.', 4500); return Promise.resolve(r0); }
      }
      RC.toast('Готовлю к печати…', 1800);
      return P.pdfBytes(src, sel).then(function (bytes) {
        P.last.size = bytes.length;
        if (!RC.native.available) { webDownload(name + '.pdf', 'application/pdf', bytes); RC.toast('В браузере печать недоступна — PDF скачан', 3500); return { web: true }; }
        var r = RC.native.printPdf(name, toB64(bytes));
        if (r.indexOf('fail') === 0) { RC.toast('Окно печати не открылось (' + r.replace(/^fail:?/, '') + ') — сохраняю PDF', 4000); return save(name + '.pdf', 'application/pdf', bytes, 'save', true); }
        RC.toast('Окно печати: выберите принтер или «Сохранить как PDF»', 3500);
        return r;
      });
    }
    if (how === 'pdf' || how === 'pdfas' || how === 'pdfsend') {
      RC.toast('Готовлю PDF…', 1800);
      return P.pdfBytes(src, sel).then(function (bytes) {
        P.last.size = bytes.length; P.last.fmt = 'pdf';
        return how === 'pdfsend' ? send(name + '.pdf', 'application/pdf', bytes, src.title) : save(name + '.pdf', 'application/pdf', bytes, how === 'pdfas' ? 'saveas' : 'save', true);
      });
    }
    RC.toast('Готовлю JPG…', 1800);
    return P.jpgs(src, sel).then(function (js) {
      P.last.fmt = 'jpg'; P.last.pages = js.length;
      if (how === 'jpgsend') return stack(js).then(function (one) { var by = dataUrlBytes(one.src); P.last.size = by.length; return send(name + '.jpg', 'image/jpeg', by, src.title); });
      if (how === 'jpgas' && js.length > 1) RC.toast('Несколько страниц: каждая — отдельный файл; папку выберите для каждого', 3500);
      var i = 0;
      return (function next() {
        if (i >= js.length) return Promise.resolve({ files: js.length });
        var j = js[i++], nm = name + (js.length > 1 ? ' (' + (j.n || i) + ')' : '') + '.jpg', by = dataUrlBytes(j.src);
        P.last.size = (P.last.size || 0) + by.length;
        return Promise.resolve(save(nm, 'image/jpeg', by, how === 'jpgas' ? 'saveas' : 'save', i === js.length)).then(next);
      })();
    }).catch(function (e) { throw e; });
  };

  /* ---------- окно «Печать» ---------- */
  P.dialog = function (src) {
    if (!src) return;
    var isPdf = !!src.pdf, tot = isPdf ? (src.pdf.total || (RC.getDoc(src.pdf.docId) || {}).pages || 1) : 0;
    if (isPdf) src.pdf.total = tot;
    var st = S.settings, sel = { what: isPdf ? (st.printWhat === 'all' ? 'all' : 'page') : 'page', from: isPdf ? src.pdf.page : 1, to: isPdf ? src.pdf.page : 1 };
    var b = RC.modal('<h3 style="margin:0 0 2px">🖨 Печать</h3><div class="small muted" style="margin-bottom:8px;overflow-wrap:anywhere">«' + esc(src.title || 'Печать') + '»</div>' +
      (isPdf ? '<div class="small" id="pr-what" style="margin-bottom:8px"><b>Что печатать</b>' +
        '<label class="row" style="margin:3px 0"><input type="radio" name="prw" value="page"' + (sel.what === 'page' ? ' checked' : '') + '> <span>Текущую страницу (' + src.pdf.page + ')</span></label>' +
        '<label class="row" style="margin:3px 0;align-items:center;gap:4px"><input type="radio" name="prw" value="range"> <span>Страницы</span> <input id="pr-f" type="number" min="1" max="' + tot + '" value="' + src.pdf.page + '" style="width:72px"> – <input id="pr-t" type="number" min="1" max="' + tot + '" value="' + Math.min(tot, src.pdf.page + 1) + '" style="width:72px"></label>' +
        '<label class="row" style="margin:3px 0"><input type="radio" name="prw" value="all"' + (sel.what === 'all' ? ' checked' : '') + '> <span>Весь документ (' + tot + ' стр.)</span></label></div>' : '') +
      '<div class="shgrid">' +
      '<button class="pri" data-p="print">🖨 На принтер или в PDF<br><span class="small">системное окно печати Android</span></button>' +
      '<button data-p="pdf">📄 Сохранить PDF</button>' +
      '<button data-p="jpg">🖼 Сохранить JPG</button>' +
      '<button data-p="pdfas">📂 PDF — выбрать папку…</button>' +
      '<button data-p="jpgas">📂 JPG — выбрать папку…</button>' +
      '<button data-p="pdfsend">📤 Отправить PDF…</button>' +
      '<button data-p="jpgsend">📤 Отправить JPG…</button>' +
      '<button data-p="no">Закрыть</button></div>' +
      '<div class="small muted" style="margin-top:8px">«На принтер или в PDF» открывает стандартное окно печати: выберите принтер (Wi-Fi, по USB-OTG или через приложение-службу печати производителя — HP, Canon, Epson, Mopria) или «Сохранить как PDF». ' + (isPdf ? 'Весь документ печатается из исходного файла (чётко, страницы можно выбрать в окне печати); отдельные страницы и JPG — картинкой высокого разрешения.' : 'JPG — каждая страница отдельным файлом; при отправке — одной картинкой.') + '</div>');
    function upd() {
      if (!isPdf) return;
      var r = b.querySelector('input[name=prw]:checked'); sel.what = r ? r.value : 'page';
      sel.from = +b.querySelector('#pr-f').value || 1; sel.to = +b.querySelector('#pr-t').value || sel.from;
    }
    if (isPdf) {
      [].forEach.call(b.querySelectorAll('input[name=prw]'), function (r) { r.onchange = function () { upd(); st.printWhat = sel.what === 'all' ? 'all' : 'page'; RC.saveSettings(); }; });
      ['#pr-f', '#pr-t'].forEach(function (q) { b.querySelector(q).oninput = function () { b.querySelector('input[name=prw][value=range]').checked = true; upd(); }; });
    }
    b.onclick = function (e) {
      var t = e.target.closest('[data-p]'); if (!t) return;
      var how = t.getAttribute('data-p'); upd(); RC.closeModal();
      if (how === 'no') return;
      P.run(src, { what: sel.what, from: sel.from, to: sel.to }, how).catch(function (er) { RC.toast('Не получилось: ' + (er && er.message || er), 5000); });
    };
    return b;
  };

  /* ---------- 🖨 текущего экрана (любой раздел) ---------- */
  P.screenDoc = function () {
    var view = document.getElementById('view'), title = (document.getElementById('title') || {}).textContent || 'Экран программы', items = [], imgs = [];
    var cards = [].filter.call(view.querySelectorAll('.card, .msg'), function (c) { return c.offsetParent !== null && !c.closest('.card .card') && !(c.parentNode && c.parentNode.closest && c.parentNode.closest('.card')); });
    cards.forEach(function (c) {
      var hEl = c.querySelector('h3, b'), h = hEl ? hEl.innerText.trim().slice(0, 90) : '';
      var tx = c.innerText.replace(/\n{3,}/g, '\n\n').trim();
      if (h && tx.indexOf(h) === 0) tx = tx.slice(h.length).trim();
      if (!tx && !h) return;
      items.push({ k: c.classList.contains('msg') ? (c.classList.contains('user') ? 'user' : 'ai') : 'info', h: h || ' ', text: tx, md: false });
      [].forEach.call(c.querySelectorAll('img'), function (im) { if (/^data:image\//.test(im.src) && imgs.length < 12 && im.naturalWidth > 40) imgs.push({ src: im.src, cap: im.alt || '' }); });
    });
    if (!items.length) { var t = view.innerText.trim(); if (t) items.push({ k: 'info', h: title, text: t, md: false }); }
    return { title: title, sub: 'Экран программы', items: items, imgs: imgs, stem: title };
  };
  P.screen = function () {
    if (RC.Viewer && RC.Viewer.isOpen && RC.Viewer.isOpen()) { var st = RC.Viewer.state ? RC.Viewer.state() : null; if (st) return P.dialog({ title: st.title, pdf: { docId: st.docId, page: st.page, total: st.total } }); }
    var d = P.screenDoc();
    if (!d.items.length) { RC.toast('На экране нечего печатать', 2500); return; }
    P.dialog({ title: d.title, doc: d });
  };

  // кнопка 🖨 в заголовке программы — во всех разделах
  function addTopBtn() {
    var tb = document.getElementById('topbar'); if (!tb || document.getElementById('tb-print')) return;
    var bt = document.createElement('button'); bt.id = 'tb-print'; bt.className = 'tbprint'; bt.title = 'Печать / PDF / JPG этого экрана'; bt.setAttribute('aria-label', 'Печать'); bt.textContent = '🖨';
    bt.onclick = function () { P.screen(); };
    tb.appendChild(bt);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addTopBtn); else addTopBtn();

  // кнопки <button data-print="id"> рядом с «📤 Экспорт» (RC.Share.btn)
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-print]'); if (!b) return;
    var fn = RC.Share && RC.Share.regGet(b.getAttribute('data-print')); if (!fn) return;
    e.preventDefault(); e.stopPropagation();
    var r; try { r = fn(); } catch (er) { RC.toast('Не удалось собрать данные: ' + er.message, 4000); return; }
    Promise.resolve(r).then(function (d) { if (!d || !(d.items || []).length) { RC.toast('Нечего печатать', 2500); return; } P.dialog({ title: d.title, doc: d }); });
  }, true);
})(window);
