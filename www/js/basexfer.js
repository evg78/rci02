/* «⇄ Перенос базы» (1.35.0): экспорт «🗄 Базы» (записи + фото) в один zip-файл и загрузка его
   в это же приложение на другом устройстве.
   Файл: rci02-baza-ГГГГ-ММ-ДД.zip = manifest.json {format:'rci02-base', schema, app, created, count, photos}
                                  + db/base.json {records:[…], imgs:{id: base64}}.
   Загрузка: «Объединить» (новые добавляются, одинаковые id — побеждает более свежая правка, точные дубли пропускаются)
   или «Заменить всю базу». Также умеет взять базу из полной резервной копии приложения (rci02-backup).
   ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, esc = RC.esc;
  var X = RC.BaseXfer = {};
  var FORMAT = 'rci02-base', SCHEMA = 1, TG = 'org.telegram.messenger';
  X.FORMAT = FORMAT;
  X.last = null; // для тестов

  /* ---------- минимальный zip (без сжатия: фото уже сжаты в JPEG) ---------- */
  var CRC = null;
  function crc32(u) {
    if (!CRC) { CRC = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } }
    var x = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) x = CRC[(x ^ u[i]) & 255] ^ (x >>> 8); return (x ^ 0xFFFFFFFF) >>> 0;
  }
  function utf8(s) { return new TextEncoder().encode(s); }
  X.zip = function (files) { // files: [{name, data: Uint8Array}]
    var d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    var parts = [], cen = [], off = 0, total = 0;
    files.forEach(function (f) {
      var nm = utf8(f.name), c = crc32(f.data), sz = f.data.length;
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, c, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true);
      h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), nm, f.data);
      var e = new DataView(new ArrayBuffer(46));
      e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint16(10, 0, true);
      e.setUint16(12, time, true); e.setUint16(14, date, true); e.setUint32(16, c, true); e.setUint32(20, sz, true); e.setUint32(24, sz, true);
      e.setUint16(28, nm.length, true); e.setUint32(42, off, true);
      cen.push(new Uint8Array(e.buffer), nm);
      off += 30 + nm.length + sz;
    });
    var cenSize = cen.reduce(function (a, b) { return a + b.length; }, 0);
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cenSize, true); end.setUint32(16, off, true);
    var all = parts.concat(cen, [new Uint8Array(end.buffer)]);
    all.forEach(function (p) { total += p.length; });
    var out = new Uint8Array(total), pos = 0;
    all.forEach(function (p) { out.set(p, pos); pos += p.length; });
    return out;
  };
  // чтение zip в браузере/тестах: stored и deflate (через DecompressionStream, если есть)
  X.unzip = function (u) {
    var dv = new DataView(u.buffer, u.byteOffset, u.byteLength), e = -1;
    for (var i = u.length - 22; i >= Math.max(0, u.length - 65600); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) return Promise.reject(new Error('это не zip-файл'));
    var n = dv.getUint16(e + 10, true), p = dv.getUint32(e + 16, true), list = [];
    for (var k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) return Promise.reject(new Error('zip повреждён'));
      var meth = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      var name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl));
      var ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
      list.push({ name: name, meth: meth, data: u.subarray(ds, ds + csz) });
      p += 46 + nl + xl + cl;
    }
    var out = {};
    return list.reduce(function (pr, f) {
      return pr.then(function () {
        if (f.meth === 0) { out[f.name] = f.data; return; }
        if (f.meth !== 8 || typeof g.DecompressionStream !== 'function') { out[f.name] = null; return; }
        var ds = new g.Response(new g.Blob([f.data]).stream().pipeThrough(new g.DecompressionStream('deflate-raw')));
        return ds.arrayBuffer().then(function (b) { out[f.name] = new Uint8Array(b); });
      });
    }, Promise.resolve()).then(function () { return out; });
  };
  function toB64(u) { var s = '', CH = 0x8000; for (var i = 0; i < u.length; i += CH) s += String.fromCharCode.apply(null, u.subarray(i, i + CH)); return btoa(s); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function kb(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' МБ' : Math.max(1, Math.round(n / 1024)) + ' КБ'; }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return n + ' ' + (m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c); }

  /* ---------- экспорт ---------- */
  X.build = function (opt) {
    opt = opt || {};
    var B = RC.Base, recs = (opt.list || B.all()).map(function (r) { var c = JSON.parse(JSON.stringify(r)); if (opt.noPhotos) c.ph = []; return c; });
    var ids = []; recs.forEach(function (r) { (r.ph || []).forEach(function (p) { if (ids.indexOf(p) < 0) ids.push(p); }); });
    var imgs = {};
    return ids.reduce(function (p, id) { return p.then(function () { return B.img(id).then(function (b) { if (b) imgs[id] = b; }); }); }, Promise.resolve()).then(function () {
      recs.forEach(function (r) { r.ph = (r.ph || []).filter(function (p) { return imgs[p]; }); });
      var man = { format: FORMAT, schema: SCHEMA, app: (function () { try { return String(RC.native.version() || ''); } catch (e) { return ''; } })(), created: new Date().toISOString(), count: recs.length, photos: Object.keys(imgs).length, part: !!opt.list, device: (navigator.userAgent.match(/;\s*([^;)]+?)\s+Build\//) || [])[1] || '' };
      var bytes = X.zip([{ name: 'manifest.json', data: utf8(JSON.stringify(man)) }, { name: 'db/base.json', data: utf8(JSON.stringify({ records: recs, imgs: imgs })) }]);
      var name = 'rci02-baza-' + today() + '-' + recs.length + 'zap.zip';
      return { name: name, bytes: bytes, man: man };
    });
  };
  X.run = function (how, opt) {
    RC.toast('Собираю файл базы…', 1600);
    return X.build(opt).then(function (f) {
      X.last = { name: f.name, size: f.bytes.length, how: how, count: f.man.count, photos: f.man.photos, bytes: f.bytes };
      if (how === 'save' || how === 'saveas') return RC.Export.saveBytes(f.name, 'application/zip', f.bytes, how === 'saveas', 'База сохранена (' + plural(f.man.count, 'запись', 'записи', 'записей') + ')');
      var N = RC.native;
      if (!N.available || !N.shareFile) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([f.bytes], { type: 'application/zip' })); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); RC.toast('Файл скачан (режим без приложения)', 3000); return { web: true }; }
      var pkg = how === 'tg' ? TG : '';
      if (how === 'tg' && N.isInstalled && !N.isInstalled(TG)) { RC.toast('Telegram не найден — выберите приложение', 3000); pkg = ''; }
      var r = N.shareFile(pkg, f.name, 'application/zip', toB64(f.bytes), '🗄 База решений RCi02: ' + plural(f.man.count, 'запись', 'записи', 'записей') + (f.man.photos ? ', фото ' + f.man.photos : '') + '. Откройте в приложении: База → ⇄ Перенос → Загрузить.');
      if (String(r).indexOf('fail') === 0) { RC.toast('Отправить не удалось — сохраняю в «Документы»', 4000); return RC.Export.saveBytes(f.name, 'application/zip', f.bytes, false, 'База сохранена'); }
      return { sent: r };
    }).catch(function (e) { RC.info('<h3>Не удалось собрать файл</h3><div class="warnbox">' + esc(String(e && e.message || e)) + '</div>'); return null; });
  };

  /* ---------- загрузка ---------- */
  function parsePayload(man, getText) {
    // getText(name) → Promise<string|''>
    if (man && man.format === FORMAT) return getText('db/base.json').then(function (t) { var o = JSON.parse(t || 'null'); if (!o || !Array.isArray(o.records)) throw new Error('В файле нет записей базы'); return { recs: o.records, imgs: o.imgs || {}, man: man, from: 'base' }; });
    if (man && man.format === 'rci02-backup') return getText('db/kv.json').then(function (t) {
      var a = JSON.parse(t || '[]'), recs = null, imgs = {};
      (Array.isArray(a) ? a : []).forEach(function (x) { if (!x) return; if (x.k === 'base_v1') recs = x.v; else if (/^bimg:/.test(x.k) && x.v) imgs[x.k.slice(5)] = x.v; });
      if (!Array.isArray(recs) || !recs.length) throw new Error('В этой резервной копии нет записей «Базы»');
      return { recs: recs, imgs: imgs, man: { format: 'rci02-backup', created: man.created, count: recs.length, photos: Object.keys(imgs).length, app: man.app }, from: 'backup' };
    });
    return Promise.reject(new Error('Это не файл базы. Выберите zip «rci02-baza-….zip», сделанный кнопкой «⇄ Перенос → Экспорт» в этом приложении (или полную резервную копию).'));
  }
  function nativeRead(name) {
    var N = RC.native;
    if (!N.bk.open(name)) return Promise.resolve('');
    var parts = [];
    function next() { var c = N.bk.read(262144); if (!c) return; parts.push(c); return new Promise(function (r) { setTimeout(r, 0); }).then(next); }
    return Promise.resolve().then(next).then(function () { return parts.join(''); });
  }
  X.pickNative = function () {
    var N = RC.native;
    return N.bk.pick().then(function (r) {
      if (!r || r.cancel) return null;
      var man = null; try { man = JSON.parse(r.manifest); } catch (e) { }
      return parsePayload(man, nativeRead).then(function (p) { N.bk.closeIn(); return p; }, function (e) { N.bk.closeIn(); throw e; });
    });
  };
  X.fromBytes = function (u) {
    return X.unzip(u).then(function (fs) {
      var man = null; try { man = JSON.parse(new TextDecoder().decode(fs['manifest.json'])); } catch (e) { }
      return parsePayload(man, function (n) { var b = fs[n]; return Promise.resolve(b ? new TextDecoder().decode(b) : ''); });
    });
  };
  X.pickWeb = function () {
    return new Promise(function (res, rej) {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.zip,application/zip'; inp.style.display = 'none';
      inp.onchange = function () { var f = inp.files && inp.files[0]; inp.remove(); if (!f) return res(null); f.arrayBuffer().then(function (b) { return X.fromBytes(new Uint8Array(b)); }).then(res, rej); };
      document.body.appendChild(inp); inp.click();
    });
  };
  X.importFlow = function () {
    var N = RC.native, p = N.bk && N.bk.ok && N.bk.ok() ? X.pickNative() : X.pickWeb();
    return p.then(function (pl) { if (pl) X.confirm(pl); return pl; }).catch(function (e) { RC.info('<h3 style="margin:0 0 8px">Не удалось загрузить</h3><div class="warnbox">' + esc(String(e && e.message || e)) + '</div>'); });
  };
  // предварительный разбор: сколько новых / обновлённых / уже есть
  X.preview = function (pl) {
    var cur = RC.Base.all(), byId = {}; cur.forEach(function (r) { byId[r.id] = r; });
    var st = { n: 0, nw: 0, upd: 0, same: 0 };
    (pl.recs || []).forEach(function (r) { if (!r || !String(r.err || '').trim()) return; st.n++; var o = byId[r.id]; if (!o) st.nw++; else if ((+r.upd || 0) > (+o.upd || 0)) st.upd++; else st.same++; });
    return st;
  };
  X.confirm = function (pl) {
    var pv = X.preview(pl), m = pl.man || {}, cur = RC.Base.count(), machs = {};
    pl.recs.forEach(function (r) { if (r && r.mach) machs[r.mach] = 1; });
    var mk = Object.keys(machs).sort(function (a, b) { return (+a || 999) - (+b || 999); });
    var b = RC.modal('<h3 style="margin:0 0 6px">📥 Загрузка базы</h3>' +
      '<div class="bx-sum"><div><b>' + pv.n + '</b><span>записей в файле</span></div><div><b>' + Object.keys(pl.imgs || {}).length + '</b><span>фото</span></div><div><b>' + cur + '</b><span>сейчас у вас</span></div></div>' +
      '<div class="small muted" style="margin:6px 0">' + (pl.from === 'backup' ? 'Источник: полная резервная копия приложения' : 'Файл базы') + (m.created ? ' от ' + esc(String(m.created).slice(0, 10).split('-').reverse().join('.')) : '') + (m.app ? ' · версия ' + esc(m.app) : '') + (m.device ? ' · ' + esc(m.device) : '') + (mk.length ? '<br>Станки: ' + esc(mk.slice(0, 20).join(', ')) + (mk.length > 20 ? '…' : '') : '') + '</div>' +
      '<div class="bx-mode"><label class="bx-opt on"><input type="radio" name="bxm" value="merge" checked> <b>➕ Объединить</b><span class="small">Новых: <b class="ok">' + pv.nw + '</b> · обновятся (правка свежее): <b class="wn">' + pv.upd + '</b> · без изменений: ' + pv.same + '. Ваши записи сохранятся.</span></label>' +
      '<label class="bx-opt"><input type="radio" name="bxm" value="replace"> <b>♻️ Заменить всю базу</b><span class="small">Текущие ' + plural(cur, 'запись', 'записи', 'записей') + ' будут удалены и заменены записями из файла.</span></label></div>' +
      '<div class="row" style="gap:8px;justify-content:flex-end;margin-top:10px"><button data-x="no">Отмена</button><button class="pri" data-x="go">Загрузить</button></div>');
    [].forEach.call(b.querySelectorAll('.bx-opt input'), function (i) { i.onchange = function () { [].forEach.call(b.querySelectorAll('.bx-opt'), function (l) { l.classList.toggle('on', l.querySelector('input').checked); }); }; });
    b.onclick = function (e) {
      var t = e.target.closest('[data-x]'); if (!t) return;
      if (t.getAttribute('data-x') === 'no') { RC.closeModal(); return; }
      var mode = (b.querySelector('.bx-opt input:checked') || {}).value || 'merge';
      function go() {
        RC.closeModal(); RC.toast('Загружаю записи…', 1500);
        RC.Base.importData(pl.recs, pl.imgs, mode).then(function (st) {
          X.lastImport = st;
          RC.Base.state.q = ''; RC.Base.state.mach = ''; RC.Base.rerender();
          RC.info('<h3 style="margin:0 0 8px">✅ База загружена</h3><div class="bx-sum"><div><b class="ok">' + st.added + '</b><span>добавлено</span></div><div><b class="wn">' + st.updated + '</b><span>обновлено</span></div><div><b>' + (st.same + st.dup) + '</b><span>уже были</span></div></div>' +
            '<p class="small">Фото записано: ' + st.photos + (st.bad ? ' · пропущено битых записей: ' + st.bad : '') + '. Всего в базе: <b>' + RC.Base.count() + '</b>.</p>');
        }, function (e) { RC.info('<h3>Ошибка загрузки</h3><div class="warnbox">' + esc(String(e && e.message || e)) + '</div>'); });
      }
      if (mode === 'replace' && cur) { RC.closeModal(); RC.confirm('Заменить всю базу?', 'Будут удалены ' + plural(cur, 'запись', 'записи', 'записей') + ' на этом устройстве. Совет: сначала сделайте экспорт текущей базы.', 'Заменить', true).then(function (ok) { if (ok) go(); else X.confirm(pl); }); }
      else go();
    };
  };

  /* ---------- окно «Перенос базы» ---------- */
  X.open = function () {
    var B = RC.Base, n = B.count(), ph = 0, sh = B.state.shown, part = (B.state.q || B.state.mach) && sh && sh.length && sh.length < n;
    B.all().forEach(function (r) { ph += (r.ph || []).length; });
    var opt = { noPhotos: S.settings.bxNoPh === true, part: false };
    var b = RC.modal('<h3 style="margin:0 0 4px">⇄ Перенос базы</h3><div class="small muted" style="margin-bottom:10px">Перенос «Базы» в это приложение на другом телефоне: здесь — экспорт в zip-файл, там — «Загрузить».</div>' +
      '<div class="bx-sec"><div class="bx-h">📤 Экспорт с этого устройства</div>' +
      (n ? '<div class="small" style="margin-bottom:6px">В базе: <b>' + plural(n, 'запись', 'записи', 'записей') + '</b>' + (ph ? ', фото: <b>' + ph + '</b>' : '') + '</div>' +
        (part ? '<label class="row" style="gap:6px;align-items:center;margin:4px 0"><input type="checkbox" id="bx-part"> <span class="small">Только текущая выборка (' + sh.length + ')</span></label>' : '') +
        (ph ? '<label class="row" style="gap:6px;align-items:center;margin:4px 0"><input type="checkbox" id="bx-noph"' + (opt.noPhotos ? ' checked' : '') + '> <span class="small">Без фото (файл меньше)</span></label>' : '') +
        '<div class="shgrid" style="margin-top:6px"><button class="pri" data-x="tg">✈️ Отправить в Telegram</button><button data-x="app">📤 В другое приложение…</button><button data-x="save">💾 В «Документы»</button><button data-x="saveas">📂 Сохранить как…</button></div>'
        : '<div class="small muted">База пока пуста — экспортировать нечего.</div>') + '</div>' +
      '<div class="bx-sec"><div class="bx-h">📥 Загрузка на это устройство</div><div class="small muted" style="margin-bottom:6px">Выберите файл <b>rci02-baza-….zip</b> (из Telegram: откройте файл → «Сохранить в Загрузки», затем выберите его здесь). Подойдёт и полная резервная копия приложения — из неё возьмётся только «База».</div>' +
      '<div class="shgrid"><button class="pri" data-x="imp">📥 Загрузить базу из файла…</button><button data-x="no">Закрыть</button></div></div>');
    b.onclick = function (e) {
      var t = e.target.closest('[data-x]'); if (!t) return;
      var h = t.getAttribute('data-x'), np = b.querySelector('#bx-noph'), pp = b.querySelector('#bx-part');
      if (np) { S.settings.bxNoPh = np.checked; RC.saveSettings(); }
      var o = { noPhotos: !!(np && np.checked), list: pp && pp.checked ? sh.slice() : null };
      RC.closeModal();
      if (h === 'no') return;
      if (h === 'imp') { X.importFlow(); return; }
      X.run(h, o);
    };
  };
})(window);
