/* 1.52.0 — обмен «🗄 Базы решений» с приложением «Мои заметки» (резервная копия .kmnb = база SQLite Keep My Notes).
   📥 Импорт: выбрать файл .kmnb → выбрать папку заметок (по умолчанию «ОШИБКИ ТКАЦКИЙ») → заметки и списки дел
      становятся записями Базы: заголовок → «Ошибка / неполадка», текст → «Причина» / «Что сделали» (по пометкам
      «Причина:», «Решение:» и т. п., иначе весь текст — в «Что сделали»), картинки заметки → фото записи, дата заметки → дата.
      Повторный импорт не дублирует: у записи постоянный id «kmn…» по номеру заметки; изменённые заметки обновляются.
   📤 Экспорт: записи Базы → файл .kmnb с одной папкой (по умолчанию «База решений RCi02»); в «Моих заметках»:
      меню → Импорт → «Добавить к текущим». Фото уходят картинками в заметку.
   SQLite читается и создаётся встроенным sql.js (WebAssembly, работает без интернета). ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, esc = RC.esc;
  var NX = RC.NotesXfer = {};
  var SQLP = null;
  function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('Не удалось загрузить ' + src)); }; document.head.appendChild(s); }); }
  function b64ToU8(b) { var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function u8ToB64(u) { var s = '', ch = 0x8000; for (var i = 0; i < u.length; i += ch) s += String.fromCharCode.apply(null, u.subarray(i, i + ch)); return btoa(s); }
  NX.sql = function () {
    if (SQLP) return SQLP;
    SQLP = (g.initSqlJs ? Promise.resolve() : loadScript('js/lib/sql-wasm.js')).then(function () { return g.SQLJS_WASM_B64 ? null : loadScript('js/lib/sql-wasm-bin.js'); })
      .then(function () { return g.initSqlJs({ wasmBinary: b64ToU8(g.SQLJS_WASM_B64).buffer }); });
    SQLP.catch(function () { SQLP = null; });
    return SQLP;
  };
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function ymd(ms) { var d = new Date(+ms || Date.now()); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return n + ' ' + (m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c); }

  /* ---------- HTML заметки → текст ---------- */
  NX.htmlText = function (h) {
    var s = String(h || '').replace(/<img[^>]*>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n').replace(/<li[^>]*>/gi, '• ').replace(/<[^>]+>/g, '');
    var t = document.createElement('textarea'); t.innerHTML = s; s = t.value;
    return s.replace(/ /g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  };
  // разбор текста заметки на поля Базы
  var MCAUSE = /^\s*(причин[аы]|из-за|cause)\s*[:\-—–]\s*/i, MFIX = /^\s*(решение|устранени[ея]|что сделали|сделано|сделал[и]?|исправлено|ремонт|выход|fix|итог)\s*[:\-—–]\s*/i, MERR = /^\s*(ошибка|неисправность|неполадка|проблема|симптом|error)\s*[:\-—–]\s*/i;
  NX.parse = function (title, text) {
    var lines = String(text || '').split('\n'), err = String(title || '').trim(), cause = [], fix = [], errx = [], cur = null;
    lines.forEach(function (l) {
      var m;
      if ((m = MERR.exec(l))) { cur = errx; l = l.slice(m[0].length); }
      else if ((m = MCAUSE.exec(l))) { cur = cause; l = l.slice(m[0].length); }
      else if ((m = MFIX.exec(l))) { cur = fix; l = l.slice(m[0].length); }
      else if (!cur) cur = fix;
      cur.push(l);
    });
    var body = fix.join('\n').trim();
    if (!err) { var e1 = errx.join(' ').trim(); if (e1) err = e1; else { var f = body.split('\n'); err = f.shift().trim(); body = f.join('\n').trim(); } }
    else if (errx.length) err = err + ' — ' + errx.join(' ').trim();
    // заголовок общий («несколько ошибок») — дописываем названия ошибок из текста: «Ошибка «…»»
    if (/несколько\s+ошиб|ошибки\s+и\s+проблем/i.test(err)) { var names = [], re = /ошибк[аи]\s*[«"“]([^»"”]{3,80})[»"”]/gi, m2; while ((m2 = re.exec(text)) && names.length < 6) if (names.indexOf(m2[1]) < 0) names.push(m2[1]); if (names.length) err = err.replace(/\s+$/, '') + ': «' + names.join('», «') + '»'; }
    // номер станка: «ст. 8», «станок 12», а также «11 станок», «5й станок», «7й ст.» — сначала в заголовке, затем в тексте
    function mach(t) { var m = /(?:(?:^|[^а-яё])ст\.|станок|станке|станка|stanok)\s*№?\s*(\d{1,2})(?!\d)/i.exec(t) || /(?:^|[^\d.,])(\d{1,2})\s*-?\s*(?:й|ый|ой|ом)?\s*(?:ст\.|ст\b|станок|станке|станка)/i.exec(t); return m ? m[1] : ''; }
    return { err: err.slice(0, 500), cause: cause.join('\n').trim(), fix: body, mach: mach(title || '') || mach(text) };
  };

  /* ---------- чтение .kmnb ---------- */
  NX.open = function (u8) {
    if (!u8 || u8.length < 100 || String.fromCharCode.apply(null, u8.subarray(0, 15)) !== 'SQLite format 3') return Promise.reject(new Error('Это не резервная копия «Моих заметок» / Keep My Notes (.kmnb)'));
    return NX.sql().then(function (SQL) {
      var db = new SQL.Database(u8);
      try { db.exec('SELECT count(*) FROM note'); } catch (e) { db.close(); throw new Error('В файле нет таблицы заметок — это не копия «Моих заметок»'); }
      return db;
    });
  };
  function rows(db, sql, args) { var st = db.prepare(sql), out = []; if (args) st.bind(args); while (st.step()) out.push(st.getAsObject()); st.free(); return out; }
  NX.folders = function (db) {
    var f = rows(db, "SELECT CAST(folder_id AS TEXT) AS id, folder_name AS name FROM folder WHERE deleted=0 ORDER BY folder_name");
    f.forEach(function (x) { x.n = rows(db, 'SELECT (SELECT count(*) FROM note WHERE deleted=0 AND folder_id=CAST(? AS INTEGER)) + (SELECT count(*) FROM checklist WHERE deleted=0 AND folder_id=CAST(? AS INTEGER)) AS n', [x.id, x.id])[0].n; });
    var none = rows(db, 'SELECT (SELECT count(*) FROM note WHERE deleted=0 AND folder_id IS NULL) + (SELECT count(*) FROM checklist WHERE deleted=0 AND folder_id IS NULL) AS n')[0].n;
    if (none) f.push({ id: '', name: 'Без папки', n: none });
    return f;
  };
  function compressBlob(u8) {
    return new Promise(function (res) {
      var url = URL.createObjectURL(new Blob([u8])), im = new Image();
      im.onload = function () { var c = RC.Base.compress(im); URL.revokeObjectURL(url); res(c.b64); };
      im.onerror = function () { URL.revokeObjectURL(url); res(null); };
      im.src = url;
    });
  }
  NX.records = function (db, folderId, folderName, withPhotos) {
    var cond = folderId ? 'folder_id=CAST(? AS INTEGER)' : 'folder_id IS NULL', arg = folderId ? [folderId] : null;
    var notes = rows(db, "SELECT 'Note' AS t, CAST(note_id AS TEXT) AS id, title, description AS html, created_date AS c, modified_date AS m FROM note WHERE deleted=0 AND " + cond, arg);
    rows(db, "SELECT 'Checklist' AS t, CAST(checklist_id AS TEXT) AS id, title, created_date AS c, modified_date AS m FROM checklist WHERE deleted=0 AND " + cond, arg).forEach(function (c) {
      c.text = rows(db, 'SELECT item_text, checked FROM checklist_item WHERE checklist_id=CAST(? AS INTEGER) ORDER BY order_of_item', [c.id]).map(function (i) { return (i.checked ? '✓ ' : '• ') + i.item_text; }).join('\n');
      notes.push(c);
    });
    var recs = [], imgs = {}, skipped = 0;
    return notes.reduce(function (p, n) {
      return p.then(function () {
        var text = n.html != null ? NX.htmlText(n.html) : n.text || '', f = NX.parse(n.title, text);
        if (!f.err) { skipped++; return; }
        var r = { id: ('kmn' + (n.t === 'Checklist' ? 'c' : '') + n.id).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 40), err: f.err, cause: f.cause, fix: f.fix, mach: f.mach, date: ymd(n.c), ts: +n.c || Date.now(), upd: +n.m || +n.c || Date.now(), src: 'Мои заметки: папка «' + folderName + '»', ph: [] };
        recs.push(r);
        if (!withPhotos) return;
        var ims = rows(db, 'SELECT CAST(image_id AS TEXT) AS id, image_bytes AS b FROM image WHERE note_type=? AND note_id=CAST(? AS INTEGER)', [n.t, n.id]).slice(0, 12);
        return ims.reduce(function (p2, im) { return p2.then(function () { return compressBlob(im.b).then(function (b64) { if (!b64) return; var pid = ('kmi' + im.id).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 40); imgs[pid] = b64; r.ph.push(pid); }); }); }, Promise.resolve());
      });
    }, Promise.resolve()).then(function () { return { recs: recs, imgs: imgs, skipped: skipped }; });
  };

  /* ---------- выбор файла ---------- */
  NX.pick = function () {
    var A = g.Android;
    if (A && A.pickText && RC.native.bk && RC.native.bk.call) return RC.native.bk.call(function (id) { A.pickText(id); }).then(function (r) {
      if (!r || r.cancel) return null;
      if (!r.b64) throw new Error('Установленная версия не передала файл целиком — обновите приложение.');
      return { name: r.name || 'notes.kmnb', bytes: b64ToU8(r.b64) };
    });
    return new Promise(function (res) {
      var inp = document.createElement('input'); inp.type = 'file'; inp.style.display = 'none';
      inp.onchange = function () { var f = inp.files && inp.files[0]; inp.remove(); if (!f) return res(null); f.arrayBuffer().then(function (b) { res({ name: f.name, bytes: new Uint8Array(b) }); }); };
      document.body.appendChild(inp); inp.click();
    });
  };

  /* ---------- 📥 импорт ---------- */
  NX.importFlow = function (file) {
    var pf = file ? Promise.resolve(file) : NX.pick();
    return pf.then(function (f) {
      if (!f) return null;
      RC.toast('Открываю «' + f.name + '»…', 1500);
      return NX.open(f.bytes).then(function (db) { NX.chooseFolder(db, f.name); return db; });
    }).catch(function (e) { RC.info('<h3 style="margin:0 0 8px">Не удалось открыть файл заметок</h3><div class="warnbox">' + esc(String(e && e.message || e)) + '</div><p class="small">В «Моих заметках»: меню → Экспорт — сохраните файл .kmnb, затем выберите его здесь.</p>'); });
  };
  NX.chooseFolder = function (db, fname) {
    var F = NX.folders(db), def = F.filter(function (x) { return /ошибк.*ткацк/i.test(x.name); })[0] || F.filter(function (x) { return x.id; })[0] || F[0];
    if (!F.length) { db.close(); RC.info('<h3>В файле нет заметок</h3>'); return; }
    var b = RC.modal('<h3 style="margin:0 0 6px">📥 Заметки → База решений</h3><div class="small muted" style="margin-bottom:8px">Файл: ' + esc(fname) + '. Выберите папку «Моих заметок»: её заметки и списки станут записями «Базы». Заголовок → «Ошибка / неполадка»; строки после «Причина:» → «Причина»; остальной текст (или после «Решение:», «Что сделали:») → «Что сделали»; номер станка — из «ст. 8», «станок 12»; картинки → фото записи.</div>' +
      F.map(function (x) { return '<label class="bx-opt' + (x === def ? ' on' : '') + '"><input type="radio" name="nxf" value="' + esc(x.id) + '"' + (x === def ? ' checked' : '') + '> <b>📁 ' + esc(x.name) + '</b><span class="small">' + plural(x.n, 'запись', 'записи', 'записей') + '</span></label>'; }).join('') +
      '<label class="row small" style="gap:6px;margin-top:8px"><input type="checkbox" id="nx-ph" checked> Переносить картинки заметок как фото записей</label>' +
      '<div id="nx-pv" class="small" style="margin-top:8px"></div>' +
      '<div class="row" style="gap:8px;justify-content:flex-end;margin-top:10px"><button data-x="no">Отмена</button><button class="pri" data-x="go">Загрузить в Базу</button></div>');
    function sel() { var i = b.querySelector('input[name=nxf]:checked'); return F.filter(function (x) { return x.id === (i ? i.value : ''); })[0]; }
    function pv() {
      var f = sel(); if (!f) return;
      var cond = f.id ? 'folder_id=CAST(? AS INTEGER)' : 'folder_id IS NULL', t = rows(db, 'SELECT title, description FROM note WHERE deleted=0 AND ' + cond + ' ORDER BY modified_date DESC LIMIT 5', f.id ? [f.id] : null);
      b.querySelector('#nx-pv').innerHTML = '<b>Пример:</b><br>' + t.map(function (n) { var p = NX.parse(n.title, NX.htmlText(n.description)); return '• ' + esc(p.err.slice(0, 80)) + (p.mach ? ' <span class="muted">· ст. ' + esc(p.mach) + '</span>' : ''); }).join('<br>');
    }
    [].forEach.call(b.querySelectorAll('input[name=nxf]'), function (i) { i.onchange = function () { [].forEach.call(b.querySelectorAll('.bx-opt'), function (l) { l.classList.toggle('on', l.querySelector('input').checked); }); pv(); }; });
    pv();
    b.onclick = function (e) {
      var t = e.target.closest('[data-x]'); if (!t) return;
      if (t.getAttribute('data-x') === 'no') { RC.closeModal(); db.close(); return; }
      var f = sel(), ph = b.querySelector('#nx-ph').checked; RC.closeModal(); RC.toast('Переношу заметки…', 2000);
      NX.records(db, f.id, f.name, ph).then(function (x) {
        db.close();
        return RC.Base.importData(x.recs, x.imgs, 'merge').then(function (st) {
          NX.lastImport = { folder: f.name, st: st, n: x.recs.length, skipped: x.skipped };
          RC.Base.state.q = ''; RC.Base.state.mach = ''; RC.Base.rerender();
          RC.info('<h3 style="margin:0 0 8px">✅ Заметки перенесены в Базу</h3><div class="small" style="margin-bottom:6px">Папка «' + esc(f.name) + '»: ' + plural(x.recs.length, 'заметка', 'заметки', 'заметок') + '</div><div class="bx-sum"><div><b class="ok">' + st.added + '</b><span>добавлено</span></div><div><b class="wn">' + st.updated + '</b><span>обновлено</span></div><div><b>' + (st.same + st.dup) + '</b><span>уже были</span></div></div><p class="small">Фото: ' + st.photos + (x.skipped ? ' · пустых заметок пропущено: ' + x.skipped : '') + '. Повторный импорт той же папки не создаёт дублей — изменённые заметки обновятся.</p>');
        });
      }).catch(function (e) { try { db.close(); } catch (er) { } RC.info('<h3>Ошибка переноса</h3><div class="warnbox">' + esc(String(e && e.message || e)) + '</div>'); });
    };
  };

  /* ---------- 📤 экспорт в .kmnb ---------- */
  var SCHEMA = [
    "CREATE TABLE 'deleted_row' ('deleted_row_id' INTEGER PRIMARY KEY AUTOINCREMENT ,'table_id' INTEGER NOT NULL ,'row_id' INTEGER NOT NULL ,'last_update_date' INTEGER NOT NULL )",
    "CREATE TABLE 'settings' ('settings_id' INTEGER PRIMARY KEY AUTOINCREMENT ,'theme' TEXT NOT NULL ,'color_scheme' TEXT NOT NULL ,'font_size' INTEGER NOT NULL ,'font' TEXT,'text_color_for_light_theme' INTEGER,'text_color_for_dark_theme' INTEGER,'text_highlight_color_for_light_theme' INTEGER NOT NULL ,'text_highlight_color_for_dark_theme' INTEGER NOT NULL ,'opening_screen' TEXT NOT NULL ,'show_only_title' INTEGER NOT NULL ,'view_mode' TEXT NOT NULL ,'open_in_read_mode' INTEGER NOT NULL ,'reminder_notification_sound' TEXT,'automatic_backup' INTEGER NOT NULL ,'duration_between_backups_in_days' INTEGER NOT NULL ,'number_of_backup_copies_to_keep' INTEGER NOT NULL ,'synchronization_enabled' INTEGER NOT NULL ,'synchronization_was_enabled_before' INTEGER NOT NULL ,'synchronization_service_provider' TEXT,'last_update_date' INTEGER NOT NULL )",
    "CREATE TABLE 'note' ('note_id' INTEGER PRIMARY KEY AUTOINCREMENT ,'title' TEXT,'description' TEXT,'short_description' TEXT,'deleted' INTEGER NOT NULL ,'created_date' INTEGER NOT NULL ,'modified_date' INTEGER NOT NULL ,'has_reminder' INTEGER NOT NULL ,'locked' INTEGER NOT NULL ,'background_color' TEXT,'order_of_background_color' INTEGER,'priority' INTEGER,'has_attachments' INTEGER NOT NULL ,'folder_id' INTEGER,'folder_name' TEXT,'cursor_position' INTEGER NOT NULL ,'last_update_date' INTEGER NOT NULL )",
    "CREATE TABLE 'reminder' ('reminder_id' INTEGER PRIMARY KEY AUTOINCREMENT ,'note_id' INTEGER NOT NULL ,'note_type' TEXT NOT NULL ,'reminder_date' INTEGER NOT NULL ,'reminder_end_date' INTEGER,'reminder_repetition' TEXT NOT NULL ,'repetition_week_days' TEXT,'reminder_notification_sound' TEXT,'last_update_date' INTEGER NOT NULL )",
    "CREATE TABLE 'image' ('image_id' INTEGER PRIMARY KEY AUTOINCREMENT ,'note_id' INTEGER NOT NULL ,'note_type' TEXT NOT NULL ,'image_bytes' BLOB NOT NULL ,'image_width' REAL NOT NULL ,'image_height' REAL NOT NULL ,'locked' INTEGER NOT NULL ,'last_update_date' INTEGER NOT NULL )",
    "CREATE TABLE 'folder' ('folder_id' INTEGER PRIMARY KEY AUTOINCREMENT ,'parent_folder_id' INTEGER,'folder_name' TEXT NOT NULL ,'created_date' INTEGER NOT NULL ,'deleted' INTEGER NOT NULL ,'background_color' TEXT,'order_of_background_color' INTEGER,'priority' INTEGER,'last_update_date' INTEGER NOT NULL )",
    "CREATE TABLE 'checklist' ('checklist_id' INTEGER PRIMARY KEY AUTOINCREMENT ,'title' TEXT,'short_description' TEXT,'description' TEXT,'deleted' INTEGER NOT NULL ,'created_date' INTEGER NOT NULL ,'modified_date' INTEGER NOT NULL ,'has_reminder' INTEGER NOT NULL ,'locked' INTEGER NOT NULL ,'background_color' TEXT,'order_of_background_color' INTEGER,'priority' INTEGER,'has_attachments' INTEGER NOT NULL ,'folder_id' INTEGER,'folder_name' TEXT,'index_of_item_with_focus' INTEGER NOT NULL ,'last_update_date' INTEGER NOT NULL )",
    "CREATE TABLE 'checklist_item' ('checklist_item_id' INTEGER PRIMARY KEY AUTOINCREMENT ,'checklist_id' INTEGER NOT NULL ,'item_text' TEXT NOT NULL ,'checked' INTEGER NOT NULL ,'order_of_item' INTEGER NOT NULL ,'last_update_date' INTEGER NOT NULL )",
    "CREATE TABLE 'handwriting' ('handwriting_id' INTEGER PRIMARY KEY AUTOINCREMENT ,'title' TEXT NOT NULL ,'handwriting_bytes' BLOB NOT NULL ,'deleted' INTEGER NOT NULL ,'created_date' INTEGER NOT NULL ,'modified_date' INTEGER NOT NULL ,'has_reminder' INTEGER NOT NULL ,'locked' INTEGER NOT NULL ,'background_color' TEXT,'order_of_background_color' INTEGER,'priority' INTEGER,'has_attachments' INTEGER NOT NULL ,'folder_id' INTEGER,'folder_name' TEXT,'color' INTEGER NOT NULL ,'pencil_size' REAL NOT NULL ,'eraser_size' REAL NOT NULL ,'last_update_date' INTEGER NOT NULL )",
    "CREATE TABLE 'voice_recording' ('voice_recording_id' INTEGER PRIMARY KEY AUTOINCREMENT ,'title' TEXT,'voice_file_bytes' BLOB,'voice_file_type' TEXT,'voice_file_format' TEXT,'description' TEXT,'short_description' TEXT,'deleted' INTEGER NOT NULL ,'created_date' INTEGER NOT NULL ,'modified_date' INTEGER NOT NULL ,'has_reminder' INTEGER NOT NULL ,'locked' INTEGER NOT NULL ,'background_color' TEXT,'order_of_background_color' INTEGER,'priority' INTEGER,'has_attachments' INTEGER NOT NULL ,'folder_id' INTEGER,'folder_name' TEXT,'playback_position_in_milliseconds' INTEGER NOT NULL ,'cursor_position' INTEGER NOT NULL ,'last_update_date' INTEGER NOT NULL )",
    "CREATE TABLE 'attachment' ('attachment_id' INTEGER PRIMARY KEY AUTOINCREMENT ,'note_id' INTEGER NOT NULL ,'note_type' TEXT NOT NULL ,'file_bytes' BLOB NOT NULL ,'mime_type' TEXT NOT NULL ,'file_name' TEXT NOT NULL ,'thumbnail' BLOB,'locked' INTEGER NOT NULL ,'order_of_attachment' INTEGER NOT NULL ,'last_update_date' INTEGER NOT NULL )",
    "CREATE TABLE 'other_app' ('other_app_id' INTEGER PRIMARY KEY AUTOINCREMENT ,'title' TEXT NOT NULL ,'description' TEXT NOT NULL ,'url' TEXT NOT NULL ,'package_name' TEXT NOT NULL ,'icon' BLOB NOT NULL ,'image' BLOB,'video' BLOB,'last_update_date' INTEGER NOT NULL )"
  ];
  // постоянный id заметки по id записи Базы (повторный экспорт + «Добавить к текущим» обновит, а не задублирует)
  function idOf(s) { var h1 = 0x811c9dc5, h2 = 0x1000193; s = String(s); for (var i = 0; i < s.length; i++) { h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619) >>> 0; h2 = Math.imul(h2 ^ s.charCodeAt(i), 2246822519) >>> 0; } return (h1 % 2097152) * 4294967296 + h2 + 1; }
  function h(s) { return esc(String(s || '')).replace(/\n/g, '<br>'); }
  NX.build = function (list, folderName, withPhotos) {
    var B = RC.Base, now = Date.now();
    return NX.sql().then(function (SQL) {
      var db = new SQL.Database();
      SCHEMA.forEach(function (q) { db.run(q); });
      db.run("INSERT INTO settings VALUES (?,?,?,?,NULL,NULL,NULL,?,?,?,?,?,?,NULL,?,?,?,?,?,NULL,?)", [idOf('settings'), 'Light', 'Midnight Blue', 16, -4075521, -668369, 'Folders', 0, 'List', 0, 1, 7, 3, 0, 0, now]);
      var fid = idOf('folder|' + folderName);
      db.run('INSERT INTO folder VALUES (?,NULL,?,?,0,NULL,NULL,NULL,?)', [fid, folderName, now, now]);
      var photos = 0;
      return list.reduce(function (p, r) {
        return p.then(function () {
          var nid = idOf('base|' + r.id), ids = withPhotos ? (r.ph || []).slice(0, 12) : [];
          return Promise.all(ids.map(function (pid) { return B.img(pid); })).then(function (bs) {
            var imgHtml = '', has = 0;
            bs.forEach(function (b64, k) {
              if (!b64) return; var iid = idOf('img|' + ids[k]), u = b64ToU8(b64);
              db.run('INSERT INTO image VALUES (?,?,?,?,?,?,0,?)', [iid, nid, 'Note', u, 0, 0, now]);
              imgHtml += '<img id="' + iid + '">'; has++; photos++;
            });
            var html = '<p dir="ltr">' + (r.mach ? '<b>Станок:</b> ' + h(r.mach) + '<br>' : '') + '<b>Дата:</b> ' + h(String(r.date || '').split('-').reverse().join('.')) + '</p>\n' +
              (r.cause ? '<p dir="ltr"><b>Причина:</b> ' + h(r.cause) + '</p>\n' : '') + (r.fix ? '<p dir="ltr"><b>Что сделали:</b> ' + h(r.fix) + '</p>\n' : '') + (imgHtml ? '<p dir="ltr">' + imgHtml + '</p>\n' : '');
            var plain = (r.cause ? 'Причина: ' + r.cause + '\n' : '') + (r.fix ? 'Что сделали: ' + r.fix : '');
            db.run('INSERT INTO note VALUES (?,?,?,?,0,?,?,0,0,NULL,NULL,NULL,0,?,?,0,?)', [nid, String(r.err || '').slice(0, 200), html, plain.slice(0, 300), +r.ts || now, +r.upd || +r.ts || now, fid, folderName, now]);
          });
        });
      }, Promise.resolve()).then(function () {
        db.run('PRAGMA user_version=79');
        var bytes = db.export(); db.close();
        return { bytes: bytes, n: list.length, photos: photos, name: today() + '-baza-rci02.kmnb' };
      });
    });
  };
  NX.exportFlow = function () {
    var B = RC.Base, all = B.all(), sh = B.state.shown, part = (B.state.q || B.state.mach) && sh && sh.length && sh.length < all.length;
    if (!all.length) { RC.toast('База пуста — экспортировать нечего', 2500); return; }
    var b = RC.modal('<h3 style="margin:0 0 6px">📤 База → «Мои заметки»</h3><div class="small muted" style="margin-bottom:8px">Будет создан файл .kmnb с одной папкой. В «Моих заметках»: меню → Импорт → выберите файл → <b>«Добавить к текущим»</b> (не «Заменить всё»!). Повторный экспорт тех же записей обновит заметки, а не задублирует.</div>' +
      '<div class="small"><b>Папка в «Моих заметках»:</b></div><input type="text" id="nx-fn" style="width:100%" value="' + esc(RC.S.settings.nxFolder || 'База решений RCi02') + '">' +
      (part ? '<label class="row small" style="gap:6px;margin-top:8px"><input type="checkbox" id="nx-part"> Только текущая выборка (' + sh.length + ')</label>' : '') +
      '<label class="row small" style="gap:6px;margin-top:8px"><input type="checkbox" id="nx-ph2" checked> С фото (картинки в заметке)</label>' +
      '<div class="shgrid" style="margin-top:10px"><button class="pri" data-x="app">📤 Отправить в «Мои заметки» / другое приложение…</button><button data-x="save">💾 В «Документы»</button><button data-x="saveas">📂 Сохранить как…</button><button data-x="no">Отмена</button></div>');
    b.onclick = function (e) {
      var t = e.target.closest('[data-x]'); if (!t) return; var how = t.getAttribute('data-x');
      var fn = (b.querySelector('#nx-fn').value || '').trim() || 'База решений RCi02', pp = b.querySelector('#nx-part'), ph = b.querySelector('#nx-ph2').checked;
      RC.closeModal(); if (how === 'no') return;
      RC.S.settings.nxFolder = fn; RC.saveSettings();
      var list = pp && pp.checked ? sh.slice() : all;
      RC.toast('Собираю файл заметок…', 1500);
      NX.build(list, fn, ph).then(function (f) {
        NX.last = f;
        var msg = 'Файл заметок: ' + plural(f.n, 'запись', 'записи', 'записей') + (f.photos ? ', фото ' + f.photos : '');
        if (how === 'save' || how === 'saveas') return RC.Export.saveBytes(f.name, 'application/octet-stream', f.bytes, how === 'saveas', msg);
        var N = RC.native;
        if (!N.available || !N.shareFile) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([f.bytes])); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); return; }
        var r = N.shareFile('', f.name, 'application/octet-stream', u8ToB64(f.bytes), '🗄 База решений RCi02 → «Мои заметки»: ' + plural(f.n, 'запись', 'записи', 'записей') + '. Откройте файл в «Моих заметках» → «Добавить к текущим».');
        if (String(r).indexOf('fail') === 0) return RC.Export.saveBytes(f.name, 'application/octet-stream', f.bytes, false, msg);
      }).catch(function (e2) { RC.info('<h3>Не удалось создать файл</h3><div class="warnbox">' + esc(String(e2 && e2.message || e2)) + '</div>'); });
    };
  };
  NX.open_ = NX.open;
})(window);
