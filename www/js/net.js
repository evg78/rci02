/* 1.54.0 — «🌐 В сети»: сведения из открытых источников по станкам Van de Wiele (CRP, CRT, CRX82/83, RCi02, RCE2+) и их компонентам,
   переведённые на русский, со ссылками и датой проверки. Данные — www/js/data/net_data.js (tools/net_src.py). Поиск доступен ИИ-агенту (web_notes). ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, esc = RC.esc;
  var N = RC.Net = {};
  var ST = N.state = { q: '', m: '', sec: '', open: {}, pin: false, busy: {} };
  var S = RC.S;
  function pins() { return S.settings.netPin || (S.settings.netPin = {}); }
  N.pinned = function (id) { return !!pins()[id]; };
  var MN = { rci02: 'RCi02', crp92: 'CRP92', crx82: 'CRX82', crt83: 'CRT83', rce2s: 'RCE2+' };
  function D() { return RC.NETDATA || { e: [], sec: {}, src: {} }; }
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  function dt(d) { var p = String(d).split('-'); return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : d; }
  function rowsText(r) { return r ? r.map(function (x) { return x.join(' | '); }).join('\n') : ''; }
  function hay(e) { return norm(e.t + ' ' + e.b + ' ' + rowsText(e.r) + ' ' + e.k + ' ' + e.m.map(function (m) { return MN[m]; }).join(' ')); }
  N.search = function (q, n, exact) {
    var L = D().e, qq = norm(q).trim(); if (!qq) return L.slice();
    if (exact && RC.Exact) return L.filter(function (e) { return RC.Exact.test(e.t + ' \u2022 ' + e.b + ' \u2022 ' + rowsText(e.r) + ' \u2022 ' + e.k, q); }).slice(0, n || 999); // 1.68
    var tk = qq.split(/[^a-zа-я0-9+&.\/-]+/).filter(function (w) { return w.length >= 2; });
    return L.map(function (e) { var h = hay(e), sc = 0; tk.forEach(function (w) { if (h.indexOf(w) >= 0) sc += w.length > 3 ? 2 : 1; else if (w.length > 5 && h.indexOf(w.slice(0, w.length - 2)) >= 0) sc += 1; }); return { e: e, sc: sc }; })
      .filter(function (x) { return x.sc > 0; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, n || 99).map(function (x) { return x.e; });
  };
  // «app:…» — источник внутри программы: app:photo:<id записи> — ваши фото этого устройства; app:doc:<обозначение> — поиск по вашим документам
  N.srcUrl = function (s, e) { return s.u === 'app:photo' ? 'app:photo:' + e.id : s.u; };
  N.srcLabel = function (s) { return /^app:photo/.test(s.u) ? ' <span class="chip">📸 в программе</span>' : /^app:doc/.test(s.u) ? ' <span class="chip">📄 в ваших документах</span>' : ''; };
  function srcTxt(u) { return /^app:/.test(u) ? 'в программе «Электросхема RCi02»' : u; }
  N.openUrl = function (u) {
    var m = /^app:photo:(.+)$/.exec(u || '');
    if (m) { if (RC.Photos && RC.Photos.showDs) RC.Photos.showDs(m[1]); else RC.go('ph'); return; }
    m = /^app:doc:(.+)$/.exec(u || '');
    if (m) { RC.searchFor(m[1]); return; }
    if (RC.native && RC.native.openUrl && RC.native.openUrl(u)) return;
    try { navigator.clipboard.writeText(u); } catch (e) { }
    RC.toast('Ссылка скопирована: ' + u, 4000);
  };
  function table(r) {
    return '<div style="overflow-x:auto;margin-top:6px"><table class="net-t"><tr>' + r[0].map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>' +
      r.slice(1).map(function (row) { return '<tr>' + row.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
  }
  function card(e) {
    var open = !!ST.open[e.id], Sr = D().src, first = e.b.split('\n')[0];
    var h = '<div class="card net" data-n="' + esc(e.id) + '"><div class="row" style="align-items:flex-start;gap:8px"><div style="flex:1;min-width:0"><div style="overflow-wrap:anywhere"><b>' + esc(e.t) + '</b></div>' +
      '<div class="row wrap" style="gap:4px;margin-top:3px">' + e.m.map(function (m) { return '<span class="chip">' + esc(MN[m]) + '</span>'; }).join('') + (N.pinned(e.id) ? '<span class="chip ok">📥 внедрено</span>' : '') + (e.pdf ? '<span class="chip">PDF</span>' : '') + (e.c ? '<span class="chip warn">условно</span>' : '<span class="chip ok">источник: производитель / СМИ</span>') + '</div></div><span class="eb-arr">' + (open ? '▴' : '▾') + '</span></div>';
    if (!open) h += '<div class="small" style="margin-top:6px;overflow-wrap:anywhere">' + esc(first.length > 200 ? first.slice(0, 190) + '…' : first) + '</div><a class="small" data-a="more" style="cursor:pointer">▾ подробнее</a>';
    else {
      h += '<div class="small" style="margin-top:6px;white-space:pre-wrap;overflow-wrap:anywhere">' + esc(e.b) + '</div>' + (e.id === 'd-pt100' ? '<div class="row wrap" style="gap:6px;margin-top:8px;align-items:center"><span class="small"><b>Калькулятор:</b> измерено</span><input id="pt-r" type="number" inputmode="decimal" step="0.01" placeholder="Ом" style="width:90px"><select id="pt-t"><option value="100">Pt100</option><option value="1000">Pt1000</option></select><button class="small pri" data-na="pt">→ °C</button><span id="pt-o" class="small"></span></div>' : '') + (e.r ? table(e.r) : '') +
        '<div class="small" style="margin-top:8px"><b>Источники</b> (проверено ' + dt(D().chk) + '):' + e.s.map(function (k) { var s = Sr[k]; return '<div style="overflow-wrap:anywhere">• <a href="#" data-u="' + esc(N.srcUrl(s, e)) + '">' + esc(s.n) + '</a>' + N.srcLabel(s) + '</div>'; }).join('') + '</div>' +
        (e.c ? '<div class="small muted" style="margin-top:4px">«Условно»: источник неофициальный (объявления, сторонние продавцы, сторонние описания) или применимость к вашему станку не подтверждена — сверяйте с документацией и табличками.</div>' : '') +
        (RC.Photos ? RC.Photos.dsHtml(e.id) : '') + (e.p || e.w ? '<div class="small" style="margin-top:6px">' + (e.p ? '<div><b>Тип:</b> ' + esc(e.p) + '</div>' : '') + (e.w ? '<div><b>Где у вас:</b> ' + esc(e.w) + '</div>' : '') + '</div>' : '') +
        (e.mt || e.pdf ? '<div class="row wrap" style="gap:6px;margin-top:8px">' + (e.pdf ? '<button class="small pri" data-na="dl"' + (ST.busy[e.id] ? ' disabled' : '') + '>' + (ST.busy[e.id] ? '⏳ Скачиваю…' : '⬇ Скачать PDF на устройство') + '</button>' : '') + (e.mt ? (N.pinned(e.id) ? '<button class="small" data-na="unpin">✓ Внедрено — убрать</button>' : '<button class="small pri" data-na="pin">📥 Внедрить в программу</button>') : '') + '</div>' +
          (e.mt ? '<div class="small muted" style="margin-top:4px">«Внедрить» — выдержка появится в карточках этих устройств в «📍 Где что» (сейчас подходит позиций: ' + N.devCount(e) + ') и будет первой в ответах ИИ-чата.</div>' : '') : '') +
        '<div class="row wrap" style="gap:6px;margin-top:6px"><a class="small" data-a="more" style="cursor:pointer">▴ свернуть</a><span class="sp"></span>' + (RC.chatDraft ? '<button class="small" data-na="ai">💬 Спросить ИИ</button>' : '') + (RC.Share ? RC.Share.btn(function () { return N.doc([e]); }) : '') + '</div>';
    }
    return h + '</div>';
  }
  RC.tabs.net = function (view) {
    var Dd = D(), list = N.search(ST.q, 0, RC.Exact.on() && !!String(ST.q || '').trim()).filter(function (e) { return (!ST.pin || N.pinned(e.id)) && (!ST.m || e.m.indexOf(ST.m) >= 0 || !e.m.length) && (!ST.sec || e.sec === ST.sec); });
    var h = '<div class="card"><b>🌐 В сети: Van de Wiele</b><div class="small muted" style="margin-top:4px">Полезное из интернета по станкам CRP, CRT, CRX82, RCi02, RCE2+ и их компонентам — переведено на русский, у каждой записи ссылки на источник. Работает без интернета; ссылки открываются в браузере.</div>' +
      '<div class="row" style="margin-top:8px"><input type="search" id="nt-q" placeholder="Поиск: OC1, светодиод, X20, Самарканд, бёрдо…" value="' + esc(ST.q) + '" style="flex:1"><button class="pri" id="nt-go">Найти</button></div>' +
      '<div class="row wrap" style="gap:4px;margin-top:6px"><button class="small' + (!ST.m ? ' pri' : '') + '" data-nm="">Все станки</button>' + Object.keys(MN).map(function (k) { return '<button class="small' + (ST.m === k ? ' pri' : '') + '" data-nm="' + k + '">' + MN[k] + '</button>'; }).join('') + '</div>' +
      '<div class="row wrap" style="gap:4px;margin-top:4px"><button class="small' + (!ST.sec ? ' pri' : '') + '" data-ns="">Все разделы</button><button class="small' + (ST.pin ? ' pri' : '') + '" data-npin="1">📥 Внедрённые (' + Object.keys(pins()).length + ')</button>' + Object.keys(Dd.sec).map(function (k) { return '<button class="small' + (ST.sec === k ? ' pri' : '') + '" data-ns="' + k + '">' + esc(Dd.sec[k]) + '</button>'; }).join('') + '</div></div>';
    h += '<div class="row" style="margin:4px 2px;align-items:center;gap:6px"><span class="small muted" style="flex:1">Найдено: <b>' + list.length + '</b>' + (RC.Exact.on() && String(ST.q || '').trim() ? ' · 🎯 точное совпадение' : '') + '</span>' + (RC.Share && list.length ? RC.Share.btn(function () { return N.doc(list); }) : '') + '</div>';
    if (!list.length) h += '<div class="empty">Ничего не найдено.</div>';
    Object.keys(Dd.sec).forEach(function (k) { var l = list.filter(function (e) { return e.sec === k; }); if (l.length) h += '<div class="small muted" style="margin:10px 2px 4px"><b>' + esc(Dd.sec[k]) + '</b></div>' + l.map(card).join(''); });
    h += '<div class="small muted" style="margin:10px 2px">Записи «условно» — из неофициальных источников или без подтверждения для вашего станка. Коды и светодиоды компонентов — из документации их производителей (Lenze, B&R, Wieland); перед работой сверяйте модель по табличке.</div>';
    view.innerHTML = h;
    if (RC.Photos) RC.Photos.wire(view);
    var q = view.querySelector('#nt-q'), go = function () { ST.q = q.value; RC.go('net', true); };
    view.querySelector('#nt-go').onclick = go; q.onkeydown = function (ev) { if (ev.key === 'Enter') go(); };
    view.onclick = function (ev) {
      var t = ev.target.closest('[data-nm]'); if (t) { ST.m = t.getAttribute('data-nm'); RC.go('net', true); return; }
      t = ev.target.closest('[data-ns]'); if (t) { ST.sec = t.getAttribute('data-ns'); RC.go('net', true); return; }
      t = ev.target.closest('[data-npin]'); if (t) { ST.pin = !ST.pin; RC.go('net', true); return; }
      t = ev.target.closest('[data-u]'); if (t) { ev.preventDefault(); N.openUrl(t.getAttribute('data-u')); return; }
      var c = ev.target.closest('.net'); if (!c) return;
      var e = Dd.e.filter(function (x) { return x.id === c.getAttribute('data-n'); })[0];
      var na = ev.target.closest('[data-na]'), act = na && na.getAttribute('data-na');
      if (act === 'dl') { N.download(e); return; }
      if (act === 'pt') { var r0 = parseFloat(String(c.querySelector('#pt-r').value).replace(',', '.')), k = +c.querySelector('#pt-t').value, t = N.ptTemp(r0 * 100 / k); c.querySelector('#pt-o').textContent = isNaN(t) ? 'введите сопротивление' : (t < -200 || t > 850 ? 'вне диапазона — обрыв или КЗ?' : '≈ ' + t.toFixed(1) + ' °C'); return; }
      if (act === 'pin') { pins()[e.id] = Date.now(); RC.saveSettings(); RC.toast('Внедрено: выдержка появится в карточках устройств «Где что» (' + N.devCount(e) + ' поз.)', 3500); RC.go('net', true); return; }
      if (act === 'unpin') { delete pins()[e.id]; RC.saveSettings(); RC.toast('Убрано из программы', 2000); RC.go('net', true); return; }
      if (na) { RC.chatDraft('Из раздела «В сети»: «' + e.t + '».\n' + e.b + (e.r ? '\n' + rowsText(e.r) : '') + '\n\nКак это применить к нашему станку? Сверь с нашими документами и скажи, если не совпадает.'); return; }
      if (ev.target.closest('button, input, [data-share], a:not([data-a])')) return;
      ST.open[e.id] = !ST.open[e.id]; RC.go('net', true);
    };
  };
  N.doc = function (list) {
    var Sr = D().src;
    return { title: '🌐 В сети: Van de Wiele', sub: list.length + ' записей · проверено ' + dt(D().chk), meta: [], items: list.map(function (e) { return { k: e.c ? 'note' : 'info', h: e.t + (e.c ? ' (условно)' : ''), text: e.b + (e.r ? '\n\n' + rowsText(e.r) : '') + '\n\nИсточники:\n' + e.s.map(function (k) { return Sr[k].n + ' — ' + srcTxt(Sr[k].u); }).join('\n'), md: false }; }), warn: 'Сведения из открытых источников, переведены на русский. «Условно» — неофициальные источники; сверяйте с документацией станка.', stem: 'В сети Van de Wiele' };
  };
  // ---------- «Внедрить»: привязка выдержки к позициям «Где что» ----------
  function rx(e) { try { return e.mt ? new RegExp(e.mt, 'i') : null; } catch (x) { return null; } }
  function itemText(it) { return (it.d || []).join(' ') + ' ' + (it.n || ''); }
  function machOf(it) { return it.s || 'rci02'; }
  N.matches = function (e, it) { var r = rx(e); return !!r && r.test(itemText(it)) && (!e.m.length || e.m.indexOf(machOf(it)) >= 0); };
  N.devCount = function (e) { var L = (RC.LOC && RC.LOC.items) || []; return L.filter(function (it) { return N.matches(e, it); }).length; };
  N.forDevice = function (it) { return D().e.filter(function (e) { return N.pinned(e.id) && N.matches(e, it); }); };
  N.devHtml = function (it) {
    var L = N.forDevice(it); if (!L.length) return '';
    return '<div class="card"><b>📘 Даташит (внедрено из «В сети»)</b>' + L.map(function (e) {
      return '<details style="margin-top:6px"><summary><b>' + esc(e.t) + '</b>' + (e.c ? ' <span class="chip warn">условно</span>' : '') + '</summary><div class="small" style="white-space:pre-wrap;overflow-wrap:anywhere;margin-top:4px">' + esc(e.b) + '</div>' + (e.r ? table(e.r) : '') +
        '<div class="small" style="margin-top:4px">' + e.s.map(function (k) { var s0 = D().src[k]; return '<div>• <a href="#" data-netu="' + esc(N.srcUrl(s0, e)) + '">' + esc(s0.n) + '</a>' + N.srcLabel(s0) + '</div>'; }).join('') + '</div><button class="small" data-netopen="' + esc(e.id) + '" style="margin-top:4px">🌐 Открыть в «В сети»</button></details>';
    }).join('') + '</div>';
  };
  N.wireDev = function (view) {
    [].forEach.call(view.querySelectorAll('[data-netu]'), function (a) { a.onclick = function (ev) { ev.preventDefault(); N.openUrl(a.getAttribute('data-netu')); }; });
    [].forEach.call(view.querySelectorAll('[data-netopen]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-netopen'); ST.q = ''; ST.m = ''; ST.sec = ''; ST.pin = false; ST.open = {}; ST.open[id] = true; RC.go('net'); setTimeout(function () { var c = document.querySelector('.net[data-n="' + id + '"]'); if (c) c.scrollIntoView({ block: 'start' }); }, 50); }; });
  };
  // ---------- «Скачать PDF на устройство» ----------
  function fname(e) { var u = e.pdf.split('?')[0].split('/').pop() || (e.id + '.pdf'); try { u = decodeURIComponent(u); } catch (x) { } if (!/\.pdf$/i.test(u)) u += '.pdf'; return u.replace(/[\\/:*?"<>|]+/g, '_'); }
  N.download = function (e) {
    var nat = RC.native, host = '';
    try { host = new URL(e.pdf).host; } catch (x) { }
    if (!nat || !nat.http || !nat.saveFile || !nat.hostAllowed) { N.openUrl(e.pdf); return Promise.resolve(); }
    ST.busy[e.id] = 1; RC.go('net', true);
    var ok = nat.hostAllowed(host) ? Promise.resolve() : RC.confirm('Скачать даташит', 'Скачать PDF с сайта ' + host + '? Программа обращается только к подтверждённым адресам — подтвердите его в следующем окне.', 'Скачать').then(function (y) { if (!y) throw new Error('cancel'); return nat.allowHost(host); });
    return ok.then(function () {
      return nat.http({ method: 'GET', url: e.pdf, headers: { 'User-Agent': 'Mozilla/5.0 (Android) RCi02-Assistant' }, b64: true, timeout: 120000 }).promise;
    }).then(function (r) {
      if (!r || r.status !== 200 || !/^JVBER/.test(String(r.body || '').slice(0, 8))) throw new Error(r && r.error ? r.error : 'сайт вернул не PDF (код ' + (r && r.status) + ')');
      return nat.saveFile(fname(e), 'application/pdf', r.body);
    }).then(function (w) {
      delete ST.busy[e.id]; if (S.tab === 'net') RC.go('net', true);
      var b = RC.modal('<h3 style="margin:0 0 8px">⬇ Даташит скачан</h3><p class="small">Файл «' + esc(fname(e)) + '» сохранён' + (w && w.where ? ': ' + esc(w.where) : ' в «Документы/RCi02»') + '.</p><p class="small">Чтобы искать по нему в программе и открывать страницы из ИИ-чата, добавьте его в «Файлы».</p><div class="row wrap" style="gap:6px;margin-top:8px"><button class="pri" id="nd-add">📎 Добавить в «Файлы»</button>' + (e.mt && !N.pinned(e.id) ? '<button id="nd-pin">📥 Внедрить выдержку</button>' : '') + '<span class="sp"></span><button id="nd-no">Закрыть</button></div>');
      b.querySelector('#nd-no').onclick = RC.closeModal;
      b.querySelector('#nd-add').onclick = function () { RC.closeModal(); RC.addFiles(); };
      var pb = b.querySelector('#nd-pin'); if (pb) pb.onclick = function () { pins()[e.id] = Date.now(); RC.saveSettings(); RC.closeModal(); RC.toast('Внедрено', 2000); if (S.tab === 'net') RC.go('net', true); };
    }).catch(function (err) {
      delete ST.busy[e.id]; if (S.tab === 'net') RC.go('net', true);
      if (err && err.message === 'cancel') return;
      RC.toast('Не удалось скачать в программе (' + (err && err.message || err) + '). Открываю ссылку в браузере — скачайте оттуда.', 5000);
      N.openUrl(e.pdf);
    });
  };
  // блок «Найдено в «В сети»» для других разделов (коды ошибок приводов и т. п.): только компоненты, где запрос встречается в таблице как код
  // Pt100: сопротивление (Ом, для R0 = 100) → температура по МЭК 60751
  N.ptTemp = function (r) {
    if (!(r > 0)) return NaN;
    var A = 3.9083e-3, B = -5.775e-7, C = -4.183e-12, t = (-A + Math.sqrt(A * A - 4 * B * (1 - r / 100))) / (2 * B);
    if (r < 100) { for (var i = 0; i < 30; i++) { var f = 100 * (1 + A * t + B * t * t + C * (t - 100) * t * t * t) - r, d = 100 * (A + 2 * B * t + C * (4 * t * t * t - 300 * t * t)); t -= f / d; } }
    return t;
  };
  N.hitsHtml = function (q) {
    if (!q || q.length < 2) return '';
    var qq = norm(q), L = D().e.filter(function (e) { return e.sec === 'comp' && e.r && e.r.slice(1).some(function (row) { return norm(row[0]).split(/[\s\/,]+/).indexOf(qq) >= 0 || norm(row[0]) === qq; }); });
    if (!L.length) return '';
    return '<div class="card" style="border-left:4px solid var(--acc,#4a90e2)"><b>🌐 Код «' + esc(q) + '» есть в разделе «В сети»</b>' + L.map(function (e) {
      var row = e.r.slice(1).filter(function (row) { return norm(row[0]).split(/[\s\/,]+/).indexOf(qq) >= 0 || norm(row[0]) === qq; })[0];
      return '<div class="small" style="margin-top:6px;overflow-wrap:anywhere"><b>' + esc(e.t) + '</b>' + (e.c ? ' <span class="chip warn">условно</span>' : '') + '<br>' + esc(row.slice(1).join(' — ')) + '</div><button class="small" data-netopen="' + esc(e.id) + '" style="margin-top:4px">🌐 Открыть</button>';
    }).join('') + '</div>';
  };
  N.kb = function (q) {
    var L = N.search(q, 6).sort(function (a, b) { return (N.pinned(b.id) ? 1 : 0) - (N.pinned(a.id) ? 1 : 0); }).slice(0, 4), Sr = D().src; if (!L.length) return 'В разделе «В сети» ничего не найдено по запросу «' + q + '».';
    return L.map(function (e) { return '• ' + e.t + (e.c ? ' [условно]' : '') + ': ' + e.b.replace(/\n/g, ' ') + (e.r ? ' Таблица: ' + e.r.map(function (x) { return x.join(' / '); }).join('; ') : '') + ' (источник: ' + e.s.map(function (k) { return Sr[k].n + ' ' + srcTxt(Sr[k].u); }).join('; ') + ')'; }).join('\n');
  };
})(window);
