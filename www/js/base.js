/* «🗄 База» (1.30.0): собственная база реальных событий на станках и найденных решений.
   Запись: {id, err (ошибка/неполадка), cause (причина), fix (что сделали), mach (станок), date (ГГГГ-ММ-ДД), ts, upd}.
   Хранение: IndexedDB kv 'base_v1' (входит в резервную копию). Поиск — те же токены, что в «Случаях» (рус/узб, опечатки, синонимы).
   Интеграция: карточка «🗄 В базе» в Поиске, «Где что», справочнике ошибок, «Случаях»; ИИ-чат — «Подробности» и контекст для ИИ;
   «➕ В базу» из случая канала и из ответа ИИ. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc;
  var B = RC.Base = {};
  var KEY = 'base_v1', LIST = [], LOADED = false;
  var ST = B.state = { q: '', mach: '', edit: null, focus: null, sort: 'date' };

  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fmtDate(s) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? m[3] + '.' + m[2] + '.' + m[1] : (s || ''); }
  function clip(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function uid() { return RC.uid ? RC.uid() : 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  B.ready = (RC.DB ? RC.DB.kvGet(KEY, []) : Promise.resolve([])).then(function (a) { LIST = Array.isArray(a) ? a : []; LOADED = true; IX = null; if (S.tab === 'base') RC.go('base', true); }, function () { LOADED = true; });
  function save() { IX = null; return RC.DB.kvSet(KEY, LIST); }
  B.all = function () { return LIST.slice(); };
  B.count = function () { return LIST.length; };
  B.get = function (id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i]; return null; };
  B.upsert = function (r) {
    if (!r || !String(r.err || '').trim()) return Promise.reject(new Error('Заполните «Ошибка / неполадка»'));
    var now = Date.now(), old = r.id ? B.get(r.id) : null;
    var rec = { id: r.id || uid(), err: String(r.err).trim(), cause: String(r.cause || '').trim(), fix: String(r.fix || '').trim(), mach: String(r.mach || '').trim(), date: r.date || today(), ts: old ? old.ts : now, upd: now, src: r.src || (old && old.src) || '', ph: (r.ph || (old && old.ph) || []).slice(0, 12), ocr: r.ocr != null ? String(r.ocr) : (old && old.ocr) || '' };
    if (old) LIST[LIST.indexOf(old)] = rec; else LIST.unshift(rec);
    return save().then(function () { return rec; });
  };
  B.remove = function (id) { var r = B.get(id); LIST = LIST.filter(function (x) { return x.id !== id; }); return save().then(function () { return Promise.all(((r && r.ph) || []).map(delImg)); }); };

  /* ---------- фото записи: сжатие (до 1600 px, JPEG 82 %) — детали остаются различимы ---------- */
  var IMG = {}, MAXPX = 1600, QUAL = 0.82;
  function imgKey(id) { return 'bimg:' + id; }
  // перенос базы между устройствами (1.35.0): recs — записи, imgs — {id: base64}; mode 'merge' | 'replace'
  B.importData = function (recs, imgs, mode) {
    imgs = imgs || {};
    var st = { added: 0, updated: 0, same: 0, dup: 0, photos: 0, bad: 0 };
    var ok = (recs || []).filter(function (r) { if (r && typeof r === 'object' && String(r.err || '').trim()) return true; st.bad++; return false; }).map(function (r) {
      return { id: /^[A-Za-z0-9_-]{3,40}$/.test(r.id || '') ? r.id : uid(), err: String(r.err).trim(), cause: String(r.cause || ''), fix: String(r.fix || ''), mach: String(r.mach || ''), date: /^\d{4}-\d\d-\d\d$/.test(r.date || '') ? r.date : today(), ts: +r.ts || Date.now(), upd: +r.upd || +r.ts || Date.now(), src: r.src || '', ph: (Array.isArray(r.ph) ? r.ph : []).filter(function (p) { return /^[A-Za-z0-9_-]{3,60}$/.test(p) && imgs[p]; }), ocr: String(r.ocr || '') };
    });
    var old = LIST.slice(), next, needImg = {};
    function sig(r) { return [r.date, r.mach, String(r.err).replace(/\s+/g, ' ').trim().toLowerCase()].join('|'); }
    if (mode === 'replace') { next = ok; st.added = ok.length; ok.forEach(function (r) { r.ph.forEach(function (p) { needImg[p] = 1; }); }); }
    else {
      next = old.slice(); var byId = {}, bySig = {};
      next.forEach(function (r, i) { byId[r.id] = i; bySig[sig(r)] = i; });
      ok.forEach(function (r) {
        var i = byId[r.id];
        if (i == null && bySig[sig(r)] != null) { var o = next[bySig[sig(r)]]; if ((o.fix || '') === r.fix && (o.cause || '') === r.cause) { st.dup++; return; } }
        if (i == null) { next.unshift(r); st.added++; r.ph.forEach(function (p) { needImg[p] = 1; }); return; }
        if ((r.upd || 0) > (next[i].upd || 0)) { next[i] = r; st.updated++; r.ph.forEach(function (p) { needImg[p] = 1; }); } else st.same++;
      });
    }
    var ids = Object.keys(needImg);
    return ids.reduce(function (p, id) { return p.then(function () { st.photos++; return putImg(id, imgs[id]); }); }, Promise.resolve()).then(function () {
      LIST = next; return save();
    }).then(function () {
      if (mode === 'replace') { var keep = {}; LIST.forEach(function (r) { (r.ph || []).forEach(function (p) { keep[p] = 1; }); }); old.forEach(function (r) { (r.ph || []).forEach(function (p) { if (!keep[p]) delImg(p); }); }); }
      return st;
    });
  };

  B.img = function (id) { if (IMG[id]) return Promise.resolve(IMG[id]); return RC.DB.kvGet(imgKey(id), '').then(function (b) { if (b) IMG[id] = b; return b; }); };
  function putImg(id, b64) { IMG[id] = b64; return RC.DB.kvSet(imgKey(id), b64); }
  function delImg(id) { delete IMG[id]; return RC.DB.kvSet(imgKey(id), null); }
  B.compress = function (img) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, MAXPX / Math.max(w, h));
    var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    return { canvas: c, b64: c.toDataURL('image/jpeg', QUAL).split(',')[1], w: c.width, h: c.height };
  };
  function loadUrl(url) { return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('Не удалось открыть снимок')); }; im.src = url; }); }
  // добавить снимок в черновик записи: сжать, сохранить, распознать текст (офлайн)
  B.addPhotoUrl = function (url) {
    syncDraft();
    var d = ST.edit; if (!d || typeof d !== 'object') return Promise.resolve();
    d.ph = d.ph || []; d.newPh = d.newPh || [];
    if (d.ph.length >= 12) { RC.toast('Не больше 12 фото в записи', 2500); return Promise.resolve(); }
    ST.busy = 'Сжимаю фото…'; rerender();
    return loadUrl(url).then(function (im) {
      var z = B.compress(im), id = uid();
      return putImg(id, z.b64).then(function () {
        d.ph.push(id); d.newPh.push(id); ST.busy = ''; rerender();
        RC.toast('Фото добавлено: ' + z.w + '×' + z.h + ', ' + Math.round(z.b64.length * 0.75 / 1024) + ' КБ', 2500);
        if (RC.OCR && RC.TG && RC.TG.cleanOcr) RC.OCR.image(z.canvas, 'eng+rus').then(function (t) {
          t = RC.TG.cleanOcr(t); if (t && ST.edit === d) { d.ocr = ((d.ocr || '') + ' ' + t).trim().slice(0, 1500); rerender(); }
        }, function () { });
      });
    }).catch(function (e) { ST.busy = ''; rerender(); RC.toast(String(e && e.message || e), 3000); });
  };
  var A = g.Android || null;
  function camUrl() { return String(RC.native.docBase || '').replace(/docs\/$/, '') + 'cam/last.jpg?t=' + Date.now(); }
  function photoFlow(fn) {
    if (A && A[fn]) {
      RC.native.bk.call(function (id) { A[fn](id); }).then(function (r) { if (r && !r.cancel) return B.addPhotoUrl(camUrl()); }).catch(function (e) { RC.toast(String(e && e.message || e), 3000); });
      return;
    }
    // браузер (без моста): выбор файла
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
    inp.onchange = function () { [].reduce.call(inp.files, function (p, f) { return p.then(function () { var u = URL.createObjectURL(f); return B.addPhotoUrl(u).then(function () { URL.revokeObjectURL(u); }); }); }, Promise.resolve()); };
    inp.click();
  }
  B._photoFlow = photoFlow;
  // перерисовка формы не теряет то, что уже набрано
  function syncDraft() {
    if (!ST.edit || !document.getElementById('b-err')) return;
    if (typeof ST.edit !== 'object') ST.edit = {};
    ['err', 'cause', 'fix', 'mach', 'date'].forEach(function (k) { var el = document.getElementById('b-' + k); if (el) ST.edit[k] = el.value; });
  }
  B._sync = syncDraft;
  function rerender() { if (S.tab === 'base') { syncDraft(); RC.go('base', true); } }
  // просмотр фото на весь экран, листание, увеличение
  B.view = function (ids, k) {
    k = k || 0;
    B.img(ids[k]).then(function (b64) {
      var box = RC.modal('<div class="bview"><div class="bview-img" id="bv-w"><img id="bv-i" src="data:image/jpeg;base64,' + b64 + '" alt=""></div>' +
        '<div class="row" style="gap:6px;margin-top:8px;align-items:center">' + (ids.length > 1 ? '<button id="bv-p">◀</button><span class="small muted">' + (k + 1) + ' / ' + ids.length + '</span><button id="bv-n">▶</button>' : '') +
        '<span class="sp" style="flex:1"></span><button id="bv-z">🔍 Увеличить</button><button class="pri" id="bv-c">Закрыть</button></div></div>');
      box.classList.add('bviewbox');
      var z = false;
      box.querySelector('#bv-c').onclick = RC.closeModal;
      box.querySelector('#bv-z').onclick = function () { z = !z; box.querySelector('#bv-w').classList.toggle('zoom', z); this.textContent = z ? '↙ Уменьшить' : '🔍 Увеличить'; };
      if (ids.length > 1) { box.querySelector('#bv-p').onclick = function () { B.view(ids, (k - 1 + ids.length) % ids.length); }; box.querySelector('#bv-n').onclick = function () { B.view(ids, (k + 1) % ids.length); }; }
    });
  };
  // миниатюры — подгружаются после отрисовки
  function fillThumbs(root) {
    [].forEach.call(root.querySelectorAll('img[data-bimg]'), function (im) { var id = im.getAttribute('data-bimg'); B.img(id).then(function (b) { if (b) im.src = 'data:image/jpeg;base64,' + b; else im.remove(); }); });
  }
  B._fillThumbs = fillThumbs;

  /* ---------- поиск ---------- */
  var IX = null;
  function tok(t) { return RC.TG && RC.TG._tokens ? RC.TG._tokens(t) : String(t || '').toLowerCase().split(/[^a-zа-яё0-9]+/).filter(function (w) { return w.length > 1; }); }
  function build() {
    if (IX) return IX;
    IX = LIST.map(function (r) {
      return { r: r, e: tok(r.err), c: tok(r.cause), f: tok(r.fix), o: tok(r.ocr || ''), m: String(r.mach || '').replace(/\D+/g, ' ').trim().split(' ').filter(Boolean) };
    });
    return IX;
  }
  function near(a, b) { // одно слово запроса ↔ слово записи: точно, по началу (≥4) или почти (опечатка)
    if (a === b) return 1;
    if (a.length >= 4 && b.length >= 4 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return 0.8;
    if (a.length >= 5 && b.length >= 5) { var n = 0; for (var i = 0; i + 3 <= a.length; i++) if (b.indexOf(a.substr(i, 3)) >= 0) n++; if (n / (a.length - 2) >= 0.6) return 0.6; }
    return 0;
  }
  function machOf(q) { var m = String(q || '').toLowerCase().match(/(\d{1,2})\s*[-–]?\s*(?:ый|й|ой)?\s*(?:станок|станка|станке|ст\.?|stanok)\b|(?:станок|станка|stanok)\s*№?\s*(\d{1,2})\b/); return m ? (m[1] || m[2]) : ''; }
  // search(q) → [{r, score, why}] по убыванию
  B.search = function (q, opt) {
    opt = opt || {};
    if (opt.exact && RC.Exact) { // 1.68: точное совпадение — запрос целиком в ошибке, причине, решении, тексте фото или номере станка
      return LIST.filter(function (r) { return RC.Exact.test([r.err, r.cause, r.fix, r.ocr, r.mach ? 'станок ' + r.mach : ''].join(' \u2022 '), q); })
        .map(function (r) { return { r: r, score: 1 }; }).sort(function (a, b) { return String(b.r.date).localeCompare(String(a.r.date)); });
    }
    var qt = tok(q), want = machOf(q) || opt.mach || '', out = [];
    if (want) qt = qt.filter(function (t) { return t !== '#' + want && !/^станок|^станк/.test(t); });
    var uq = []; qt.forEach(function (t) { if (uq.indexOf(t) < 0) uq.push(t); });
    if (!uq.length && !want) return [];
    build().forEach(function (x) {
      var sc = 0, hit = 0;
      uq.forEach(function (w) {
        var best = 0;
        [[x.e, 1.0], [x.c, 0.8], [x.f, 0.7], [x.o, 0.6]].forEach(function (p) { p[0].forEach(function (t) { var v = near(w, t) * p[1]; if (v > best) best = v; }); });
        if (w.charAt(0) === '#') best *= 0.6;
        if (best) { sc += best; hit++; }
      });
      if (uq.length) { if (!hit) return; sc = sc / uq.length * (0.5 + 0.5 * hit / uq.length); } else sc = 0.5;
      if (want) { if (x.m.indexOf(want) >= 0) sc *= 1.5; else if (x.m.length) sc *= 0.6; }
      out.push({ r: x.r, score: sc });
    });
    out.sort(function (a, b) { return b.score - a.score || String(b.r.date).localeCompare(String(a.r.date)); });
    return out.filter(function (o) { return o.score >= (opt.min != null ? opt.min : 0.25); });
  };

  /* ---------- вывод ---------- */
  function hl(text, q) {
    var h = esc(text); var qt = tok(q); if (!qt.length) return h;
    if (RC.Exact && RC.Exact.on()) return RC.Exact.mark(h, q);
    return h.replace(/[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ0-9']+/g, function (w) { var t = tok(w)[0]; if (!t) return w; for (var i = 0; i < qt.length; i++) if (near(qt[i], t) >= 0.8) return '<mark>' + w + '</mark>'; return w; });
  }
  // раздел записи: цветная плашка с заголовком; длинный текст свёрнут до 6 строк — «Показать полностью»
  function sec(kind, title, text, q, b0, b1) {
    var long = String(text).length > 360;
    return '<div class="bsec bsec-' + kind + '"><div class="bsec-t">' + title + '</div><div class="bsec-x' + (long ? ' clamp' : '') + '">' + (b0 || '') + hl(text, q).replace(/\n/g, '<br>') + (b1 || '') + '</div>' +
      (long ? '<button class="bsec-more small" data-bmore="1">Показать полностью ▾</button>' : '') + '</div>';
  }
  // запись свёрнута: видна только «Ошибка / неполадка»; нажатие раскрывает причину, решение, фото и кнопки
  var OPEN = {};
  B.isOpen = function (id) { return !!OPEN[id]; };
  function recHtml(r, q, full) {
    var hidHit = q && !/<mark[\s>]/.test(hl(r.err, q)) && /<mark[\s>]/.test(hl((r.cause || '') + ' ' + (r.fix || '') + ' ' + (r.ocr || ''), q)); // совпало в скрытой части
    var open = !full || OPEN[r.id] || ST.focus === r.id || hidHit;
    var h = '<div class="card brec' + (open ? ' open' : '') + (ST.focus === r.id ? ' focus' : '') + '" data-bid="' + r.id + '" id="brec-' + r.id + '">';
    h += '<div class="brec-hd" data-btog="' + r.id + '">';
    h += '<div class="tgc-h"><span class="muted small">' + esc(fmtDate(r.date)) + '</span>' + (r.mach ? ' <span class="chip">🏭 станок ' + esc(r.mach) + '</span>' : '') + (r.fix ? ' <span class="chip ok">✅ решено</span>' : '') + (r.ph && r.ph.length ? ' <span class="chip">📷 ' + r.ph.length + '</span>' : '') + '<span class="brec-ar">' + (open ? '▴' : '▾') + '</span></div>';
    h += sec('err', '⚠️ Ошибка / неполадка', r.err, q, '<b>', '</b>');
    if (!open) {
      var more = [r.cause ? '🔎 причина' : '', r.fix ? '✅ решение' : '', r.ph && r.ph.length ? '📷 фото' : ''].filter(Boolean);
      h += '<div class="brec-more small">▾ ' + (more.length ? 'Показать: ' + more.join(', ') : 'Подробнее') + '</div>';
    }
    h += '</div>';
    if (open) {
      if (r.cause) h += sec('cause', '🔎 Причина', r.cause, q);
      if (r.fix) h += sec('fix', '✅ Решение', r.fix, q);
      if (r.ph && r.ph.length) h += '<div class="tgc-ph brec-ph">' + r.ph.map(function (id, k) { return '<img data-bimg="' + id + '" data-bv="' + r.id + '" data-k="' + k + '" alt="фото">'; }).join('') + '</div>';
      if (r.ocr && q && /<mark>/.test(hl(r.ocr, q))) h += '<div class="small tg-ocr">🔤 на фото: ' + hl(clip(r.ocr, 200), q) + '</div>';
      if (full) h += '<div class="row wrap brec-a"><button data-b="edit" data-id="' + r.id + '">✏️ Изменить</button><button data-b="tg" data-id="' + r.id + '">📣 Похожее в канале</button><button data-b="share" data-id="' + r.id + '">✈️ Отправить</button><button data-b="exp" data-id="' + r.id + '">📤 Экспорт</button><button data-b="del" data-id="' + r.id + '" class="danger">🗑</button></div>';
    }
    return h + '</div>';
  }
  function formHtml(r) {
    r = r || {};
    var machs = {}; LIST.forEach(function (x) { if (x.mach) machs[x.mach] = 1; });
    return '<div class="card bform"><h3 style="margin:0 0 8px">' + (r.id ? '✏️ Изменить запись' : '➕ Новая запись') + '</h3>' +
      '<label class="blab bsec-err">⚠️ Ошибка / неполадка *</label><textarea id="b-err" rows="3" placeholder="Что случилось: код и текст ошибки, что видно, как проявляется">' + esc(r.err || '') + '</textarea>' +
      '<label class="blab bsec-cause">🔎 Причина</label><textarea id="b-cause" rows="2" placeholder="Почему это произошло">' + esc(r.cause || '') + '</textarea>' +
      '<label class="blab bsec-fix">✅ Решение — что сделали</label><textarea id="b-fix" rows="3" placeholder="Что заменили / починили / настроили">' + esc(r.fix || '') + '</textarea>' +
      '<div class="row" style="gap:8px"><div style="flex:1;min-width:0"><label class="small muted">Станок</label><input id="b-mach" list="b-machs" placeholder="№ или название" value="' + esc(r.mach || '') + '"><datalist id="b-machs">' + Object.keys(machs).map(function (m) { return '<option value="' + esc(m) + '">'; }).join('') + '</datalist></div>' +
      '<div style="flex:1;min-width:0"><label class="small muted">Дата</label><input id="b-date" type="date" value="' + esc(r.date || today()) + '"></div></div>' +
      '<label class="small muted">Фото (сжимаются до 1600 px — детали и надписи различимы)</label><div class="tgc-ph brec-ph">' + (r.ph || []).map(function (id, k) { return '<span class="bph"><img data-bimg="' + id + '" data-bvd="' + k + '" alt=""><button class="bph-x" data-bdel="' + id + '" title="Убрать">✕</button></span>'; }).join('') + '</div>' +
      '<div class="row" style="gap:6px"><button id="b-shoot">📷 Снять</button><button id="b-pick">🖼 Из галереи</button></div>' +
      (ST.busy ? '<div class="small"><span class="st-spin-i"></span> ' + esc(ST.busy) + '</div>' : '') +
      (r.ocr ? '<div class="small tg-ocr" style="margin-top:4px">🔤 Текст на фото (для поиска): ' + esc(clip(r.ocr, 300)) + '</div>' : '') +
      '<div class="row" style="gap:8px;margin-top:10px"><button class="pri" id="b-save">💾 Сохранить</button><button id="b-cancel">Отмена</button></div></div>';
  }
  // карточка записи картинкой: весь текст (ошибка, причина, решение, станок, дата) — получатель видит ответ целиком,
  // даже если приложение-получатель (Telegram при нескольких фото) отбрасывает подпись
  B.cardImage = function (r) {
    var W = 1080, P = 48, c = document.createElement('canvas'), x = c.getContext('2d');
    var F = '"Roboto","Segoe UI",Arial,sans-serif';
    function lines(text, font, maxw) {
      x.font = font; var out = [];
      String(text || '').split(/\n/).forEach(function (para) {
        var words = para.split(/\s+/), cur = '';
        words.forEach(function (w) {
          var t = cur ? cur + ' ' + w : w;
          if (x.measureText(t).width <= maxw) cur = t;
          else { if (cur) out.push(cur); while (x.measureText(w).width > maxw) { var k = w.length; while (k > 1 && x.measureText(w.slice(0, k)).width > maxw) k--; out.push(w.slice(0, k)); w = w.slice(k); } cur = w; }
        });
        out.push(cur);
      });
      return out;
    }
    var secs = [{ t: '⚠️ ОШИБКА / НЕПОЛАДКА', v: r.err, c: '#d9480f', b: '#fdece4', bold: true }];
    if (r.cause) secs.push({ t: '🔎 ПРИЧИНА', v: r.cause, c: '#b7791f', b: '#fcf3e1' });
    if (r.fix) secs.push({ t: '✅ РЕШЕНИЕ', v: r.fix, c: '#2e8b57', b: '#e7f4ec' });
    var BODY = '34px ' + F, BODYB = 'bold 34px ' + F, LH = 46, inner = W - 2 * P - 40;
    secs.forEach(function (sc) { sc.l = lines(sc.v, sc.bold ? BODYB : BODY, inner); sc.h = 30 + 50 + sc.l.length * LH + 24; });
    var head = 130, H = head + secs.reduce(function (a, sc) { return a + sc.h + 22; }, 0) + 60;
    c.width = W; c.height = H;
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#1b1f24'; x.font = 'bold 40px ' + F; x.textBaseline = 'top';
    x.fillText('🗄 База решений' + (r.mach ? ' · станок ' + r.mach : ''), P, 40);
    x.fillStyle = '#6a737d'; x.font = '30px ' + F; x.fillText(fmtDate(r.date), P, 92);
    var y = head;
    secs.forEach(function (sc) {
      x.fillStyle = sc.b; x.fillRect(P, y, W - 2 * P, sc.h);
      x.fillStyle = sc.c; x.fillRect(P, y, 10, sc.h);
      x.font = 'bold 30px ' + F; x.fillText(sc.t, P + 30, y + 26);
      x.fillStyle = '#1b1f24'; x.font = sc.bold ? BODYB : BODY;
      sc.l.forEach(function (ln, i) { x.fillText(ln, P + 30, y + 80 + i * LH); });
      y += sc.h + 22;
    });
    x.fillStyle = '#9aa5b1'; x.font = '24px ' + F; x.fillText('RCi02 Assistant', P, H - 44);
    return c.toDataURL('image/jpeg', 0.9).split(',')[1];
  };
  // отправить запись: в Telegram — текст + карточка записи + фото; текст ещё и в буфере обмена
  B.share = function (r) {
    var txt = B.shareText(r);
    try { var cp = RC.native.copy(txt); if (cp && cp.catch) cp.catch(function () { }); } catch (e) { }
    return Promise.all((r.ph || []).slice(0, 9).map(B.img)).then(function (imgs) {
      imgs = imgs.filter(Boolean);
      var res;
      if (imgs.length && RC.native.shareToAppImages) {
        var all = [B.cardImage(r)].concat(imgs);
        res = RC.native.shareToAppImages('org.telegram.messenger', txt, all);
      } else res = RC.native.shareToApp ? RC.native.shareToApp('org.telegram.messenger', txt) : 'fail';
      if (/^fail/.test(String(res))) RC.toast('Не удалось открыть Telegram — текст записи скопирован, вставьте его вручную', 4000);
      else if (imgs.length) RC.toast('Отправляю: карточка записи + ' + imgs.length + ' фото. Текст скопирован — если Telegram не добавил подпись, вставьте его', 5000);
      return { res: res, n: imgs.length };
    });
  };
  // 1.31.0: записи → документ экспорта (цветные блоки + фото)
  B.doc = function (list, title) {
    var one = list.length === 1, r0 = list[0];
    var ids = []; list.forEach(function (r) { (r.ph || []).forEach(function (id) { if (ids.length < 40) ids.push({ id: id, r: r }); }); });
    return Promise.all(ids.map(function (o) { return B.img(o.id); })).then(function (bs) {
      var items = [];
      list.forEach(function (r, i) {
        var hd = (one ? '' : (i + 1) + '. ') + fmtDate(r.date) + (r.mach ? ' · станок ' + r.mach : '');
        items.push({ k: 'err', h: (one ? 'Ошибка / неполадка' : 'Ошибка / неполадка — ' + hd), time: one ? hd : '', text: r.err, md: false });
        if (r.cause) items.push({ k: 'cause', h: 'Причина', text: r.cause, md: false });
        if (r.fix) items.push({ k: 'fix', h: 'Решение', text: r.fix, md: false });
        if (r.ocr && one) items.push({ k: 'note', h: 'Текст на фото (распознан)', text: r.ocr, md: false });
      });
      return {
        title: title || (one ? 'База: ' + clip(r0.err, 70) : 'База решений'),
        stem: one ? 'База ' + clip(r0.err, 40) : (title || 'База решений'),
        sub: one ? '🗄 База решений' + (r0.mach ? ' · станок ' + r0.mach : '') + ' · ' + fmtDate(r0.date) : 'Записей: ' + list.length,
        items: items,
        imgs: bs.map(function (b, k) { return b ? { src: 'data:image/jpeg;base64,' + b, cap: one ? '' : fmtDate(ids[k].r.date) + ' — ' + clip(ids[k].r.err, 60) } : null; }).filter(Boolean)
      };
    });
  };
  B.shareText = function (r) {
    return '🗄 База решений' + (r.mach ? ' · станок ' + r.mach : '') + ' · ' + fmtDate(r.date) + '\n\n⚠️ ОШИБКА / НЕПОЛАДКА:\n' + r.err + (r.cause ? '\n\n🔎 ПРИЧИНА:\n' + r.cause : '') + (r.fix ? '\n\n✅ РЕШЕНИЕ:\n' + r.fix : '');
  };

  RC.tabs.base = function (view) {
    var h = '';
    if (ST.edit) { h += formHtml(ST.edit === 'new' ? null : ST.edit); view.innerHTML = h; wire(view); fillThumbs(view); return; }
    var machs = {}; LIST.forEach(function (x) { if (x.mach) machs[x.mach] = (machs[x.mach] || 0) + 1; });
    h += '<div class="card"><div class="row" style="gap:6px"><input id="b-q" type="search" placeholder="Поиск по базе: ошибка, причина, решение, станок…" value="' + esc(ST.q) + '" style="flex:1;min-width:0"><button class="pri" id="b-new">➕ Запись</button></div>' +
      (Object.keys(machs).length ? '<div class="row wrap" style="gap:6px;margin-top:8px"><span class="small muted">Станок:</span><select id="b-mf"><option value="">все</option>' + Object.keys(machs).sort(function (a, b) { return (+a || 999) - (+b || 999) || a.localeCompare(b); }).map(function (m) { return '<option value="' + esc(m) + '"' + (ST.mach === m ? ' selected' : '') + '>' + esc(m) + ' (' + machs[m] + ')</option>'; }).join('') + '</select></div>' : '') +
      '<div class="row" style="margin-top:6px;gap:6px;align-items:center;flex-wrap:wrap"><span class="small muted" style="flex:1 0 100%;min-width:0">Записей: ' + LIST.length + '</span>' + '<button class="small bmini" id="b-xfer" title="Перенос базы на другое устройство">⇄ Перенос</button>' + '<button class="small bmini" id="b-notes" title="Обмен с приложением «Мои заметки»: импорт заметок из папки (.kmnb) и экспорт Базы в заметки">📒 Мои заметки</button>' + (LIST.length ? '<button class="small bmini" id="b-exp">📤 Экспорт</button><button class="small bmini" id="b-openall">▾ Раскрыть все</button><button class="small bmini" id="b-closeall">▴ Свернуть все</button>' : '') + '</div></div>';
    var list;
    var ex = RC.Exact.on() && !!ST.q.trim();
    if (ST.q.trim()) list = B.search(ST.q, { min: 0.2, exact: ex }).map(function (o) { return o.r; });
    else list = LIST.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)) || b.upd - a.upd; });
    if (ST.mach) list = list.filter(function (r) { return r.mach === ST.mach; });
    if (!LIST.length) h += '<div class="empty"><div class="big">🗄</div><p>Здесь ваша база: реальные неполадки на станках и как их устранили.<br>Нажмите «➕ Запись» — ошибка, причина, решение, станок, дата.<br>Записи находятся в Поиске, «Ошибках», «Где что», «Случаях» и в ИИ-чате.<br>Есть база на другом телефоне? «⇄ Перенос» → «📥 Загрузить базу из файла».</p></div>';
    if (ex && LIST.length) h += RC.Exact.note(ST.q);
    if (LIST.length && !list.length) h += '<div class="empty"><p>' + (ex ? 'Точного совпадения нет. Снимите галочку «🎯 Точное совпадение», чтобы искать любые совпадения.' : 'Ничего не найдено.') + '</p></div>';
    else h += list.slice(0, 200).map(function (r) { return recHtml(r, ST.q, true); }).join('');
    ST.shown = list;
    if (ST.q.trim() && RC.TG && RC.TG.blockHtml) h += RC.TG.blockHtml(ST.q, { title: 'Похожее в канале', exact: ex });
    if (ST.q.trim() && RC.Atlas) h += RC.Atlas.blockHtml(ST.q);
    view.innerHTML = h; wire(view); fillThumbs(view);
    if (ST.focus) { var f = document.getElementById('brec-' + ST.focus); if (f) f.scrollIntoView({ block: 'center' }); setTimeout(function () { ST.focus = null; }, 1500); }
  };
  function wire(view) {
    var b;
    var qi = $('#b-q', view);
    if (qi) { qi.onkeydown = function (e) { if (e.key === 'Enter') { ST.q = qi.value; RC.go('base'); } }; qi.onsearch = function () { if (ST.q !== qi.value) { ST.q = qi.value; RC.go('base'); } }; }
    if ((b = $('#b-new', view))) b.onclick = function () { ST.edit = 'new'; RC.go('base'); };
    if ((b = $('#b-exp', view))) b.onclick = function () {
      var l = ST.shown && ST.shown.length ? ST.shown : LIST;
      B.doc(l, ST.q || ST.mach ? 'База решений — выборка' + (ST.q ? ' «' + ST.q + '»' : '') + (ST.mach ? ', станок ' + ST.mach : '') : 'База решений').then(RC.Share.open);
    };
    if ((b = $('#b-xfer', view))) b.onclick = function () { if (RC.BaseXfer) RC.BaseXfer.open(); };
    if ((b = $('#b-notes', view))) b.onclick = function () {
      var m = RC.modal('<h3 style="margin:0 0 6px">📒 «Мои заметки» ⇄ База</h3><div class="small muted" style="margin-bottom:10px">Обмен с приложением «Мои заметки» через файл резервной копии .kmnb (меню «Моих заметок» → Экспорт / Импорт).</div><div class="shgrid"><button class="pri" data-n="imp">📥 Импорт заметок из папки (.kmnb)…</button><button data-n="exp">📤 Экспорт Базы в «Мои заметки»…</button><button data-n="no">Закрыть</button></div>');
      m.onclick = function (e) { var t = e.target.closest('[data-n]'); if (!t) return; var a = t.getAttribute('data-n'); RC.closeModal(); if (a === 'imp') RC.NotesXfer.importFlow(); else if (a === 'exp') RC.NotesXfer.exportFlow(); };
    };
    if ((b = $('#b-openall', view))) b.onclick = function () { LIST.forEach(function (r) { OPEN[r.id] = true; }); RC.go('base', true); };
    if ((b = $('#b-closeall', view))) b.onclick = function () { OPEN = {}; ST.focus = null; RC.go('base', true); };
    var mf = $('#b-mf', view);
    if (mf) mf.onchange = function () { ST.mach = mf.value; RC.go('base'); };
    function keepDraft() { var d = ST.edit; if (!d || typeof d !== 'object') { d = ST.edit = {}; } ['err', 'cause', 'fix', 'mach', 'date'].forEach(function (k) { var el = $('#b-' + k, view); if (el) d[k] = el.value; }); return d; }
    if ((b = $('#b-shoot', view))) b.onclick = function () { keepDraft(); photoFlow('cameraShoot'); };
    if ((b = $('#b-pick', view))) b.onclick = function () { keepDraft(); photoFlow('cameraPick'); };
    [].forEach.call(view.querySelectorAll('[data-bdel]'), function (x) { x.onclick = function () { var d = keepDraft(), id = x.getAttribute('data-bdel'); d.ph = (d.ph || []).filter(function (p) { return p !== id; }); (d.delPh = d.delPh || []).push(id); RC.go('base', true); }; });
    [].forEach.call(view.querySelectorAll('[data-bvd]'), function (x) { x.onclick = function () { B.view(ST.edit.ph, +x.getAttribute('data-bvd')); }; });
    if ((b = $('#b-cancel', view))) b.onclick = function () { var d = ST.edit; if (d && d.newPh) d.newPh.forEach(delImg); ST.edit = null; RC.go('base'); };
    if ((b = $('#b-save', view))) b.onclick = function () {
      var cur = ST.edit === 'new' || typeof ST.edit !== 'object' ? {} : ST.edit;
      B.upsert({ id: cur.id, src: cur.src, ph: cur.ph || [], ocr: cur.ocr || '', err: $('#b-err', view).value, cause: $('#b-cause', view).value, fix: $('#b-fix', view).value, mach: $('#b-mach', view).value, date: $('#b-date', view).value }).then(function (rec) {
        (cur.delPh || []).forEach(delImg);
        ST.edit = null; ST.focus = rec.id; RC.toast('Сохранено в базу', 2000); RC.go('base');
      }, function (e) { RC.toast(String(e && e.message || e), 3000); });
    };
    view.onclick = function (e) {
      var mo = e.target.closest ? e.target.closest('[data-bmore]') : null;
      if (mo) { var x = mo.previousElementSibling, open = x.classList.toggle('clamp'); mo.textContent = open ? 'Показать полностью ▾' : 'Свернуть ▴'; return; }
      var tg0 = e.target.closest ? e.target.closest('[data-btog]') : null;
      if (tg0 && !e.target.closest('[data-bmore],a,button')) { var id0 = tg0.getAttribute('data-btog'), card = tg0.parentNode, isOpen = card.classList.contains('open'); OPEN[id0] = !isOpen; if (isOpen && ST.focus === id0) ST.focus = null; RC.go('base', true); return; }
      var pv = e.target.closest ? e.target.closest('[data-bv]') : null;
      if (pv) { var rr = B.get(pv.getAttribute('data-bv')); if (rr) B.view(rr.ph, +pv.getAttribute('data-k')); return; }
      var t = e.target.closest ? e.target.closest('[data-b]') : null; if (!t) return;
      var r = B.get(t.getAttribute('data-id')), a = t.getAttribute('data-b'); if (!r) return;
      if (a === 'edit') { ST.edit = JSON.parse(JSON.stringify(r)); RC.go('base'); }
      else if (a === 'del') RC.confirm('Удалить запись?', clip(r.err, 120), 'Удалить', true).then(function (ok) { if (ok) B.remove(r.id).then(function () { RC.go('base', true); }); });
      else if (a === 'tg') { if (RC.TG) { RC.TG.query(r.err + ' ' + (r.mach ? r.mach + ' станок' : '')); RC.go('tg'); } }
      else if (a === 'exp') { B.doc([r]).then(RC.Share.open); }
      else if (a === 'share') {
        B.share(r);
      }
    };
  }
  // открыть новую запись с заполненными полями (из случая канала, из ответа ИИ)
  B.rerender = function () { if (S.tab === 'base') RC.go('base', true); };
  B.newFrom = function (r) { ST.edit = { err: r.err || '', cause: r.cause || '', fix: r.fix || '', mach: r.mach || '', date: r.date || today(), src: r.src || '' }; RC.go('base'); };
  B.open = function (id) { ST.q = ''; ST.mach = ''; ST.edit = null; ST.focus = id; RC.go('base'); };
  B.back = function () { if (S.tab === 'base' && ST.edit) { ST.edit = null; RC.go('base'); return true; } return false; };

  /* ---------- в других разделах ---------- */
  B.blockHtml = function (q, opt) {
    opt = opt || {};
    if (!LIST.length || !q || S.settings.baseInApp === false) return '';
    var res = B.search(q, { min: opt.min != null ? opt.min : 0.45, exact: !!opt.exact }).slice(0, opt.n || 3);
    if (!res.length) return '';
    return '<div class="card bblk"><div class="row" style="justify-content:space-between;align-items:center"><b>🗄 ' + esc(opt.title || 'В вашей базе') + '</b><button class="small" data-bq="' + esc(q) + '">Вся база →</button></div>' +
      res.map(function (o) { var r = o.r; return '<div class="tgblk-i" data-bopen="' + r.id + '"><span class="muted small">' + esc(fmtDate(r.date)) + (r.mach ? ' · станок ' + esc(r.mach) : '') + (r.fix ? ' · ✅' : '') + (r.ph && r.ph.length ? ' · 📷 ' + r.ph.length : '') + '</span><br><b>' + hl(clip(r.err, 140), q) + '</b>' + (r.fix ? '<br><span class="small">Решение: ' + hl(clip(r.fix, 140), q) + '</span>' : r.cause ? '<br><span class="small">Причина: ' + hl(clip(r.cause, 140), q) + '</span>' : '') + '</div>'; }).join('') + '</div>';
  };
  B.related = function (q, n) { if (!LIST.length || S.settings.baseInChat === false) return []; return B.search(q, { min: 0.55 }).slice(0, n || 3); };
  B.aiContext = function (q) {
    if (!LIST.length || S.settings.baseToAI === false) return '';
    var rel = B.search(q, { min: 0.55 }).slice(0, 5); if (!rel.length) return '';
    return '\n\nБАЗА РЕШЕНИЙ (проверенные записи бригады о реальных неполадках на этих станках; ссылайся «по базе, ДАТА»):\n' +
      rel.map(function (o) { var r = o.r; return '- ' + fmtDate(r.date) + (r.mach ? ', станок ' + r.mach : '') + ': ОШИБКА: ' + clip(r.err, 400) + (r.cause ? ' | ПРИЧИНА: ' + clip(r.cause, 300) : '') + (r.fix ? ' | РЕШЕНИЕ: ' + clip(r.fix, 400) : ''); }).join('\n');
  };
  B.label = function (r) { return fmtDate(r.date) + (r.mach ? ' · ст. ' + r.mach : '') + ' — ' + clip(r.err, 70); };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-bq],[data-bopen],[data-bnew]'); if (!t) return;
    e.stopPropagation();
    if (t.hasAttribute('data-bq')) { ST.q = t.getAttribute('data-bq'); ST.mach = ''; ST.edit = null; RC.go('base'); }
    else if (t.hasAttribute('data-bopen')) B.open(t.getAttribute('data-bopen'));
    else { try { B.newFrom(JSON.parse(t.getAttribute('data-bnew'))); } catch (x) { } }
  }, true);
  B.newAttr = function (r) { return esc(JSON.stringify(r)); };
})(window);
