/* 1.32.0 — Пароль (PIN) на запуск приложения.
   Хранится только «отпечаток»: соль + SHA-256, повторённый 20 000 раз (сам пароль нигде не сохраняется).
   Ключ kv 'applock' = { type:'pin'|'pass', salt, hash, it, hint, auto (мин; -1 — только при запуске), at } . ES5. */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var L = RC.Lock = { cfg: null, locked: false };
  var root = document.documentElement;
  root.classList.add('lk-on'); // пока не проверили — содержимое скрыто

  /* ---------- SHA-256 (чистый JS, одинаково на любом устройстве) ---------- */
  var K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  function sha256(bytes) {
    var l = bytes.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n), w = new Int32Array(64), i, j;
    m.set(bytes); m[l] = 0x80; var bl = l * 8; m[n - 4] = bl >>> 24; m[n - 3] = (bl >>> 16) & 255; m[n - 2] = (bl >>> 8) & 255; m[n - 1] = bl & 255;
    var h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    for (i = 0; i < n; i += 64) {
      for (j = 0; j < 16; j++) w[j] = (m[i + j * 4] << 24) | (m[i + j * 4 + 1] << 16) | (m[i + j * 4 + 2] << 8) | m[i + j * 4 + 3];
      for (j = 16; j < 64; j++) {
        var a0 = w[j - 15], a1 = w[j - 2];
        var s0 = ((a0 >>> 7) | (a0 << 25)) ^ ((a0 >>> 18) | (a0 << 14)) ^ (a0 >>> 3), s1 = ((a1 >>> 17) | (a1 << 15)) ^ ((a1 >>> 19) | (a1 << 13)) ^ (a1 >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
      }
      var a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], gg = h[6], hh = h[7];
      for (j = 0; j < 64; j++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7)), ch = (e & f) ^ (~e & gg), t1 = (hh + S1 + ch + K[j] + w[j]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10)), mj = (a & b) ^ (a & c) ^ (b & c), t2 = (S0 + mj) | 0;
        hh = gg; gg = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0; h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + gg) | 0; h[7] = (h[7] + hh) | 0;
    }
    var out = new Uint8Array(32); for (i = 0; i < 8; i++) { out[i * 4] = h[i] >>> 24; out[i * 4 + 1] = (h[i] >>> 16) & 255; out[i * 4 + 2] = (h[i] >>> 8) & 255; out[i * 4 + 3] = h[i] & 255; }
    return out;
  }
  function utf8(s) { return new TextEncoder().encode(s); }
  function hex(u) { var s = ''; for (var i = 0; i < u.length; i++) s += (u[i] < 16 ? '0' : '') + u[i].toString(16); return s; }
  function cat(a, b) { var o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; }
  L.sha256hex = function (s) { return hex(sha256(utf8(s))); };
  function derive(pw, salt, it) { var s = utf8(salt), x = sha256(cat(s, utf8(pw))); for (var i = 1; i < it; i++) x = sha256(cat(x, s)); return hex(x); }
  function newSalt() { var a = new Uint8Array(16); (g.crypto && g.crypto.getRandomValues ? g.crypto.getRandomValues(a) : a.forEach(function (v, i) { a[i] = Math.random() * 256 | 0; })); return hex(a); }

  /* ---------- состояние ---------- */
  var FAIL_KEY = 'applock_fail', fails = { n: 0, until: 0 }, hiddenAt = 0;
  L.enabled = function () { return !!(L.cfg && L.cfg.hash); };
  L.load = function () {
    return RC.DB.kvGet('applock', null).then(function (c) { L.cfg = c && c.hash ? c : null; return RC.DB.kvGet(FAIL_KEY, null); })
      .then(function (f) { if (f) fails = f; return L.cfg; }).catch(function () { return null; });
  };
  L.set = function (pw, type, hint, auto) {
    var salt = newSalt(), it = 20000;
    L.cfg = { type: type, salt: salt, it: it, hash: derive(pw, salt, it), hint: hint || '', auto: auto == null ? 1 : auto, at: Date.now() };
    return RC.DB.kvSet('applock', L.cfg);
  };
  L.update = function (o) { if (!L.cfg) return Promise.resolve(); Object.keys(o).forEach(function (k) { L.cfg[k] = o[k]; }); return RC.DB.kvSet('applock', L.cfg); };
  L.clear = function () { L.cfg = null; return RC.DB.kvSet('applock', null); };
  L.check = function (pw) { return !!L.cfg && derive(pw, L.cfg.salt, L.cfg.it) === L.cfg.hash; };

  /* ---------- экран блокировки ---------- */
  function el() { return document.getElementById('applock'); }
  L.lock = function () {
    if (!L.enabled()) { root.classList.remove('lk-on'); return; }
    L.locked = true; root.classList.add('lk-on');
    try { if (RC.closeModal) RC.closeModal(); } catch (e) { }
    var pin = L.cfg.type === 'pin', d = el();
    if (!d) { d = document.createElement('div'); d.id = 'applock'; document.body.appendChild(d); }
    d.innerHTML = '<div class="lk-box"><div class="lk-ico">🔒</div><div class="lk-t">Электросхема RCi02<br><span>ИИ-помощник</span></div>' +
      '<form id="lk-f" autocomplete="off"><input id="lk-in" type="password" ' + (pin ? 'inputmode="numeric" pattern="[0-9]*" maxlength="8"' : 'maxlength="64"') + ' placeholder="' + (pin ? 'Введите PIN' : 'Введите пароль') + '" autocomplete="off" aria-label="Пароль">' +
      (pin ? '<div class="lk-pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫'].map(function (k) { return '<button type="button" data-k="' + k + '">' + k + '</button>'; }).join('') + '</div>' : '') +
      '<button type="submit" class="pri lk-go">Войти</button></form><div id="lk-msg" class="lk-msg"></div>' +
      '<div class="lk-row">' + (L.cfg.hint ? '<button type="button" id="lk-hint" class="lk-lnk">Подсказка</button>' : '') + '<button type="button" id="lk-forgot" class="lk-lnk">Забыли?</button></div></div>';
    d.hidden = false;
    var inp = d.querySelector('#lk-in'), msg = d.querySelector('#lk-msg');
    function wait() {
      var left = Math.ceil((fails.until - Date.now()) / 1000);
      if (left > 0) { msg.textContent = 'Слишком много попыток. Подождите ' + left + ' с'; inp.disabled = true; setTimeout(wait, 1000); return true; }
      inp.disabled = false; if (msg.textContent.indexOf('Подождите') >= 0) msg.textContent = ''; return false;
    }
    function tryIt() {
      if (wait()) return;
      var v = inp.value; if (!v) return;
      msg.textContent = 'Проверяю…';
      setTimeout(function () {
        if (L.check(v)) { fails = { n: 0, until: 0 }; RC.DB.kvSet(FAIL_KEY, fails); L.unlock(); return; }
        fails.n++; if (fails.n >= 5) fails.until = Date.now() + 30000 * Math.pow(2, Math.min(5, fails.n - 5));
        RC.DB.kvSet(FAIL_KEY, fails);
        inp.value = ''; d.querySelector('.lk-box').classList.remove('shake'); void d.offsetWidth; d.querySelector('.lk-box').classList.add('shake');
        msg.textContent = 'Неверно' + (fails.n >= 3 && fails.n < 5 ? ' — осталось попыток до паузы: ' + (5 - fails.n) : '');
        wait();
      }, 30);
    }
    d.querySelector('#lk-f').onsubmit = function (e) { e.preventDefault(); tryIt(); };
    d.onclick = function (e) {
      var k = e.target.closest('[data-k]');
      if (k) { k = k.getAttribute('data-k'); if (k === 'C') inp.value = ''; else if (k === '⌫') inp.value = inp.value.slice(0, -1); else if (inp.value.length < 8) inp.value += k; return; }
      if (e.target.id === 'lk-hint') { msg.textContent = 'Подсказка: ' + L.cfg.hint; }
      if (e.target.id === 'lk-forgot') msg.innerHTML = 'Пароль нигде не хранится, восстановить его нельзя. Сбросить можно только вместе со всеми данными приложения: Android → Настройки → Приложения → «Электросхема RCi02» → Хранилище → <b>Очистить данные</b>. Перед этим лучше иметь резервную копию.';
    };
    if (!wait() && !pin) setTimeout(function () { try { inp.focus(); } catch (e) { } }, 150);
  };
  L.unlock = function () {
    L.locked = false; var d = el(); if (d) { d.hidden = true; d.innerHTML = ''; }
    root.classList.remove('lk-on');
  };

  // при возврате из фона — блокировать, если прошло больше заданного времени
  document.addEventListener('visibilitychange', function () {
    if (!L.enabled()) return;
    if (document.hidden) { hiddenAt = Date.now(); if (L.cfg.auto === 0) root.classList.add('lk-on'); return; }
    var a = L.cfg.auto == null ? 1 : L.cfg.auto;
    if (L.locked) return;
    if (a >= 0 && hiddenAt && Date.now() - hiddenAt >= a * 60000) L.lock(); else root.classList.remove('lk-on');
  });

  function boot() { L.load().then(function () { if (L.enabled()) L.lock(); else root.classList.remove('lk-on'); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  // страховка: если база недоступна — не оставлять пустой экран навсегда
  setTimeout(function () { if (!L.cfg && !L.locked) root.classList.remove('lk-on'); }, 6000);

  /* ---------- окно настройки ---------- */
  L.setupDialog = function (done) {
    var has = L.enabled();
    var b = RC.modal('<h3 style="margin-top:0">🔒 ' + (has ? 'Изменить пароль' : 'Пароль на запуск') + '</h3>' +
      (has ? '<label class="small">Текущий пароль / PIN</label><input id="lk-old" type="password" autocomplete="off" style="width:100%">' : '') +
      '<div class="seg" style="margin:10px 0"><button data-ty="pin" class="on">PIN (4–8 цифр)</button><button data-ty="pass">Пароль</button></div>' +
      '<input id="lk-p1" type="password" inputmode="numeric" autocomplete="new-password" placeholder="Новый PIN" style="width:100%"><input id="lk-p2" type="password" inputmode="numeric" autocomplete="new-password" placeholder="Повторите" style="width:100%;margin-top:6px">' +
      '<input id="lk-h" type="text" maxlength="60" placeholder="Подсказка (необязательно, видна на экране входа)" style="width:100%;margin-top:6px">' +
      '<label class="small" style="display:block;margin-top:10px">Блокировать при возврате в приложение</label><select id="lk-a" style="width:100%">' +
      [[0, 'Сразу'], [1, 'Через 1 минуту'], [5, 'Через 5 минут'], [15, 'Через 15 минут'], [60, 'Через 1 час'], [-1, 'Только при запуске']].map(function (o) { return '<option value="' + o[0] + '"' + ((has ? L.cfg.auto : 1) == o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
      '<div class="warnbox small" style="margin-top:10px">Пароль нигде не хранится и не восстанавливается. Если забудете — придётся очистить данные приложения (сделайте резервную копию). Пароль защищает от постороннего на экране; файлы на телефоне он не шифрует.</div>' +
      '<div id="lk-err" class="small" style="color:var(--bad);min-height:18px;margin-top:6px"></div><div class="row" style="gap:8px"><button class="pri" id="lk-ok">Сохранить</button><button id="lk-no">Отмена</button></div>');
    var ty = 'pin';
    b.onclick = function (e) {
      var t = e.target.closest('[data-ty]');
      if (t) { ty = t.getAttribute('data-ty'); [].forEach.call(b.querySelectorAll('[data-ty]'), function (x) { x.classList.toggle('on', x === t); }); ['#lk-p1', '#lk-p2'].forEach(function (s, i) { var x = b.querySelector(s); x.setAttribute('inputmode', ty === 'pin' ? 'numeric' : 'text'); x.placeholder = (i ? 'Повторите' : ty === 'pin' ? 'Новый PIN' : 'Новый пароль'); }); return; }
      if (e.target.id === 'lk-no') { RC.closeModal(); return; }
      if (e.target.id !== 'lk-ok') return;
      var er = b.querySelector('#lk-err'), p1 = b.querySelector('#lk-p1').value, p2 = b.querySelector('#lk-p2').value;
      if (has && !L.check(b.querySelector('#lk-old').value)) { er.textContent = 'Текущий пароль неверный'; return; }
      if (ty === 'pin' && !/^\d{4,8}$/.test(p1)) { er.textContent = 'PIN — от 4 до 8 цифр'; return; }
      if (ty === 'pass' && p1.length < 4) { er.textContent = 'Пароль — не короче 4 символов'; return; }
      if (p1 !== p2) { er.textContent = 'Пароли не совпадают'; return; }
      er.textContent = 'Сохраняю…';
      setTimeout(function () {
        L.set(p1, ty, b.querySelector('#lk-h').value.trim(), +b.querySelector('#lk-a').value).then(function () { RC.closeModal(); RC.toast('🔒 Пароль установлен'); if (done) done(); });
      }, 30);
    };
  };
  L.removeDialog = function (done) {
    var b = RC.modal('<h3 style="margin-top:0">Убрать пароль</h3><input id="lk-old" type="password" autocomplete="off" placeholder="Текущий пароль / PIN" style="width:100%"><div id="lk-err" class="small" style="color:var(--bad);min-height:18px;margin-top:6px"></div><div class="row" style="gap:8px"><button class="pri" id="lk-ok">Убрать</button><button id="lk-no">Отмена</button></div>');
    b.onclick = function (e) {
      if (e.target.id === 'lk-no') RC.closeModal();
      if (e.target.id === 'lk-ok') { if (!L.check(b.querySelector('#lk-old').value)) { b.querySelector('#lk-err').textContent = 'Неверно'; return; } L.clear().then(function () { RC.closeModal(); RC.toast('Пароль убран'); if (done) done(); }); }
    };
  };
})(window);
