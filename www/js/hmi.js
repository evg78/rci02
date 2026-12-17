/* 1.58.0 — «🖥 Экраны терминала»: фото экранов HMI пользователя с разметкой кнопок и полей (альбом в «📸 Фото»)
   и справочник сообщений, которых нет в каталоге CRP и файлах VDW: коды нового HMI RCi02-MLC (MLC:группа:номер, APP:…),
   окна загрузки Windows HMI (BOOTERRORS, SCHEME, EWFManager…), CAN-диагностика. Записи попадают во встроенный справочник
   «Ошибки» (источник «Экраны HMI»), а распознавание фото экрана находит их по тексту. Данные — www/js/data/hmi_data.js (tools/hmi_src.py). ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, esc = RC.esc, D = RC.HMIDATA || { ty: {}, screens: [], msgs: [] };
  var H = RC.HMI = { ty: D.ty, msgs: D.msgs, screens: D.screens };
  // экраны — отдельный альбом галереи фото
  if (RC.PHOTOS && RC.PHOTOS.photos && !RC.PHOTOS._hm) { RC.PHOTOS.photos = RC.PHOTOS.photos.concat(D.screens); RC.PHOTOS._hm = true; }
  var byCode = {}; D.msgs.forEach(function (m) { byCode[m.c] = m; });
  H.get = function (c) { return byCode[c] || null; };
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  function scr(id) { return D.screens.filter(function (p) { return p.id === id; })[0]; }
  // экраны, где встречается код (по ссылкам зон «e:КОД» и по записи справочника «h:…»)
  H.screensFor = function (code) {
    code = String(code || ''); if (!code) return [];
    var out = [], seen = {};
    D.screens.forEach(function (p) { p.s.forEach(function (s, k) { if (!seen[p.id] && (s.L || []).indexOf('e:' + code) >= 0) { seen[p.id] = 1; out.push({ p: p, s: k }); } }); });
    var m = byCode[code]; if (m) m.L.forEach(function (l) { if (l.indexOf('h:') === 0 && !seen[l.slice(2)]) { var p = scr(l.slice(2)); if (p) { seen[p.id] = 1; out.push({ p: p, s: 0 }); } } });
    return out;
  };
  // поиск записей в тексте (распознанный текст фото экрана): коды MLC/APP и ключевые фразы
  H.matchText = function (text) {
    var t = norm(text), up = String(text || '').toUpperCase(), out = [], seen = {};
    if (!t.trim()) return out;
    var re = /\b(MLC|APP)\s*[:;.]?\s*(\d{1,3})\s*[:;.]\s*(\d{1,3})\b/g, mm;
    while ((mm = re.exec(up))) { var c = mm[1] + ':' + (+mm[2]) + ':' + (+mm[3]); if (byCode[c] && !seen[c]) { seen[c] = 1; out.push({ m: byCode[c], why: c, sc: 10 }); } }
    D.msgs.forEach(function (m) {
      if (seen[m.c]) return;
      var k = (m.k || []).filter(function (x) { return x.length >= 6 && t.indexOf(x) >= 0; })[0];
      if (k) { seen[m.c] = 1; out.push({ m: m, why: k, sc: 6 }); }
    });
    return out;
  };
  H.title = function (m) { return m.ru && m.en ? m.en : (m.ru || m.en || m.uz || m.c); };
  /* ---------- переходы по ссылкам ---------- */
  H.openCode = function (code) {
    var B = RC.ErrorsBuiltin, E = RC.Errors; if (!B || !E) { RC.toast('Справочник сообщений недоступен', 2500); return; }
    E.state.src = 'builtin'; B.state.q = String(code); B.state.src = 'all'; B.state.more = 50; B.state.open = {};
    var e = B.all().filter(function (x) { return x.code === String(code); })[0]; if (e) B.state.open[e.id] = true;
    RC.go('errs');
  };
  H.go = function (l) {
    var t = l.slice(0, 2), v = l.slice(2);
    if (t === 'e:') H.openCode(v);
    else if (t === 'h:') { if (RC.Photos) RC.Photos.open(v); }
    else if (t === 'n:') {
      var N = RC.Net && RC.Net.state; if (!N) return; N.q = ''; N.m = ''; N.sec = ''; N.pin = false; N.open = {}; N.open[v] = true; RC.go('net');
      setTimeout(function () { var c = document.querySelector('.net[data-n="' + v + '"]'); if (c) c.scrollIntoView({ block: 'start' }); }, 50);
    } else if (t === 'w:') { if (RC.Where) { RC.Where.state.q = v; RC.Where.state.sel = null; RC.go('where'); } }
    else if (t === 'q:') { if (RC.searchFor) RC.searchFor(v); }
  };
  function linkLabel(l) {
    var t = l.slice(0, 2), v = l.slice(2), m;
    if (t === 'e:') { m = byCode[v]; return '⚠️ ' + (m ? (/^(MLC|APP|JQ):/.test(v) ? v : (m.en || v).slice(0, 34) + ((m.en || '').length > 34 ? '…' : '')) : v); }
    if (t === 'h:') { var p = scr(v); return '🖥 ' + (p ? (p.t.length > 36 ? p.t.slice(0, 34) + '…' : p.t) : v); }
    if (t === 'n:') { var e = RC.NETDATA ? RC.NETDATA.e.filter(function (x) { return x.id === v; })[0] : null; return '📘 ' + (e ? (e.t.length > 30 ? e.t.slice(0, 28) + '…' : e.t) : 'Даташит'); }
    if (t === 'w:') return '📍 Где что: ' + v;
    return '🔍 ' + v;
  }
  H.linksHtml = function (L, skip) {
    L = (L || []).filter(function (l) { return l !== skip && (l.indexOf('n:') !== 0 || (RC.NETDATA && RC.NETDATA.e.some(function (x) { return x.id === l.slice(2); }))); });
    return L.length ? '<div class="row wrap" style="gap:4px;margin-top:6px">' + L.map(function (l) { return '<button class="small" data-hml="' + esc(l) + '">' + esc(linkLabel(l)) + '</button>'; }).join('') + '</div>' : '';
  };
  H.wire = function (view) {
    [].forEach.call(view.querySelectorAll('[data-hml]'), function (b) { b.onclick = function (ev) { ev.stopPropagation(); H.go(b.getAttribute('data-hml')); }; });
    if (RC.Photos) RC.Photos.wire(view);
  };
  function thumbs(list) {
    if (!list.length) return '';
    return '<div class="small" style="margin-top:8px"><b>🖥 На ваших фото экранов</b></div><div class="ph-strip">' + list.slice(0, 8).map(function (x) {
      var s = x.p.s[x.s];
      return '<div class="ph-th" data-pho="' + esc(x.p.id) + '" data-phs="' + x.s + '"><div class="ph-tw"><img src="' + esc(x.p.f) + '" alt="" loading="lazy">' + (s ? '<span class="ph-mk on" style="left:' + s.x * 100 + '%;top:' + s.y * 100 + '%;width:' + s.w * 100 + '%;height:' + s.h * 100 + '%"></span>' : '') + '</div><div class="small">' + esc(x.p.t.length > 60 ? x.p.t.slice(0, 58) + '…' : x.p.t) + '</div></div>';
    }).join('') + '</div>';
  }
  // дополнение к раскрытой карточке справочника сообщений
  H.cardExtra = function (e) {
    var h = '', m = byCode[e.code];
    if (m && m.an.length) h += '<div class="small" style="margin-top:6px">В старом терминале CRP / RCi: ' + m.an.map(function (c) { return '<button class="small" data-hml="e:' + esc(c) + '">⚠️ ' + esc(c) + '</button>'; }).join(' ') + '</div>';
    if (m) h += H.linksHtml(m.L.filter(function (l) { return l.indexOf('h:') !== 0; }));
    // обратная связь: у номера CRP/VDW есть аналог в новом HMI
    if (!m) { var rev = D.msgs.filter(function (x) { return x.an.indexOf(e.code) >= 0; }); if (rev.length) h += '<div class="small" style="margin-top:6px">В новом HMI (RCi02-MLC): ' + rev.map(function (x) { return '<button class="small" data-hml="e:' + esc(x.c) + '">⚠️ ' + esc(x.c) + '</button>'; }).join(' ') + '</div>'; }
    return h + thumbs(H.screensFor(e.code));
  };
})(window);
