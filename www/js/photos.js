/* 1.56.0 — «📸 Фото оборудования»: реальные фото устройств и шкафов с отмеченными зонами.
   Нажатие на устройство на фото → что это (тип, выдержка из даташита «В сети»), где оно по схемам («📍 Где что», «🗺 Карта»,
   листы схемы), поиск по документам, вопрос ИИ. Фото ищутся по типу и обозначению (здесь, в «Поиске», в карточках «Где что»
   и даташитов). Данные — www/js/data/photos.js (tools/photos_src.py), картинки — www/img/ph/. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, esc = RC.esc;
  var PH = RC.Photos = {};
  var ST = PH.state = { q: '', open: null, sel: -1, zoom: 1, marks: true, hl: null, m: '', al: '', ds: '', ty: '' };
  var MN = { rci02: 'RCi02', crp92: 'CRP92', crx82: 'CRX82', crt83: 'CRT83', rce2s: 'RCE2+' };
  function D() { return (RC.PHOTOS && RC.PHOTOS.photos) || []; }
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  function ds(id) { return id && RC.NETDATA ? RC.NETDATA.e.filter(function (e) { return e.id === id; })[0] : null; }
  function byId(id) { return D().filter(function (p) { return p.id === id; })[0]; }
  function srcOf(it) { return it.s || 'rci02'; }
  function shortOf(it) { return String(it.id).split('|').pop().split('-').pop(); }
  // позиции «Где что», соответствующие зоне на фото (по короткому обозначению и станку)
  PH.items = function (s) {
    if (!s.i || !RC.LOC) return [];
    return RC.LOC.items.filter(function (it) { return shortOf(it) === s.i && (!s.m || !s.m.length || s.m.indexOf(srcOf(it)) >= 0); });
  };
  function spotText(p, s) { var e = ds(s.ds); return norm(p.t + ' ' + s.n + ' ' + (s.d || '') + ' ' + (s.L || []).join(' ').replace(/[a-z]:/g, ' ') + ' ' + (s.i || '') + ' ' + (e ? e.t + ' ' + (e.p || '') + ' ' + (e.k || '') : '') + ' ' + (s.m || []).map(function (m) { return MN[m]; }).join(' ')); }
  // поиск: [{p, s (индекс зоны), sc}]
  PH.search = function (q, n, exact) {
    if (exact && RC.Exact) { // 1.68: точное совпадение — запрос целиком в названии фото, подписи зоны, обозначении, даташите
      var ox = [], seen = {};
      D().forEach(function (p) { p.s.forEach(function (s, k) { if (seen[p.id]) return; var e = ds(s.ds); if (RC.Exact.test([p.t, s.n, s.d, (s.L || []).join(' \u2022 ').replace(/[a-z]:/g, ' '), s.i, e ? e.t + ' \u2022 ' + (e.p || '') + ' \u2022 ' + (e.k || '') : ''].join(' \u2022 '), q)) { seen[p.id] = 1; ox.push({ p: p, s: k, sc: 1 }); } }); });
      return ox.slice(0, n || 50);
    }
    var tk = norm(q).split(/[^a-zа-я0-9+.\/-]+/).filter(function (w) { return w.length >= 2; }), out = [];
    if (!tk.length) return out;
    D().forEach(function (p) {
      p.s.forEach(function (s, k) {
        var h = spotText(p, s), sc = 0;
        tk.forEach(function (w) { if (s.i && norm(s.i) === w.replace(/^[+=-]+/, '').split('-').pop()) sc += 3; else if (h.indexOf(w) >= 0) sc += w.length >= 3 ? 2 : 1; });
        if (sc >= 2 && sc >= tk.length) out.push({ p: p, s: k, sc: sc });
      });
    });
    out.sort(function (a, b) { return b.sc - a.sc; });
    var seen = {}; out = out.filter(function (x) { if (seen[x.p.id]) return false; seen[x.p.id] = 1; return true; });
    return out.slice(0, n || 50);
  };
  // фото, на которых есть позиция «Где что»
  PH.forItem = function (it) {
    var sh = shortOf(it), m = srcOf(it), out = [];
    D().forEach(function (p) { p.s.forEach(function (s, k) { if (s.i === sh && (!s.m || !s.m.length || s.m.indexOf(m) >= 0)) out.push({ p: p, s: k }); }); });
    var seen = {}; return out.filter(function (x) { if (seen[x.p.id]) return false; seen[x.p.id] = 1; return true; });
  };
  PH.forDs = function (id) {
    var out = []; D().forEach(function (p) { p.s.forEach(function (s, k) { if (s.ds === id) out.push({ p: p, s: k }); }); });
    var seen = {}; return out.filter(function (x) { if (seen[x.p.id]) return false; seen[x.p.id] = 1; return true; });
  };
  // фото конкретного устройства (из даташита «В сети»): одно — сразу открыть с выделением, несколько — галерея с фильтром
  PH.showDs = function (id) {
    var L = PH.forDs(id);
    if (L.length === 1) { PH.open(L[0].p.id, L[0].s); return; }
    ST.open = null; ST.sel = -1; ST.q = ''; ST.m = ''; ST.al = ''; ST.ds = L.length ? id : ''; RC.go('ph');
    if (!L.length) RC.toast('Фото этого устройства пока нет', 2500);
  };
  PH.open = function (pid, k) { ST.open = pid; ST.sel = k == null ? -1 : k; ST.hl = k == null ? null : k; ST.zoom = 1; RC.go('ph'); };
  function thumbs(list, title) {
    if (!list.length) return '';
    return '<div class="card"><b>' + esc(title) + '</b><div class="ph-strip">' + list.slice(0, 8).map(function (x) {
      var s = x.p.s[x.s];
      return '<div class="ph-th" data-pho="' + esc(x.p.id) + '" data-phs="' + x.s + '"><div class="ph-tw"><img src="' + esc(x.p.f) + '" alt="" loading="lazy"><span class="ph-mk on" style="left:' + s.x * 100 + '%;top:' + s.y * 100 + '%;width:' + s.w * 100 + '%;height:' + s.h * 100 + '%"></span></div><div class="small">' + esc(s.n.length > 60 ? s.n.slice(0, 58) + '…' : s.n) + '</div></div>';
    }).join('') + '</div></div>';
  }
  PH.itemHtml = function (it) { return thumbs(PH.forItem(it), '📸 На ваших фото'); };
  PH.dsHtml = function (id) { return thumbs(PH.forDs(id), '📸 Это устройство на ваших фото'); };
  PH.blockHtml = function (q) { var L = PH.search(q, 8); return L.length ? thumbs(L, '📸 На фото оборудования') : ''; };
  PH.wire = function (view) {
    [].forEach.call(view.querySelectorAll('[data-pho]'), function (b) { b.onclick = function (ev) { ev.stopPropagation(); PH.open(b.getAttribute('data-pho'), +b.getAttribute('data-phs')); }; });
  };

  /* ---------- экран ---------- */
  function gallery() {
    var L = (ST.q ? PH.search(ST.q, 200, RC.Exact.on()) : D().map(function (p) { return { p: p, s: -1 }; })).filter(function (x) {
      return (!ST.m || !x.p.m.length || x.p.m.indexOf(ST.m) >= 0) && (!ST.al || x.p.id.indexOf(ST.al + '_') === 0) && (!ST.ds || x.p.s.some(function (s) { return s.ds === ST.ds; })) && (ST.al !== 'hm' || !ST.ty || x.p.ty === ST.ty);
    });
    var cnt = function (m) { return D().filter(function (p) { return !p.m.length || p.m.indexOf(m) >= 0; }).length; };
    var chips = '<div class="row wrap" style="gap:4px;margin-top:6px"><button class="small' + (!ST.m ? ' pri' : '') + '" data-phf="">Все станки</button>' + Object.keys(MN).map(function (k) { return '<button class="small' + (ST.m === k ? ' pri' : '') + '" data-phf="' + k + '">' + MN[k] + ' (' + cnt(k) + ')</button>'; }).join('') + '</div>' +
      '<div class="row wrap" style="gap:4px;margin-top:4px"><button class="small' + (!ST.al ? ' pri' : '') + '" data-pha2="">Все фото</button><button class="small' + (ST.al === 'a2' ? ' pri' : '') + '" data-pha2="a2">🏭 Станки, шкафы, клеммники</button><button class="small' + (ST.al === 'a1' ? ' pri' : '') + '" data-pha2="a1">🔎 Устройства крупно</button><button class="small' + (ST.al === 'hm' ? ' pri' : '') + '" data-pha2="hm">🖥 Экраны терминала</button></div>' +
      (ST.al === 'hm' && RC.HMI ? '<div class="row wrap" style="gap:4px;margin-top:4px"><button class="small' + (!ST.ty ? ' pri' : '') + '" data-phty="">Все экраны</button>' + Object.keys(RC.HMI.ty).map(function (k) { var n = D().filter(function (p) { return p.ty === k; }).length; return n ? '<button class="small' + (ST.ty === k ? ' pri' : '') + '" data-phty="' + k + '">' + esc(RC.HMI.ty[k]) + ' (' + n + ')</button>' : ''; }).join('') + '</div>' : '');
    var h = '<div class="card"><b>📸 Фото оборудования</b><div class="small muted" style="margin-top:4px">Ваши фото устройств, шкафов и экранов терминала. Откройте фото и нажмите на устройство — покажу, что это, выдержку из даташита, где оно по схемам (Где что, Карта, листы схемы) и что о нём есть в документах. На фото экранов размечены кнопки, поля и сообщения — с переводом и пояснением.</div>' +
      '<div class="row" style="margin-top:8px"><input type="search" id="ph-q" placeholder="Поиск: A263, K36, Lenze, PT100, MLC:50:110, DrvM…" value="' + esc(ST.q) + '" style="flex:1"><button class="pri" id="ph-go">Найти</button></div>' + chips + (ST.ds ? '<div class="row" style="margin-top:6px;gap:6px;align-items:center"><span class="chip">📘 ' + esc((ds(ST.ds) || {}).t || ST.ds) + '</span><button class="small" id="ph-dsx">✕ все фото</button></div>' : '') + '</div>';
    h += '<div class="small muted" style="margin:4px 2px">Фото: <b>' + L.length + '</b>' + (ST.q ? ' · по запросу «' + esc(ST.q) + '»' + (RC.Exact.on() ? ' · 🎯 точное совпадение' : '') : '') + '</div>';
    h += L.length ? '<div class="ph-grid">' + L.map(function (x) {
      var p = x.p, s = x.s >= 0 ? p.s[x.s] : null;
      return '<div class="ph-card" data-pho="' + esc(p.id) + '" data-phs="' + (x.s >= 0 ? x.s : '') + '"><div class="ph-tw"><img src="' + esc(p.f) + '" alt="" loading="lazy">' + (s ? '<span class="ph-mk on" style="left:' + s.x * 100 + '%;top:' + s.y * 100 + '%;width:' + s.w * 100 + '%;height:' + s.h * 100 + '%"></span>' : '') + '</div><div class="small" style="margin-top:4px"><b>' + esc(p.t) + '</b></div><div class="small muted">' + (s ? esc(s.n) : p.s.length + ' ' + (p.ty ? 'отмет.' : p.s.length === 1 ? 'устройство' : 'устр.')) + '</div></div>';
    }).join('') + '</div>' : '<div class="empty">На фото ничего не найдено.</div>';
    return h;
  }
  function spotInfo(p, k) {
    var s = p.s[k], e = ds(s.ds), its = PH.items(s), h = '<div class="card ph-info"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip" style="flex:0 0 auto">' + (k + 1) + '</span><div style="flex:1;min-width:0"><b>' + esc(s.n) + '</b>' + (s.c ? ' <span class="chip warn">условно</span>' : '') + '</div></div>';
    // 1.58.0: зона на фото экрана терминала — пояснение и переходы (сообщение, другой экран, даташит, «Где что»)
    if (p.ty) {
      h += (s.d ? '<div class="small" style="margin-top:6px;overflow-wrap:anywhere">' + esc(s.d) + '</div>' : '') + (RC.HMI ? RC.HMI.linksHtml(s.L) : '');
      return h + '<div class="row wrap" style="gap:6px;margin-top:8px">' + (RC.chatDraft ? '<button class="small" data-pha="ai">💬 Спросить ИИ</button>' : '') + '</div></div>';
    }
    if (e) {
      var first = e.b.split('\n')[0];
      h += '<div class="small" style="margin-top:6px;overflow-wrap:anywhere">' + (e.c ? '<span class="chip warn">условно</span> ' : '') + esc(first.length > 320 ? first.slice(0, 310) + '…' : first) + '</div><div class="row wrap" style="gap:6px;margin-top:6px"><button class="small pri" data-pha="ds">📘 Даташит: ' + esc(e.t.length > 40 ? e.t.slice(0, 38) + '…' : e.t) + '</button>' + (e.pdf ? '<button class="small" data-pha="pdf">⬇ PDF</button>' : '') + '</div>';
    } else h += '<div class="small muted" style="margin-top:6px">Даташита для этого устройства пока нет.</div>';
    if (its.length) {
      h += '<div class="small" style="margin-top:8px"><b>По вашим схемам' + (its.length > 1 ? ' (выберите станок)' : '') + ':</b></div>' + its.slice(0, 6).map(function (it, j) {
        return '<div class="ph-it"><div class="small"><span class="chip">' + esc(MN[srcOf(it)] || srcOf(it)) + '</span> <b>' + esc(String(it.id).split('|').pop()) + '</b> — ' + esc(it.n) + '</div><div class="row wrap" style="gap:4px;margin-top:3px"><button class="small" data-phw="' + j + '">📍 Где что и листы схемы</button>' + (it.mk && it.mk.length && RC.MapTab ? '<button class="small" data-phm="' + j + '">🗺 На карте</button>' : '') + '</div></div>';
      }).join('');
    } else if (s.i) h += '<div class="small muted" style="margin-top:8px">Обозначения «' + esc(s.i) + '» нет в данных «Где что» для этих станков.</div>';
    h += '<div class="row wrap" style="gap:6px;margin-top:8px">' + (s.i || (e && e.p) ? '<button class="small" data-pha="find">🔍 Найти в документах</button>' : '') + (RC.chatDraft ? '<button class="small" data-pha="ai">💬 Спросить ИИ</button>' : '') + '</div></div>';
    return h;
  }
  function viewer(p) {
    var h = '<div class="row" style="margin-bottom:8px;gap:6px;align-items:center"><button class="small" id="ph-back" style="white-space:nowrap">← Все фото</button><span class="sp"></span><button class="small" id="ph-mk">' + (ST.marks ? '🔲 Скрыть метки' : '🔳 Показать метки') + '</button><button class="small" id="ph-zm">−</button><span class="small">' + Math.round(ST.zoom * 100) + '%</span><button class="small" id="ph-zp">+</button></div>';
    h += '<div class="card" style="padding:6px"><b>' + esc(p.t) + '</b>' + (p.ty && RC.HMI ? ' <span class="chip">' + esc(RC.HMI.ty[p.ty] || p.ty) + '</span>' : '') + (p.note ? '<div class="small muted">' + esc(p.note) + '</div>' : '') + '<div class="ph-scroll"><div class="ph-vw" style="width:' + ST.zoom * 100 + '%"><img src="' + esc(p.f) + '" alt="">' +
      p.s.map(function (s, k) { return '<span class="ph-mk' + (ST.marks || k === ST.sel ? ' on' : '') + (k === ST.sel ? ' sel' : '') + (k === ST.hl ? ' hl' : '') + '" data-k="' + k + '" style="left:' + s.x * 100 + '%;top:' + s.y * 100 + '%;width:' + s.w * 100 + '%;height:' + s.h * 100 + '%">' + (ST.marks ? '<i>' + (k + 1) + '</i>' : '') + '</span>'; }).join('') + '</div></div>' +
      '<div class="small muted" style="margin-top:4px">Нажмите на устройство на фото' + (p.s.length > 1 ? ' или выберите из списка' : '') + '.</div></div>';
    if (ST.sel >= 0) h += spotInfo(p, ST.sel);
    h += '<div class="card"><b>Устройства на фото (' + p.s.length + ')</b>' + p.s.map(function (s, k) { return '<div class="ph-li' + (k === ST.sel ? ' sel' : '') + '" data-k="' + k + '"><span class="chip">' + (k + 1) + '</span> ' + esc(s.n) + '</div>'; }).join('') + '</div>';
    return h;
  }
  RC.tabs.ph = function (view) {
    var p = ST.open && byId(ST.open);
    view.innerHTML = p ? viewer(p) : gallery();
    view.onclick = null;
    if (!p) {
      var q = view.querySelector('#ph-q'), go = function () { ST.q = q.value; RC.go('ph', true); };
      view.querySelector('#ph-go').onclick = go; q.onkeydown = function (ev) { if (ev.key === 'Enter') go(); };
      var dx = view.querySelector('#ph-dsx'); if (dx) dx.onclick = function () { ST.ds = ''; RC.go('ph', true); };
      [].forEach.call(view.querySelectorAll('[data-phf]'), function (b) { b.onclick = function () { ST.m = b.getAttribute('data-phf'); RC.go('ph', true); }; });
      [].forEach.call(view.querySelectorAll('[data-pha2]'), function (b) { b.onclick = function () { ST.al = b.getAttribute('data-pha2'); ST.ty = ''; RC.go('ph', true); }; });
      [].forEach.call(view.querySelectorAll('[data-phty]'), function (b) { b.onclick = function () { ST.ty = b.getAttribute('data-phty'); RC.go('ph', true); }; });
      [].forEach.call(view.querySelectorAll('.ph-card'), function (c) { c.onclick = function () { var k = c.getAttribute('data-phs'); PH.open(c.getAttribute('data-pho'), k === '' ? null : +k); }; });
      return;
    }
    view.querySelector('#ph-back').onclick = function () { ST.open = null; ST.sel = -1; ST.hl = null; RC.go('ph', true); };
    view.querySelector('#ph-mk').onclick = function () { ST.marks = !ST.marks; RC.go('ph', true); };
    view.querySelector('#ph-zp').onclick = function () { ST.zoom = Math.min(4, ST.zoom + 0.5); RC.go('ph', true); };
    view.querySelector('#ph-zm').onclick = function () { ST.zoom = Math.max(1, ST.zoom - 0.5); RC.go('ph', true); };
    var pick = function (k) { ST.sel = k; ST.hl = null; RC.go('ph', true); var inf = view.querySelector('.ph-info'); if (inf) inf.scrollIntoView({ block: 'nearest' }); };
    [].forEach.call(view.querySelectorAll('.ph-vw .ph-mk, .ph-li'), function (m) { m.onclick = function (ev) { ev.stopPropagation(); pick(+m.getAttribute('data-k')); }; });
    // нажатие по фото вне меток — ближайшая зона, содержащая точку (если метки скрыты)
    view.querySelector('.ph-vw img').onclick = function (ev) {
      var r = ev.target.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height, best = -1, ba = 9;
      p.s.forEach(function (s, k) { if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h && s.w * s.h < ba) { ba = s.w * s.h; best = k; } });
      if (best >= 0) pick(best);
    };
    if (ST.sel < 0) return;
    var s = p.s[ST.sel], e = ds(s.ds), its = PH.items(s);
    if (RC.HMI) [].forEach.call(view.querySelectorAll('[data-hml]'), function (b) { b.onclick = function () { RC.HMI.go(b.getAttribute('data-hml')); }; });
    [].forEach.call(view.querySelectorAll('[data-phw]'), function (b) { b.onclick = function () { RC.Where.open(its[+b.getAttribute('data-phw')].id); }; });
    [].forEach.call(view.querySelectorAll('[data-phm]'), function (b) { b.onclick = function () { RC.MapTab.show(its[+b.getAttribute('data-phm')].id); }; });
    [].forEach.call(view.querySelectorAll('[data-pha]'), function (b) {
      b.onclick = function () {
        var a = b.getAttribute('data-pha');
        if ((a === 'ds' || a === 'pdf') && e) { var N = RC.Net.state; N.q = ''; N.m = ''; N.sec = ''; N.pin = false; N.open = {}; N.open[e.id] = true; RC.go('net'); if (a === 'pdf') RC.Net.download(e); setTimeout(function () { var c = document.querySelector('.net[data-n="' + e.id + '"]'); if (c) c.scrollIntoView({ block: 'start' }); }, 50); }
        else if (a === 'find') RC.searchFor(s.i || (e && e.p.split(/[,(]/)[0]) || s.n);
        else if (a === 'ai' && p.ty) RC.chatDraft('На фото экрана терминала станка Van de Wiele («' + p.t + '»): «' + s.n + '»' + (s.d ? '. ' + s.d : '') + '.\n\nЧто это означает, что проверить и что делать? Опирайся на наши документы; если в них нет — так и скажи.');
        else if (a === 'ai') RC.chatDraft('На фото оборудования: «' + s.n + '»' + (s.i ? ' (обозначение ' + s.i + ')' : '') + (e ? '. Тип: ' + (e.p || e.t) : '') + '.\n\nЧто это за устройство на нашем станке, как оно подключено по схеме и что проверить при неисправности? Опирайся на наши документы.');
      };
    });
  };
})(window);
