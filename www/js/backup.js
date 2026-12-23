/* Резервная копия и перенос данных: экспорт/импорт всего в один ZIP-файл.
   Состав архива: manifest.json, db/{docs,index,chats,fav,cats,ubm,kv}.json, docs/{id}.{pdf|jpg|png}, keys.enc (необязательно).
   Запись и чтение ZIP выполняет Android потоком (BackupZip.java), здесь — сбор данных, диалоги, объединение/замена, шифрование ключей. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, N = RC.native, esc = RC.esc;
  var FORMAT = 'rci02-backup', SCHEMA = 1;
  var DB_STORES = ['docs', 'index', 'chats', 'fav', 'cats', 'ubm', 'kv', 'diag', 'ann'];
  var CHUNK = 200000;
  var B = RC.Backup = {};

  function yieldUI() { return new Promise(function (r) { setTimeout(r, 0); }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fileName() { var d = new Date(); return 'RCi02-backup-' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '_' + pad(d.getHours()) + '-' + pad(d.getMinutes()) + '.zip'; }
  function fmtDate(t) { return t ? RC.fmtDate(t) : '—'; }
  function sizeText(n) { return RC.fmtSize(n) || '0 КБ'; }

  /* ---------- Шифрование ключей API паролем (PBKDF2-SHA256 → AES-256-GCM) ---------- */
  function cryptoOk() { return !!(g.crypto && g.crypto.subtle && g.TextEncoder); }
  function b64(buf) { var a = new Uint8Array(buf), s = ''; for (var i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return g.btoa(s); }
  function unb64(s) { var b = g.atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function deriveKey(pw, salt, iter) {
    return g.crypto.subtle.importKey('raw', new g.TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']).then(function (base) {
      return g.crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  B.encryptKeys = function (obj, pw) {
    var salt = g.crypto.getRandomValues(new Uint8Array(16)), iv = g.crypto.getRandomValues(new Uint8Array(12)), iter = 200000;
    return deriveKey(pw, salt, iter).then(function (k) {
      return g.crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, new g.TextEncoder().encode(JSON.stringify(obj)));
    }).then(function (ct) { return JSON.stringify({ v: 1, kdf: 'PBKDF2-SHA256', iter: iter, salt: b64(salt), iv: b64(iv), ct: b64(ct) }); });
  };
  B.decryptKeys = function (text, pw) {
    var o; try { o = JSON.parse(text); } catch (e) { return Promise.reject(new Error('Раздел ключей повреждён')); }
    if (!o || o.v !== 1 || !o.salt || !o.iv || !o.ct || !(o.iter >= 1000 && o.iter <= 5000000)) return Promise.reject(new Error('Раздел ключей имеет неизвестный формат'));
    return deriveKey(pw, unb64(o.salt), o.iter).then(function (k) {
      return g.crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, k, unb64(o.ct));
    }).then(function (pt) { return JSON.parse(new g.TextDecoder().decode(pt)); }, function () { throw new Error('Неверный пароль или повреждён раздел ключей'); });
  };

  /* ---------- Диалоги ---------- */
  var statusEl = null;
  function progressModal(title) {
    var b = RC.modal('<h3 style="margin:0 0 8px">' + esc(title) + '</h3><div class="small" id="bk-st">Подготовка…</div><div class="small muted" style="margin-top:10px">Не закрывайте приложение до окончания.</div>');
    document.getElementById('modal').setAttribute('data-sticky', '1');
    statusEl = b.querySelector('#bk-st');
  }
  function progress(t) { if (statusEl && document.body.contains(statusEl)) statusEl.textContent = t; }
  function showError(title, e) {
    RC.closeModal();
    return RC.info('<h3 style="margin:0 0 8px">' + esc(title) + '</h3><div class="warnbox">' + esc(e && e.message || String(e)) + '</div>');
  }
  function askPassword(title, text, confirm) {
    return new Promise(function (res) {
      var b = RC.modal('<h3 style="margin:0 0 6px">' + esc(title) + '</h3><div class="small muted">' + text + '</div>' +
        '<label class="f">Пароль</label><input type="password" id="bk-p1" autocomplete="off">' +
        (confirm ? '<label class="f">Повторите пароль</label><input type="password" id="bk-p2" autocomplete="off"><div class="small" id="bk-pe" style="color:var(--bad);margin-top:6px"></div>' : '<div class="small" id="bk-pe" style="color:var(--bad);margin-top:6px"></div>') +
        '<div class="row" style="margin-top:12px"><span class="sp"></span><button id="bk-pn">Отмена</button><button class="pri" id="bk-po">ОК</button></div>');
      document.getElementById('modal').setAttribute('data-sticky', '1');
      var p1 = b.querySelector('#bk-p1'), p2 = b.querySelector('#bk-p2'), er = b.querySelector('#bk-pe');
      setTimeout(function () { p1.focus(); }, 60);
      b.querySelector('#bk-pn').onclick = function () { RC.closeModal(); res(null); };
      b.querySelector('#bk-po').onclick = function () {
        if (confirm && p1.value.length < 6) { er.textContent = 'Пароль должен быть не короче 6 символов.'; return; }
        if (confirm && p1.value !== p2.value) { er.textContent = 'Пароли не совпадают.'; return; }
        if (!p1.value) { er.textContent = 'Введите пароль.'; return; }
        var v = p1.value; RC.closeModal(); res(v);
      };
    });
  }

  /* ---------- ЭКСПОРТ ---------- */
  function writeStore(name, arr) {
    var e = N.bk.entry('db/' + name + '.json'); if (e) throw new Error(e);
    var buf = '[', i = 0;
    function flush() { var r = N.bk.write(buf); buf = ''; if (r) throw new Error(r); }
    function next() {
      var n = 0;
      while (i < arr.length && n < 50) { buf += (i ? ',' : '') + JSON.stringify(arr[i]); i++; n++; if (buf.length > CHUNK) flush(); }
      if (i < arr.length) return yieldUI().then(next);
      buf += ']'; flush();
    }
    return Promise.resolve().then(next);
  }

  B.exportFlow = function () {
    if (!N.bk.ok()) { RC.toast('Резервная копия доступна только в приложении на телефоне', 3600); return; }
    if (autoBusy) { RC.toast('Сейчас сохраняется автоматическая копия — попробуйте через несколько секунд', 3000); return; }
    var docs = S.docs.slice(), total = docs.reduce(function (a, d) { return a + (d.size || 0); }, 0);
    var keysHave = RC.AI.ORDER.filter(function (p) { return p !== 'manual' && RC.getKey(p); });
    var cOk = cryptoOk();
    var b = RC.modal('<h3 style="margin:0 0 8px">💾 Создать резервную копию</h3>' +
      '<div class="small muted">Всегда сохраняются: беседы, избранное, закладки, настройки.</div>' +
      '<label class="row" style="margin:10px 0 2px"><input type="checkbox" id="bk-d" checked> <span><b>Документы</b> (PDF и изображения) и индексы поиска — ' + docs.length + ' шт., около ' + esc(sizeText(total)) + '</span></label>' +
      '<div class="small muted" style="margin-left:26px">Без этого копия будет маленькой, но документы на другом устройстве придётся добавлять заново.</div>' +
      '<label class="row" style="margin:12px 0 2px"><input type="checkbox" id="bk-k"' + (keysHave.length && cOk ? '' : ' disabled') + '> <span><b>Ключи API</b> (' + keysHave.length + ' шт.) — шифруются вашим паролем</span></label>' +
      '<div class="small muted" style="margin-left:26px">' + (!cOk ? 'Шифрование недоступно в этой версии системы — ключи придётся ввести заново.' : keysHave.length ? 'Пароль нужно будет ввести при восстановлении. Забытый пароль восстановить нельзя.' : 'Сохранённых ключей нет.') + '</div>' +
      '<div class="warnbox" style="margin-top:12px">Копия содержит ваши документы и переписку с ИИ в открытом виде (кроме ключей). Храните файл как конфиденциальный и не передавайте посторонним.</div>' +
      '<div class="row" style="margin-top:12px"><span class="sp"></span><button id="bk-no">Отмена</button><button class="pri" id="bk-go">Создать</button></div>');
    document.getElementById('modal').setAttribute('data-sticky', '1');
    b.querySelector('#bk-no').onclick = RC.closeModal;
    b.querySelector('#bk-go').onclick = function () {
      var withDocs = b.querySelector('#bk-d').checked, withKeys = !!b.querySelector('#bk-k').checked && keysHave.length > 0;
      RC.closeModal();
      if (!withKeys) return run(withDocs, null);
      askPassword('Пароль для ключей API', 'Придумайте пароль (не короче 6 символов). Он защищает ключи в файле копии.', true).then(function (pw) { if (pw) run(withDocs, pw); });
    };
  };

  // quiet (1.72.0): автоматическая копия — без окон, сразу в «Документы/RCi02»; возвращает Promise
  function run(withDocs, pw, quiet) {
    if (!quiet) progressModal('Создание копии…');
    var begin = N.bk.begin(); if (begin) { if (quiet) return Promise.reject(new Error(begin)); return showError('Не удалось начать копию', new Error(begin)); }
    var data = {}, stores = withDocs ? DB_STORES : ['chats', 'fav', 'cats', 'ubm', 'kv', 'diag', 'ann'], man;
    progress('Чтение данных…');
    var chain = stores.reduce(function (p, s) { return p.then(function () { return RC.DB.all(s).then(function (a) { data[s] = a; }); }); }, Promise.resolve());
    var all = chain.then(function () {
      if (data.kv) data.kv = data.kv.filter(function (r) { return !/^idxpart:/.test(r.k); }); // временные контрольные точки индексации в копию не входят
      var kvSettings = (data.kv || []).filter(function (r) { return r.k === 'settings'; });
      var docsList = withDocs ? data.docs : [];
      man = {
        format: FORMAT, schema: SCHEMA, app: N.version(), created: Date.now(), withFiles: !!withDocs, hasKeys: !!pw,
        stores: stores, counts: { docs: docsList.length, index: (data.index || []).length, chats: data.chats.length, fav: data.fav.length, cats: data.cats.length, ubm: data.ubm.length, diag: (data.diag || []).length, ann: (data.ann || []).length, settings: kvSettings.length },
        files: docsList.map(function (d) { return { id: d.id, ext: d.ext || 'pdf', size: d.size || 0 }; })
      };
      var e = N.bk.entry('manifest.json'); if (e) throw new Error(e);
      e = N.bk.write(JSON.stringify(man)); if (e) throw new Error(e);
      return stores.reduce(function (p, s) { return p.then(function () { progress('Запись: ' + s + '…'); return writeStore(s, data[s]); }); }, Promise.resolve());
    }).then(function () {
      if (!pw) return;
      progress('Шифрование ключей…');
      var keys = {}; RC.AI.ORDER.forEach(function (p) { if (p !== 'manual') { var k = RC.getKey(p); if (k) keys[p] = k; } });
      return B.encryptKeys({ keys: keys }, pw).then(function (txt) {
        var e = N.bk.entry('keys.enc'); if (e) throw new Error(e);
        e = N.bk.write(txt); if (e) throw new Error(e);
      });
    }).then(function () {
      progress(withDocs ? 'Файлы документов…' : 'Завершение…');
      return N.bk.finish(JSON.stringify(withDocs ? data.docs.map(function (d) { return d.id; }) : []), progress);
    });
    if (quiet) return all.then(function () { return N.bk.saveDocuments(fileName().replace('backup-', 'backup-auto-')); }).then(function (r) { if (r && r.cancel) throw new Error('отменено'); saved(); return r; }, function (e) { N.bk.discard(); throw e; });
    all.then(function (r) { offerSave(r, man); })
      .catch(function (e) { N.bk.discard(); showError('Не удалось создать копию', e); });
  }

  /* ---------- 1.72.0: напоминание и автоматическая копия раз в неделю ---------- */
  var DAY = 86400000, autoBusy = false;
  function saved() { S.settings.bkLast = Date.now(); S.settings.bkSnooze = 0; RC.saveSettings(); }
  B.lastText = function () { var t = S.settings.bkLast; if (!t) return 'ещё не создавалась'; var d = Math.floor((Date.now() - t) / DAY); return fmtDate(t) + (d < 1 ? ' (сегодня)' : ' (' + d + ' дн. назад)'); };
  B.due = function () {
    if (!N.bk.ok() || S.settings.bkAuto) return false;
    if (S.settings.bkSnooze && Date.now() < S.settings.bkSnooze) return false;
    return !S.settings.bkLast || Date.now() - S.settings.bkLast > 14 * DAY;
  };
  B.card = function () {
    if (!B.due()) return '';
    return '<div class="card bk-card"><b>💾 Резервная копия: ' + esc(S.settings.bkLast ? 'последняя — ' + B.lastText() : 'ещё не создавалась') + '</b><div class="small muted" style="margin:4px 0 8px">Без копии при поломке телефона или удалении программы пропадут беседы, база решений, журналы, заметки и закладки.</div>' +
      '<div class="row wrap" style="gap:6px"><button class="pri small" data-bkc="now">Создать сейчас</button><button class="small" data-bkc="auto">Делать самой раз в неделю</button><button class="small" data-bkc="later">Напомнить через неделю</button></div></div>';
  };
  B.setAuto = function (on) { S.settings.bkAuto = !!on; RC.saveSettings(); if (on) return B.auto(true); };
  B.auto = function (force) {
    if (!S.settings.bkAuto || autoBusy || !N.bk.ok()) return Promise.resolve(false);
    if (!force && S.settings.bkLast && Date.now() - S.settings.bkLast < 7 * DAY) return Promise.resolve(false);
    var m = document.getElementById('modal'); if (m && !m.hidden) return Promise.resolve(false); // открыто окно — возможно, идёт ручная копия
    autoBusy = true;
    return run(false, null, true).then(function () { autoBusy = false; RC.toast('💾 Резервная копия сохранена в «Документы/RCi02»', 3500); return true; }, function (e) {
      autoBusy = false; S.settings.bkAuto = false; S.settings.bkSnooze = 0; RC.saveSettings();
      RC.toast(e && e.message === 'legacy' ? 'На этой версии Android копию можно сохранить только вручную: Настройки → «Резервная копия»' : 'Автокопия не удалась: ' + (e && e.message || e) + '. Создайте копию вручную в Настройках', 6000); return false;
    });
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-bkc]'); if (!t) return;
    e.stopPropagation(); var a = t.getAttribute('data-bkc'), c = t.closest('.bk-card');
    if (a === 'now') { B.exportFlow(); return; }
    if (a === 'later') { S.settings.bkSnooze = Date.now() + 7 * DAY; RC.saveSettings(); }
    if (a === 'auto') B.setAuto(true);
    if (c) c.remove();
  }, true);

  function offerSave(r, man) {
    var name = fileName();
    var b = RC.modal('<h3 style="margin:0 0 8px">✅ Копия готова</h3>' +
      '<div class="small">Размер: <b>' + esc(sizeText(r.size)) + '</b>. Документов: ' + man.counts.docs + (man.withFiles ? ', файлов в копии: ' + r.files : ' (без файлов)') + ', бесед: ' + man.counts.chats + ', избранного: ' + man.counts.fav + ', закладок: ' + man.counts.ubm + (man.counts.diag || man.counts.ann ? ', журналов диагностики: ' + (man.counts.diag || 0) + ', пометок: ' + (man.counts.ann || 0) : '') + (man.hasKeys ? ', ключи API: зашифрованы' : '') + '.' +
      (r.missing ? '<div class="warnbox" style="margin-top:8px">Файлов документов не найдено во внутреннем хранилище: ' + r.missing + ' — они в копию не вошли.</div>' : '') + '</div>' +
      '<div class="small muted" style="margin-top:8px">Имя файла: ' + esc(name) + '</div>' +
      '<div class="col" style="display:flex;flex-direction:column;gap:8px;margin-top:12px"><button class="pri" id="bs-doc">📁 Сохранить в «Документы/RCi02»</button><button id="bs-as">📂 Сохранить как… (выбрать папку, облако, USB)</button><button id="bs-no">Не сохранять</button></div>');
    document.getElementById('modal').setAttribute('data-sticky', '1');
    function done(res, viaAs) {
      if (res && res.cancel) { offerSave(r, man); return; }
      saved();
      RC.closeModal();
      RC.info('<h3 style="margin:0 0 8px">Копия сохранена</h3><div class="small">' + esc(res.where || name) + ' · ' + esc(sizeText(res.size)) + '</div><div class="small muted" style="margin-top:8px">Чтобы перенести данные на другое устройство, скопируйте этот файл на него (облако, USB, мессенджер) и в Настройках выберите «Восстановить из копии…».</div>');
    }
    function fail(e) { N.bk.discard(); showError('Не удалось сохранить копию', e); }
    b.querySelector('#bs-doc').onclick = function () {
      RC.closeModal(); progressModal('Сохранение…');
      N.bk.saveDocuments(name).then(done, function (e) {
        if (e && e.message === 'legacy') { RC.closeModal(); RC.toast('На этой версии Android папку «Документы» напрямую выбрать нельзя — выберите место вручную', 4200); N.bk.saveAs(name).then(done, fail); }
        else fail(e);
      });
    };
    b.querySelector('#bs-as').onclick = function () { RC.closeModal(); N.bk.saveAs(name).then(done, fail); };
    b.querySelector('#bs-no').onclick = function () { N.bk.discard(); RC.closeModal(); };
  }

  /* ---------- ИМПОРТ ---------- */
  function readStore(name) {
    if (!N.bk.open('db/' + name + '.json')) return Promise.resolve([]);
    var parts = [];
    function next() {
      var c = N.bk.read(262144);
      if (!c) return;
      parts.push(c);
      return yieldUI().then(next);
    }
    return Promise.resolve().then(next).then(function () {
      var a = JSON.parse(parts.join(''));
      if (!Array.isArray(a)) throw new Error('Раздел «' + name + '» повреждён');
      return a;
    });
  }

  B.importFlow = function () {
    if (!N.bk.ok()) { RC.toast('Восстановление доступно только в приложении на телефоне', 3600); return; }
    N.bk.pick().then(function (r) {
      if (!r || r.cancel) return;
      var man;
      try { man = JSON.parse(r.manifest); } catch (e) { man = null; }
      if (!man || man.format !== FORMAT) { N.bk.closeIn(); return RC.info('<h3 style="margin:0 0 8px">Это не резервная копия</h3><div class="warnbox">Файл не является резервной копией этого приложения.</div>'); }
      if (!(man.schema >= 1) || man.schema > SCHEMA) { N.bk.closeIn(); return RC.info('<h3 style="margin:0 0 8px">Копия от более новой версии</h3><div class="warnbox">Копия создана более новой версией программы (формат ' + esc(String(man.schema)) + '). Обновите приложение и повторите.</div>'); }
      confirmImport(r, man);
    }).catch(function (e) { N.bk.closeIn(); showError('Не удалось открыть копию', e); });
  };

  function confirmImport(r, man) {
    var c = man.counts || {}, cryptoNeed = man.hasKeys;
    var b = RC.modal('<h3 style="margin:0 0 8px">⬇ Восстановление из копии</h3>' +
      '<div class="small"><b>' + esc(r.name || 'файл') + '</b> · ' + esc(sizeText(r.size)) + '<br>Создана: ' + esc(fmtDate(man.created)) + ' · версия ' + esc(String(man.app || '?')) + '<br>' +
      'Документов: ' + (c.docs || 0) + (man.withFiles ? '' : ' (<b>без файлов</b>)') + ', бесед: ' + (c.chats || 0) + ', избранного: ' + (c.fav || 0) + ', закладок: ' + (c.ubm || 0) + (c.diag || c.ann ? ', журналов диагностики: ' + (c.diag || 0) + ', пометок: ' + (c.ann || 0) : '') + (man.hasKeys ? ', ключи API: есть (под паролем)' : '') + '</div>' +
      '<label class="f">Как восстановить</label>' +
      '<label class="row" style="margin:4px 0"><input type="radio" name="bk-m" value="merge" checked> <span><b>Объединить</b> с данными на этом устройстве (рекомендуется): добавить недостающее; при совпадении беседа/запись берётся более свежая</span></label>' +
      '<label class="row" style="margin:4px 0"><input type="radio" name="bk-m" value="replace"> <span><b>Заменить</b> данные на этом устройстве данными из копии</span></label>' +
      '<div class="warnbox" id="bk-rw" style="margin-top:6px" hidden>Беседы, избранное, закладки' + (man.withFiles ? ', документы и индексы' : '') + ' на этом устройстве будут заменены. Если на устройстве есть ценные данные — сначала создайте копию.' + (man.withFiles ? '' : ' Документы на устройстве останутся, так как в копии их нет.') + '</div>' +
      '<label class="row" style="margin:10px 0 2px"><input type="checkbox" id="bk-s" checked> <span>Перенести настройки (ИИ, модели, промпты, режимы, оформление)</span></label>' +
      '<div class="small muted" style="margin-left:26px">Не переносятся: папка-источник и согласия на передачу данных — они относятся к конкретному устройству.</div>' +
      (cryptoNeed ? '<label class="row" style="margin:10px 0 2px"><input type="checkbox" id="bk-k" checked' + (cryptoOk() ? '' : ' disabled') + '> <span>Восстановить ключи API (потребуется пароль)</span></label>' : '') +
      '<div class="row" style="margin-top:12px"><span class="sp"></span><button id="bi-no">Отмена</button><button class="pri" id="bi-go">Восстановить</button></div>');
    document.getElementById('modal').setAttribute('data-sticky', '1');
    var rw = b.querySelector('#bk-rw');
    [].forEach.call(b.querySelectorAll('input[name=bk-m]'), function (i) { i.onchange = function () { rw.hidden = b.querySelector('input[name=bk-m]:checked').value !== 'replace'; }; });
    b.querySelector('#bi-no').onclick = function () { N.bk.closeIn(); RC.closeModal(); };
    b.querySelector('#bi-go').onclick = function () {
      var o = { mode: b.querySelector('input[name=bk-m]:checked').value, settings: b.querySelector('#bk-s').checked, keys: !!(b.querySelector('#bk-k') && b.querySelector('#bk-k').checked) };
      RC.closeModal();
      if (o.mode === 'replace') {
        RC.confirm('Заменить данные?', 'Данные на этом устройстве будут заменены данными из копии. Продолжить?', 'Заменить', true).then(function (ok) { if (!ok) { N.bk.closeIn(); return; } getPw(); });
      } else getPw();
      function getPw() {
        if (!o.keys) return doImport(man, o, null);
        (function ask(msg) {
          askPassword('Пароль от ключей API', msg || 'Введите пароль, заданный при создании копии.', false).then(function (pw) {
            if (pw === null) { o.keys = false; return doImport(man, o, null); } // отмена пароля — восстановить без ключей
            progressModal('Проверка пароля…');
            var txt = N.bk.text('keys.enc');
            if (!txt) { RC.closeModal(); o.keys = false; RC.toast('В копии нет раздела ключей', 3200); return doImport(man, o, null); }
            B.decryptKeys(txt, pw).then(function (k) { RC.closeModal(); doImport(man, o, k); }, function (e) { RC.closeModal(); ask('<span style="color:var(--bad)">' + esc(e.message) + '</span> Попробуйте ещё раз или нажмите «Отмена», чтобы восстановить без ключей.'); });
          });
        })();
      }
    };
  }

  var NEVER = { folder: 1, folders: 1, consentBy: 1, tab: 1 }, MERGE_KEEP = { activeDoc: 1, convId: 1, scope: 1, scopeMode: 1 };
  function ts(x, keys) { for (var i = 0; i < keys.length; i++) if (x && +x[keys[i]]) return +x[keys[i]]; return 0; }
  function mergeBy(local, incoming, idKey, tsKeys) {
    var map = {}; local.forEach(function (r) { map[r[idKey]] = r; });
    var out = [];
    incoming.forEach(function (r) {
      if (!r || r[idKey] === undefined) return;
      var l = map[r[idKey]];
      if (!l || ts(r, tsKeys) > ts(l, tsKeys)) out.push(r);
    });
    return out;
  }

  function doImport(man, o, keysObj) {
    progressModal('Восстановление…');
    var replace = o.mode === 'replace', inc = {}, st = { docs: 0, docsSkipped: 0, chats: 0, fav: 0, ubm: 0, files: 0, badFiles: 0 }, localDocs;
    // 1) всё читается и проверяется до любых изменений
    var names = (man.stores || DB_STORES).filter(function (s) { return DB_STORES.indexOf(s) >= 0; });
    var chain = names.reduce(function (p, s) { return p.then(function () { progress('Чтение: ' + s + '…'); return readStore(s).then(function (a) { inc[s] = a; }); }); }, Promise.resolve());
    chain.then(function () {
      return Promise.all(['docs', 'index', 'chats', 'fav', 'cats', 'ubm', 'diag', 'ann'].map(function (s) { return RC.DB.all(s); }));
    }).then(function (loc) {
      localDocs = loc[0]; var local = { docs: loc[0], index: loc[1], chats: loc[2], fav: loc[3], cats: loc[4], ubm: loc[5], diag: loc[6], ann: loc[7] };
      // 2) файлы документов (распаковка не уничтожает существующее: при замене перезаписывает файлы с теми же id)
      var p = Promise.resolve(null);
      if (man.withFiles) { progress('Файлы документов…'); p = N.bk.extract(replace, progress).then(function (r) { st.files = r.added; st.badFiles = r.bad; }); }
      return p.then(function () { return local; });
    }).then(function (local) {
      progress('Запись данных…');
      var writes = [], newDocIds = {};
      // документы: записи без файла пропускаются; связь с папкой-источником другого устройства снимается
      var incDocs = (inc.docs || []).filter(function (d) { return d && d.id && /^[A-Za-z0-9]{6,40}$/.test(d.id); });
      var okDocs = incDocs.filter(function (d) { return N.docExists(d.id); });
      st.docsSkipped = incDocs.length - okDocs.length;
      okDocs.forEach(function (d) { d.src = null; if (d.status === 'indexing') d.status = 'none'; });
      var useDocs = replace ? okDocs : okDocs.filter(function (d) { return !local.docs.some(function (x) { return x.id === d.id; }); });
      useDocs.forEach(function (d) { newDocIds[d.id] = 1; });
      st.docs = useDocs.length;
      var idx = (inc.index || []).filter(function (x) { return x && newDocIds[x.id]; });
      var sets = [];
      if (man.withFiles) {
        if (replace) {
          // устаревшие файлы документов, которых нет в копии, удаляются (после успешного чтения и распаковки)
          var keep = {}; okDocs.forEach(function (d) { keep[d.id] = 1; });
          local.docs.forEach(function (d) { if (!keep[d.id]) N.deleteDoc(d.id); });
          sets.push(['docs', 'replace', okDocs]); sets.push(['index', 'replace', (inc.index || []).filter(function (x) { return x && keep[x.id]; })]);
        } else { sets.push(['docs', 'put', useDocs]); sets.push(['index', 'put', idx]); }
      }
      var incChats = (inc.chats || []).filter(function (c) { return c && c.id; });
      if (replace) { sets.push(['chats', 'replace', incChats]); st.chats = incChats.length; }
      else { var nc = mergeBy(local.chats, incChats, 'id', ['updated', 'created']); sets.push(['chats', 'put', nc]); st.chats = nc.length; }
      var incFav = (inc.fav || []).filter(function (f) { return f && f.id; });
      if (replace) { sets.push(['fav', 'replace', incFav]); st.fav = incFav.length; }
      else { var nf = mergeBy(local.fav, incFav, 'id', ['mod', 'ts']); sets.push(['fav', 'put', nf]); st.fav = nf.length; }
      var incUbm = (inc.ubm || []).filter(function (u) { return u && u.id; });
      if (replace) { sets.push(['ubm', 'replace', incUbm]); st.ubm = incUbm.length; }
      else { var nu = mergeBy(local.ubm, incUbm, 'id', ['ts']); sets.push(['ubm', 'put', nu]); st.ubm = nu.length; }
      ['diag', 'ann'].forEach(function (s) { // журнал диагностики и пометки (в копиях до 1.14.0 этих хранилищ нет — локальные данные не трогаются)
        if (names.indexOf(s) < 0) return;
        var incS = (inc[s] || []).filter(function (r) { return r && typeof r.id === 'string' && r.id.length <= 60; });
        if (replace) { sets.push([s, 'replace', incS]); st[s] = incS.length; }
        else { var ns = mergeBy(local[s], incS, 'id', ['updated', 'ts', 'created']); sets.push([s, 'put', ns]); st[s] = ns.length; }
      });
      var incCats = (inc.cats || []).filter(function (c) { return c && c.name; });
      sets.push(['cats', replace ? 'replace' : 'put', incCats]);
      return sets.reduce(function (pp, s) {
        return pp.then(function () { return s[1] === 'replace' ? RC.DB.replaceAll(s[0], s[2]) : RC.DB.putMany(s[0], s[2]); });
      }, Promise.resolve());
    }).then(function () {
      // настройки (только известные безопасные ключи) и ключи API
      if (o.settings) {
        var rec = (inc.kv || []).filter(function (r) { return r && r.k === 'settings'; })[0];
        if (rec && rec.v && typeof rec.v === 'object') {
          var cur = JSON.parse(JSON.stringify(S.settings));
          Object.keys(rec.v).forEach(function (k) {
            if (!/^[A-Za-z0-9_]{1,40}$/.test(k) || k === '__proto__' || k === 'constructor' || k === 'prototype' || NEVER[k] || (!replace && MERGE_KEEP[k])) return;
            cur[k] = rec.v[k];
          });
          return RC.DB.kvSet('settings', cur).then(function () { Object.keys(S.settings).forEach(function (k) { delete S.settings[k]; }); Object.keys(cur).forEach(function (k) { S.settings[k] = cur[k]; }); });
        }
      }
    }).then(function () {
      var n = 0;
      if (o.keys && keysObj && keysObj.keys) Object.keys(keysObj.keys).forEach(function (p) { if (RC.AI.PROVIDERS[p] && p !== 'manual' && typeof keysObj.keys[p] === 'string' && keysObj.keys[p]) { N.secureSet('key_' + p, keysObj.keys[p]); n++; } });
      st.keys = n;
      N.bk.closeIn();
      RC.closeModal();
      RC.info('<h3 style="margin:0 0 8px">✅ Данные восстановлены</h3><div class="small">Режим: ' + (replace ? 'замена' : 'объединение') + '.<br>Документов добавлено: ' + st.docs + (man.withFiles ? ' (файлов распаковано: ' + st.files + ')' : '') + (st.docsSkipped ? ', пропущено без файла: ' + st.docsSkipped : '') + (st.badFiles ? ', отклонено повреждённых файлов: ' + st.badFiles : '') + '<br>Бесед: ' + st.chats + ', избранного: ' + st.fav + ', закладок: ' + st.ubm + (st.diag || st.ann ? ', журналов диагностики: ' + (st.diag || 0) + ', пометок: ' + (st.ann || 0) : '') + (o.keys ? '<br>Ключей API восстановлено: ' + st.keys : '') + (o.settings ? '<br>Настройки перенесены.' : '') + '</div><div class="small muted" style="margin-top:8px">Приложение перезагрузится, чтобы применить данные.</div>').then(function () { g.location.reload(); });
    }).catch(function (e) { N.bk.closeIn(); showError('Не удалось восстановить данные', e); });
  }
})(window);
