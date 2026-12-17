/* Встроенный просмотрщик PDF (pdf.js): масштабирование, переход по страницам, подсветка, поиск; рендер страниц в JPEG */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var pdfjs = g.pdfjsLib;
  if (pdfjs) pdfjs.GlobalWorkerOptions.workerSrc = (g.__JS_BASE || 'js/') + 'lib/pdf.worker.min.js';

  /* ---------- Загрузка/кэш документов pdf.js ---------- */
  var cache = {};

  // Изображение (JPG/PNG) как «PDF из одной страницы»: тот же интерфейс, что у pdf.js, поэтому просмотр, OCR и рендер в JPEG работают одинаково
  function imageDoc(docId) {
    return new Promise(function (res, rej) {
      var img = new Image();
      img.onload = function () {
        var W = img.naturalWidth, H = img.naturalHeight;
        if (!W || !H) return rej(new Error('Пустое изображение'));
        var k = Math.min(1, 2400 / Math.max(W, H)), w = Math.round(W * k), h = Math.round(H * k);
        var page = {
          getViewport: function (o) { var sc = (o && o.scale) || 1; return { width: w * sc, height: h * sc, scale: sc, transform: [sc, 0, 0, -sc, 0, h * sc] }; },
          render: function (o) { o.canvasContext.drawImage(img, 0, 0, o.viewport.width, o.viewport.height); return { promise: Promise.resolve(), cancel: function () { } }; },
          getTextContent: function () { return Promise.resolve({ items: [] }); },
          cleanup: function () { }
        };
        res({ numPages: 1, isImage: true, getPage: function () { return Promise.resolve(page); }, getOutline: function () { return Promise.resolve(null); }, getPageLabels: function () { return Promise.resolve(null); }, destroy: function () { img.src = ''; } });
      };
      img.onerror = function () { rej(new Error('Не удалось открыть изображение (файл повреждён или не поддерживается)')); };
      img.src = RC.native.docUrl(docId);
    });
  }

  RC.Pdf = {
    load: function (docId) {
      var dd = RC.getDoc ? RC.getDoc(docId) : null;
      if (!cache[docId] && dd && dd.kind === 'image') {
        cache[docId] = imageDoc(docId).catch(function (e) { delete cache[docId]; throw e; });
      }
      if (!cache[docId]) {
        cache[docId] = pdfjs.getDocument({ url: RC.native.docUrl(docId), disableRange: true, disableStream: true, isEvalSupported: false, disableFontFace: false }).promise
          .catch(function (e) { delete cache[docId]; throw e; });
      }
      return cache[docId];
    },
    release: function (docId) { var p = cache[docId]; delete cache[docId]; if (p) p.then(function (d) { d.destroy(); }).catch(function () {}); },
    // Страница -> JPEG (base64 без префикса) для отправки модели с поддержкой изображений
    renderJpeg: function (docId, pageNo, maxW, quality) {
      return RC.Pdf.load(docId).then(function (pdf) { return pdf.getPage(pageNo); }).then(function (page) {
        var vp1 = page.getViewport({ scale: 1 }), sc = Math.min(3, (maxW || 1800) / vp1.width), vp = page.getViewport({ scale: sc });
        var c = document.createElement('canvas'); c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
        var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
        return page.render({ canvasContext: ctx, viewport: vp }).promise.then(function () {
          var url = c.toDataURL('image/jpeg', quality || 0.82); page.cleanup();
          return url.split(',')[1];
        });
      });
    }
  };

  /* ---------- Просмотрщик ---------- */
  var V = RC.Viewer = {};
  var el = {}, pdf = null, docId = null, docName = '', pageNo = 1, numPages = 0, zoom = 1, terms = [];
  var renderTask = null, token = 0, curIndex = null, backStack = [], linkRects = [], selText = '', linkTimer = null, noLinkUntil = 0, menuHold = 0;
  var nav = null, hits = [], hitIdx = 0, focusPending = false, mhTimer = null;
  V.opts = { links: true };
  var ZMIN = 0.6, ZMAX = 8;

  function $(id) { return document.getElementById(id); }

  V.init = function () {
    var root = $('viewer');
    root.innerHTML =
      '<div class="vbar vtop"><button id="v-close" aria-label="Закрыть">←</button>' +
      '<div class="vtitle"><div id="v-doc"></div><div id="v-pg"></div></div>' +
      '<button id="v-search" aria-label="Поиск">🔍</button><button id="v-lk" aria-label="Подсветка ссылок">🔗</button><button id="v-bm" aria-label="Закладка">🔖</button><button id="v-print" aria-label="Печать" title="Печать: принтер, PDF, JPG">🖨</button><button id="v-ext" aria-label="Открыть во внешнем просмотрщике">⤴</button><button id="v-more" aria-label="Ещё: пометки, трассировка, журнал">⋯</button></div>' +
      '<div class="vbar vhit" id="v-hit" hidden><button id="v-hlist" aria-label="К списку найденного" title="К списку найденного">☰</button><button id="v-hp" aria-label="Предыдущий найденный ответ">‹ Ответ</button><div class="vhit-t" id="v-ht"></div><button id="v-hn" aria-label="Следующий найденный ответ">Ответ ›</button></div>' +
      '<div id="v-wrap"><div id="v-stage"><canvas id="v-canvas"></canvas><div id="v-hl"></div><div id="v-links"></div><div id="v-text" class="textLayer"></div><div id="v-ann"></div></div><div id="v-msg" hidden></div></div>' +
      '<div id="v-sel" hidden><button data-a="all">Поиск</button><button data-a="doc">Поиск-т</button><button data-a="ai">В ИИ</button><button data-a="tr">Перевод</button><button data-a="copy">Копировать</button></div>' +
      '<div class="vbar vbot"><button id="v-back" aria-label="Вернуться на предыдущую страницу" hidden>↶</button><button id="v-prev" aria-label="Назад">‹</button><input id="v-num" type="number" min="1" inputmode="numeric"><span id="v-of"></span>' +
      '<button id="v-next" aria-label="Вперёд">›</button><span class="sp"></span>' +
      '<button id="v-zout" aria-label="Уменьшить">−</button><button id="v-zin" aria-label="Увеличить">+</button><button id="v-fit" aria-label="По ширине">⤢</button></div>' +
      '<div id="v-mh" hidden><span id="v-mht"></span><button id="v-mhp" aria-label="Предыдущее совпадение">‹</button><button id="v-mhn" aria-label="Следующее совпадение">›</button><button id="v-mhx" aria-label="Убрать подсветку">✕</button></div>' +
      '<div id="v-panel" hidden><div class="vp-head"><input id="v-q" type="search" placeholder="Поиск по документу: обозначение, слово, стр."><button id="v-qgo">Найти</button><button id="v-qx">✕</button></div><div id="v-res"></div></div>';
    ['wrap', 'stage', 'canvas', 'hl', 'links', 'text', 'ann', 'sel', 'back', 'lk', 'msg', 'doc', 'pg', 'num', 'of', 'panel', 'q', 'res'].forEach(function (k) { el[k] = $('v-' + k); });
    el.ctx = el.canvas.getContext('2d');
    $('v-mhp').onclick = function () { V.match(-1); };
    $('v-mhn').onclick = function () { V.match(1); };
    $('v-mhx').onclick = function () { terms = []; hits = []; el.hl.innerHTML = ''; syncMh(); };
    $('v-close').onclick = function () { V.close(); };
    $('v-prev').onclick = function () { V.go(pageNo - 1); };
    $('v-next').onclick = function () { V.go(pageNo + 1); };
    $('v-hp').onclick = function () { V.hit(-1); };
    $('v-hn').onclick = function () { V.hit(1); };
    $('v-hlist').onclick = function () { V.close(); };
    $('v-zin').onclick = function () { setZoom(zoom * 1.4); };
    $('v-zout').onclick = function () { setZoom(zoom / 1.4); };
    $('v-fit').onclick = function () { setZoom(1); el.wrap.scrollLeft = 0; };
    el.num.addEventListener('change', function () { V.go(parseInt(el.num.value, 10) || pageNo); });
    $('v-search').onclick = function () { el.panel.hidden = !el.panel.hidden; if (!el.panel.hidden) el.q.focus(); };
    $('v-qx').onclick = function () { el.panel.hidden = true; };
    $('v-qgo').onclick = doSearch;
    el.q.addEventListener('keydown', function (e) { if (e.key === 'Enter') doSearch(); });
    $('v-bm').onclick = function () { if (V.onAddBookmark) V.onAddBookmark(docId, pageNo, curIndex && curIndex.pages[pageNo - 1]); };
    $('v-ext').onclick = function () { if (V.onExternal) V.onExternal(docId, docName, pageNo); };
    $('v-print').onclick = function () { if (RC.Print && docId) RC.Print.dialog({ title: docName || ((RC.getDoc(docId) || {}).name) || 'Документ', pdf: { docId: docId, page: pageNo, total: numPages } }); };
    $('v-more').onclick = function () { if (V.onMore) V.onMore(docId, pageNo, curIndex); };
    el.back.onclick = function () { goBack(); };
    el.lk.onclick = function () { V.opts.links = !V.opts.links; syncLinksBtn(); drawLinks(); if (V.onToggleLinks) V.onToggleLinks(V.opts.links); };
    bindSelection();
    bindGestures();
    window.addEventListener('resize', RC.debounce(function () { if (V.isOpen()) render(); }, 200));
  };

  V.isOpen = function () { return !$('viewer').hidden; };
  V.state = function () { return docId ? { docId: docId, page: pageNo, total: numPages, title: docName || ((RC.getDoc(docId) || {}).name) || 'Документ' } : null; };
  V.back = function () { // для кнопки «Назад» Android
    if (!V.isOpen()) return false;
    if (V.annMode) { if (V.onAnnStop) V.onAnnStop(); return true; }
    if (!el.panel.hidden) { el.panel.hidden = true; return true; }
    if (!el.sel.hidden) { clearSel(); return true; }
    if (backStack.length) { goBack(); return true; }
    V.close(); return true;
  };
  V.close = function () {
    $('viewer').hidden = true; clearSel();
    if (V.annMode && V.onAnnStop) V.onAnnStop();
    if (V.onVisible) V.onVisible(false);
    if (renderTask) { try { renderTask.cancel(); } catch (e) {} }
    if (V.onClose) V.onClose(docId, pageNo);
  };

  V.open = function (o) { // o: {docId, name, page, hl:[...], index}
    docId = o.docId; docName = o.name || ''; curIndex = o.index || null;
    terms = (o.hl || []).map(function (t) { return String(t).toLowerCase().replace(/ё/g, 'е').replace(/^[+\-]+(?=[a-z0-9])/, ''); }).filter(function (t) { return t.length >= 2; });
    nav = o.nav && o.nav.items && o.nav.items.length > 1 ? o.nav : null;
    $('viewer').hidden = false; el.panel.hidden = true; backStack = []; syncBack(); syncLinksBtn(); clearSel();
    if (V.onVisible) V.onVisible(true);
    el.doc.textContent = docName; el.msg.hidden = false; el.msg.textContent = 'Загрузка документа…';
    return RC.Pdf.load(docId).then(function (p) {
      pdf = p; numPages = p.numPages; el.msg.hidden = true;
      zoom = 1; return V.go(o.page || 1, true);
    }).catch(function (e) {
      el.msg.hidden = false; el.msg.textContent = 'Не удалось открыть документ: ' + (e && e.message ? e.message : e);
    });
  };

  V.go = function (n, keepTerms) {
    if (!pdf) return Promise.resolve();
    n = Math.max(1, Math.min(numPages, n | 0 || 1));
    pageNo = n; el.num.value = n; el.num.max = numPages; el.of.textContent = '/ ' + numPages;
    var pg = curIndex && curIndex.pages[n - 1];
    el.pg.textContent = 'стр. ' + n + (pg && pg.printed ? ' · печ. ' + pg.printed : '') + (pg && pg.title ? ' · ' + pg.title : '');
    el.wrap.scrollTop = 0; el.wrap.scrollLeft = 0;
    focusPending = terms.length > 0; hits = []; hitIdx = 0; syncMh();
    if (V.onPage) V.onPage(docId, n);
    syncHit();
    return render();
  };
  // стрелки по найденным страницам (из поиска): d = −1 назад, +1 вперёд
  function syncHit() {
    var bar = $('v-hit'); if (!bar) return;
    if (!nav) { bar.hidden = true; return; }
    var i, n = nav.items.length;
    if (!(nav.items[nav.idx] && nav.items[nav.idx].d === docId && nav.items[nav.idx].p === pageNo)) {
      for (i = 0; i < n; i++) if (nav.items[i].d === docId && nav.items[i].p === pageNo) { nav.idx = i; break; }
    }
    bar.hidden = false;
    var onHit = nav.items[nav.idx].d === docId && nav.items[nav.idx].p === pageNo;
    $('v-ht').textContent = (onHit ? 'Ответ ' + (nav.idx + 1) + ' из ' + n : 'Найдено ответов: ' + n) + (nav.label ? ' · ' + nav.label : '');
    if (onHit && nav.onIdx) try { nav.onIdx(nav.idx); } catch (e) { }
    $('v-hp').disabled = nav.idx <= 0 && onHit; $('v-hn').disabled = nav.idx >= n - 1 && onHit;
  }
  V.hit = function (d) {
    if (!nav) return Promise.resolve();
    var onHit = nav.items[nav.idx].d === docId && nav.items[nav.idx].p === pageNo;
    var i = onHit ? nav.idx + d : nav.idx;
    if (i < 0 || i >= nav.items.length) return Promise.resolve();
    nav.idx = i; var it = nav.items[i];
    if (it.d === docId) { backStack = []; syncBack(); return V.go(it.p); }
    var nv = nav; return RC.openPage(it.d, it.p, nv.hl || [], nv);
  };
  V.setTerms = function (t) { terms = (t || []).map(function (x) { return String(x).toLowerCase().replace(/ё/g, 'е'); }).filter(function (x) { return x.length >= 2; }); };
  V.currentPage = function () { return pageNo; };

  function setZoom(z, cx, cy) {
    z = Math.max(ZMIN, Math.min(ZMAX, z));
    if (z === zoom) return;
    var sw = el.wrap, oldW = el.stage.offsetWidth || 1, oldH = el.stage.offsetHeight || 1;
    cx = cx == null ? sw.clientWidth / 2 : cx; cy = cy == null ? sw.clientHeight / 2 : cy;
    var fx = (sw.scrollLeft + cx) / oldW, fy = (sw.scrollTop + cy) / oldH;
    var ratio = z / zoom; zoom = z;
    el.stage.style.width = oldW * ratio + 'px'; el.stage.style.height = oldH * ratio + 'px';
    sw.scrollLeft = fx * oldW * ratio - cx; sw.scrollTop = fy * oldH * ratio - cy;
    render(true);
  }

  var renderTimer = null;
  function render(soft) {
    var my = ++token;
    return pdf.getPage(pageNo).then(function (page) {
      if (my !== token) return;
      var vp1 = page.getViewport({ scale: 1 });
      var fit = el.wrap.clientWidth / vp1.width, cssScale = fit * zoom;
      var dpr = Math.min(g.devicePixelRatio || 1, 3), out = cssScale * dpr;
      var w = vp1.width * out, h = vp1.height * out, maxPx = 16e6;
      if (w * h > maxPx) out *= Math.sqrt(maxPx / (w * h));
      var vp = page.getViewport({ scale: out });
      var nw = Math.floor(vp.width), nh = Math.floor(vp.height);
      var tmp = document.createElement('canvas'); tmp.width = nw; tmp.height = nh;
      var tctx = tmp.getContext('2d'); tctx.fillStyle = '#fff'; tctx.fillRect(0, 0, nw, nh);
      if (renderTask) { try { renderTask.cancel(); } catch (e) {} }
      var task = renderTask = page.render({ canvasContext: tctx, viewport: vp });
      return task.promise.then(function () {
        if (my !== token) return;
        el.canvas.width = nw; el.canvas.height = nh; el.ctx.drawImage(tmp, 0, 0);
        el.stage.style.width = Math.round(vp1.width * cssScale) + 'px'; el.stage.style.height = Math.round(vp1.height * cssScale) + 'px';
        drawText(page, cssScale, my); drawLinks(page, my);
        if (V.onPageRendered) V.onPageRendered(docId, pageNo, el.ann);
        return drawHighlights(page, vp1, my).then(function () { if (my !== token) return; if (focusPending) { focusPending = false; if (hits.length) focusHit(0, true); syncMh(true); } else syncMh(); });
      }).catch(function (e) { if (!e || e.name !== 'RenderingCancelledException') { el.msg.hidden = false; el.msg.textContent = 'Ошибка отображения: ' + (e && e.message || e); } });
    });
  }

  function boundaryOk(low, i, len) {
    var a = low.charAt(i - 1), b = low.charAt(i + len);
    return !(/[a-z0-9]/i.test(a) && a) && !(/[a-z0-9]/i.test(b) && b);
  }
  // подсветка искомого на странице (1.36.0: и повёрнутый текст схем, список совпадений для перехода)
  function drawHighlights(page, vp1, my) {
    el.hl.innerHTML = '';
    if (!terms.length) { hits = []; return Promise.resolve(); }
    return page.getTextContent().then(function (tc) {
      if (my !== token) return;
      var W = vp1.width, H = vp1.height, found = [];
      tc.items.forEach(function (it) {
        var s = it.str; if (!s || found.length > 400) return;
        var low = s.toLowerCase().replace(/ё/g, 'е'), tx = pdfjs.Util.transform(vp1.transform, it.transform);
        var ul = Math.hypot(tx[0], tx[1]) || 1, ux = tx[0] / ul, uy = tx[1] / ul; // направление строки
        var vh = Math.hypot(tx[2], tx[3]) || 8, vx = tx[2] / vh, vy = tx[3] / vh; // «вверх» для букв на экране
        var w = (it.width || 0) * vp1.scale, h = vh;
        terms.forEach(function (t) {
          var from = 0, i;
          while ((i = low.indexOf(t, from)) >= 0) {
            from = i + t.length;
            if (/\d/.test(t) && !boundaryOk(low, i, t.length)) continue;
            var a0 = w * i / s.length, a1 = a0 + Math.max(w * t.length / s.length, 4);
            var ox = tx[4], oy = tx[5], pts = [];
            [a0, a1].forEach(function (al) { [-0.22, 0.95].forEach(function (up) { pts.push([ox + ux * al + vx * up * h, oy + uy * al + vy * up * h]); }); });
            var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
            var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
            found.push({ x: x0 / W, y: y0 / H, w: (x1 - x0) / W, h: (y1 - y0) / H, t: t });
          }
        });
      });
      // сверху вниз, слева направо; дубли (два термина в одном месте) — один раз
      found.sort(function (p, q) { return Math.abs(p.y - q.y) > 0.01 ? p.y - q.y : p.x - q.x; });
      hits = found.filter(function (r, k) { return !found.slice(0, k).some(function (o) { return Math.abs(o.x - r.x) < 0.002 && Math.abs(o.y - r.y) < 0.002; }); });
      if (hitIdx >= hits.length) hitIdx = 0;
      drawHitBoxes();
    });
  }
  function drawHitBoxes() {
    el.hl.innerHTML = hits.map(function (r, k) {
      return '<i class="' + (k === hitIdx && hits.length > 1 ? 'cur' : '') + '" style="left:' + (r.x * 100 - 0.15).toFixed(3) + '%;top:' + (r.y * 100 - 0.1).toFixed(3) + '%;width:' + (r.w * 100 + 0.3).toFixed(3) + '%;height:' + (r.h * 100 + 0.2).toFixed(3) + '%"></i>';
    }).join('');
  }
  // приблизить и поставить в центр совпадение k (как метка на «Карте станка»)
  function focusHit(k, first) {
    var r = hits[k]; if (!r) return;
    hitIdx = k; drawHitBoxes();
    var sw = el.wrap, stH = el.stage.offsetHeight || 1, hPx = r.h * stH;
    if (first || hPx < 14) { var z = Math.max(1, Math.min(4, zoom * 24 / Math.max(hPx, 1))); if (Math.abs(z - zoom) > 0.05) setZoom(z); }
    var W2 = el.stage.offsetWidth, H2 = el.stage.offsetHeight;
    sw.scrollLeft = Math.max(0, (r.x + r.w / 2) * W2 - sw.clientWidth / 2);
    sw.scrollTop = Math.max(0, (r.y + r.h / 2) * H2 - sw.clientHeight / 2);
    var c = el.hl.querySelector('i.cur') || el.hl.children[k]; if (c) { c.classList.remove('pulse'); void c.offsetWidth; c.classList.add('pulse'); }
    syncMh();
  }
  V.match = function (d) { if (!hits.length) return; focusHit((hitIdx + d + hits.length) % hits.length); };
  V.hits = function () { return { n: hits.length, i: hitIdx, zoom: zoom, terms: terms.slice() }; };
  function syncMh(fresh) {
    var b = $('v-mh'); if (!b) return;
    clearTimeout(mhTimer);
    if (!terms.length) { b.hidden = true; return; }
    var lbl = terms.slice(0, 3).map(function (t) { return '«' + (/\d/.test(t) && t.length < 12 ? t.toUpperCase() : t) + '»'; }).join(' ');
    b.hidden = false; b.classList.toggle('none', !hits.length);
    $('v-mhp').hidden = $('v-mhn').hidden = hits.length < 2;
    $('v-mht').textContent = hits.length ? '🔆 ' + lbl + ' · ' + (hitIdx + 1) + ' из ' + hits.length : '🔆 ' + lbl + ' — на этой странице нет в тексте (возможно, скан или подпись картинкой)';
    if (!hits.length && fresh) mhTimer = setTimeout(function () { b.hidden = true; }, 5000);
  }

  /* ---------- Выделение текста и контекстное меню ---------- */
  function drawText(page, cssScale, my) {
    el.text.innerHTML = '';
    if (!pdfjs || !pdfjs.renderTextLayer) return;
    return page.getTextContent().then(function (tc) {
      if (my !== token || !tc.items.length) return;
      var vp = page.getViewport({ scale: cssScale });
      el.text.style.width = Math.round(vp.width) + 'px'; el.text.style.height = Math.round(vp.height) + 'px';
      el.text.style.setProperty('--scale-factor', cssScale);
      var t = pdfjs.renderTextLayer({ textContentSource: tc, container: el.text, viewport: vp, textDivs: [] });
      return t.promise;
    }).catch(function () { });
  }

  function clearSel() { try { var s = g.getSelection(); if (s) s.removeAllRanges(); } catch (e) { } el.sel.hidden = true; selText = ''; }

  function placeMenu(rect) {
    var m = el.sel; m.hidden = false;
    var mw = m.offsetWidth, mh = m.offsetHeight, vw = g.innerWidth, vh = g.innerHeight;
    var top = rect.top - mh - 56; // выше выделения с запасом под системные маркеры
    if (top < 56) top = Math.min(vh - mh - 70, rect.bottom + 52);
    var left = Math.max(6, Math.min(vw - mw - 6, rect.left + rect.width / 2 - mw / 2));
    m.style.left = left + 'px'; m.style.top = Math.max(4, top) + 'px';
  }

  function updateSel() {
    if (!V.isOpen()) return;
    var s = g.getSelection();
    if (Date.now() < menuHold) return;
    if (!s || s.rangeCount === 0 || s.isCollapsed) { el.sel.hidden = true; return; }
    var text = s.toString().replace(/\s+/g, ' ').trim();
    if (!text || !el.text.contains(s.anchorNode)) { el.sel.hidden = true; return; }
    selText = text;
    var r = s.getRangeAt(0).getBoundingClientRect();
    placeMenu(r);
  }

  function bindSelection() {
    var deb = RC.debounce(updateSel, 180);
    document.addEventListener('selectionchange', deb);
    el.wrap.addEventListener('scroll', function () { if (Date.now() < menuHold) return; el.sel.hidden = true; deb(); }, { passive: true });
    // Меню срабатывает по касанию (touchend) и по мыши (click). preventDefault на touchstart нужен, чтобы система не сняла выделение,
    // но он же отменяет «click» — поэтому действие выполняется в touchend, а click отфильтровывается как дубль.
    var tStart = null, lastAct = 0;
    function act(btn) {
      var a = btn && btn.getAttribute('data-a'), text = selText;
      if (!a) return;
      menuHold = 0;
      if (!text) { clearSel(); return; }
      clearSel();
      if (a === 'copy') { if (V.onCopy) V.onCopy(text); }
      else if (a === 'doc') { el.panel.hidden = false; el.q.value = text; doSearch(); }
      else if (a === 'all') { if (V.onSearchAll) V.onSearchAll(text, docId, pageNo); }
      else if (a === 'tr') { if (V.onTranslate) V.onTranslate(text); }
      else if (a === 'ai') { if (V.onToAI) V.onToAI(text, docId, docName, pageNo); }
    }
    el.sel.addEventListener('touchstart', function (e) {
      e.preventDefault(); e.stopPropagation();
      tStart = e.target.closest ? e.target.closest('button[data-a]') : null;
      menuHold = Date.now() + 1500; // пока палец на меню, выделение и меню не скрываем
    }, { passive: false });
    el.sel.addEventListener('touchend', function (e) {
      e.preventDefault(); e.stopPropagation();
      var t = e.changedTouches && e.changedTouches[0], btn = tStart;
      if (t) { var u = document.elementFromPoint(t.clientX, t.clientY); var ub = u && u.closest ? u.closest('button[data-a]') : null; if (ub !== btn) btn = null; }
      tStart = null; menuHold = 0; if (btn) { lastAct = Date.now(); act(btn); }
    }, { passive: false });
    el.sel.addEventListener('touchcancel', function () { tStart = null; menuHold = 0; });
    el.sel.addEventListener('mousedown', function (e) { e.preventDefault(); });
    el.sel.addEventListener('click', function (e) {
      if (Date.now() - lastAct < 700) return;
      var b = e.target.closest('button[data-a]'); if (b) act(b);
    });
  }

  /* ---------- Гиперссылки PDF: подсветка и переход ---------- */
  function syncLinksBtn() { if (el.lk) { el.lk.style.opacity = V.opts.links ? '1' : '.45'; el.lk.title = V.opts.links ? 'Ссылки подсвечены' : 'Подсветка ссылок выключена'; } }
  function syncBack() { if (el.back) el.back.hidden = !backStack.length; }
  function goBack() { if (!backStack.length) return; var p = backStack.pop(); syncBack(); V.go(p); }

  var linkPage = null; // страница pdf.js, для которой собраны ссылки
  function drawLinks(page, my) {
    if (page === undefined) { renderLinks(); return; } // только перерисовка (переключатель)
    linkRects = []; el.links.innerHTML = '';
    if (!page.getAnnotations) return;
    page.getAnnotations({ intent: 'display' }).then(function (anns) {
      if (my !== token) return;
      var vp1 = page.getViewport({ scale: 1 }), W = vp1.width, H = vp1.height;
      anns.forEach(function (a) {
        if (a.subtype !== 'Link' || !a.rect) return;
        var r = vp1.convertToViewportRectangle ? vp1.convertToViewportRectangle(a.rect) : null; if (!r) return;
        var x = Math.min(r[0], r[2]), y = Math.min(r[1], r[3]), w = Math.abs(r[2] - r[0]), h = Math.abs(r[3] - r[1]);
        if (w < 2 || h < 2) return;
        var kind = a.url || a.unsafeUrl ? 'url' : (a.dest || (a.action && /^(Next|Prev|First|Last)Page$/.test(a.action)) ? 'dest' : null);
        if (!kind) return;
        linkRects.push({ x: x / W, y: y / H, w: w / W, h: h / H, kind: kind, url: a.url || a.unsafeUrl || '', dest: a.dest || null, action: a.action || '' });
      });
      renderLinks();
    }).catch(function () { });
  }
  function renderLinks() {
    if (!V.opts.links) { el.links.innerHTML = ''; return; }
    el.links.innerHTML = linkRects.slice(0, 1500).map(function (l) {
      return '<i class="' + (l.kind === 'url' ? 'ext' : 'int') + '" style="left:' + (l.x * 100).toFixed(3) + '%;top:' + (l.y * 100).toFixed(3) + '%;width:' + (l.w * 100).toFixed(3) + '%;height:' + (l.h * 100).toFixed(3) + '%"></i>';
    }).join('');
  }
  // страница назначения: имя/массив → номер страницы (с 1)
  function destToPage(dest) {
    var p = typeof dest === 'string' ? pdf.getDestination(dest) : Promise.resolve(dest);
    return p.then(function (d) {
      if (!d || !d.length) return null;
      var ref = d[0];
      if (ref && typeof ref === 'object') return pdf.getPageIndex(ref).then(function (i) { return i + 1; });
      if (Number.isInteger(ref)) return ref + 1;
      return null;
    }).catch(function () { return null; });
  }
  function followLink(l) {
    if (l.kind === 'url') { if (V.onOpenLink) V.onOpenLink(l.url); return; }
    var go = function (n) { if (!n) { if (V.onNotice) V.onNotice('Не удалось определить страницу, на которую ведёт ссылка'); return; } if (n !== pageNo) { backStack.push(pageNo); if (backStack.length > 50) backStack.shift(); syncBack(); V.go(n); } };
    if (l.action === 'NextPage') return go(Math.min(numPages, pageNo + 1));
    if (l.action === 'PrevPage') return go(Math.max(1, pageNo - 1));
    if (l.action === 'FirstPage') return go(1);
    if (l.action === 'LastPage') return go(numPages);
    destToPage(l.dest).then(go);
  }
  // касание страницы: метка (открыть), режим добавления пометки или ссылка PDF
  function onTapStage(e) {
    var mk = e.target.closest ? e.target.closest('.am') : null;
    if (mk) { clearTimeout(linkTimer); linkTimer = null; if (V.onMarker) V.onMarker(mk.getAttribute('data-id')); return; }
    if (V.annMode) {
      var s = g.getSelection(); if (s && !s.isCollapsed) return;
      var r = el.stage.getBoundingClientRect(); if (!r.width || Date.now() < noLinkUntil) return;
      var fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      clearTimeout(linkTimer); linkTimer = setTimeout(function () { linkTimer = null; if (V.onAnnTap) V.onAnnTap(fx, fy); }, 330); // задержка — чтобы двойное касание (масштаб) не ставило метку
      return;
    }
    onTapLink(e);
  }
  // тап по подсвеченной ссылке (если нет выделенного текста); небольшая задержка, чтобы не мешать двойному касанию-масштабу
  function onTapLink(e) {
    if (!V.opts.links || !linkRects.length || Date.now() < noLinkUntil) return;
    var s = g.getSelection(); if (s && !s.isCollapsed) return;
    var r = el.stage.getBoundingClientRect(); if (!r.width) return;
    var fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height, hit = null, best = 1e9;
    linkRects.forEach(function (l) { if (fx >= l.x && fx <= l.x + l.w && fy >= l.y && fy <= l.y + l.h) { var a = l.w * l.h; if (a < best) { best = a; hit = l; } } });
    if (!hit) return;
    clearTimeout(linkTimer); linkTimer = setTimeout(function () { linkTimer = null; followLink(hit); }, 330);
  }

  /* ---------- Жесты: щипок, двойное касание ---------- */
  function bindGestures() {
    var sw = el.wrap, pinch = null, lastTap = 0;
    function dist(t) { var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY; return Math.hypot(dx, dy); }
    sw.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        var r = sw.getBoundingClientRect();
        pinch = { d: dist(e.touches), z: zoom, w: el.stage.offsetWidth, h: el.stage.offsetHeight,
          cx: (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, cy: (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top };
        pinch.fx = (sw.scrollLeft + pinch.cx) / pinch.w; pinch.fy = (sw.scrollTop + pinch.cy) / pinch.h;
      }
    }, { passive: true });
    sw.addEventListener('click', onTapStage);
    sw.addEventListener('touchmove', function (e) {
      if (pinch && e.touches.length === 2) {
        e.preventDefault();
        var s = dist(e.touches) / pinch.d, nz = Math.max(ZMIN, Math.min(ZMAX, pinch.z * s)), k = nz / pinch.z;
        el.stage.style.width = pinch.w * k + 'px'; el.stage.style.height = pinch.h * k + 'px';
        sw.scrollLeft = pinch.fx * pinch.w * k - pinch.cx; sw.scrollTop = pinch.fy * pinch.h * k - pinch.cy;
        pinch.nz = nz;
      }
    }, { passive: false });
    var swp = null;
    sw.addEventListener('touchstart', function (e) { swp = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now(), sl: sw.scrollLeft } : null; }, { passive: true });
    sw.addEventListener('touchend', function (e) {
      if (swp && !pinch && e.changedTouches.length === 1 && e.touches.length === 0) {
        var t0 = e.changedTouches[0], dx = t0.clientX - swp.x, dy = t0.clientY - swp.y, dt = Date.now() - swp.t;
        var noPan = Math.abs(sw.scrollLeft - swp.sl) < 4, dir = dx < 0 ? 1 : -1, maxL = sw.scrollWidth - sw.clientWidth;
        // при увеличении — только у края листа (лист уже прокручен до конца в сторону свайпа), как в читалках
        var atEdge = maxL <= 2 || (dir > 0 ? sw.scrollLeft >= maxL - 2 : sw.scrollLeft <= 2);
        if (dt < 600 && Math.abs(dx) > 90 && Math.abs(dx) > 2.2 * Math.abs(dy) && noPan && atEdge && el.sel.hidden) {
          swp = null;
          if (nav) V.hit(dir); else V.go(pageNo + dir);
          return;
        }
      }
      swp = null;
      if (pinch && e.touches.length < 2) { if (pinch.nz) { zoom = pinch.nz; render(); } pinch = null; return; }
      if (e.changedTouches.length === 1 && e.touches.length === 0) {
        var now = Date.now();
        if (now - lastTap < 300) {
          clearTimeout(linkTimer); linkTimer = null; noLinkUntil = Date.now() + 500;
          var r = sw.getBoundingClientRect(), t = e.changedTouches[0];
          if (zoom > 1.6) { setZoom(1); sw.scrollLeft = 0; } else setZoom(zoom * 2.6, t.clientX - r.left, t.clientY - r.top);
          lastTap = 0;
        } else lastTap = now;
      }
    }, { passive: true });
    // ПК/тест: Ctrl+колесо
    sw.addEventListener('wheel', function (e) { if (e.ctrlKey) { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.15 : 0.87)); } }, { passive: false });
  }

  /* ---------- Поиск в документе ---------- */
  function doSearch() {
    var q = el.q.value.trim(); if (!q || !V.getSearcher) return;
    V.getSearcher(docId).then(function (S) {
      if (!S) { el.res.innerHTML = '<p class="muted">Документ ещё не проиндексирован.</p>'; return; }
      var ex = RC.Exact && RC.Exact.on(), r = RC.Search.search(S, q, ex ? { limit: 100, exact: true } : { limit: 25 });
      if (!r.results.length) { el.res.innerHTML = '<p class="muted">' + (ex ? 'Точного совпадения нет (галочка «🎯 Точное совпадение»).' : 'Ничего не найдено.') + '</p>'; return; }
      el.res.innerHTML = r.results.map(function (x) {
        return '<div class="vr" data-p="' + x.page + '"><b>стр. ' + x.page + '</b>' + (x.printed ? ' <span class="chip">' + RC.esc(x.printed) + '</span>' : '') + ' ' + RC.esc(x.title || '') + '<div class="sn">' + RC.esc(x.snippet) + '</div></div>';
      }).join('');
      var hl = r.terms.length ? r.terms : RC.tokenize(q);
      [].forEach.call(el.res.querySelectorAll('.vr'), function (d) {
        d.onclick = function () { V.setTerms(hl); el.panel.hidden = true; V.go(+d.getAttribute('data-p')); };
      });
    });
  }
})(window);
