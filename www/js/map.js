/* «🗺 Карта станка» (1.36.0): листы расположения из реальных схем (RCi02, CRX82, CRP92, RCE2+, CRT83) как в документе,
   все элементы — нажимаемые метки. Нажали — карточка по-русски: что это, где находится на станке, фрагмент листа,
   на каких ещё листах, переходы: лист принципиальной схемы (PDF, с подсветкой обозначения), «Где что», «Электрика»,
   «База», «Случаи», поиск по документам, ИИ-чат. Данные — RC.LOC (js/data/loc_data.js), ничего не выдумывается.
   ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc, D = RC.LOC;
  var M = RC.MapTab = {};
  var ST = M.state = { src: 'rci02', vid: '39', kind: '', q: '', sel: null, cab: null, zoom: 1, hl: [] };
  var KC = { sensor: '#1e88e5', btn: '#8e24aa', valve: '#00897b', motor: '#e53935', brake: '#795548', temp: '#f4511e', breaker: '#fb8c00', relay: '#3949ab', board: '#43a047', lamp: '#f9a825', conn: '#607d8b', supply: '#9e9d24', cab: '#455a64', other: '#757575' };
  var KI = { sensor: '🧲', btn: '🔘', valve: '💧', motor: '⚙️', brake: '🛑', temp: '🌡', breaker: '⚡', relay: '🔁', board: '🖥', lamp: '💡', conn: '🔌', supply: '🔋', cab: '🗄', other: '•' };

  function api() { return RC.Where && RC.Where.api; }
  function X() { return api().build(); }
  function nrm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  function viewOf(id) { return api().viewOf(id); }
  function srcViews(src) { return D.views.filter(function (v) { return (v.s || 'rci02') === src; }); }
  function srcList() { return D.sources.filter(function (s) { return D.views.some(function (v) { return (v.s || 'rci02') === s[0]; }); }); }
  function groupsOf(src) {
    if (src === 'rci02') return Object.keys(D.areaViews).map(function (k) { return [k, D.areaViews[k].map(String)]; });
    return (D.srcViews[src] || []).map(function (gg) { return [gg[0], gg[1].map(String)]; });
  }
  function itemsOn(vid) {
    var out = []; X().items.forEach(function (it) { (it.mk || []).forEach(function (m) { if (m.v === String(vid)) out.push({ it: it, m: m }); }); });
    return out;
  }
  // номер страницы PDF схемы для листа (у RCi02 id листа = страница PDF)
  function pageOf(v) { return v ? (v.pdf || ((v.s || 'rci02') === 'rci02' && /^\d+$/.test(String(v.id)) ? +v.id : 0)) : 0; }
  M.pageOf = pageOf;
  // язык листов выбирается пунктом списка: US — оригинал, RU — перевод «(RU)» из «Файлов»
  function isRuOn() { if (ST.ru && !ruDoc(ST.src)) ST.ru = false; return !!ST.ru; }
  M.isRu = function () { return isRuOn(); };
  function ruDoc(src) { var d = api().schemDoc(src, 'ru'); return d && api().isRu(d) ? d : null; }
  M.ruDoc = ruDoc;
  // страница PDF → картинка (кэш на 8 страниц)
  var PC = {}, PO = [];
  M.pageImg = function (docId, n, maxW) {
    var key = docId + '|' + n;
    if (PC[key]) return PC[key];
    PC[key] = RC.Pdf.load(docId).then(function (pdf) { if (n < 1 || n > pdf.numPages) throw new Error('нет страницы ' + n); return pdf.getPage(n); }).then(function (page) {
      var vp1 = page.getViewport({ scale: 1 }), sc = Math.min(3, (maxW || 2300) / vp1.width), vp = page.getViewport({ scale: sc });
      var c = document.createElement('canvas'); c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      return page.render({ canvasContext: ctx, viewport: vp }).promise.then(function () {
        return new Promise(function (res) { if (c.toBlob) c.toBlob(function (b) { res(b ? URL.createObjectURL(b) : c.toDataURL('image/jpeg', 0.85)); }, 'image/jpeg', 0.86); else res(c.toDataURL('image/jpeg', 0.85)); });
      }).then(function (url) { return { url: url, asp: vp1.height / vp1.width, page: page, vp1: vp1 }; });
    });
    PC[key].catch(function () { delete PC[key]; });
    PO.push(key);
    while (PO.length > 8) { var k = PO.shift(), old = PC[k]; delete PC[k]; if (old) old.then(function (r) { if (/^blob:/.test(r.url)) setTimeout(function () { URL.revokeObjectURL(r.url); }, 30000); }, function () { }); }
    return PC[key];
  };
  function vTitle(v) { return v.ref + ' — ' + (v.t === '?' ? 'лист обзора' : v.t); }
  function letterInfo(it) {
    var L = RC.SYM && RC.SYM.letters; if (!L) return null;
    var m = /^([A-Z]+)/.exec(String(it.i || '').replace(/^[^A-Za-z]*/, '')); if (!m) return null;
    var k = m[1];
    for (var n = k.length; n > 0; n--) { var l = k.slice(0, n); for (var i = 0; i < L.length; i++) if (L[i].l === l) return L[i]; }
    return null;
  }
  function elNode(it) {
    var E = RC.MachEl; if (!E || !E.diagrams) return null;
    // 1.41.0: схемы своего станка (RCi02, CRX82, CRP92, RCE2+); позиция без префикса «c8|»
    var src = it.s || 'rci02'; if (E.machines && !E.machines[src]) return null;
    var keys = E.ord ? E.ord(src) : (E.order || Object.keys(E.diagrams)), r = null, id = String(it.id).replace(/^[a-z0-9]{1,3}\|/, '');
    keys.forEach(function (k) { if (r) return; var d = E.diagrams[k]; (d && d.nodes || []).forEach(function (n) { if (!r && n.d && String(n.d).split(/[ ,/]+/).indexOf(id) >= 0) r = { d: k, id: n.id, n: d.n }; }); });
    return r;
  }
  function search(q, src, exact) {
    q = nrm(q).trim(); if (!q) return [];
    if (exact && RC.Exact) { // 1.68: точное совпадение — запрос целиком в обозначении, названии или описании метки
      return X().items.filter(function (it) { return it.s === src && it.mk && it.mk.length && (RC.Exact.test(it.i, q) || RC.Exact.test(it.nl, q) || RC.Exact.test(it.low, q)); })
        .sort(function (a, b) { return (RC.Exact.test(b.i, q) ? 1 : 0) - (RC.Exact.test(a.i, q) ? 1 : 0) || a.i.localeCompare(b.i); });
    }
    var toks = q.replace(/[«»"]/g, ' ').split(/\s+/).filter(Boolean).map(function (t) { t = t.replace(/^[+\-]+/, ''); return /^[а-я]+$/.test(t) && t.length > 5 ? t.slice(0, -2) : t; });
    var res = [];
    X().items.forEach(function (it) {
      if (it.s !== src || !(it.mk && it.mk.length)) return;
      var idl = nrm(it.i), sc = 0;
      for (var i = 0; i < toks.length; i++) {
        var t = toks[i];
        if (idl === t) sc += 100; else if (idl.indexOf(t) === 0 && /\d/.test(t)) sc += 20; else if (it.nl.indexOf(t) >= 0) sc += 6; else if (it.low.indexOf(t) >= 0) sc += 2; else { sc = 0; break; }
      }
      if (sc) res.push({ it: it, sc: sc });
    });
    res.sort(function (a, b) { return b.sc - a.sc || a.it.i.localeCompare(b.it.i); });
    return res.map(function (r) { return r.it; });
  }
  M.search = function (q, src) { return search(q, src || ST.src); };
  M._ = { api: api, X: X, KC: KC, KI: KI, letterInfo: letterInfo, elNode: elNode, viewOf: viewOf, srcViews: srcViews, nrm: nrm };

  /* ---------- экран ---------- */
  RC.tabs.map = function (view) {
    if (!api()) { view.innerHTML = '<div class="empty"><p>Данные расположения недоступны.</p></div>'; return; }
    X();
    var v = viewOf(ST.vid); if (!v || (v.s || 'rci02') !== ST.src) { v = srcViews(ST.src)[0]; ST.vid = String(v.id); }
    var on = itemsOn(ST.vid), kinds = {};
    on.forEach(function (o) { kinds[o.it.k] = (kinds[o.it.k] || 0) + 1; });
    var found = ST.q ? search(ST.q, ST.src, RC.Exact.on()) : [];
    ST.hl = found.map(function (it) { return it.id; });
    var foundHere = found.filter(function (it) { return it.mk.some(function (m) { return m.v === ST.vid; }); });
    var h = '<div class="card mp-top">' +
      '<div class="row" style="gap:6px"><select id="mp-src" style="flex:1;min-width:0">' + M.srcOptions() + '</select></div>' +
      '<div class="row" style="gap:6px;margin-top:6px"><button id="mp-pv" aria-label="Предыдущий лист">◀</button><select id="mp-v" style="flex:1;min-width:0">' + sheetOptions() + '</select><button id="mp-nx" aria-label="Следующий лист">▶</button></div>' +
      '<div class="row" style="gap:6px;margin-top:6px"><input type="search" id="mp-q" placeholder="Найти на карте: S254, клапан, датчик утка, A5…" value="' + esc(ST.q) + '" style="flex:1;min-width:0"><button class="pri" id="mp-go">Найти</button></div>';
    var rdoc = ruDoc(ST.src), pg = pageOf(v);
    if (isRuOn() && rdoc && pg) h += '<div class="small muted" id="mp-lst" style="margin-top:6px"></div>';
    if (ST.q) {
      h += '<div class="small" style="margin-top:6px">' + (found.length ? (RC.Exact.on() ? '🎯 ' : '') + '🔆 Найдено на картах ' + esc(api().srcShort(ST.src)) + ': <b>' + found.length + '</b>' + (foundHere.length ? ', на этом листе: <b>' + foundHere.length + '</b>' : ' — на этом листе нет, выберите ниже') : 'На листах ' + esc(api().srcShort(ST.src)) + ' не найдено. Попробуйте обозначение (S254) или другое слово.') + ' <a class="pg" id="mp-qx">сбросить</a></div>';
      if (RC.Atlas && (!ST.src || ST.src === 'rci02')) h += RC.Atlas.blockHtml(ST.q);
      if (found.length) h += '<div class="mp-found">' + found.slice(0, 24).map(function (it) { var here = it.mk.some(function (m) { return m.v === ST.vid; }); return '<button class="chipbtn' + (here ? ' on' : '') + '" data-fi="' + esc(it.id) + '"><b>' + esc(it.i) + '</b> ' + esc(it.n.slice(0, 26)) + (here ? '' : ' ↗') + '</button>'; }).join('') + (found.length > 24 ? '<span class="small muted">…ещё ' + (found.length - 24) + '</span>' : '') + '</div>';
    }
    h += '<div class="mp-kinds"><button class="chipbtn flt' + (!ST.kind ? ' on' : '') + '" data-kf="">Все · ' + on.length + '</button>' + Object.keys(kinds).sort(function (a, b) { return kinds[b] - kinds[a]; }).map(function (k) { return '<button class="chipbtn flt' + (ST.kind === k ? ' on' : '') + '" data-kf="' + k + '"><i class="mpdot" style="background:' + (KC[k] || '#777') + '"></i>' + esc((D.kinds[k] || k).split(' / ')[0]) + ' · ' + kinds[k] + '</button>'; }).join('') + '</div></div>';
    h += '<div class="mp-box"><div id="mp-wrap"><div id="mp-stage"><img id="mp-img" alt="" draggable="false"><div id="mp-mk"></div></div></div>' +
      '<div class="mp-zoom"><button id="mp-zi" aria-label="Увеличить">+</button><button id="mp-zo" aria-label="Уменьшить">−</button><button id="mp-zf" aria-label="Весь лист">⤢</button></div></div>' +
      '<div class="small muted mp-hint">' + (on.length ? 'Нажмите на цветную рамку — карточка элемента, долгое нажатие — «🧭 Проследить цепь». Щипок двумя пальцами или «+» — увеличение.' : 'На этом листе нет подписанных меток' + (v.s === 'crt83' ? ' (скан) — ищите обозначение на самом чертеже.' : '.')) + (pageOf(v) && api().schemDoc(v.s || 'rci02') ? ' <a class="pg" id="mp-pdf">📄 Этот лист в PDF (стр. ' + pageOf(v) + ')</a>' : '') + '</div>';
    h += '<div id="mp-card"></div>';
    h += '<details class="card mp-list"' + (ST.listOpen ? ' open' : '') + '><summary><b>📋 Элементы на листе (' + on.length + ')</b></summary><div id="mp-li">' + listHtml(on) + '</div></details>';
    view.innerHTML = h;
    wire(view, v);
  };
  // US — оригинальные листы (как было), RU — те же листы расположения из перевода (только если перевод схемы загружен)
  M.srcOptions = function () {
    var on = isRuOn();
    return srcList().map(function (s) {
      var lbl = esc(s[1].split(' — ')[0]) + ' · ' + esc((s[1].split(' — ')[1] || '').replace(/^схема станка\s*/, '').slice(0, 30)), rd = ruDoc(s[0]);
      return '<option value="' + s[0] + '"' + (s[0] === ST.src && !on ? ' selected' : '') + '>🇺🇸 US · ' + lbl + '</option>' +
        (rd ? '<option value="' + s[0] + '|ru"' + (s[0] === ST.src && on ? ' selected' : '') + '>🇷🇺 RU · ' + lbl + ' (перевод)</option>' : '');
    }).join('');
  };
  function sheetOptions() {
    var gs = groupsOf(ST.src), used = {}, h = '';
    gs.forEach(function (gr) { h += '<optgroup label="' + esc(gr[0]) + '">' + gr[1].map(function (id) { var v = viewOf(id); if (!v) return ''; used[id] = 1; return '<option value="' + id + '"' + (id === ST.vid ? ' selected' : '') + '>' + esc(vTitle(v)) + '</option>'; }).join('') + '</optgroup>'; });
    var rest = srcViews(ST.src).filter(function (v) { return !used[String(v.id)]; });
    if (rest.length) h += '<optgroup label="Другие листы">' + rest.map(function (v) { return '<option value="' + v.id + '"' + (String(v.id) === ST.vid ? ' selected' : '') + '>' + esc(vTitle(v)) + '</option>'; }).join('') + '</optgroup>';
    return h;
  }
  function listHtml(on) {
    var seen = {}, rows = [];
    on.forEach(function (o) { if (seen[o.it.id]) return; seen[o.it.id] = 1; if (ST.kind && o.it.k !== ST.kind) return; rows.push(o.it); });
    rows.sort(function (a, b) { return (a.k + a.i).localeCompare(b.k + b.i); });
    return rows.map(function (it) { return '<div class="mp-li" data-li="' + esc(it.id) + '"><i class="mpdot" style="background:' + (KC[it.k] || '#777') + '"></i><b>' + esc(it.i) + '</b><span>' + esc(it.n) + '</span></div>'; }).join('') || '<div class="small muted">Нет элементов этого вида.</div>';
  }

  /* ---------- метки, масштаб ---------- */
  function wire(view, v) {
    var wrap = $('#mp-wrap', view), stage = $('#mp-stage', view), img = $('#mp-img', view), mk = $('#mp-mk', view);
    var aspect = 0.688;
    function draw() {
      var on = itemsOn(ST.vid), h = '';
      on.forEach(function (o) {
        var it = o.it, m = o.m, isHl = ST.hl.indexOf(it.id) >= 0, dim = ST.kind && it.k !== ST.kind && !isHl;
        h += '<i class="mpm' + (isHl ? ' hl' : '') + (dim ? ' dim' : '') + (ST.sel === it.id ? ' sel' : '') + (m.g ? ' grp' : '') + '" data-m="' + esc(it.id) + '" style="left:' + ((m.x + m.w / 2) * 100) + '%;top:' + ((m.y + m.h / 2) * 100) + '%;width:max(' + (m.w * 100) + '%,9px);height:max(' + (m.h * 100) + '%,9px);--c:' + (KC[it.k] || '#777') + '"></i>';
      });
      if (D.cabs && v.s === 'rci02') Object.keys(D.cabs).forEach(function (k) {
        D.cabs[k].mk.forEach(function (m) { if (m.v !== ST.vid) return; h += '<i class="mpm cab' + (ST.cab === k ? ' sel' : '') + '" data-cab="' + k + '" style="left:' + ((m.x + m.w / 2) * 100) + '%;top:' + ((m.y + m.h / 2) * 100) + '%;width:max(' + (m.w * 100) + '%,16px);height:max(' + (m.h * 100) + '%,16px)"><b>' + esc(k) + '</b></i>'; });
      });
      mk.innerHTML = h;
    }
    M.redraw = draw;
    function setZoom(z, cx, cy) {
      z = Math.max(1, Math.min(10, z));
      cx = cx == null ? wrap.clientWidth / 2 : cx; cy = cy == null ? wrap.clientHeight / 2 : cy;
      var ow = stage.offsetWidth || 1, oh = stage.offsetHeight || 1, fx = (wrap.scrollLeft + cx) / ow, fy = (wrap.scrollTop + cy) / oh;
      ST.zoom = z; stage.style.width = (wrap.clientWidth * z) + 'px';
      wrap.scrollLeft = fx * stage.offsetWidth - cx; wrap.scrollTop = fy * stage.offsetHeight - cy;
    }
    function centerOn(m, z) {
      if (z && z > ST.zoom) { ST.zoom = z; stage.style.width = (wrap.clientWidth * z) + 'px'; }
      wrap.scrollLeft = (m.x + m.w / 2) * stage.offsetWidth - wrap.clientWidth / 2;
      wrap.scrollTop = (m.y + m.h / 2) * stage.offsetHeight - wrap.clientHeight / 2;
    }
    M.centerOn = centerOn;
    img.onload = function () { if (img.naturalWidth) aspect = img.naturalHeight / img.naturalWidth; stage.style.width = (wrap.clientWidth * ST.zoom) + 'px'; initSel(); };
    img.src = v.f; M.curImg = v.f;
    var rd = isRuOn() && ruDoc(v.s || 'rci02'), pgn = pageOf(v), lst = $('#mp-lst', view);
    if (rd && pgn) pgn = api().ruPage(v.s || 'rci02', rd, pgn);
    if (rd && pgn) {
      if (lst) lst.textContent = '⏳ рисую лист из «' + rd.name + '»…';
      var orig = new Promise(function (res) { if (img.complete && img.naturalWidth) res(img.naturalHeight / img.naturalWidth); else img.addEventListener('load', function () { res(img.naturalHeight / img.naturalWidth); }, { once: true }); });
      Promise.all([M.pageImg(rd.id, pgn), orig]).then(function (rr) {
        var r = rr[0], a0 = rr[1] || aspect;
        if (!document.body.contains(img)) return;
        if (Math.abs(r.asp - a0) / a0 > 0.02) { if (lst) lst.textContent = '⚠️ стр. ' + pgn + ' перевода другого формата — показан оригинал'; return; }
        img.src = r.url; M.curImg = r.url; if (lst) lst.textContent = '🇷🇺 Лист из перевода: «' + rd.name + '», стр. ' + pgn;
        var it = ST.sel && X().byId[ST.sel], m = it && it.mk.filter(function (q) { return q.v === ST.vid; })[0]; if (m) cropTo(m, v);
      }, function (e) { if (lst) lst.textContent = '⚠️ не удалось открыть перевод: ' + (e && e.message || e) + ' — показан оригинал'; });
    }
    stage.style.width = (wrap.clientWidth * ST.zoom) + 'px';
    draw();
    function initSel() {
      var it = ST.sel && X().byId[ST.sel], m = it && (it.mk || []).filter(function (q) { return q.v === ST.vid; })[0];
      if (m) { centerOn(m, Math.max(ST.zoom, 5)); pulse(it.id); }
      else if (ST.hl.length) { var f = X().byId[ST.hl.filter(function (id) { return X().byId[id].mk.some(function (q) { return q.v === ST.vid; }); })[0]]; if (f) { var m2 = f.mk.filter(function (q) { return q.v === ST.vid; })[0]; centerOn(m2, Math.max(ST.zoom, 2.5)); } }
    }
    if (img.complete && img.naturalWidth) initSel();
    if (ST.sel) card(ST.sel, false); else if (ST.cab) cabCard(ST.cab);
    // нажатие: ближайшая метка в радиусе 26 px
    var down = null;
    stage.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, t: Date.now() }; });
    // долгое нажатие на метку → «Проследить цепь» (если элемент есть в «Электрике»), иначе — карточка
    var lpT = null, lpDone = false;
    function nearest(cx0, cy0) { var r = stage.getBoundingClientRect(), best = null, bd = 26; [].forEach.call(mk.querySelectorAll('.mpm[data-m]:not(.dim)'), function (el) { var b = el.getBoundingClientRect(), dx = Math.max(0, Math.abs(cx0 - (b.left + b.width / 2)) - b.width / 2), dy = Math.max(0, Math.abs(cy0 - (b.top + b.height / 2)) - b.height / 2), d = Math.sqrt(dx * dx + dy * dy); if (d < bd) { bd = d; best = el; } }); return best; }
    function longPress(x0, y0) { var el = nearest(x0, y0); if (!el) return; lpDone = true; var id = el.getAttribute('data-m'); if (RC.Sig && RC.Sig.simMenu && /^(rci02|crx82|crp92|rce2s)$/.test(ST.src)) { if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) { } var dv = String(id).replace(/^[a-z0-9]{1,3}\|/, ''); RC.Sig.simMenu(ST.src, dv, function () { M.select(id, true); }); return; } if (RC.Circ && RC.Circ.can(id, ST.src)) { if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) { } RC.Circ.openDes(id, ST.src); } else { M.select(id, false); RC.toast('Цепь не построить: элемента нет в схемах «Электрики», и нет обработанной PDF-схемы — показываю карточку', 3600); } }
    stage.addEventListener('pointerdown', function (e) { lpDone = false; clearTimeout(lpT); var x0 = e.clientX, y0 = e.clientY; lpT = setTimeout(function () { if (down && Math.abs(down.x - x0) < 9 && Math.abs(down.y - y0) < 9) longPress(x0, y0); }, 560); });
    stage.addEventListener('pointerup', function () { clearTimeout(lpT); });
    stage.addEventListener('pointercancel', function () { clearTimeout(lpT); });
    stage.addEventListener('contextmenu', function (e) { e.preventDefault(); clearTimeout(lpT); longPress(e.clientX, e.clientY); });
    stage.addEventListener('click', function (e) {
      if (lpDone) { lpDone = false; return; }
      if (down && (Math.abs(e.clientX - down.x) > 8 || Math.abs(e.clientY - down.y) > 8)) return;
      var r = stage.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, best = null, bd = 26;
      [].forEach.call(mk.children, function (el) {
        if (el.classList.contains('dim')) return;
        var b = el.getBoundingClientRect(), cx = b.left + b.width / 2 - r.left, cy = b.top + b.height / 2 - r.top;
        var dx = Math.max(0, Math.abs(px - cx) - b.width / 2), dy = Math.max(0, Math.abs(py - cy) - b.height / 2), d = Math.sqrt(dx * dx + dy * dy);
        if (d < bd || (d === 0 && best && el.classList.contains('cab') === false)) { bd = d; best = el; }
      });
      if (!best) return;
      if (best.getAttribute('data-cab')) { ST.sel = null; ST.cab = best.getAttribute('data-cab'); draw(); cabCard(ST.cab); return; }
      M.select(best.getAttribute('data-m'), false);
    });
    $('#mp-zi', view).onclick = function () { setZoom(ST.zoom * 1.6); };
    $('#mp-zo', view).onclick = function () { setZoom(ST.zoom / 1.6); };
    $('#mp-zf', view).onclick = function () { setZoom(1); wrap.scrollLeft = wrap.scrollTop = 0; };
    var pd = null;
    wrap.addEventListener('touchstart', function (e) { if (e.touches.length === 2) pd = { d: dist(e.touches), z: ST.zoom }; }, { passive: true });
    wrap.addEventListener('touchmove', function (e) {
      if (e.touches.length !== 2 || !pd) return; e.preventDefault();
      var r = wrap.getBoundingClientRect(); setZoom(pd.z * dist(e.touches) / pd.d, (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top);
    }, { passive: false });
    wrap.addEventListener('touchend', function (e) { if (e.touches.length < 2) pd = null; }, { passive: true });
    wrap.addEventListener('wheel', function (e) { if (!e.ctrlKey) return; e.preventDefault(); var r = wrap.getBoundingClientRect(); setZoom(ST.zoom * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    function dist(t) { var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY; return Math.sqrt(dx * dx + dy * dy) || 1; }
    // панель
    $('#mp-src', view).onchange = function () { var pv = this.value.split('|'), same = pv[0] === ST.src; ST.src = pv[0]; ST.ru = pv[1] === 'ru'; if (same) { RC.go('map', true); return; } ST.vid = String(srcViews(ST.src)[0].id); ST.sel = null; ST.cab = null; ST.kind = ''; ST.zoom = 1; RC.go('map'); };
    $('#mp-v', view).onchange = function () { goSheet(this.value); };
    function step(d) { var L = [].map.call($('#mp-v', view).options, function (o) { return o.value; }), i = L.indexOf(ST.vid); goSheet(L[(i + d + L.length) % L.length]); }
    $('#mp-pv', view).onclick = function () { step(-1); }; $('#mp-nx', view).onclick = function () { step(1); };
    function runQ() { ST.q = $('#mp-q', view).value.trim(); ST.sel = null; ST.cab = null; var f = ST.q ? search(ST.q, ST.src, RC.Exact.on()) : []; if (f.length && !f.some(function (it) { return it.mk.some(function (m) { return m.v === ST.vid; }); })) ST.vid = String(f[0].mk[0].v); if (f.length === 1) ST.sel = f[0].id; RC.go('map'); }
    $('#mp-go', view).onclick = runQ; $('#mp-q', view).onkeydown = function (e) { if (e.key === 'Enter') runQ(); };
    $('#mp-q', view).onsearch = function () { if (!this.value && ST.q) runQ(); };
    var qx = $('#mp-qx', view); if (qx) qx.onclick = function () { ST.q = ''; ST.hl = []; RC.go('map', true); };
    var pdf = $('#mp-pdf', view); if (pdf) pdf.onclick = function () { var it = ST.sel && X().byId[ST.sel]; api().openPdf(pageOf(v), v.ref, v.s || 'rci02', it ? it.i : (ST.q || ''), isRuOn() ? 'ru' : 'en'); };
    view.onclick = function (e) {
      var t = e.target.closest('[data-kf]'); if (t) { ST.kind = t.getAttribute('data-kf'); RC.go('map', true); return; }
      t = e.target.closest('[data-fi]'); if (t) { M.select(t.getAttribute('data-fi'), true); return; }
      t = e.target.closest('[data-li]'); if (t) { M.select(t.getAttribute('data-li'), true); return; }
      t = e.target.closest('[data-sv]'); if (t) { var p = t.getAttribute('data-sv').split('|'); ST.vid = p[0]; ST.sel = p[1] || null; ST.cab = null; RC.go('map', true); return; }
      t = e.target.closest('[data-ma]'); if (t && !t.closest('#mp-card')) { act(t.getAttribute('data-ma'), t); }
    };
    var li = view.querySelector('.mp-list'); if (li) li.addEventListener('toggle', function () { ST.listOpen = li.open; });
  }
  function goSheet(id) { ST.vid = String(id); ST.cab = null; if (ST.sel && !X().byId[ST.sel].mk.some(function (m) { return m.v === ST.vid; })) ST.sel = null; ST.zoom = 1; RC.go('map', true); }
  function pulse(id) {
    var el = document.querySelector('#mp-mk [data-m="' + String(id).replace(/"/g, '') + '"]'); if (!el) return;
    el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
  }
  // выбрать элемент (pan — центрировать и приблизить)
  M.select = function (id, pan) {
    var it = X().byId[id]; if (!it) return;
    ST.cab = null;
    if (!it.mk.some(function (m) { return m.v === ST.vid; })) { ST.vid = String(it.mk[0].v); ST.src = it.s; ST.sel = id; RC.go('map', true); return; }
    ST.sel = id; if (M.redraw) M.redraw();
    var m = it.mk.filter(function (q) { return q.v === ST.vid; })[0];
    if (pan && m && M.centerOn) M.centerOn(m, Math.max(ST.zoom, 5));
    pulse(id); card(id, true);
  };

  /* ---------- карточка элемента ---------- */
  function card(id, scroll) {
    var box = document.getElementById('mp-card'), it = X().byId[id]; if (!box || !it) return;
    var v = viewOf(ST.vid), m = it.mk.filter(function (q) { return q.v === ST.vid; })[0];
    var L = letterInfo(it), rm = X().mech.filter(function (q) { return (q.r || []).indexOf(it.id) >= 0; }), en = elNode(it);
    var other = api().viewsOfItem(it).filter(function (x) { return x !== ST.vid; });
    var nb = RC.Base && RC.Base.search ? RC.Base.search(it.i, { min: 0.6 }).length : 0;
    var doc = api().schemDoc(it.s), pgs = (it.pg || []);
    var h = '<div class="card mp-cardi" style="--c:' + (KC[it.k] || '#777') + '"><div class="row" style="align-items:flex-start;gap:8px"><span class="mp-des">' + esc(it.i) + '</span><div style="flex:1;min-width:0"><div class="mp-n">' + esc(it.n) + '</div><div class="small muted">' + (KI[it.k] || '') + ' ' + esc(it.kr || '') + ' · ' + esc(api().srcShort(it.s)) + (it.q ? ' · по спецификации ' + it.q + ' шт.' : '') + '</div></div><button class="small" data-ma="close" aria-label="Закрыть">✕</button></div>';
    if (m) h += '<div class="mp-crop" id="mp-crop"><div class="mp-cimg"></div><i></i></div><div class="small muted" style="margin-top:2px">Фрагмент листа ' + esc(v.ref) + ' — ' + esc(v.t) + '</div>';
    h += '<div class="bsec bsec-mach mp-sec"><div class="bsec-h">📍 Где находится</div><div><b>' + esc(it.zr) + '</b>' + (it.ar && it.ar !== it.zr ? ' · ' + esc(it.ar) : '') + ' <span class="small muted">(зона ' + esc(it.z) + ')</span>' + (m && m.g ? '<div class="small">Рамка показывает пульт целиком — конкретная кнопка подписана на самой панели.</div>' : '') + '</div></div>';
    rm.forEach(function (q) { h += '<div class="bsec bsec-info mp-sec"><div class="bsec-h">⚙️ Узел станка: ' + esc(q.n) + '</div>' + (q.w ? '<div><b>Где:</b> ' + esc(q.w) + '</div>' : '') + (q.f ? '<div style="margin-top:3px"><b>Что делает:</b> ' + esc(q.f) + '</div>' : '') + '<div class="small muted">Связь узла и элемента — по названиям в схеме («условно»). Источник: ' + esc(q.s || '') + '</div></div>'; });
    h += '<div class="bsec bsec-info mp-sec"><div class="bsec-h">ℹ️ Что это</div><div>' + esc(it.n) + (it.kr ? ' — <i>' + esc(it.kr.toLowerCase()) + '</i>' : '') + '.</div>' +
      ((it.d || []).length ? '<div class="small" style="margin-top:3px">По спецификации: ' + RC.accent((it.d || []).map(esc).join(' · ')) + '</div>' : '') +
      (L ? '<div class="small" style="margin-top:3px">Буква «' + esc(L.l) + '» в схемах VDW: ' + esc(L.n) + '.</div>' : '') +
      ((it.a || []).length ? '<div class="small muted" style="margin-top:3px">Артикул VDW: ' + (it.a || []).map(esc).join(', ') + '</div>' : '') + '</div>';
    if (other.length) h += '<div class="mp-sec"><div class="small muted">Есть ещё на листах:</div>' + other.map(function (x) { var w = viewOf(x); return '<button class="chipbtn" data-sv="' + x + '|' + esc(it.id) + '">🗺 ' + esc(w.ref) + ' ' + esc(w.t.slice(0, 34)) + '</button>'; }).join('') + '</div>';
    if (pgs.length) {
      h += '<div class="mp-sec"><div class="small muted">Листы принципиальной схемы (откроется страница PDF, обозначение будет подсвечено)</div>' + pgs.slice(0, 8).map(function (p, k) {
        return '<div class="row" style="gap:6px;margin-top:4px;align-items:center"><span class="chip">' + esc(p[0]) + '</span><span class="small" style="flex:1;min-width:0">' + esc(p[2] || '') + '</span>' + (p[1] && doc ? '<button class="small" data-ma="pdf" data-k="' + k + '">📄 стр. ' + p[1] + ' 🔆</button>' : '') + '</div>';
      }).join('') + (doc ? '' : '<div class="small muted" style="margin-top:4px">Чтобы открывать листы, загрузите PDF схемы ' + esc(api().srcShort(it.s)) + ' в «Файлы».</div>') + '</div>';
    }
    h += '<div class="mp-acts">' +
      '<button data-ma="where">📍 Карточка «Где что»</button>' +
      (en ? '<button data-ma="el">⚡ В «Электрике»: ' + esc(en.n.slice(0, 22)) + '</button>' : '') +
      '<button data-ma="base">🗄 База' + (nb ? ' (' + nb + ')' : '') + '</button>' +
      (RC.TG ? '<button data-ma="tg">📣 Случаи</button>' : '') +
      '<button data-ma="find">🔍 В документах</button>' +
      '<button data-ma="ai">💬 Спросить ИИ</button>' +
      (RC.Sig && RC.Sig.has && RC.Sig.has(it.s, String(it.id).replace(/^[a-z0-9]{1,3}\|/, '')) ? '<button data-ma="sim" class="pri">⚡ Сработал / неисправность</button>' : '') +
      (RC.Circ && RC.Circ.can(it.id, it.s) ? '<button data-ma="circ" class="pri">🧭 Проследить цепь</button>' : '') +
      (RC.Share ? RC.Share.btn(function () { return M.itemDoc(it.id, ST.vid); }, '📤 Экспорт', '') : '') +
      '</div></div>';
    box.innerHTML = h;
    if (m) cropTo(m, v);
    if (scroll) setTimeout(function () { box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30);
    box.onclick = function (e) { var t = e.target.closest('[data-ma]'); if (t) act(t.getAttribute('data-ma'), t); };
  }
  function cropTo(m, v) {
    var c = document.getElementById('mp-crop'); if (!c) return;
    var img = document.getElementById('mp-img'), asp = img && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 0.688;
    var bw = c.clientWidth || 320, bh = c.clientHeight || 150, rw = Math.min(0.5, Math.max(0.1, m.w * 9));
    var W = bw / rw, H = W * asp, cx = (m.x + m.w / 2) * W, cy = (m.y + m.h / 2) * H;
    var px = Math.min(0, Math.max(bw - W, bw / 2 - cx)), py = Math.min(0, Math.max(bh - H, bh / 2 - cy));
    var ci = c.querySelector('.mp-cimg'); ci.style.backgroundImage = 'url("' + (M.curImg || v.f) + '")'; ci.style.backgroundSize = W + 'px ' + H + 'px'; ci.style.backgroundPosition = px + 'px ' + py + 'px';
    var r = c.querySelector('i'); r.style.left = (m.x * W + px - 4) + 'px'; r.style.top = (m.y * H + py - 4) + 'px'; r.style.width = (m.w * W + 8) + 'px'; r.style.height = (m.h * H + 8) + 'px';
    c.onclick = function () { var it = X().byId[ST.sel]; if (it) M.select(it.id, true); };
  }
  function cabCard(k) {
    var box = document.getElementById('mp-card'), c = D.cabs[k]; if (!box || !c) return;
    var vs = (D.areaViews[k] || []).map(String), on = 0;
    X().items.forEach(function (it) { if (it.s === 'rci02' && it.ar === k) on++; });
    box.innerHTML = '<div class="card mp-cardi" style="--c:' + KC.cab + '"><div class="row" style="gap:8px;align-items:flex-start"><span class="mp-des">' + esc(k) + '</span><div style="flex:1"><div class="mp-n">' + esc(c.n) + '</div><div class="small muted">🗄 шкаф / пульт · элементов по спецификации: ' + on + '</div></div><button class="small" data-ma="close">✕</button></div>' +
      (vs.length ? '<div class="mp-sec"><div class="small muted">Листы этого шкафа — откройте, чтобы увидеть элементы:</div>' + vs.map(function (x) { var w = viewOf(x); return '<button class="chipbtn" data-sv="' + x + '|">🗺 ' + esc(w.ref) + ' ' + esc(w.t) + '</button>'; }).join('') + '</div>' : '') + '</div>';
    box.onclick = function (e) { var t = e.target.closest('[data-ma]'); if (t) act(t.getAttribute('data-ma'), t); };
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function act(a, t) {
    var it = ST.sel && X().byId[ST.sel];
    if (a === 'close') { ST.sel = null; ST.cab = null; document.getElementById('mp-card').innerHTML = ''; if (M.redraw) M.redraw(); return; }
    if (!it) return;
    if (a === 'pdf') { var p = it.pg[+t.getAttribute('data-k')]; api().openPdf(p[1], p[0], it.s, it.i, isRuOn() ? 'ru' : 'en'); }
    else if (a === 'where') RC.Where.open(it.id);
    else if (a === 'el') { var en = elNode(it); if (en && RC.Mach) RC.Mach.openEl(en.d, en.id); }
    else if (a === 'base') { RC.Base.state.q = it.i; RC.Base.state.mach = ''; RC.Base.state.edit = null; RC.go('base'); }
    else if (a === 'tg') { RC.TG.query(it.i); RC.go('tg'); }
    else if (a === 'find') { if (RC.searchFor) RC.searchFor(it.i); else { RC.toast('Поиск: ' + it.i); RC.go('search'); } }
    else if (a === 'circ') RC.Circ.openDes(it.id, it.s);
    else if (a === 'sim') RC.Sig.simMenu(it.s, String(it.id).replace(/^[a-z0-9]{1,3}\|/, ''));
    else if (a === 'ai') { var v = viewOf(ST.vid); if (RC.chatFill) RC.chatFill('Станок ' + api().srcShort(it.s) + ', элемент ' + it.i + ' — «' + it.n + '» (' + it.zr + ', лист расположения ' + v.ref + '). Что это за элемент, за что отвечает, как его проверить и какие типичные неисправности?'); RC.go('chat'); }
  }

  /* ---------- экспорт карточки: всё, что показано на экране, + фрагмент листа и весь лист с рамкой ---------- */
  function loadImg(src) { return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('нет картинки')); }; im.src = src; }); }
  function frame(ctx, x, y, w, h, lw) { ctx.lineWidth = lw; ctx.strokeStyle = '#ff1744'; ctx.strokeRect(x, y, w, h); ctx.lineWidth = Math.max(1, lw / 2); ctx.strokeStyle = 'rgba(255,23,68,.35)'; ctx.strokeRect(x - lw * 1.5, y - lw * 1.5, w + lw * 3, h + lw * 3); }
  function sheetImgs(it, v, m, src) {
    return loadImg(src).then(function (im) {
      var W = im.naturalWidth, H = im.naturalHeight, out = [];
      // фрагмент (как в карточке, крупнее)
      var rw = Math.min(0.5, Math.max(0.12, m.w * 9)), cw = Math.round(rw * W), ch = Math.round(cw * 0.5);
      var cx = (m.x + m.w / 2) * W, cy = (m.y + m.h / 2) * H, sx = Math.max(0, Math.min(W - cw, cx - cw / 2)), sy = Math.max(0, Math.min(H - ch, cy - ch / 2));
      var sc = Math.min(2, 1100 / cw), c = document.createElement('canvas'); c.width = Math.round(cw * sc); c.height = Math.round(ch * sc);
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, sx, sy, cw, ch, 0, 0, c.width, c.height);
      frame(x, (m.x * W - sx) * sc - 5, (m.y * H - sy) * sc - 5, m.w * W * sc + 10, m.h * H * sc + 10, 4);
      out.push({ src: c.toDataURL('image/jpeg', 0.88), cap: it.i + ' на листе ' + v.ref + ' (фрагмент)' });
      // весь лист с отметкой
      var s2 = Math.min(1, 1600 / W), c2 = document.createElement('canvas'); c2.width = Math.round(W * s2); c2.height = Math.round(H * s2);
      var y = c2.getContext('2d'); y.fillStyle = '#fff'; y.fillRect(0, 0, c2.width, c2.height); y.drawImage(im, 0, 0, c2.width, c2.height);
      var px = m.x * c2.width, py = m.y * c2.height, pw = Math.max(m.w * c2.width, 8), ph = Math.max(m.h * c2.height, 8);
      frame(y, px - 4, py - 4, pw + 8, ph + 8, 3);
      y.beginPath(); y.lineWidth = 3; y.strokeStyle = '#ff1744'; y.arc(px + pw / 2, py + ph / 2, Math.max(pw, ph) + 18, 0, Math.PI * 2); y.stroke();
      out.push({ src: c2.toDataURL('image/jpeg', 0.85), cap: 'Лист ' + v.ref + ' — ' + v.t + ' (весь лист, элемент обведён)' });
      return out;
    }).catch(function () { return []; });
  }
  M.itemDoc = function (id, vid) {
    var it = X().byId[id]; if (!it) return null;
    var vv = vid && it.mk.some(function (q) { return q.v === String(vid); }) ? String(vid) : (it.mk && it.mk[0] ? String(it.mk[0].v) : null);
    var v = vv && viewOf(vv), m = v && it.mk.filter(function (q) { return q.v === vv; })[0];
    var ru = S.tab === 'map' && isRuOn() && v && (v.s || 'rci02') === ST.src, L = letterInfo(it), en = elNode(it);
    var rm = X().mech.filter(function (q) { return (q.r || []).indexOf(it.id) >= 0; });
    var items = [];
    items.push({ k: 'mach', h: '📍 Где находится', md: false, text: it.zr + (it.ar && it.ar !== it.zr ? ' · ' + it.ar : '') + ' (зона ' + it.z + ')' + (v ? '\nЛист расположения: ' + v.ref + ' — ' + v.t : '') + (m && m.g ? '\nРамка на листе показывает пульт целиком — конкретная кнопка подписана на самой панели.' : '') });
    rm.forEach(function (q) { items.push({ k: 'info', h: '⚙️ Узел станка: ' + q.n, md: false, text: (q.w ? 'Где: ' + q.w + '\n' : '') + (q.f ? 'Что делает: ' + q.f + '\n' : '') + 'Связь узла и элемента — по названиям в схеме («условно»).' + (q.s ? ' Источник: ' + q.s : '') }); });
    items.push({ k: 'info', h: 'ℹ️ Что это', md: false, text: it.n + (it.kr ? ' — ' + it.kr.toLowerCase() : '') + '.' + ((it.d || []).length ? '\nПо спецификации: ' + it.d.join(' · ') : '') + (it.q ? '\nКоличество по спецификации: ' + it.q + ' шт.' : '') + (L ? '\nБуква «' + L.l + '» в схемах VDW: ' + L.n + '.' : '') });
    if ((it.a || []).length) items.push({ k: 'note', h: '🏷 Артикул VDW', md: false, text: it.a.join(', ') });
    if ((it.pg || []).length) items.push({ k: 'src', h: '📄 Листы принципиальной схемы', md: false, text: it.pg.map(function (p) { return p[0] + (p[2] ? ' — ' + p[2] : '') + (p[1] ? ' (стр. PDF ' + p[1] + ')' : ''); }).join('\n') });
    var other = api().viewsOfItem(it).filter(function (x) { return x !== vv; });
    if (other.length) items.push({ k: 'src', h: '🗺 Есть ещё на листах расположения', md: false, text: other.map(function (x) { var w = viewOf(x); return w.ref + ' — ' + w.t; }).join('\n') });
    if (en) items.push({ k: 'info', h: '⚡ В «Электрике»', md: false, text: 'Интерактивная схема: ' + en.n });
    var bl = RC.Base && RC.Base.search ? RC.Base.search(it.i, { min: 0.6 }).slice(0, 5) : [];
    bl.forEach(function (o) { var r = o.r; items.push({ k: 'cause', h: '🗄 Из вашей базы' + (r.date ? ' · ' + r.date : '') + (r.mach ? ' · станок ' + r.mach : ''), md: false, text: r.err + (r.cause ? '\nПричина: ' + r.cause : '') + (r.fix ? '\nРешение: ' + r.fix : '') }); });
    var doc = { imgsFirst: true, title: it.i + ' — ' + it.n, sub: '🗺 Карта станка · ' + api().srcShort(it.s) + (ru ? ' · 🇷🇺 лист из перевода' : ''), meta: ['Обозначение: ' + it.id + (it.kr ? ' · ' + it.kr : ''), 'Схема: ' + ((D.sources.filter(function (x) { return x[0] === it.s; })[0] || [0, it.s])[1])], items: items, imgs: [], stem: 'karta-' + it.i };
    if (!m) return Promise.resolve(doc);
    return sheetImgs(it, v, m, ru && M.curImg ? M.curImg : v.f).then(function (im) { doc.imgs = im; return doc; });
  };

  /* ---------- вход из других разделов ---------- */
  M.show = function (id, q) {
    var it = id && X().byId[id];
    if (q != null) ST.q = q;
    if (it && it.mk && it.mk.length) { ST.src = it.s; ST.vid = String(it.mk[0].v); ST.sel = it.id; ST.cab = null; ST.zoom = 1; }
    RC.go('map');
  };
  M.blockHtml = function (q) {
    if (!q || !api()) return '';
    var f = []; ['rci02', 'crx82', 'crp92', 'rce2s', 'crt83'].forEach(function (s) { f = f.concat(search(q, s)); });
    if (!f.length) return '';
    return '<div class="card bblk"><div class="row" style="justify-content:space-between;align-items:center"><b>🗺 На карте станка: ' + f.length + '</b><button class="small" data-mapq="' + esc(q) + '">Открыть карту →</button></div><div class="mp-found">' +
      f.slice(0, 8).map(function (it) { return '<button class="chipbtn" data-mapi="' + esc(it.id) + '" data-mapq2="' + esc(q) + '"><b>' + esc(it.i) + '</b> ' + esc(it.n.slice(0, 24)) + ' <span class="small muted">' + esc(api().srcShort(it.s)) + '</span></button>'; }).join('') + '</div></div>';
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-mapq],[data-mapi]'); if (!t) return;
    e.stopPropagation();
    if (t.hasAttribute('data-mapi')) M.show(t.getAttribute('data-mapi'), t.getAttribute('data-mapq2'));
    else { var q = t.getAttribute('data-mapq'), f = null; ['rci02', 'crx82', 'crp92', 'rce2s', 'crt83'].some(function (s) { var r = search(q, s); if (r.length) { f = r[0]; return true; } return false; }); ST.q = q; ST.sel = null; if (f) { ST.src = f.s; ST.vid = String(f.mk[0].v); } RC.go('map'); }
  }, true);
  M.back = function () {
    if (RC.Viewer && RC.Viewer.isOpen && RC.Viewer.isOpen()) return false;
    if (S.tab !== 'map') return false;
    if (ST.sel || ST.cab) { ST.sel = null; ST.cab = null; RC.go('map', true); return true; }
    return false;
  };
})(window);
