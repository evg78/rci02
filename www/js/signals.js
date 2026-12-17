/* 1.42.0 — «🔌 Сигналы»: платы, модули, коробки датчиков и клеммы шкафов RCi02, CRX82, CRP92, RCE2+ по разделам
   «Connectors and boards» / «Overview I/O modules» электросхем (данные — js/data/sig_data.js).
   Выбираете плату или датчик → видно, на какой разъём и вывод приходит сигнал, на каких листах он идёт дальше; «⚡ Сработал» —
   имитация: вывод, порт коробки и индикатор подсвечиваются на всех платах, через которые проходит сигнал.
   Индикаторы: у коробок датчиков — светодиод на каждый порт; у DRM/IOR/CBI — светодиоды входов/выходов (по листам компоновки);
   у модулей безопасности и X20 — светодиод на каждый вход/выход. Где индикации на листах нет — подсвечивается только вывод. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc;
  var MN = { rci02: 'RCi02', rci02b: 'RCi02 ст.2', crx82: 'CRX82', crp92: 'CRP92', rce2s: 'RCE2+' }, ML = ['rci02', 'rci02b', 'crx82', 'crp92', 'rce2s'];
  var DOCN = { rci02: '97-451736', rci02b: '97-451488', crx82: '97-449053', crp92: '97-450134', rce2s: '97-454245' };
  var WP = { rci02: '', rci02b: '', crx82: 'c8|', crp92: 'cp|', rce2s: 'r2|' };
  var KN = { board: ['🧩', 'Платы и блоки', 'Boards and units'], safe: ['🛑', 'Модули безопасности', 'Safety modules'], x20: ['🔲', 'Модули ввода-вывода (X20 и др.)', 'I/O modules (X20 etc.)'], box: ['🔌', 'Коробки датчиков / исполнителей', 'Sensor/actuator boxes'], term: ['🧷', 'Разъёмы и клеммы шкафов', 'Cupboard connectors and terminals'] };
  var KO = ['board', 'safe', 'x20', 'box', 'term'];
  var TL = { S: ['🔘', 'Кнопки, выключатели, концевики', 'Buttons, switches, limit switches'], B: ['📡', 'Датчики', 'Sensors'], R: ['🌡', 'Термодатчики и резисторы', 'Temperature sensors, resistors'], Y: ['💨', 'Клапаны и электромагниты', 'Valves, solenoids'], H: ['💡', 'Лампы и сигнализация', 'Lamps, signalling'], M: ['⚙️', 'Двигатели', 'Motors'], K: ['🔁', 'Реле и контакторы', 'Relays, contactors'], Q: ['⚡', 'Автоматы и пускатели', 'Breakers, starters'], A: ['🧩', 'Блоки, платы, модули', 'Units, boards, modules'], F: ['🧯', 'Предохранители, термореле', 'Fuses, thermal relays'], O: ['•', 'Прочее', 'Other'] };
  var G = RC.Sig = { state: { m: 'rci02', lang: 'ru', tab: 'units', u: null, view: 'board', q: '', zoom: 240, act: {}, back: [] } };
  var ST = G.state;
  try { var sv = JSON.parse(localStorage.getItem('sig.st') || '{}'); if (sv.m && MN[sv.m]) ST.m = sv.m; if (sv.lang) ST.lang = sv.lang; } catch (e) { }
  function save() { try { localStorage.setItem('sig.st', JSON.stringify({ m: ST.m, lang: ST.lang })); } catch (e) { } }

  /* ---------- данные ---------- */
  var IX = {};
  function D(m) { return (RC.SIGD || {})[m || ST.m]; }
  function ix(m) {
    m = m || ST.m; if (IX[m]) return IX[m];
    var d = D(m), x = { dev: {}, refs: {}, devs: [] }; if (!d) return (IX[m] = x);
    function add(dv, o) { (x.dev[dv] = x.dev[dv] || []).push(o); }
    d.U.forEach(function (u, ui) {
      (u.g || []).forEach(function (gr, gi) { gr[2].forEach(function (r, ri) { ((d.R2 && d.R2[r[1] + '|' + r[2]]) || d.R[r[1]] || []).forEach(function (dv) { add(dv, { u: ui, g: gi, r: ri }); }); }); });
      (u.o || []).forEach(function (p, pi) { ((d.R2 && d.R2[p[1] + '|' + p[2]]) || d.R[p[1]] || []).forEach(function (dv) { add(dv, { u: ui, o: pi }); }); });
    });
    x.devs = Object.keys(x.dev).sort();
    return (IX[m] = x);
  }
  G.ix = ix;
  function L(ru, en) { return ST.lang === 'en' ? en : ru; }
  function tr(s) { return ST.lang === 'ru' && RC.SigTr ? RC.SigTr.ru(s) : s; }
  function ttl(u) { return ST.lang === 'ru' && RC.SigTr ? RC.SigTr.title(u.t) : u.t; }
  function act(m) { return ST.act[m || ST.m] || (ST.act[m || ST.m] = {}); }
  function devsOf(ref, desc) { var d = D(); if (!d) return []; if (desc && /^(spare|reserve)\b/i.test(desc)) return []; if (desc && d.R2 && d.R2[ref + '|' + desc]) return d.R2[ref + '|' + desc]; return d.R[ref] || []; }
  function isOn(ref, desc) { var a = act(); return devsOf(ref, desc).some(function (v) { return a[v]; }); }
  function letter(dv) { var m = /-([A-Z])[A-Z]*\d/.exec(dv); var l = m ? m[1] : 'O'; return TL[l] ? l : 'O'; }
  function isOut(dv) { return /^[YHMKQ]$/.test(letter(dv)); }
  var PWR = /^(0V|24V|PE|GND|CASE|SCREEN|SHIELD|\+?24|0VIO|24VIO|24VIN|0VOP|24VOP|0VISO|24VISO|0VWARP|24VWARP|5VLOG)/i;
  // есть ли у вывода светодиод на этой плате (по видам плат; см. заголовок файла)
  function hasLed(u, lab, ref) {
    if (u.k === 'term') return false;
    var t = String(lab || '').replace(/^\d+\s+/, '').trim();
    if (PWR.test(t) || /^(A[12]|X[12])$/.test(t)) return false;
    if (u.k === 'safe') return /(^|\s)[IQ]\d/.test(lab);
    if (u.k === 'x20') return /D[IO]\d|^\d{2}$|^D[IO]/.test(t) || devsOf(ref).length > 0;
    if (/drive module|inoutright|cbi|jif|wam/i.test(u.t)) return /^(IN|OUT|ISO ?IN|ISO ?OUT|ISOIN|ISOOUT|PTC|PX|DRVEN|SIG|IF\d|IR\d|WARP|SAENFB|NRDY|RST|STP)/i.test(t);
    return false;
  }
  function ledNote(u) {
    if (u.k === 'box') return L('Светодиод на каждом порту коробки (жёлтый — есть сигнал). Нумерация гнёзд — как на фото листа.', 'An LED on every port of the box (yellow — signal present). Socket numbering as on the sheet photo.');
    if (u.k === 'safe') return L('У модуля безопасности светодиод на каждом входе I и выходе Q.', 'The safety module has an LED for each input I and output Q.');
    if (u.k === 'x20') return L('У модулей ввода-вывода светодиод на каждом канале.', 'I/O modules have an LED for each channel.');
    if (/drive module|inoutright|cbi|jif|wam/i.test(u.t)) return L('Светодиоды входов (In) и выходов (Out) платы — по листу компоновки платы.', 'Board input (In) and output (Out) LEDs — see the board layout sheet.');
    if (u.k === 'term') return L('Клеммы и разъёмы индикации не имеют — подсвечивается вывод.', 'Terminals and connectors have no indicators — the pin is highlighted.');
    return L('Индикация на этой плате по схеме не показана — подсвечивается вывод.', 'No indicators shown on the sheet for this board — the pin is highlighted.');
  }
  function bomN(dv) { var d = D(); return (d && d.N[dv]) || ''; }
  function whereIt(dv) { try { return RC.Where && RC.Where.api ? RC.Where.api.build().byId[WP[ST.m] + dv] : null; } catch (e) { return null; } }
  function devName(dv) { var w = whereIt(dv); if (w && ST.lang === 'ru') return w.n; var b = bomN(dv); return b ? (ST.lang === 'ru' ? tr(b.split(' · ')[0]) : b.split(' · ')[0]) : ''; }

  /* ---------- экран ---------- */
  RC.tabs.sig = function (view) {
    if (!RC.SIGD) { view.innerHTML = '<div class="empty"><p>Нет данных.</p></div>'; return; }
    if (ST.nat && G.natView) return G.natView(view);
    if (ST.u != null && D().U[ST.u]) return unitView(view);
    if (ST.tab === 'nat' && G.natList) return G.natList(view);
    var h = top();
    h += '<div class="seg sg-tabs" style="margin:8px 0">' + [['units', L('🧩 Платы', '🧩 Boards')], ['nat', L('🖼 Натурально', '🖼 Real view')], ['devs', L('🎛 Датчики', '🎛 Sensors')], ['act', L('⚡ Сработало', '⚡ Triggered') + ' ' + Object.keys(act()).length]].map(function (t) { return '<button data-sgt="' + t[0] + '" class="' + (ST.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="row" style="gap:6px;margin-bottom:8px"><input type="search" id="sg-q" placeholder="' + L('🔎 S104, натяжение, PTC, A79, X17…', '🔎 S104, tension, PTC, A79, X17…') + '" value="' + esc(ST.q) + '" style="flex:1;min-width:0"></div><div id="sg-list">' + listHtml() + '</div>';
    h += '<div class="small muted" style="margin:8px 2px">' + L('По разделам «Connectors and boards» и «Overview I/O modules» электросхемы ', 'From the «Connectors and boards» and «Overview I/O modules» chapters of schematic ') + MN[ST.m] + ' ' + DOCN[ST.m] + L('. Какие элементы стоят на выводе — по колонке листа, на который ведёт ссылка (чтение листа). Перевод подписей — по словарю (условно). Имитация — только на экране.', '. Devices on a pin — read from the sheet column the reference points to. Simulation is on screen only.') + '</div>';
    view.innerHTML = h;
    wireTop(view);
    var q = $('#sg-q', view); q.oninput = function () { ST.q = q.value; var l = $('#sg-list', view); if (l) l.innerHTML = listHtml(); };
    view.onclick = function (e) {
      var t = e.target.closest('[data-sgt]'); if (t) { ST.tab = t.getAttribute('data-sgt'); RC.go('sig', true); return; }
      t = e.target.closest('[data-sgu]'); if (t) { openUnit(+t.getAttribute('data-sgu')); return; }
      t = e.target.closest('[data-sgd]'); if (t) { devCard(t.getAttribute('data-sgd')); return; }
      t = e.target.closest('[data-sgclr]'); if (t) { ST.act[ST.m] = {}; RC.go('sig', true); }
    };
  };
  function top() {
    return '<div class="seg sg-m">' + ML.map(function (m) { return '<button data-sgm="' + m + '" class="' + (ST.m === m ? 'on' : '') + '">' + MN[m] + '</button>'; }).join('') + '</div>' +
      '<div class="row" style="gap:6px;margin-top:6px;align-items:center"><span class="small muted" style="flex:1">' + L('Электросхема ', 'Schematic ') + MN[ST.m] + ' ' + DOCN[ST.m] + '</span><div class="seg sg-lang"><button data-sgl="ru" class="' + (ST.lang === 'ru' ? 'on' : '') + '">🇷🇺 RU</button><button data-sgl="en" class="' + (ST.lang === 'en' ? 'on' : '') + '">🇺🇸 EN</button></div></div>';
  }
  function wireTop(view) {
    [].forEach.call(view.querySelectorAll('[data-sgm]'), function (b) { b.onclick = function (e) { e.stopPropagation(); ST.m = b.getAttribute('data-sgm'); ST.u = null; save(); RC.go('sig', true); }; });
    [].forEach.call(view.querySelectorAll('[data-sgl]'), function (b) { b.onclick = function (e) { e.stopPropagation(); ST.lang = b.getAttribute('data-sgl'); save(); RC.go('sig', true); }; });
  }
  function nrm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  function has(s, q) { return RC.Exact && RC.Exact.on() ? RC.Exact.test(s, q) : s.indexOf(q) >= 0; } // 1.68
  function unitText(u) { var a = [u.t, ttl(u), u.s, u.d || '']; (u.g || []).forEach(function (gr) { a.push(gr[0]); }); return nrm(a.join(' ')); }
  function listHtml() {
    var d = D(), q = nrm(ST.q).trim(), x = ix(), h = '';
    if (ST.tab === 'units') {
      KO.forEach(function (k) {
        var L0 = [];
        d.U.forEach(function (u, i) { if (u.k !== k) return; if (q && !has(unitText(u), q) && !matchRows(u, q)) return; L0.push([u, i]); });
        if (!L0.length) return;
        h += '<details class="card ci-grp"' + (q || k !== 'term' ? ' open' : '') + '><summary><b>' + KN[k][0] + ' ' + L(KN[k][1], KN[k][2]) + '</b> <span class="small muted">' + L0.length + '</span></summary>' +
          L0.map(function (a) { var u = a[0], na = activeRows(u); return '<div class="ci-li" data-sgu="' + a[1] + '"><span class="chip">' + esc(u.s) + '</span><span class="ci-ln">' + esc(ttl(u)) + (u.d ? ' <span class="small muted">' + esc(u.d) + '</span>' : '') + '<br><span class="small muted">' + L('стр. ', 'p. ') + u.p + ' · ' + cnt(u) + L(' выводов', ' pins') + '</span></span>' + (na ? '<span class="sg-badge">⚡' + na + '</span>' : '<span class="ci-go">›</span>') + '</div>'; }).join('') + '</details>';
      });
      return h || '<div class="card small muted">' + L('Ничего не найдено.', 'Nothing found.') + '</div>';
    }
    var devs = x.devs;
    if (ST.tab === 'act') devs = devs.filter(function (v) { return act()[v]; });
    if (q) devs = devs.filter(function (v) { return has(nrm(v + ' ' + bomN(v) + ' ' + devName(v)), q) || x.dev[v].some(function (o) { var r = rowOf(o); return r && has(nrm(r[2] + ' ' + tr(r[2])), q); }); });
    if (ST.tab === 'act' && !devs.length) return '<div class="card small muted">' + L('Пока ничего не сработало. Откройте датчик или вывод платы и нажмите «⚡ Сработал».', 'Nothing triggered yet. Open a sensor or a board pin and press «⚡ Triggered».') + '</div>';
    var by = {}; devs.forEach(function (v) { (by[letter(v)] = by[letter(v)] || []).push(v); });
    if (ST.tab === 'act') h += '<div class="row" style="justify-content:flex-end;margin-bottom:6px"><button class="small" data-sgclr="1">↺ ' + L('Всё в норму', 'Reset all') + '</button></div>';
    'SBRYHMKQFAO'.split('').forEach(function (l) {
      var a = by[l]; if (!a) return;
      h += '<details class="card ci-grp"' + (q || ST.tab === 'act' || /[SB]/.test(l) ? ' open' : '') + '><summary><b>' + TL[l][0] + ' ' + L(TL[l][1], TL[l][2]) + '</b> <span class="small muted">' + a.length + '</span></summary>' +
        a.map(function (v) { var n = devName(v), on = act()[v]; return '<div class="ci-li' + (on ? ' sg-on' : '') + '" data-sgd="' + esc(v) + '"><span class="sg-led' + (on ? ' on' : '') + '"></span><span class="chip">' + esc(v) + '</span><span class="ci-ln">' + esc(n || '') + '<br><span class="small muted">' + x.dev[v].length + L(' подключений', ' connections') + '</span></span><span class="ci-go">›</span></div>'; }).join('') + '</details>';
    });
    return h || '<div class="card small muted">' + L('Ничего не найдено.', 'Nothing found.') + '</div>';
  }
  function cnt(u) { var n = 0; (u.g || []).forEach(function (g0) { n += g0[2].length; }); return n + (u.o ? u.o.length : 0); }
  function matchRows(u, q) { return (u.g || []).some(function (g0) { return g0[2].some(function (r) { return has(nrm(r[0] + ' ' + r[2] + ' ' + tr(r[2]) + ' ' + devsOf(r[1], r[2]).join(' ')), q); }); }) || (u.o || []).some(function (p) { return has(nrm(p[2] + ' ' + devsOf(p[1], p[2]).join(' ')), q); }); }
  function activeRows(u) { var n = 0; (u.g || []).forEach(function (g0) { g0[2].forEach(function (r) { if (isOn(r[1], r[2])) n++; }); }); (u.o || []).forEach(function (p) { if (isOn(p[1], p[2])) n++; }); return n; }
  function rowOf(o, m) { var d = D(m), u = d.U[o.u]; if (!u) return null; if (o.o != null) { var p = u.o[o.o]; return p ? ['O' + p[0], p[1], p[2]] : null; } return u.g[o.g] && u.g[o.g][2][o.r]; }

  /* ---------- плата / модуль ---------- */
  function openUnit(i, hl) { if (ST.u != null) ST.back.push(ST.u); ST.u = i; ST.hl = hl || null; ST.view = D().U[i].k === 'term' ? 'sheet' : 'board'; RC.go('sig'); }
  G.openUnit = function (m, sheet, hl) { ST.m = m; var i = -1; D(m).U.forEach(function (u, k) { if (i < 0 && u.s === sheet) i = k; }); if (i >= 0) { ST.u = null; ST.back = []; openUnit(i, hl); } };
  function unitView(view) {
    var u = D().U[ST.u], doc = RC.Where && RC.Where.api ? RC.Where.api.schemDoc(ST.m) : null;
    var h = '<div class="row" style="gap:6px;margin-bottom:8px;align-items:center"><button class="small" id="sg-back">← ' + L('Назад', 'Back') + '</button><span class="sp"></span><div class="seg sg-lang"><button data-sgl="ru" class="' + (ST.lang === 'ru' ? 'on' : '') + '">RU</button><button data-sgl="en" class="' + (ST.lang === 'en' ? 'on' : '') + '">EN</button></div></div>';
    h += '<div class="card ci-head"><div class="row" style="gap:8px;align-items:flex-start"><span class="chip" style="font-size:15px">' + esc(u.s) + '</span><div style="flex:1;min-width:0"><div style="font-size:16px"><b>' + esc(ttl(u)) + '</b></div><div class="small muted">' + esc(u.t) + ' · ' + MN[ST.m] + ' ' + DOCN[ST.m] + ' · ' + L('стр. ', 'p. ') + u.p + '</div><div class="small" style="margin-top:4px">💡 ' + esc(ledNote(u)) + '</div></div></div>' +
      '<div class="row wrap" style="gap:6px;margin-top:8px">' + '<div class="seg"><button data-sgv="board" class="' + (ST.view === 'board' ? 'on' : '') + '">' + (u.k === 'box' ? L('🔌 Коробка', '🔌 Box') : L('🧩 Плата', '🧩 Board')) + '</button><button data-sgv="sheet" class="' + (ST.view === 'sheet' ? 'on' : '') + '">' + L('📄 Как на листе', '📄 As on sheet') + '</button></div>' +
      (doc ? '<button class="small" id="sg-pdf">📄 ' + L('Открыть лист', 'Open sheet') + ' 🔆</button>' : '') + (RC.Share ? RC.Share.btn(function () { return unitDoc(u); }, '📤', 'small') : '') + '</div></div>';
    if (ST.view === 'sheet') h += '<div class="card"><div class="row" style="gap:6px;margin-bottom:6px;align-items:center"><button class="small" data-sgz="-">−</button><span class="small">' + ST.zoom + '%</span><button class="small" data-sgz="+">+</button><span class="sp"></span><span class="small muted">' + (doc ? L('оригинал листа из «Файлов»', 'original sheet from «Files»') : L('лист воссоздан по тексту схемы', 'sheet rebuilt from schematic text')) + '</span></div><div class="sg-sheetw" id="sg-sheet">' + sheetSvg(u, !!doc) + '</div></div>';
    else h += (u.k === 'box' ? boxHtml(u) : '') + boardHtml(u);
    view.innerHTML = h;
    wireTop(view);
    $('#sg-back', view).onclick = function () { G.back(); };
    var pb = $('#sg-pdf', view); if (pb) pb.onclick = function () { RC.openPage(doc.id, u.p, ST.hl ? [ST.hl] : []); };
    [].forEach.call(view.querySelectorAll('[data-sgv]'), function (b) { b.onclick = function () { ST.view = b.getAttribute('data-sgv'); RC.go('sig', true); }; });
    [].forEach.call(view.querySelectorAll('[data-sgz]'), function (b) { b.onclick = function () { ST.zoom = Math.max(100, Math.min(600, ST.zoom + (b.getAttribute('data-sgz') === '+' ? 60 : -60))); RC.go('sig', true); }; });
    if (ST.view === 'sheet' && doc && RC.MapTab && RC.MapTab.pageImg) RC.MapTab.pageImg(doc.id, u.p).then(function (r) { var im = document.getElementById('sg-bg'); if (im) { im.setAttribute('href', r.url); im.style.display = ''; var tx = document.getElementById('sg-tx'); if (tx) tx.style.display = 'none'; } }, function () { });
    view.onclick = function (e) {
      var t = e.target.closest('[data-sgr]'); if (t) { var a = t.getAttribute('data-sgr').split('|'); rowCard(u, a[0] === 'o' ? { o: +a[1] } : { g: +a[0], r: +a[1] }); return; }
    };
    if (ST.hl) setTimeout(function () { var el = view.querySelector('.sg-hl'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }, 60);
  }
  G.back = function () { if (ST.back.length) { ST.u = ST.back.pop(); ST.hl = null; RC.go('sig', true); } else { ST.u = null; ST.hl = null; RC.go('sig', true); } return true; };
  function rowHl(r) { return ST.hl && (devsOf(r[1], r[2]).indexOf(ST.hl) >= 0 || r[0] === ST.hl); }
  function boardHtml(u) {
    var h = '<div class="sg-board' + (u.k === 'term' ? ' term' : '') + '">';
    (u.g || []).forEach(function (gr, gi) {
      h += '<div class="sg-conn"><div class="sg-ch">' + esc(gr[0] || L('(без заголовка)', '(no header)')) + '</div>' +
        gr[2].map(function (r, ri) {
          var on = isOn(r[1], r[2]), led = hasLed(u, r[0], r[1]), ds = devsOf(r[1], r[2]);
          return '<div class="sg-pin' + (on ? ' on' : '') + (rowHl(r) ? ' sg-hl' : '') + '" data-sgr="' + gi + '|' + ri + '">' + (led ? '<span class="sg-led' + (on ? ' on' : '') + '"></span>' : '<span class="sg-nol"></span>') +
            '<span class="sg-pl">' + esc(r[0] || '—') + '</span><span class="sg-pd">' + esc(tr(r[2]) || '') + (ds.length ? ' <span class="sg-dv">' + esc(ds.slice(0, 2).join(', ')) + '</span>' : '') + '</span><span class="sg-pr">' + esc(r[1]) + '</span></div>';
        }).join('') + '</div>';
    });
    return h + '</div>';
  }
  // коробка: гнёзда как на фото листа (1,3,5,7 — нижний ряд; 2,4,6,8 — верхний), у каждого — светодиод
  function boxHtml(u) {
    var P = {}; (u.o || []).forEach(function (p, i) { P[p[0]] = [p, i]; });
    function sock(k) {
      var a = P[k], p = a && a[0], on = p && isOn(p[1], p[2]), ds = p ? devsOf(p[1], p[2]) : [];
      return '<g class="sg-sock' + (on ? ' on' : '') + (p && rowHl(['', p[1], p[2]]) ? ' sg-hl' : '') + '"' + (p ? ' data-sgr="o|' + a[1] + '"' : '') + ' transform="translate(' + (30 + Math.floor((k - 1) / 2) * 78) + ',' + (k % 2 ? 108 : 36) + ')">' +
        '<circle r="22" class="sg-nut"/><circle r="14" class="sg-hole"/><text y="5" class="sg-num">' + k + '</text><circle cx="22" cy="-20" r="6" class="sg-bled' + (on ? ' on' : '') + '"/>' +
        '<text y="' + (k % 2 ? 40 : -28) + '" class="sg-sl">' + esc(p ? (ds[0] || '') : '') + '</text></g>';
    }
    var s = '<svg viewBox="0 0 330 160" class="sg-box"><rect x="2" y="2" width="326" height="156" rx="12" class="sg-bbody"/>';
    for (var k = 1; k <= 8; k++) s += sock(k);
    s += '</svg>';
    return '<div class="card"><div class="small muted" style="margin-bottom:4px"><b>' + esc(u.d || '') + '</b> · ' + L('8 гнёзд M12, у каждого светодиод (горит жёлтым — есть сигнал). Нажмите на гнездо.', '8 M12 sockets, each with an LED (yellow — signal present). Tap a socket.') + '</div>' + s +
      '<div class="sg-ports">' + (u.o || []).map(function (p, i) { var on = isOn(p[1], p[2]); return '<div class="sg-pin' + (on ? ' on' : '') + (rowHl(['', p[1], p[2]]) ? ' sg-hl' : '') + '" data-sgr="o|' + i + '"><span class="sg-led' + (on ? ' on' : '') + '"></span><span class="sg-pl">' + L('гн. ', 'port ') + p[0] + (p[4] ? ' <small>' + esc(p[4]) + '</small>' : '') + '</span><span class="sg-pd">' + esc(tr(p[2]) || L('не занято', 'free')) + (devsOf(p[1], p[2]).length ? ' <span class="sg-dv">' + esc(devsOf(p[1], p[2]).slice(0, 2).join(', ')) + '</span>' : '') + (p[3] ? ' <span class="small muted">→ ' + esc(p[3]) + '</span>' : '') + '</span><span class="sg-pr">' + esc(p[1]) + '</span></div>'; }).join('') + '</div></div>';
  }
  // лист: оригинал из «Файлов» (если загружен) или воссозданный по тексту; поверх — выводы с индикацией
  function sheetSvg(u, hasDoc) {
    var W = u.w, H = u.h, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="sg-sheet" style="width:' + ST.zoom + '%">';
    s += '<rect width="' + W + '" height="' + H + '" fill="#fff"/>' + (hasDoc ? '<image id="sg-bg" x="0" y="0" width="' + W + '" height="' + H + '" preserveAspectRatio="none" style="display:none"/>' : '');
    s += '<g id="sg-tx">';
    (u.g || []).forEach(function (gr) {
      var R = gr[2], x0 = Math.min.apply(null, R.map(function (r) { return r[3]; })), y0 = Math.min.apply(null, R.map(function (r) { return r[4]; })), x1 = Math.max.apply(null, R.map(function (r) { return r[5]; })), y1 = Math.max.apply(null, R.map(function (r) { return r[6]; }));
      s += '<rect x="' + (x0 - 4) + '" y="' + (y0 - 4) + '" width="' + (x1 - x0 + 8) + '" height="' + (y1 - y0 + 8) + '" class="sg-gbox"/>';
      if (gr[0]) s += '<text x="' + (gr[1][0] != null ? gr[1][0] : x0) + '" y="' + ((gr[1][1] != null ? gr[1][1] : y0 - 8) + 7) + '" class="sg-gt">' + esc(gr[0]) + '</text>';
      R.forEach(function (r) { s += '<text x="' + r[3] + '" y="' + (r[6] - 1.5) + '" class="sg-rt">' + esc(r[0] + '  ' + r[1] + '  ' + tr(r[2])) + '</text>'; });
    });
    (u.o || []).forEach(function (p) { s += '<text x="' + p[5] + '" y="' + (p[8] - 1.5) + '" class="sg-rt">' + esc(p[1] + '  ' + tr(p[2]) + '  O' + p[0]) + '</text>'; });
    s += '</g>';
    (u.g || []).forEach(function (gr, gi) {
      gr[2].forEach(function (r, ri) {
        var on = isOn(r[1], r[2]), led = hasLed(u, r[0], r[1]);
        s += '<g class="sg-ov' + (on ? ' on' : '') + (rowHl(r) ? ' sg-hl' : '') + '" data-sgr="' + gi + '|' + ri + '"><rect x="' + (r[3] - 2) + '" y="' + (r[4] - 1.5) + '" width="' + (r[5] - r[3] + 4) + '" height="' + (r[6] - r[4] + 3) + '"/>' + (led ? '<circle cx="' + (r[3] - 7) + '" cy="' + ((r[4] + r[6]) / 2) + '" r="3.6" class="sg-sled' + (on ? ' on' : '') + '"/>' : '') + '</g>';
      });
    });
    (u.o || []).forEach(function (p, i) { var on = isOn(p[1], p[2]); s += '<g class="sg-ov' + (on ? ' on' : '') + (rowHl(['', p[1], p[2]]) ? ' sg-hl' : '') + '" data-sgr="o|' + i + '"><rect x="' + (p[5] - 2) + '" y="' + (p[6] - 1.5) + '" width="' + (p[7] - p[5] + 4) + '" height="' + (p[8] - p[6] + 3) + '"/><circle cx="' + (p[7] + 8) + '" cy="' + ((p[6] + p[8]) / 2) + '" r="3.6" class="sg-sled' + (on ? ' on' : '') + '"/></g>'; });
    return s + '</svg>';
  }

  /* ---------- карточка вывода и датчика ---------- */
  function rowCard(u, o) {
    var r, hdr = '';
    if (o.o != null) { var p = u.o[o.o]; r = ['O' + p[0], p[1], p[2]]; hdr = L('Гнездо ', 'Port ') + p[0] + (p[4] ? ' · ' + L('жила ', 'wire ') + p[4] : '') + (p[3] ? ' · → ' + p[3] : ''); }
    else { var gr = u.g[o.g]; r = gr[2][o.r]; hdr = (gr[0] ? L('Разъём ', 'Connector ') + gr[0] + ' · ' : '') + L('вывод ', 'pin ') + (r[0] || '—'); }
    var ds = devsOf(r[1], r[2]), on = isOn(r[1], r[2]), led = o.o != null || hasLed(u, r[0], r[1]);
    var h = '<div class="mel-menu"><div class="row" style="gap:8px;align-items:center"><span class="chip">' + esc(u.d || ttl(u)) + '</span><b style="flex:1;min-width:0">' + esc(hdr) + '</b></div>' +
      '<div style="margin:8px 0"><div style="font-size:16px"><b>' + esc(tr(r[2]) || '—') + '</b></div>' + (ST.lang === 'ru' && r[2] ? '<div class="small muted">' + esc(r[2]) + '</div>' : '') + '</div>' +
      '<div class="small">' + L('Ссылка на лист: ', 'Sheet reference: ') + '<b>' + esc(r[1]) + '</b>' + (led ? ' · 💡 ' + L('индикатор: ', 'LED: ') + (on ? L('горит', 'ON') : L('не горит', 'OFF')) : '') + '</div>';
    if (ds.length) h += '<div style="margin-top:8px"><div class="small muted">' + L('На этом листе в колонке:', 'In that sheet column:') + '</div>' + ds.map(function (v) { return '<div class="ci-li" data-sgd2="' + esc(v) + '"><span class="sg-led' + (act()[v] ? ' on' : '') + '"></span><span class="chip">' + esc(v) + '</span><span class="ci-ln">' + esc(devName(v)) + '</span><span class="ci-go">›</span></div>'; }).join('') + '</div>';
    else h += '<div class="small muted" style="margin-top:6px">' + L('Датчик/элемент в колонке листа не найден (питание, общий провод или ссылка на другую плату).', 'No device found in that sheet column (supply, common wire or a link to another board).') + '</div>';
    h += '<div class="row wrap" style="gap:6px;margin-top:10px">' + (ds.length ? '<button class="pri" data-sga="tog">' + (on ? L('↺ Вернуть в норму', '↺ Back to normal') : L('⚡ Сработал', '⚡ Triggered')) + '</button>' : '') +
      '<button data-sga="sheet">📄 ' + L('Лист ', 'Sheet ') + esc(r[1]) + '</button>' + (RC.Circ && ds.length ? '<button data-sga="circ">🧭 ' + L('Цепь', 'Trace') + '</button>' : '') + '</div></div>';
    var b = RC.modal(h);
    b.onclick = function (e) {
      var t = e.target.closest('[data-sgd2]'); if (t) { RC.closeModal(); devCard(t.getAttribute('data-sgd2')); return; }
      t = e.target.closest('[data-sga]'); if (!t) return; var a = t.getAttribute('data-sga'); RC.closeModal();
      if (a === 'tog') { if (on) toggle(null, false, ds.filter(function (v) { return act()[v]; })); else toggle(ds[0], true); RC.go('sig', true); }
      else if (a === 'sheet') openRef(r[1], ds[0]);
      else if (a === 'circ') RC.Circ.openDes(WP[ST.m] + ds[0], ST.m);
    };
  }
  function toggle(dv, v, all) { var a = act(); (all || [dv]).forEach(function (x) { if (v) a[x] = 1; else delete a[x]; }); if (v) RC.toast(L('⚡ Сработал ', '⚡ Triggered ') + dv + L(' — подсвечено на всех платах', ' — highlighted on all boards'), 2200); }
  G.toggle = function (m, dv, v) { ST.m = m; var a = act(); if (v) a[dv] = 1; else delete a[dv]; };
  function openRef(ref, hl) {
    var doc = RC.Where && RC.Where.api ? RC.Where.api.schemDoc(ST.m) : null;
    if (!doc) { RC.toast(L('Загрузите в «Файлы» электросхему ', 'Load schematic ') + MN[ST.m] + L(' — откроется лист ', ' into «Files» to open sheet ') + ref, 3500); return; }
    RC.getSearcher(doc.id).then(function (Sx) { var P = Sx && Sx.index && Sx.index.printedToPage || {}, k = String(ref).replace(/\.\d+$/, ''); var p = P[k] || P[k.replace(/\//, '+/')]; if (p) RC.openPage(doc.id, p, hl ? [hl.replace(/^\+[A-Z0-9]+-/, '-')] : []); else RC.toast(L('Лист ', 'Sheet ') + ref + L(' не найден в документе', ' not found'), 2500); });
  }
  function devCard(dv) {
    var x = ix(), L0 = x.dev[dv] || [], on = !!act()[dv], w = whereIt(dv), d = D();
    var h = '<div class="mel-menu"><div class="row" style="gap:8px;align-items:center"><span class="sg-led big' + (on ? ' on' : '') + '"></span><span class="chip" style="font-size:15px">' + esc(dv) + '</span><b style="flex:1;min-width:0">' + esc(devName(dv)) + '</b></div>' +
      (bomN(dv) ? '<div class="small muted" style="margin-top:4px">' + esc(bomN(dv)) + '</div>' : '') + (w ? '<div class="small" style="margin-top:4px">📍 ' + esc(w.zr || '') + (w.ar && w.ar !== w.zr ? ' · ' + esc(w.ar) : '') + '</div>' : '') +
      '<div style="margin-top:8px"><b>' + (on ? L('⚡ Сработал — сигнал виден здесь:', '⚡ Triggered — the signal shows up here:') : L('Куда приходит сигнал (' + L0.length + '):', 'Where the signal goes (' + L0.length + '):')) + '</b></div>' +
      L0.map(function (o, k) { var u = d.U[o.u], r = rowOf(o), led = o.o != null || hasLed(u, r[0], r[1]); return '<div class="ci-li" data-sgo="' + k + '">' + (led ? '<span class="sg-led' + (on ? ' on' : '') + '"></span>' : '<span class="sg-nol"></span>') + '<span class="ci-ln"><b>' + esc(u.d || ttl(u)) + '</b> · ' + (o.o != null ? L('гнездо ', 'port ') + r[0].slice(1) : (u.g[o.g][0] ? u.g[o.g][0] + ' · ' : '') + esc(r[0] || '')) + '<br><span class="small muted">' + esc(tr(r[2]) || '') + ' · ' + esc(u.s) + (led ? ' · 💡 ' + (on ? L('горит', 'ON') : L('не горит', 'OFF')) : '') + '</span></span><span class="ci-go">›</span></div>'; }).join('') +
      '<div class="small muted" style="margin-top:6px">' + L('Норма или срабатывание (замыкающий/размыкающий контакт) — условно: в имитации «сработал» = сигнал есть.', 'NO/NC logic is simplified: in the simulation «triggered» = signal present.') + '</div>' +
      (G.natBlock ? G.natBlock(dv) : '') + '<div class="row wrap" style="gap:6px;margin-top:10px"><button class="pri" data-sga="tog">' + (on ? L('↺ Вернуть в норму', '↺ Back to normal') : L('⚡ Сработал', '⚡ Triggered')) + '</button>' + (act()[dv] !== 2 ? '<button data-sga="flt">⚠ ' + L('Неисправность (обрыв)', 'Fault (open circuit)') + '</button>' : '') + (w ? '<button data-sga="where">📍 ' + L('Где что', 'Where') + '</button>' : '') + (w && w.mk && w.mk.length && RC.MapTab ? '<button data-sga="map">🗺 ' + L('Карта станка', 'Machine map') + '</button>' : '') + (RC.Circ ? '<button data-sga="circ">🧭 ' + L('Цепь', 'Trace') + '</button>' : '') + (RC.searchFor ? '<button data-sga="find">🔍 ' + L('В документах', 'In documents') + '</button>' : '') + '</div></div>';
    var b = RC.modal(h);
    b.onclick = function (e) {
      var tn = e.target.closest('[data-sgn]'); if (tn) { RC.closeModal(); G.openNatKey(ST.m, tn.getAttribute('data-sgn'), dv); return; }
      var t = e.target.closest('[data-sgo]'); if (t) { var o = L0[+t.getAttribute('data-sgo')]; RC.closeModal(); ST.u = null; ST.back = []; ST.hl = dv; ST.u = o.u; ST.view = d.U[o.u].k === 'term' ? 'sheet' : 'board'; RC.go('sig'); return; }
      t = e.target.closest('[data-sga]'); if (!t) return; var a = t.getAttribute('data-sga'); RC.closeModal();
      if (a === 'tog') { toggle(dv, !on); if (!on && G.natAfter && G.natAfter(dv)) return; RC.go('sig', true); devCard(dv); }
      else if (a === 'flt') { act()[dv] = 2; RC.toast(L('⚠ Неисправность ', '⚠ Fault ') + dv, 2000); if (G.natAfter && G.natAfter(dv)) return; RC.go('sig', true); devCard(dv); }
      else if (a === 'where') RC.Where.open(w.id);
      else if (a === 'map') RC.MapTab.show(w.id);
      else if (a === 'circ') RC.Circ.openDes(WP[ST.m] + dv, ST.m);
      else if (a === 'find') RC.searchFor(dv.replace(/^\+[A-Z0-9]+-/, ''));
    };
  }
  G.devCard = function (m, dv) { ST.m = m; devCard(dv); };
  G._ = { D: D, ix: ix, act: act, devsOf: devsOf, tr: tr, L: L, devName: devName, bomN: bomN, whereIt: whereIt, top: top, wireTop: wireTop, rowOf: rowOf, MN: MN, WP: WP, DOCN: DOCN, nrm: nrm };
  G.has = function (m, dv) { return !!(D(m) && ix(m).dev[dv]); };
  // открыть раздел и карточку элемента (из «Электрики», «Цепи», «Где что»)
  G.showDev = function (m, dv) { ST.m = m; ST.u = null; ST.nat = null; ST.tab = 'devs'; ST.q = dv; RC.go('sig'); setTimeout(function () { devCard(dv); }, 60); };

  function unitDoc(u) {
    var it = [];
    it.push({ k: 'info', h: L('Плата / модуль', 'Board / module'), md: false, text: ttl(u) + (ST.lang === 'ru' ? '\n' + u.t : '') + '\n' + MN[ST.m] + ' ' + DOCN[ST.m] + ' · ' + L('лист ', 'sheet ') + u.s + ' · ' + L('стр. ', 'p. ') + u.p + (u.d ? '\n' + u.d : '') + '\n' + ledNote(u) });
    if (u.o) it.push({ k: 'mach', h: L('Гнёзда коробки', 'Box ports'), md: false, text: u.o.map(function (p) { return L('гн. ', 'port ') + p[0] + ': ' + (tr(p[2]) || '—') + ' · ' + p[1] + (devsOf(p[1], p[2]).length ? ' · ' + devsOf(p[1], p[2]).join(', ') : '') + (isOn(p[1], p[2]) ? ' · ⚡' : ''); }).join('\n') });
    (u.g || []).forEach(function (gr) { it.push({ k: 'src', h: (gr[0] || L('Выводы', 'Pins')), md: false, text: gr[2].map(function (r) { return (r[0] || '—') + ' · ' + r[1] + ' · ' + (tr(r[2]) || '') + (devsOf(r[1], r[2]).length ? ' · ' + devsOf(r[1], r[2]).join(', ') : '') + (isOn(r[1], r[2]) ? ' · ⚡' : ''); }).join('\n') }); });
    var a = Object.keys(act()); if (a.length) it.push({ k: 'err', h: L('Сработавшие датчики (имитация)', 'Triggered sensors (simulation)'), md: false, text: a.join(', ') });
    return { title: ttl(u) + ' — ' + u.s, sub: '🔌 ' + L('Сигналы', 'Signals') + ' · ' + MN[ST.m], items: it, warn: L('По листу ', 'From sheet ') + u.s + L(' электросхемы. Элементы на выводах — по колонке листа по ссылке. Перевод — по словарю (условно).', ' of the schematic.'), stem: 'signaly-' + ST.m + '-' + u.s.replace(/[^\w]/g, '') };
  }
})(window);
