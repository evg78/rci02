/* 1.59.0 — прикрепление фото к вопросу (ИИ-чат, «Ткач», «Поиск», справочник «Ошибки»).
   RC.Attach.ask() — выбор: камера / галерея / изображение из «Файлов»; результат {b64 (JPEG без префикса, до 1600 px), th (миниатюра dataURL), cv (canvas)}.
   RC.Attach.ocr(pic) — офлайн-распознавание текста (Tesseract, англ.+рус.) для разделов без ИИ. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, A = g.Android || null, esc = RC.esc;
  var AT = RC.Attach = { MAX: 4 };
  function camUrl() { return String(RC.native.docBase || '').replace(/docs\/$/, '') + 'cam/last.jpg?t=' + Date.now(); }
  function fromUrl(url, name) {
    var im = new Image();
    return new Promise(function (res, rej) { im.onload = res; im.onerror = function () { rej(new Error('Не удалось открыть изображение')); }; im.src = url; }).then(function () {
      var k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      var t = document.createElement('canvas'), kt = Math.min(1, 240 / Math.max(c.width, c.height));
      t.width = Math.max(1, Math.round(c.width * kt)); t.height = Math.max(1, Math.round(c.height * kt));
      t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
      return { b64: c.toDataURL('image/jpeg', 0.85).split(',')[1], th: t.toDataURL('image/jpeg', 0.6), cv: c, name: name || 'фото' };
    });
  }
  AT.fromUrl = fromUrl;
  function nativePick(fn) {
    return RC.native.bk.call(function (id) { A[fn](id); }).then(function (r) {
      if (!r || r.cancel) return null;
      return fromUrl(camUrl(), fn === 'cameraShoot' ? 'снимок камеры' : 'фото из галереи');
    });
  }
  function filePick(capture) {
    return new Promise(function (res, rej) {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (capture) inp.setAttribute('capture', 'environment');
      inp.style.display = 'none'; document.body.appendChild(inp);
      inp.onchange = function () {
        var f = inp.files && inp.files[0]; inp.remove(); if (!f) { res(null); return; }
        var fr = new FileReader(); fr.onload = function () { fromUrl(fr.result, f.name).then(res, rej); }; fr.onerror = function () { rej(new Error('Не удалось прочитать файл')); }; fr.readAsDataURL(f);
      };
      inp.click();
    });
  }
  AT.pick = function (src) {
    if (src === 'doc') return pickDoc();
    var fn = src === 'cam' ? 'cameraShoot' : 'cameraPick';
    if (A && A[fn] && RC.native && RC.native.bk) return nativePick(fn);
    return filePick(src === 'cam');
  };
  function pickDoc() {
    var ds = (RC.S.docs || []).filter(function (d) { return d.kind === 'image'; });
    if (!ds.length) { RC.toast('В «Документах» нет изображений (JPG/PNG)', 3000); return Promise.resolve(null); }
    return new Promise(function (res) {
      var b = RC.modal('<h3 style="margin:0 0 8px">Изображение из «Документов»</h3><div style="max-height:55vh;overflow:auto">' + ds.map(function (d) { return '<div class="item" data-ad="' + esc(d.id) + '" style="cursor:pointer">🖼 ' + esc(d.name) + '</div>'; }).join('') + '</div><div class="row" style="margin-top:10px"><span class="sp"></span><button id="ad-no">Закрыть</button></div>');
      b.querySelector('#ad-no').onclick = function () { RC.closeModal(); res(null); };
      b.onclick = function (e) { var t = e.target.closest('[data-ad]'); if (!t) return; var d = RC.getDoc(t.getAttribute('data-ad')); RC.closeModal(); fromUrl(RC.native.docUrl(d.id), d.name).then(res, function (er) { RC.toast(er.message, 3000); res(null); }); };
    });
  }
  // меню выбора источника; title/hint — заголовок и пояснение раздела
  AT.ask = function (title, hint) {
    return new Promise(function (res) {
      var b = RC.modal('<h3 style="margin:0 0 6px">' + esc(title || 'Прикрепить фото') + '</h3>' + (hint ? '<div class="small muted" style="margin-bottom:10px">' + esc(hint) + '</div>' : '') +
        '<div style="display:flex;flex-direction:column;gap:8px"><button data-as="cam">📷 Снять камерой</button><button data-as="gal">🖼 Выбрать из галереи</button><button data-as="doc">📄 Изображение из «Документов»</button><button data-as="">Отмена</button></div>');
      [].forEach.call(b.querySelectorAll('[data-as]'), function (x) {
        x.onclick = function () {
          var s = x.getAttribute('data-as'); RC.closeModal(); if (!s) { res(null); return; }
          AT.pick(s).then(res, function (e) { RC.toast(String(e && e.message || e), 3200); res(null); });
        };
      });
    });
  };
  // подготовка к OCR: область (доли 0..1), увеличение мелкого текста, оттенки серого и растяжка контраста (экраны LCD, фото шкафов)
  function prep(cv, r) {
    r = r || { x: 0, y: 0, w: 1, h: 1 };
    var sx = r.x * cv.width, sy = r.y * cv.height, sw = Math.max(8, r.w * cv.width), sh = Math.max(8, r.h * cv.height);
    var k = Math.max(1, Math.min(3, 1800 / sw)), c = document.createElement('canvas');
    c.width = Math.round(sw * k); c.height = Math.round(sh * k);
    var x = c.getContext('2d'); x.drawImage(cv, sx, sy, sw, sh, 0, 0, c.width, c.height);
    var d = x.getImageData(0, 0, c.width, c.height), a = d.data, hist = [], i, n = a.length / 4, lo = 0, hi = 255, acc = 0;
    for (i = 0; i < 256; i++) hist[i] = 0;
    for (i = 0; i < a.length; i += 4) { var v = Math.round(0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2]); a[i] = v; hist[v]++; }
    for (; lo < 255 && (acc += hist[lo]) < n * 0.02; lo++); acc = 0; for (; hi > 0 && (acc += hist[hi]) < n * 0.02; hi--);
    for (i = 0; i < a.length; i += 4) { var u = Math.max(0, Math.min(255, (a[i] - lo) * 255 / Math.max(1, hi - lo))); a[i] = a[i + 1] = a[i + 2] = u; }
    x.putImageData(d, 0, 0); return c;
  }
  AT.prep = prep;
  // офлайн OCR снимка (или выделенной области) → текст
  AT.ocr = function (pic, r) {
    if (!RC.OCR || !pic || !pic.cv) return Promise.resolve('');
    return RC.OCR.image(prep(pic.cv, r), 'eng+rus').then(function (t) { return String(t || '').replace(/[ \t]+/g, ' ').trim(); });
  };
  // окно выделения: пользователь обводит строку с текстом пальцем; null — отмена, {x,y,w,h} — область, {} — всё фото
  AT.cropAsk = function (pic, title) {
    return new Promise(function (res) {
      var b = RC.modal('<h3 style="margin:0 0 4px">' + esc(title || 'Что распознать?') + '</h3><div class="small muted" style="margin-bottom:6px">Обведите пальцем строку с номером или текстом — так распознаётся намного точнее, чем всё фото.</div>' +
        '<div style="position:relative;touch-action:none;user-select:none" id="cr-w"><img src="' + pic.cv.toDataURL('image/jpeg', 0.8) + '" style="width:100%;display:block;border-radius:6px" draggable="false"><div id="cr-r" style="position:absolute;border:2px solid #e53935;background:rgba(229,57,53,.12);display:none"></div></div>' +
        '<div class="row wrap" style="margin-top:10px;gap:6px"><button id="cr-all">Всё фото</button><span class="sp"></span><button id="cr-no">Отмена</button><button class="pri" id="cr-ok" disabled>Распознать</button></div>');
      var w = b.querySelector('#cr-w'), rb = b.querySelector('#cr-r'), ok = b.querySelector('#cr-ok'), st = null, rr = null;
      function pt(e) { var q = w.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { x: Math.max(0, Math.min(1, (t.clientX - q.left) / q.width)), y: Math.max(0, Math.min(1, (t.clientY - q.top) / q.height)) }; }
      function draw(a, c) { rr = { x: Math.min(a.x, c.x), y: Math.min(a.y, c.y), w: Math.abs(c.x - a.x), h: Math.abs(c.y - a.y) }; rb.style.display = 'block'; rb.style.left = rr.x * 100 + '%'; rb.style.top = rr.y * 100 + '%'; rb.style.width = rr.w * 100 + '%'; rb.style.height = rr.h * 100 + '%'; ok.disabled = !(rr.w > 0.03 && rr.h > 0.02); }
      w.addEventListener('pointerdown', function (e) { st = pt(e); try { w.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); });
      w.addEventListener('pointermove', function (e) { if (st) draw(st, pt(e)); });
      w.addEventListener('pointerup', function (e) { if (st) draw(st, pt(e)); st = null; });
      b.querySelector('#cr-no').onclick = function () { RC.closeModal(); res(null); };
      b.querySelector('#cr-all').onclick = function () { RC.closeModal(); res({}); };
      ok.onclick = function () { RC.closeModal(); res(rr); };
    });
  };
  // фото → выделение → текст (null — отмена)
  AT.ocrCrop = function (pic, title) {
    return AT.cropAsk(pic, title).then(function (r) {
      if (!r) return null;
      RC.toast('Распознаю текст на фото…', 2500);
      return AT.ocr(pic, r.w ? r : null);
    });
  };
  // из распознанного текста — строка для поиска: номера сообщений, обозначения, коды MLC, значимые слова
  AT.queryFrom = function (text, kind) {
    var t = String(text || ''), out = [], add = function (x) { x = String(x).trim(); if (x && out.indexOf(x) < 0) out.push(x); };
    (t.toUpperCase().match(/\b(MLC|APP)\s*[:;.]?\s*\d{1,3}\s*[:;.]\s*\d{1,3}\b/g) || []).forEach(function (x) { add(x.replace(/\s+/g, '').replace(/[;.]/g, ':')); });
    if (kind === 'codes') {
      // номер сообщения: в начале строки («4612 SIKLIK…», «3716 ; АККУМУЛЯТОР…») или перед «;»; числа в скобках «(050)» — служебные
      t.split(/\n/).forEach(function (ln) { var m = ln.match(/^\s*[!⚠•*\-]*\s*(\d{2,5})(?=\s*[;:]|\s+[A-Za-zА-Яа-яЁё])/); if (m) add(String(+m[1])); });
      (t.match(/\b(\d{2,5})\s*;/g) || []).forEach(function (x) { add(String(+x.match(/\d+/)[0])); });
      if (!out.length) (t.replace(/\([^)]*\)/g, ' ').match(/\b\d{3,5}\b/g) || []).slice(0, 4).forEach(function (n) { add(String(+n)); });
      return out.slice(0, 6).join(' ');
    }
    (t.match(/[+=\-]?[A-Z]{1,3}\d{1,4}[A-Z]?(?:[.:\/-]\d{1,3})?\b/g) || []).forEach(function (x) { if (x.length >= 2) add(x); });
    if (out.length < 2) (t.match(/[A-Za-zА-Яа-яЁё]{4,}/g) || []).slice(0, 8).forEach(add);
    return out.slice(0, 8).join(' ');
  };
  // кнопка 📷 у строки поиска: фото → текст на телефоне (без ИИ) → запрос → поиск
  AT.btn = function (id) { return '<button id="' + id + '" title="Искать по фото: текст с фото распознаётся на телефоне" aria-label="Искать по фото">📷</button>'; };
  AT.ocrInto = function (inp, kind, go, title) {
    return AT.ask(title || 'Поиск по фото', 'Сфотографируйте экран, табличку или схему. Текст распознаётся на телефоне, без интернета, и подставляется в поиск.').then(function (p) {
      if (!p) return;
      return AT.ocrCrop(p, kind === 'codes' ? 'Где номер сообщения?' : 'Что искать?').then(function (t) {
        if (t === null) return;
        var q = AT.queryFrom(t, kind);
        if (!q) { RC.toast('На фото не удалось распознать ' + (kind === 'codes' ? 'номер сообщения' : 'текст') + '. Снимите ближе и ровнее или введите вручную', 4200); return; }
        inp.value = q; try { inp.dispatchEvent(new Event('input')); } catch (e) { }
        RC.toast('С фото: ' + q, 3200); go();
      }, function (e) { RC.toast('Не удалось распознать: ' + (e && e.message || e), 3600); });
    });
  };
  // полоса миниатюр с кнопкой ✕ (data-atx="i")
  AT.strip = function (pics, id) {
    if (!pics || !pics.length) return '';
    return '<div class="at-strip"' + (id ? ' id="' + id + '"' : '') + '>' + pics.map(function (p, i) {
      return '<span class="at-th"><img src="' + p.th + '" alt=""><button class="at-x" data-atx="' + i + '" title="Убрать фото" aria-label="Убрать фото">✕</button></span>';
    }).join('') + '</div>';
  };
  AT.thumbs = function (ths) { return ths && ths.length ? '<div class="at-strip at-ro">' + ths.map(function (s) { return '<span class="at-th"><img src="' + s + '" alt="фото"></span>'; }).join('') + '</div>' : ''; };
  // стили
  var st = document.createElement('style');
  st.textContent = '.at-strip{display:flex;gap:6px;flex-wrap:wrap;padding:6px 8px 0}.at-th{position:relative;display:inline-block}.at-th img{height:56px;max-width:90px;object-fit:cover;border-radius:6px;border:1px solid var(--line,#ccc);display:block}' +
    '.at-x{position:absolute;top:-6px;right:-6px;width:22px;height:22px;min-height:0;padding:0;border-radius:50%;font-size:12px;line-height:20px;background:#c62828;color:#fff;border:none}.msg.user .at-strip{padding:0 0 6px;justify-content:flex-end}.msg.user .at-th img{height:72px;max-width:120px}';
  document.head.appendChild(st);
})(window);
