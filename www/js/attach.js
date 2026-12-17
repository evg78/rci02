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
  // 1.67: бинаризация под крупный жирный текст табличек: тёмные штрихи по перцентилю, высота строки ≈ 60 px, белые поля
  function prepBin(cv, r, pct) {
    var sx = r.x * cv.width, sy = r.y * cv.height, sw = Math.max(8, r.w * cv.width), sh = Math.max(8, r.h * cv.height);
    var k = Math.max(0.25, Math.min(3, 120 / sh)), W = Math.max(8, Math.round(sw * k)), H = Math.max(8, Math.round(sh * k)), pad = 20;
    var c = document.createElement('canvas'); c.width = W + 2 * pad; c.height = H + 2 * pad;
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(cv, sx, sy, sw, sh, pad, pad, W, H);
    var d = x.getImageData(pad, pad, W, H), a = d.data, hist = [], i, n = W * H, acc = 0, th = 0;
    for (i = 0; i < 256; i++) hist[i] = 0;
    for (i = 0; i < a.length; i += 4) hist[Math.round(0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2])]++;
    for (; th < 255 && (acc += hist[th]) < n * pct; th++);
    for (i = 0; i < a.length; i += 4) { var v = (0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2]) <= th ? 0 : 255; a[i] = a[i + 1] = a[i + 2] = v; }
    x.putImageData(d, pad, pad); return c;
  }
  var DESIG = /[+=\-]?[A-Z]{1,3}\d{1,4}(?:[.:\/-][A-Z0-9]{1,8}){0,2}(?![A-Za-z0-9])/g;
  function score(t, conf) { var m = String(t || '').match(DESIG) || []; return m.filter(function (z) { return z.replace(/^[+=\-]/, '').length >= 3; }).length * 30 + (conf || 0) / 4 + Math.min(10, String(t || '').replace(/[^A-Za-z0-9]/g, '').length); }
  // офлайн OCR снимка (или выделенной области) → текст; несколько проходов, лучший — по обозначениям и уверенности
  AT.ocrBest = function (pic, r) {
    if (!RC.OCR || !pic || !pic.cv) return Promise.resolve({ text: '', score: 0 });
    var base = RC.OCR.image2 ? RC.OCR.image2(prep(pic.cv, r), 'eng+rus', { psm: 3 }) : RC.OCR.image(prep(pic.cv, r), 'eng+rus').then(function (t) { return { text: t, conf: 50 }; });
    return base.then(function (b0) {
      var best = { text: b0.text, score: score(b0.text, b0.conf) };
      if (!r || !RC.OCR.image2 || best.score >= 40) return best;
      var vars = [[0.12, 7], [0.2, 6]], i = 0;
      function next() {
        if (i >= vars.length || best.score >= 40) return best;
        var v = vars[i++];
        return RC.OCR.image2(prepBin(pic.cv, r, v[0]), 'eng', { psm: v[1] }).then(function (o) { var sc = score(o.text, o.conf); if (sc > best.score) best = { text: o.text, score: sc }; return next(); }, next);
      }
      return next();
    }).then(function (b) { b.text = String(b.text || '').replace(/[ \t]+/g, ' ').trim(); b.sure = b.score >= 40; return b; });
  };
  AT.ocr = function (pic, r) { return AT.ocrBest(pic, r).then(function (b) { return b.text; }); };
  // 1.67: распознавание через ИИ, который видит изображения (Gemini, GPT, Claude, Grok, OpenRouter с vision-моделью)
  AT.visionAIs = function () {
    var st = RC.S.settings, P0 = RC.AI && RC.AI.PROVIDERS || {}, out = [], seen = {};
    [st.provider].concat((st.fallback && st.fallback.list) || [], RC.AI ? RC.AI.ORDER : []).forEach(function (p) {
      var c = P0[p], m = st.model && st.model[p]; if (!c || seen[p] || c.kind === 'manual' || !c.vision || !m || !RC.getKey(p)) return; seen[p] = 1;
      if (p === 'openrouter' && !/vision|vl\b|-vl|gemini|gpt-4o|gpt-4\.1|gpt-5|claude|gemma-3|pixtral|llama-4|qwen.*vl/i.test(m)) return;
      out.push({ p: p, m: m });
    });
    if (RC.AI && RC.AI.healthScore) out.sort(function (a, b) { return RC.AI.healthScore(a.p) - RC.AI.healthScore(b.p); });
    return out;
  };
  function cropB64(cv, r) {
    r = r || { x: 0, y: 0, w: 1, h: 1 };
    var sx = r.x * cv.width, sy = r.y * cv.height, sw = Math.max(8, r.w * cv.width), sh = Math.max(8, r.h * cv.height), k = Math.min(1, 1280 / Math.max(sw, sh));
    var c = document.createElement('canvas'); c.width = Math.round(sw * k); c.height = Math.round(sh * k); c.getContext('2d').drawImage(cv, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.9).split(',')[1];
  }
  AT.ocrAI = function (pic, r) {
    var list = AT.visionAIs(); if (!list.length) return Promise.reject(new Error('нет подключённого ИИ, который видит фото (Gemini, GPT, Claude, Grok)'));
    var img = cropB64(pic.cv, r), i = 0;
    var sys = 'Ты — точный распознаватель текста (OCR). Переписываешь надписи с фото дословно, ничего не добавляя и не толкуя.';
    var txt = 'Перепиши дословно весь текст с фото: маркировки клемм, обозначения приборов, коды, надписи на табличках и экранах. Сохраняй точки, двоеточия, дефисы, плюсы, регистр букв и цифры как есть (X5.24VC1, -K12, +CR-24VC1). Каждая надпись с новой строки. Без пояснений и форматирования. Если текста нет — ответь одним словом: НЕТ';
    function attempt() {
      var c = list[i++]; if (!c) return Promise.reject(new Error('ни один ИИ не смог распознать фото'));
      return (RC.ensureConsent ? RC.ensureConsent(c.p, 'фото (выделенный фрагмент) для распознавания текста.') : Promise.resolve(true)).then(function (ok) {
        if (!ok) return attempt();
        var h = RC.AI.generate({ provider: c.p, model: c.m, key: RC.getKey(c.p), system: sys, messages: [{ role: 'user', text: txt, images: [img] }] });
        return h.promise.then(function (res) {
          var t = String(res && res.text || '').replace(/```[a-z]*\n?|```/g, '').trim();
          if (/^НЕТ\.?$/i.test(t)) t = '';
          return { text: t, p: c.p, m: c.m };
        }, function (e) { if (i < Math.min(list.length, 3) && !(e && e.message === 'cancelled')) return attempt(); throw e; });
      });
    }
    return attempt();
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
    (t.match(DESIG) || []).forEach(function (x) { if (x.length >= 2) add(x); });
    if (out.length < 2) (t.match(/[A-Za-zА-Яа-яЁё]{4,}/g) || []).slice(0, 8).forEach(add);
    return out.slice(0, 8).join(' ');
  };
  // кнопка 📷 у строки поиска: фото → текст на телефоне (без ИИ) → запрос → поиск
  AT.btn = function (id) { return '<button id="' + id + '" title="Искать по фото: текст с фото распознаётся на телефоне" aria-label="Искать по фото">📷</button>'; };
  // 1.67: офлайн → (если не уверено) ИИ с фото → если всё равно пусто — окно, где распознанное можно поправить
  AT.ocrInto = function (inp, kind, go, title) {
    return AT.ask(title || 'Поиск по фото', 'Сфотографируйте экран, табличку или схему. Текст распознаётся на телефоне; если надпись нечёткая — уточняется через ИИ, который видит фото (если он подключён).').then(function (p) {
      if (!p) return;
      return AT.cropAsk(p, kind === 'codes' ? 'Где номер сообщения?' : 'Что искать?').then(function (r) {
        if (!r) return;
        r = r.w ? r : null;
        RC.toast('Распознаю текст на фото…', 2500);
        return AT.ocrBest(p, r).then(function (b) {
          var q = AT.queryFrom(b.text, kind), mode = RC.S.settings.ocrAI || 'auto', vis = AT.visionAIs();
          function apply(qq, src) { inp.value = qq; try { inp.dispatchEvent(new Event('input')); } catch (e) { } RC.toast('С фото' + (src ? ' (' + src + ')' : '') + ': ' + qq, 3200); go(); }
          function askEdit(raw, qq, note) {
            var m = RC.modal('<h3 style="margin:0 0 6px">Проверьте распознанное</h3>' + (note ? '<div class="small muted" style="margin-bottom:6px">' + esc(note) + '</div>' : '') +
              (raw ? '<div class="small" style="white-space:pre-wrap;max-height:90px;overflow:auto;border:1px solid var(--line,#ccc);border-radius:6px;padding:4px 6px;margin-bottom:6px">' + esc(raw.slice(0, 400)) + '</div>' : '') +
              '<label class="f">Что искать (исправьте при необходимости)</label><input type="text" id="oc-q" value="' + esc(qq || '') + '" autocapitalize="characters" spellcheck="false" placeholder="например, X5.24VC1">' +
              '<div class="row wrap" style="margin-top:10px;gap:6px">' + (vis.length ? '<button id="oc-ai">🤖 Распознать через ИИ</button>' : '') + '<span class="sp"></span><button id="oc-no">Отмена</button><button class="pri" id="oc-go">Искать</button></div>' +
              (!vis.length ? '<div class="small muted" style="margin-top:6px">Для нечётких фото подключите в Настройках ИИ, который видит изображения (Gemini — бесплатно): он читает такие надписи надёжнее офлайн-распознавания.</div>' : ''));
            var qi = m.querySelector('#oc-q'); setTimeout(function () { try { qi.focus(); } catch (e) { } }, 50);
            m.querySelector('#oc-no').onclick = RC.closeModal;
            m.querySelector('#oc-go').onclick = function () { var v = qi.value.trim(); RC.closeModal(); if (v) apply(v, ''); };
            qi.onkeydown = function (e) { if (e.key === 'Enter') m.querySelector('#oc-go').click(); };
            var ab = m.querySelector('#oc-ai'); if (ab) ab.onclick = function () { RC.closeModal(); viaAI(true); };
          }
          function viaAI(manual) {
            RC.toast('Распознаю через ИИ…', 3000);
            return AT.ocrAI(p, r).then(function (o) {
              var q2 = AT.queryFrom(o.text, kind);
              if (q2 && !manual) apply(q2, 'ИИ'); else askEdit(o.text, q2 || q, q2 ? 'Распознано ИИ (' + o.m + ').' : 'ИИ не нашёл на фото текста.');
            }, function (e) { askEdit(b.text, q, 'ИИ: ' + (e && e.message || e)); });
          }
          if (q && (b.sure || kind === 'codes')) return apply(q, '');
          if (vis.length && mode === 'auto') return viaAI(false);
          if (q && mode === 'off') return apply(q, '');
          askEdit(b.text, q, q ? 'Офлайн-распознавание не уверено — проверьте.' : 'На фото не удалось уверенно распознать ' + (kind === 'codes' ? 'номер сообщения' : 'текст') + '. Введите вручную или снимите ближе и ровнее.');
        });
      }).catch(function (e) { RC.toast('Не удалось распознать: ' + (e && e.message || e), 3600); });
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
