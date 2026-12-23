/* Вкладка «Где что»: справочник расположения элементов станка.
   Данные — js/data/loc_data.js (RC.LOC): электрика RCi02 (спецификация и листы обзора схемы, гл. 01), механика (руководства RCE2+/RCi/обслуживание), кабельный журнал.
   Всё работает офлайн; чертежи — картинки листов схемы в assets (img/loc). Метки на чертежах — по координатам обозначений на листе. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc, D = RC.LOC;
  var W = RC.Where = {};
  var ST = W.state = { q: '', f: '', area: '', more: 60, sel: null, src: null, srcOpen: false };
  var IDX = null;

  function nrm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  var KIND_ORDER = ['sensor', 'btn', 'valve', 'motor', 'brake', 'temp', 'breaker', 'relay', 'board', 'lamp', 'supply', 'conn', 'other'];
  var FILTERS = [['', 'Всё'], ['dev', '🖧 Устройства контроллера'], ['sensor', '🧲 Датчики/концевики'], ['btn', '🔘 Кнопки'], ['valve', '💧 Клапаны'], ['motor', '⚙️ Двигатели'], ['brake', '🛑 Тормоза/муфты'], ['breaker', '🔌 Автоматы'], ['relay', '🔁 Реле'], ['board', '🧩 Платы/модули'], ['lamp', '💡 Лампы'], ['supply', '🔋 Питание'], ['temp', '🌡 Температура'], ['conn', '🔗 Разъёмы/клеммы'], ['mech', '🛠 Механика'], ['term', '🖥 Терминал'], ['cable', '🧵 Кабели']];
  var QUICK = ['концевик', 'датчик утка', 'клапан', 'ножницы', 'нож', 'тормоз', 'автомат', 'плата', 'реле', 'аварийный', 'смазка', 'масло', 'навой', 'жаккард', 'охлаждение', 'S254'];

  function build() {
    if (IDX) return IDX;
    var zn = D.zones, kn = D.kinds, byId = {}, DM = RC.DEVMSG;
    if (DM && !D.dmOk) {
      D.dmOk = true;
      var at = D.sources.map(function (x) { return x[0]; }).indexOf('crt83') + 1;
      DM.sources.forEach(function (x, i) { D.sources.splice(at + i, 0, x); });
      D.mech = D.mech.concat(DM.mech);
      if (ST.src) DM.sources.forEach(function (x) { if (ST.src[x[0]] === undefined) ST.src[x[0]] = true; });
    }
    D.views.forEach(function (v) { v.id = String(v.id); v.s = v.s || 'rci02'; });
    function sv(m) { m.v = String(m.v); }
    var items = D.items.map(function (it) {
      var zone = it.z, zr = it.zr || zn[zone] || zone;
      it.s = it.s || 'rci02'; (it.mk || []).forEach(sv);
      it.zr = zr; it.kr = kn[it.k] || '';
      it.i = it.i || it.id.split('-').slice(1).join('-');
      it.low = nrm([it.id, it.i, it.n, it.en || '', (it.d || []).join(' '), (it.a || []).join(' '), zr, it.ar, it.kr, srcShort(it.s)].join(' '));
      it.nl = nrm(it.n);
      byId[it.id] = it;
      return it;
    });
    var mech = D.mech.map(function (m) {
      m.low = nrm([m.n, m.w, m.f, m.t, m.m, m.s].join(' ')); m.nl = nrm(m.n + ' ' + m.t);
      var gr = (D.mgroups.filter(function (x) { return x[0] === m.g; })[0] || [])[1] || ''; m.gr = gr;
      return m;
    });
    var term = (D.term || []).map(function (t) { t.low = nrm([t.n, t.w, t.f, t.t, t.s].join(' ')); t.nl = nrm(t.n + ' ' + t.t); return t; });
    if (D.cabs) Object.keys(D.cabs).forEach(function (k) { (D.cabs[k].mk || []).forEach(sv); });
    var cab = D.cables.map(function (c, i) { return { i: i, c: c, s: c[7] || 'rci02', low: nrm(c.join(' ') + ' ' + srcShort(c[7] || 'rci02')) }; });
    var dev = DM ? DM.cards.map(function (c) {
      var evs = c.ev.map(function (i) { return DM.ev[i]; });
      var grp = (DM.groups.filter(function (g) { return g[0] === c.g; })[0] || [0, ''])[1];
      c.gr = grp; c.devIds = c.devs.map(function (d) { return d[0]; });
      c.low = nrm([c.n, c.devIds.join(' '), grp, c.k, 'контроллер устройство событие mlc', evs.map(function (e) { return e[2] + ' ' + e[1].replace(/\./g, ' '); }).join(' ')].join(' '));
      c.nl = nrm(c.n + ' ' + c.devIds.join(' ') + ' ' + c.k);
      c.evl = evs.map(function (e) { return nrm(e[2] + ' ' + e[1].replace(/\./g, ' ')); });
      return c;
    }) : [];
    var devById = {}; dev.forEach(function (c) { devById[c.id] = c; });
    IDX = { items: items, mech: mech, cab: cab, term: term, byId: byId, dev: dev, devById: devById };
    return IDX;
  }
  W.count = function () { var x = build(); return { items: x.items.length, mech: x.mech.length, cab: x.cab.length, term: x.term.length, views: D.views.length, dev: x.dev.length }; };
  function srcSet() { if (!ST.src) { ST.src = {}; D.sources.forEach(function (x) { ST.src[x[0]] = true; }); } return ST.src; }
  function srcOn(keys) { var s = srcSet(); for (var i = 0; i < keys.length; i++) if (s[keys[i]]) return true; return false; }
  function srcCount(key) { var x = build(); return key === 'hmi' ? x.term.length : key === 'mlc' ? x.dev.length : x.items.filter(function (i) { return i.s === key; }).length + x.cab.filter(function (c) { return c.s === key; }).length + x.mech.filter(function (m) { return m.k.indexOf(key) >= 0; }).length; }
  function schemSummary() { var n = 0, r = 0, m = Object.keys(S.settings.schemMap || {}).length; Object.keys(SCH).forEach(function (k) { if (schemDoc(k, 'en') || schemDoc(k, 'ru')) n++; if (schemDoc(k, 'ru')) r++; }); return 'найдено ' + n + ' из ' + Object.keys(SCH).length + ', переводов ' + r + (m ? ', вручную ' + m : ''); }
  function srcShort(k) { return ((D.sources.filter(function (x) { return x[0] === k; })[0] || [k, k])[1] || '').split(' — ')[0]; }
  function srcFull(k) { return (D.sources.filter(function (x) { return x[0] === k; })[0] || [k, k])[1]; }
  var ELEC = ['rci02', 'crx82', 'crp92', 'rce2s', 'crt83'];
  function srcAll() { var s = srcSet(); return D.sources.every(function (x) { return s[x[0]]; }); }
  function srcNames(keys) { return keys.map(srcShort).join(', '); }

  function tokens(q) { return nrm(q).replace(/[«»"]/g, ' ').split(/\s+/).filter(Boolean); }
  function stem(w) { return w.length > 5 ? w.slice(0, w.length - 2) : (w.length > 4 ? w.slice(0, w.length - 1) : w); }
  var EXQ = null; // 1.68: точное совпадение — запрос целиком
  function matchScore(low, nl, idl, toks) {
    if (EXQ) return idl && RC.Exact.test(idl, EXQ) ? 100 : RC.Exact.test(nl, EXQ) ? 6 : RC.Exact.test(low, EXQ) ? 2 : 0;
    var sc = 0;
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i].replace(/^[+\-]+/, ''), st = stem(t);
      if (!t) continue;
      if (idl && (idl === t)) sc += 100;
      else if (idl && idl.indexOf(t) === 0 && /\d/.test(t)) sc += 25;
      else if (nl.indexOf(st) >= 0) sc += 6;
      else if (low.indexOf(st) >= 0) sc += 2;
      else return 0;
    }
    return sc || 0;
  }
  function search(noExact) {
    var x = build(), toks = tokens(ST.q), f = ST.f, res = [];
    EXQ = !noExact && RC.Exact.on() && toks.length ? RC.Exact.clean(ST.q) : null;
    if (!toks.length && !f && !ST.area) return null;
    var onI = srcOn(ELEC), wantI = onI && f !== 'mech' && f !== 'cable' && f !== 'term' && f !== 'dev', wantD = srcOn(['mlc']) && (!f || f === 'dev') && !ST.area, wantM = (!f || f === 'mech'), wantC = onI && (f === 'cable' || (!f && toks.length > 0)), wantT = srcOn(['hmi']) && (f === 'term' || (!f && toks.length > 0));
    if (wantI) x.items.forEach(function (it) {
      if (f && it.k !== f) return;
      if (!srcOn([it.s])) return;
      if (ST.area && it.ar !== ST.area) return;
      var sc = toks.length ? matchScore(it.low, it.nl, nrm(it.i), toks) : 1;
      if (!sc) return;
      if (it.mk) sc += 1;
      if (it.k === 'conn') sc -= 0.5;
      res.push({ t: 'e', e: it, s: sc });
    });
    if (wantD) x.dev.forEach(function (c) {
      var sc = toks.length ? matchScore(c.low, c.nl, nrm(c.devIds[0] || ''), toks) : 1;
      if (sc) res.push({ t: 'd', e: c, s: sc + 2 });
    });
    if (wantM && !ST.area) x.mech.forEach(function (m) {
      if (!srcOn(m.k)) return;
      var sc = toks.length ? matchScore(m.low, m.nl, '', toks) : 3;
      if (sc) res.push({ t: 'm', e: m, s: sc + 4 });
    });
    if (wantT && !ST.area) x.term.forEach(function (t) {
      var sc = toks.length ? matchScore(t.low, t.nl, '', toks) : 1;
      if (sc) res.push({ t: 't', e: t, s: sc + 1 });
    });
    if (wantC && !ST.area) x.cab.forEach(function (c) {
      if (!srcOn([c.s])) return;
      var sc = toks.length ? matchScore(c.low, nrm(c.c[0] + ' ' + c.c[1]), nrm(c.c[0]), toks) : 1;
      if (sc) res.push({ t: 'c', e: c, s: sc - 1 });
    });
    return res.sort(function (a, b) { return b.s - a.s || String(a.e.id || '').localeCompare(String(b.e.id || '')); });
  }

  /* ---------- схемный документ пользователя ---------- */
  var SCH = { rci02: [/rci0?2|97-?451736|1_8_ст/i, 265], crx82: [/crx ?82|97-?449053/i, 213], crp92: [/crp ?92|crp.*92|97-?450134/i, 220], rce2s: [/rce2|97-?454245/i, 352], crt83: [/crt|3_6_11_12|97-?034/i, 132], mjc: [/mjc/i, 26] };
  var NOTSCH = /руковод|manual|hmi|operator|оператор|инструкц|механик/i;
  // 1.60.0: перевод узнаём и по «_RU_» / « RU » / «рус» в имени файла (напр. «CRT_Электросхемы…_RU_восстановленный.pdf»)
  function isRu(d) {
    if (!d) return false;
    var M = (S.settings && S.settings.schemMap) || {}; // 1.62.0: файл, выбранный вручную как «русская версия»
    for (var k in M) if (M[k] && M[k].ru === d.id) return true;
    for (var k2 in M) if (M[k2] && M[k2].en === d.id) return false;
    var n = d.name || ''; return /\((ru|рус)\)/i.test(n) || /(^|[\s_\-.(])(RU|рус[а-яё]*)([\s_\-.)]|$)/.test(n);
  }
  // 1.60.0: страницы перевода идут в другом порядке, чем в оригинале: оригинал → перевод (сопоставлено по изображениям листов)
  var RUMAP = { crt83: [1, 43, 38, 39, 40, 41, 42, 44, 45, 46, 47, 48, 49, 50, 51, 53, 54, 55, 56, 57, 58, 61, 68, 59, 69, 70, 63, 60, 62, 64, 65, 66, 67, 71, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 72, 74, 73, 75, 76, 78, 77, 79, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 52, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37] };
  function ruPage(src, d, p) { var m = RUMAP[src]; return m && d && isRu(d) && (d.pages || m.length) === m.length && m[p - 1] ? m[p - 1] : p; }
  // PDF схемы станка из «Файлов»; lang: 'ru' — сначала перевод «(RU)», 'en' — только оригинал, иначе — оригинал, затем перевод
  function schemDoc(src, lang) {
    src = src || 'rci02';
    var r = SCH[src]; if (!r) return null;
    var ds = (S.docs || []).filter(function (d) { return d.status === 'ready' && d.kind !== 'image' && !NOTSCH.test(d.name || ''); });
    var c = ds.filter(function (d) { return r[0].test(d.name || ''); });
    if (!c.length) c = ds.filter(function (d) { return Math.abs((d.pages || 0) - r[1]) <= 1 && !/mjc|жаккард/i.test(d.name || ''); });
    if (src === 'rci02' && !c.length) c = ds.filter(function (d) { return /электросхем|схема/i.test(d.name || '') && d.pages >= 240 && d.pages <= 300 && !/crx|crp|rce|crt|mjc|жаккард/i.test(d.name || ''); });
    var ru = c.filter(isRu), en = c.filter(function (d) { return !isRu(d); });
    // 1.62.0: документы, выбранные вручную в «📂 Документы схем», — первыми (любой файл из базы, в т. ч. временный)
    var mp = mapOf(src), mEn = mp.en && RC.getDoc(mp.en), mRu = mp.ru && RC.getDoc(mp.ru);
    if (mEn) en = [mEn].concat(en.filter(function (d) { return d.id !== mEn.id; }));
    if (mRu) ru = [mRu].concat(ru.filter(function (d) { return d.id !== mRu.id; }));
    if (mp.en === '-') en = []; if (mp.ru === '-') ru = [];
    if (lang === 'ru') return ru[0] || null;
    if (lang === 'en') return en[0] || null;
    return mp.first === 'ru' ? (ru[0] || en[0] || null) : (en[0] || ru[0] || null);
  }
  function mapOf(src) { var M = S.settings.schemMap || {}; return M[src] || {}; }
  // автоматический выбор (без ручных назначений) — для подписи «Авто: …»
  function autoDoc(src, lang) { var M = S.settings.schemMap, keep = M; S.settings.schemMap = {}; try { return schemDoc(src, lang); } finally { S.settings.schemMap = keep; } }
  var SCHN = { rci02: 'RCi02 (97-451736)', crx82: 'CRX82 (97-449053)', crp92: 'CRP92 (97-450134)', rce2s: 'RCE2+ (97-454245)', crt83: 'CRT83 (станки 3, 6, 11, 12)', mjc: 'Жаккард MJC' };
  // 1.62.0: «📂 Документы схем» — какой файл из базы программы считать оригиналом и русской версией схемы каждого станка
  function docsDialog(view) {
    var all = (S.docs || []).filter(function (d) { return d.kind !== 'image'; });
    function opt(sel, auto, d) { return '<option value="' + d.id + '"' + (sel === d.id ? ' selected' : '') + '>' + esc(d.name) + (d.pages ? ' · ' + d.pages + ' стр.' : '') + (d.temp ? ' · ⏳' : '') + (d.status !== 'ready' ? ' · ' + (d.status === 'error' ? 'ошибка' : 'обрабатывается') : '') + '</option>'; }
    function row(src) {
      var mp = mapOf(src), aEn = autoDoc(src, 'en'), aRu = autoDoc(src, 'ru');
      function sel(kind, a) {
        var v = mp[kind] || '';
        return '<select data-src="' + src + '" data-k="' + kind + '" style="width:100%"><option value=""' + (!v ? ' selected' : '') + '>Авто: ' + esc(a ? a.name : 'не найдено') + '</option><option value="-"' + (v === '-' ? ' selected' : '') + '>— не использовать</option>' + all.map(function (d) { return opt(v, a, d); }).join('') + '</select>';
      }
      return '<div class="card" style="padding:8px;margin:0 0 8px"><b>' + esc(SCHN[src] || src) + '</b>' +
        '<label class="small" style="display:block;margin-top:4px">Оригинал схемы</label>' + sel('en', aEn) +
        '<label class="small" style="display:block;margin-top:4px">🇷🇺 Русская версия (перевод)</label>' + sel('ru', aRu) +
        '<label class="small" style="display:block;margin-top:4px">Открывать первым</label><select data-src="' + src + '" data-k="first" style="width:100%"><option value=""' + (!mp.first ? ' selected' : '') + '>Авто' + (src === 'crt83' ? ' (перевод — у CRT83 оригинал скан)' : ' (оригинал)') + '</option><option value="ru"' + (mp.first === 'ru' ? ' selected' : '') + '>🇷🇺 Русскую версию</option><option value="en"' + (mp.first === 'en' ? ' selected' : '') + '>Оригинал</option></select></div>';
    }
    var b = RC.modal('<h3 style="margin:0 0 6px">📂 Документы схем для «Где что»</h3>' +
      '<div class="small muted" style="margin-bottom:8px">По умолчанию программа сама находит схемы по имени файла и числу страниц, перевод — по «(RU)» в имени. Здесь можно назначить любой документ из базы программы (' + all.length + ' PDF) оригиналом или русской версией схемы станка — например, свой перевод с другим именем. Назначения действуют в «Где что», «🗺 Карте станка», «Сигналах» и при открытии листов. Внимание: страницы перевода должны идти в том же порядке, что и в оригинале (для CRT83 порядок перевода программе известен).</div>' +
      '<div class="row wrap" style="gap:6px;margin-bottom:8px">' + RC.DocAdd.btn('wd-add', '➕ Добавить файлы / папку') + '<button class="small" id="wd-rst">↺ Всё автоматически</button></div>' +
      '<div style="max-height:58vh;overflow:auto">' + Object.keys(SCH).map(row).join('') + '</div>' +
      '<div class="row" style="margin-top:8px"><span class="sp"></span><button class="pri" id="wd-ok">Готово</button></div>');
    [].forEach.call(b.querySelectorAll('select[data-src]'), function (x) {
      x.onchange = function () {
        var src = x.getAttribute('data-src'), k = x.getAttribute('data-k'), M = S.settings.schemMap = S.settings.schemMap || {}, mp = M[src] = M[src] || {};
        if (x.value) mp[k] = x.value; else delete mp[k];
        if (k !== 'first' && x.value && x.value !== '-') { var o = k === 'en' ? 'ru' : 'en'; if (mp[o] === x.value) delete mp[o]; } // один файл не может быть и оригиналом, и переводом
        if (!Object.keys(mp).length) delete M[src];
        RC.saveSettings(); docsDialog(view);
      };
    });
    RC.DocAdd.wire(b, 'wd-add', { title: 'схемы для «Где что»', hint: 'После добавления назначьте файл оригиналом или русской версией нужного станка в этом окне.', onAdded: function () { setTimeout(function () { docsDialog(view); }, 300); } });
    b.querySelector('#wd-rst').onclick = function () { S.settings.schemMap = {}; RC.saveSettings(); RC.toast('Схемы выбираются автоматически', 2000); docsDialog(view); };
    b.querySelector('#wd-ok').onclick = function () { RC.closeModal(); if (view && S.tab === 'where') RC.tabs.where(view); };
  }
  W.openPdf = function (page, ref, src, hl, lang) { openPdf(page, ref, src, hl, lang); }; // 1.71.0: для «Атласа»
  W.schemDoc = function (src, lang) { return schemDoc(src, lang); };
  W.docsDialog = function () { docsDialog(document.getElementById('view')); };
  function viewOf(id) { id = String(id); for (var i = 0; i < D.views.length; i++) if (String(D.views[i].id) === id) return D.views[i]; return null; }
  function viewsOfItem(it) { var s = {}, o = []; (it.mk || []).forEach(function (m) { if (!s[m.v]) { s[m.v] = 1; o.push(m.v); } }); return o; }

  /* ---------- главный экран ---------- */
  RC.tabs.where = function (view) {
    if (!D) { view.innerHTML = '<div class="empty"><div class="big">📍</div><h3>Нет данных</h3></div>'; return; }
    if (ST.mt && RC.Mtrack) return RC.Mtrack.draw(view);
    if (ST.sel) return drawDetail(view);
    var c = W.count(), res = search(), h = '';
    h += '<div class="card"><b>Где что на станке</b><div class="small muted" style="margin-top:4px">Электрика по схемам RCi02, CRX82, CRP92, RCE2+ и CRT83: ' + c.items + ' позиций (датчики, концевики, клапаны, двигатели, автоматы, платы…), механика RCi / RCE2+ / CRX-серии / жаккарда MJC и настройки вашего станка (Settings.xml): ' + c.mech + ' записей, устройства контроллера MLC: ' + c.dev + ' карточек (194 устройства, события с переводом), терминал CRP/CRX: ' + c.term + ' экранов и форм, кабельный журнал: ' + c.cab + ', чертежей расположения: ' + c.views + '. Работает без интернета и без документов.</div>' +
      '<div class="row" style="margin-top:8px"><input type="search" id="w-q" placeholder="Что найти: S254, концевик, клапан ножниц, плата, нож…" value="' + esc(ST.q) + '" style="flex:1"><button class="pri" id="w-go">Найти</button></div>' +
      srcBlock() +
      '<div class="row wrap" style="margin-top:6px;gap:6px">' + FILTERS.map(function (x) { return '<button class="chipbtn' + (ST.f === x[0] ? ' on' : '') + '" data-f="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:6px;gap:6px"><select id="w-area" style="flex:1"><option value="">Любая зона / шкаф</option>' + areas().map(function (a) { return '<option value="' + esc(a) + '"' + (ST.area === a ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select>' + ((ST.q || ST.f || ST.area) ? '<button id="w-clr">Сбросить</button>' : '') + '</div></div>';
    if (!res) {
      if (srcOn(ELEC)) h += '<div class="row wrap" style="gap:8px;margin-bottom:10px">' + (srcOn(['rci02']) ? '<button class="pri" id="w-map" style="flex:1 1 45%">🗺 Карта станка RCi02</button>' : '') + '<button id="w-cabs" style="flex:1 1 45%">🏗 Шкафы и чертежи</button><button id="w-docs" style="flex:1 1 100%">📂 Документы схем: ' + schemSummary() + '</button></div>';
      h += (RC.Mtrack ? RC.Mtrack.banner() : '') + '<div class="row wrap" style="gap:8px;margin-bottom:10px"><button id="w-mt" style="flex:1 1 45%">🛠 Учёт ТО (8 интервалов)</button></div>';
      h += '<div class="card"><div class="small"><b>Быстрый поиск</b></div><div class="row wrap" style="gap:6px;margin-top:6px">' + QUICK.map(function (q) { return '<button class="chipbtn" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div></div>';
      h += note();
    } else {
      h += '<div class="small muted" style="margin:4px 2px">Найдено: <b>' + res.length + '</b>' + (EXQ ? ' · 🎯 точное совпадение «' + esc(EXQ) + '»' : '') + (res.length ? '' : ' — попробуйте другое слово (по-русски или обозначение вроде S254, Y4, M1)' + (srcAll() ? '.' : ' или включите больше источников в «Где искать».')) + '</div>';
      if (RC.Atlas && ST.q) h += RC.Atlas.blockHtml(ST.q);
      res.slice(0, ST.more).forEach(function (r) { h += card(r); });
      if (res.length > ST.more) h += '<div class="row" style="margin:8px 0"><button id="w-more" style="flex:1">Показать ещё (' + (res.length - ST.more) + ')</button></div>';
      h += note();
    }
    view.innerHTML = h;
    function go() { ST.q = $('#w-q', view).value; ST.more = 60; RC.go('where'); }
    $('#w-go', view).onclick = go; $('#w-q', view).onkeydown = function (e) { if (e.key === 'Enter') go(); };
    $('#w-area', view).onchange = function () { ST.q = $('#w-q', view).value; ST.area = this.value; ST.more = 60; RC.go('where'); };
    var cl = $('#w-clr', view); if (cl) cl.onclick = function () { ST.q = ''; ST.f = ''; ST.area = ''; ST.more = 60; RC.go('where'); };
    var mo = $('#w-more', view); if (mo) mo.onclick = function () { ST.more += 60; RC.go('where', true); };
    var so = $('#w-so', view); if (so) so.onclick = function () { ST.q = $('#w-q', view).value; ST.srcOpen = !ST.srcOpen; RC.go('where', true); };
    var sa = $('#w-sall', view); if (sa) sa.onclick = function () { ST.q = $('#w-q', view).value; ST.src = null; srcSet(); ST.more = 60; RC.go('where', true); };
    var sn = $('#w-snone', view); if (sn) sn.onclick = function () { ST.q = $('#w-q', view).value; ST.src = {}; ST.src[D.sources[0][0]] = true; ST.more = 60; RC.toast('Оставлен один источник — отметьте нужные', 2200); RC.go('where', true); };
    [].forEach.call(view.querySelectorAll('[data-s]'), function (b) { b.onclick = function () {
      ST.q = $('#w-q', view).value; var k = b.getAttribute('data-s'), set = srcSet(), on = Object.keys(set).filter(function (x) { return set[x]; });
      if (set[k] && on.length === 1) { RC.toast('Должен остаться хотя бы один источник', 2200); return; }
      set[k] = !set[k]; ST.more = 60; RC.go('where', true); }; });
    var mp = $('#w-map', view); if (mp) mp.onclick = function () { RC.go('map'); };
    var mt = $('#w-mt', view); if (mt) mt.onclick = function () { ST.mt = true; RC.go('where'); };
    var mtb = $('#w-mtb', view); if (mtb) mtb.onclick = function (e) { e.stopPropagation(); ST.mt = true; RC.go('where'); };
    var cb = $('#w-cabs', view); if (cb) cb.onclick = function () { drawAreas(view); };
    var wdc = $('#w-docs', view); if (wdc) wdc.onclick = function () { docsDialog(view); };
    [].forEach.call(view.querySelectorAll('[data-f]'), function (b) { b.onclick = function () { ST.q = $('#w-q', view).value; ST.f = b.getAttribute('data-f'); ST.more = 60; RC.go('where'); }; });
    [].forEach.call(view.querySelectorAll('[data-q]'), function (b) { b.onclick = function () { ST.q = b.getAttribute('data-q'); ST.f = ''; ST.more = 60; RC.go('where'); }; });
    view.onclick = function (ev) { var c = ev.target.closest('.wc'); if (!c) return; ST.sel = { t: c.getAttribute('data-t'), id: c.getAttribute('data-id') }; ST.scroll = view.scrollTop; RC.go('where'); };
  };
  function srcBlock() {
    var set = srcSet(), on = D.sources.filter(function (x) { return set[x[0]]; });
    var summary = srcAll() ? 'все источники (' + on.length + ')' : on.map(function (x) { return x[1].split(' — ')[0]; }).join(', ');
    var h = '<div style="margin-top:8px"><div class="row" style="gap:6px"><span class="small muted" style="flex:0 0 auto">Где искать:</span><button id="w-so" style="flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(summary) + ' ' + (ST.srcOpen ? '▴' : '▾') + '</button></div>';
    if (ST.srcOpen) {
      h += '<div style="margin-top:6px">' + D.sources.map(function (x) { return '<button class="chipbtn' + (set[x[0]] ? ' on' : '') + '" data-s="' + x[0] + '" style="margin:0 6px 6px 0">' + (set[x[0]] ? '☑ ' : '☐ ') + esc(x[1]) + ' · ' + srcCount(x[0]) + '</button>'; }).join('') +
        '<div class="row" style="gap:6px"><button id="w-sall">☑ Выделить всё</button><button id="w-snone">☐ Снять всё</button></div><div class="small muted" style="margin-top:4px">Можно отметить несколько. Схемы RCi02, CRX82, CRP92, RCE2+ дают позиции, чертежи с метками и кабели; схема CRT83 — отсканированная (распознана автоматически, меток на чертежах мало; русские названия позиций и листов — по вашему переводу RU). «Контроллер MLC» — устройства и их события (таблица из Devices.xml); «Ваш станок» — параметры Settings.xml. Остальные источники — описание узлов из руководств.</div></div>';
    }
    return h + '</div>';
  }
  function areas() { var s = {}; build().items.forEach(function (it) { if (it.ar && srcOn([it.s])) s[it.ar] = (s[it.ar] || 0) + 1; }); return Object.keys(s).sort(function (a, b) { return s[b] - s[a]; }); }
  function note() {
    return '<div class="small muted" style="margin:10px 2px">Электрическая часть — из схем RCi02 (97-451736), CRX82 (97-449053), CRP92 (97-450134), RCE2+ (97-454245) и CRT83 (скан): спецификации и листы обзора (гл. 01); русские названия — перевод, «условно». У CRT83 обозначения распознаны с картинки (сверены по трём прочтениям — ошибки всё же возможны), русские названия позиций и листов — из вашего перевода «CRT… RU (восстановленный)»; если этот PDF есть в «Документах», кнопки «Открыть» ведут на нужный лист перевода. Метка на чертеже есть не у всех позиций — только там, где обозначение стоит на листе обзора. Механика — из текста руководств RCE2+, RCi и по обслуживанию (рисунки руководств в текстовой выборке недоступны). Лево/право — как в руководстве (с позиции ткача); сверяйте на станке.</div>';
  }
  function card(r) {
    var e = r.e;
    if (r.t === 'e') {
      return '<div class="card wc" data-t="e" data-id="' + esc(e.id) + '" style="cursor:pointer"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip" style="flex:0 0 auto">' + esc(e.i) + '</span><div style="flex:1;min-width:0"><div><b>' + esc(e.n) + '</b></div>' +
        '<div class="small muted">' + esc(srcShort(e.s)) + ' · ' + esc(e.kr) + ' · ' + esc(e.zr) + ' (' + esc(e.z) + ')' + (e.mk ? ' · <span style="color:var(--ok)">📍 есть на чертеже</span>' : '') + '</div></div></div></div>';
    }
    if (r.t === 'd') {
      var tk = tokens(ST.q).map(function (w) { return stem(w.replace(/^[+\-]+/, '')); }).filter(Boolean), hit = [];
      if (tk.length) e.ev.forEach(function (ei, k) { if (hit.length < 2 && tk.every(function (w) { return e.evl[k].indexOf(w) >= 0 || e.nl.indexOf(w) >= 0; })) hit.push(RC.DEVMSG.ev[ei][2]); });
      return '<div class="card wc" data-t="d" data-id="' + esc(e.id) + '" style="cursor:pointer"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip" style="flex:0 0 auto;background:rgba(0,121,107,.15);color:#00796b">устройство</span><div style="flex:1;min-width:0"><div><b>' + esc(e.n) + '</b></div>' +
        '<div class="small muted">Контроллер MLC · ' + esc(e.gr) + ' · ' + e.devs.length + ' устр. · ' + e.ev.length + ' событий</div>' + (hit.length ? '<div class="small" style="margin-top:3px;overflow-wrap:anywhere">' + hit.map(esc).join(' • ') + '</div>' : '') + '</div></div></div>';
    }
    if (r.t === 'm') {
      return '<div class="card wc" data-t="m" data-id="' + esc(e.id) + '" style="cursor:pointer"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip warn" style="flex:0 0 auto">узел</span><div style="flex:1;min-width:0"><div><b>' + esc(e.n) + '</b></div><div class="small muted">' + esc(e.gr) + ' · ' + esc(srcNames(e.k)) + '</div>' +
        '<div class="small" style="margin-top:3px;overflow-wrap:anywhere">' + esc(e.w.slice(0, 130)) + (e.w.length > 130 ? '…' : '') + '</div></div></div></div>';
    }
    if (r.t === 't') {
      return '<div class="card wc" data-t="t" data-id="' + esc(e.id) + '" style="cursor:pointer"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip" style="flex:0 0 auto;background:rgba(123,31,162,.15);color:#8e24aa">' + (e.g === 'par' ? 'экран' : 'диагн.') + '</span><div style="flex:1;min-width:0"><div><b>' + esc(e.n) + '</b></div><div class="small muted">терминал CRP/CRX · ' + esc(e.s) + '</div>' +
        '<div class="small" style="margin-top:3px;overflow-wrap:anywhere">' + esc(e.w.slice(0, 120)) + (e.w.length > 120 ? '…' : '') + '</div></div></div></div>';
    }
    var c = e.c;
    return '<div class="card wc" data-t="c" data-id="' + e.i + '" style="cursor:pointer"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip ok" style="flex:0 0 auto">' + esc(c[0]) + '</span><div style="flex:1;min-width:0"><div><b>' + esc(c[1]) + '</b></div><div class="small muted">' + esc(srcShort(e.s)) + ' · кабель · ' + esc(c[2]) + (c[3] ? ' → ' + esc(c[3]) : '') + '</div></div></div></div>';
  }

  /* ---------- шкафы и чертежи ---------- */
  function drawAreas(view) {
    build();
    var h = '<div class="row" style="margin-bottom:8px"><button id="wa-back">← Назад</button></div><div class="card"><b>Шкафы, узлы и чертежи расположения</b><div class="small muted" style="margin-top:4px">Листы обзора схем (глава 01) — по тем станкам, которые отмечены в «Где искать». Нажмите на лист — откроется чертёж, который можно увеличивать.' + (srcOn(['rci02']) ? ' На листе RCi02 «Overview Machine: position electronic parts» подписаны датчики, клапаны и двигатели на самом станке.' : '') + '</div></div>';
    if (srcOn(['rci02'])) h += '<div class="row wrap" style="gap:8px;margin-bottom:10px"><button class="pri" id="wa-map" style="flex:1">🗺 Карта станка RCi02 (шкафы A5 / A30 / A27 / A29 / A6)</button></div>';
    function sect(title, lst) {
      h += '<div class="card"><b>' + esc(title) + '</b>';
      lst.forEach(function (id) { var v = viewOf(id); if (!v) return; h += '<div class="item wa-v" data-v="' + id + '" style="cursor:pointer"><span class="chip" style="flex:0 0 auto">' + esc(v.ref) + '</span><div style="flex:1;min-width:0">' + esc(v.t) + '</div></div>'; });
      h += '</div>';
    }
    if (srcOn(['rci02'])) Object.keys(D.areaViews).forEach(function (a) { sect('RCi02 · ' + a, D.areaViews[a]); });
    ELEC.slice(1).forEach(function (k) { if (srcOn([k]) && D.srcViews && D.srcViews[k]) D.srcViews[k].forEach(function (a) { sect(srcShort(k) + ' · ' + a[0], a[1]); }); });
    view.innerHTML = h;
    $('#wa-back', view).onclick = function () { RC.go('where'); };
    var wm = $('#wa-map', view); if (wm) wm.onclick = function () { RC.go('map'); };
    view.onclick = function (ev) { var v = ev.target.closest('.wa-v'); if (v) openViewer(v.getAttribute('data-v'), [], { all: true }); };
  }

  /* ---------- карточка ---------- */
  function chipLink(t, id, label, cls) { return '<span class="chipbtn wl ' + (cls || '') + '" data-t="' + t + '" data-id="' + esc(id) + '" style="margin:2px 4px 2px 0">' + esc(label) + '</span>'; }
  function drawDetail(view) {
    var x = build(), s = ST.sel, h = '<div class="row" style="margin-bottom:8px"><button id="wd-back">← К списку</button></div>';
    if (s.t === 'e') h += detailItem(x.byId[s.id], x);
    else if (s.t === 't') h += detailTerm(x.term.filter(function (t) { return t.id === s.id; })[0]);
    else if (s.t === 'd') h += detailDev(x.devById[s.id]);
    else if (s.t === 'm') h += detailMech(x.mech.filter(function (m) { return m.id === s.id; })[0], x);
    else h += detailCable(x.cab[+s.id]);
    view.innerHTML = h;
    if (RC.Net && RC.Net.wireDev) RC.Net.wireDev(view);
    if (RC.Photos) RC.Photos.wire(view);
    // экспорт для карточек без своей кнопки (узел, термин, устройство, кабель) — всё, что видно в карточке
    var c0 = view.querySelector('.card'); if (RC.Share && c0 && !c0.querySelector('.shbtn')) { var eb = document.createElement('div'); eb.className = 'row'; eb.style.marginTop = '10px'; eb.innerHTML = RC.Share.btn(function () { return s.t === 'd' ? devDoc(x.devById[s.id]) : RC.Share.fromCard(c0, '📍 Где что'); }, '📤 Экспорт', ''); c0.appendChild(eb); }
    $('#wd-back', view).onclick = function () { ST.sel = null; RC.go('where'); view.scrollTop = ST.scroll || 0; };
    view.onclick = function (ev) {
      var er = ev.target.closest('[data-err]'); if (er) { openErr(er.getAttribute('data-err')); return; }
      var fq = ev.target.closest('[data-wq]'); if (fq) { ST.q = fq.getAttribute('data-wq'); ST.f = ''; ST.area = ''; ST.sel = null; ST.more = 60; RC.go('where'); return; }
      var l = ev.target.closest('.wl'); if (l) { ST.sel = { t: l.getAttribute('data-t'), id: l.getAttribute('data-id') }; RC.go('where'); return; }
      var b = ev.target.closest('[data-show]'); if (b) { var p = b.getAttribute('data-show').split(':'); openViewer(p[0], (p[1] || '').split(',').filter(Boolean).map(function (k) { return decodeURIComponent(k); }), {}); return; }
      var o = ev.target.closest('[data-pdf]'); if (o) { openPdf(+o.getAttribute('data-pdf'), o.getAttribute('data-ref'), o.getAttribute('data-src'), o.getAttribute('data-hl')); return; }
      var we = ev.target.closest('[data-wel]'); if (we) { var wp = we.getAttribute('data-wel').split('|'); RC.Mach.openEl(wp[0], wp[1]); return; }
      var cc = ev.target.closest('[data-circ]'); if (cc) { var ci = build().byId[cc.getAttribute('data-circ')]; RC.Circ.openDes(cc.getAttribute('data-circ'), ci && ci.s); return; }
      var f = ev.target.closest('[data-find]'); if (f) { RC.searchFor(f.getAttribute('data-find')); }
    };
  }
  function kv(k, v, c) { return !v ? '' : c ? '<div class="bsec bsec-' + c + ' sm"><div class="bsec-t">' + k + '</div><div class="bsec-x" style="overflow-wrap:anywhere">' + v + '</div></div>' : '<div style="margin-top:6px"><div class="small muted">' + k + '</div><div style="overflow-wrap:anywhere">' + v + '</div></div>'; }
  function detailItem(it, x) {
    if (!it) return '<div class="card">Позиция не найдена</div>';
    var h = '<div class="card"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip" style="flex:0 0 auto;font-size:15px">' + esc(it.i) + '</span><div style="flex:1;min-width:0"><div style="font-size:17px"><b>' + esc(it.n) + '</b></div><div class="small muted">' + esc(it.kr) + ' · схема ' + esc(srcShort(it.s)) + ' · обозначение ' + esc(it.i) + (it.q ? ' · кол-во по спецификации: ' + it.q : '') + '</div></div></div>';
    h += kv('📍 Где находится', '<b>' + esc(it.zr) + '</b> (зона ' + esc(it.z) + (it.ar && it.ar !== it.zr ? ', ' + esc(it.ar) : '') + ')', 'mach');
    var vs = viewsOfItem(it);
    if (vs.length) {
      h += '<div style="margin-top:8px"><div class="small muted">Показать на чертеже расположения</div>';
      vs.forEach(function (id) { var v = viewOf(id); h += '<div style="margin-top:4px"><button class="pri" data-show="' + id + ':' + encodeURIComponent(it.id) + '">📍 ' + esc(v.t) + ' <span class="small">(' + esc(v.ref) + ')</span></button></div>'; });
      if ((it.mk || []).some(function (m) { return m.g; })) h += '<div class="small muted" style="margin-top:4px">Метка (пунктиром) обозначает пульт целиком, а не отдельную кнопку — какая именно кнопка, видно по обозначению на самой панели.</div>';
      h += '</div>';
    } else {
      h += '<div class="small muted" style="margin-top:8px">Точной метки на чертеже расположения нет — позиция не подписана на листах обзора. Ниже: обзор этой зоны и схемные листы, где позиция показана.</div>';
    }
    var zv = D.views.filter(function (v) { return v.s === it.s && v.z === it.z && vs.indexOf(v.id) < 0; });
    if (zv.length) { h += '<div style="margin-top:8px"><div class="small muted">Обзор зоны ' + esc(it.z) + '</div>'; zv.forEach(function (v) { h += '<div style="margin-top:4px"><button data-show="' + v.id + ':">🗂 ' + esc(v.t) + ' <span class="small">(' + esc(v.ref) + ')</span></button></div>'; }); h += '</div>'; }
    if (it.pg && it.pg.length) {
      h += '<div style="margin-top:10px"><div class="small muted">Листы принципиальной схемы ' + esc(srcShort(it.s)) + '</div>';
      it.pg.forEach(function (p) { h += '<div class="row" style="margin-top:4px;gap:6px"><span class="chip">' + esc(p[0]) + '</span><span class="small" style="flex:1">' + esc(p[2] || '') + '</span>' + (p[1] && schemDoc(it.s) ? '<button data-pdf="' + p[1] + '" data-ref="' + esc(p[0]) + '" data-src="' + it.s + '" data-hl="' + esc(it.i) + '">Открыть 🔆</button>' : '') + '</div>' + (RC.LOC.ctGloss && it.s === 'crt83' && p[0] !== 'Перечень' && RC.LOC.ctGloss[p[1]] ? '<details class="small" style="margin:2px 0 4px 6px"><summary>🔤 Перевод надписей этого листа (' + RC.LOC.ctGloss[p[1]].length + ')</summary><div style="margin-top:4px">' + RC.LOC.ctGloss[p[1]].map(esc).join('<br>') + '</div></details>' : ''); });
      h += '</div>';
    }
    h += kv('ℹ️ Описание / тип (из спецификации, исходный текст может быть на английском)', RC.accent((it.d || []).map(esc).join('<br>')), 'info');
    h += kv('🏷 Артикул VDW', (it.a || []).map(esc).join(', '), 'note');
    var rm = x.mech.filter(function (m) { return (m.r || []).indexOf(it.id) >= 0; });
    if (rm.length) h += '<div style="margin-top:10px"><div class="small muted">Относится к узлу механики</div>' + rm.map(function (m) { return chipLink('m', m.id, m.n, 'on'); }).join('') + '</div>';
    h += '<div class="row wrap" style="margin-top:10px;gap:6px">' + (vs.length && RC.MapTab ? '<button class="pri" data-mapi="' + esc(it.id) + '">🗺 На карте станка</button>' : '') + (RC.Circ && RC.Circ.can(it.id, it.s) ? '<button class="pri" data-circ="' + esc(it.id) + '">🧭 Проследить цепь</button>' : '') + (function () { var en = RC.MapTab && RC.MapTab._ && RC.MapTab._.elNode(it); return en ? '<button data-wel="' + esc(en.d + '|' + en.id) + '">⚡ В «Электрике»: ' + esc(en.n.slice(0, 22)) + '</button>' : ''; })() + '<button data-find="' + esc(it.i) + '">🔍 Найти «' + esc(it.i) + '» в моих документах</button>' + (RC.Share ? RC.Share.btn(function () {
      if (RC.MapTab && RC.MapTab.itemDoc) return RC.MapTab.itemDoc(it.id).then(function (d) { d.sub = '📍 Где что · схема ' + srcShort(it.s); d.stem = 'gde-' + it.i; return d; });
      return { title: it.i + ' — ' + it.n, sub: '📍 Где что · схема ' + srcShort(it.s), items: [{ k: 'mach', h: 'Где находится', text: it.zr + ' (зона ' + it.z + ')', md: false }, { k: 'info', h: 'Описание / тип', text: (it.d || []).join('\n') || '—', md: false }] };
    }, '📤 Экспорт', '') : '') + '</div></div>';
    if (RC.Net && RC.Net.devHtml) h += RC.Net.devHtml(it);
    if (RC.Photos) h += RC.Photos.itemHtml(it);
    if (RC.Atlas && it.s === 'rci02') h += RC.Atlas.blockHtml(it.i, { title: 'Узел в 3D-атласе' });
    if (RC.Base) h += RC.Base.blockHtml(it.i, { title: 'В базе про ' + it.i, min: 0.6 });
    if (RC.TG && RC.TG.blockHtml) h += RC.TG.blockHtml(it.i, { title: 'В канале про ' + it.i, min: 3 });
    return h;
  }
  function openErr(code) {
    var B = RC.ErrorsBuiltin, E = RC.Errors; if (!B || !E) { RC.toast('Справочник ошибок недоступен', 2500); return; }
    B.state.q = String(code); B.state.src = 'all'; B.state.more = 50; B.state.open = {}; E.state.src = 'builtin'; RC.go('errs');
  }
  var CATORD = ['system', 'device', 'operator', 'yarn', 'job'];
  function detailDev(c) {
    if (!c) return '<div class="card">Устройство не найдено</div>';
    var DM = RC.DEVMSG, lk = (DM.lnk || {})[c.id] || {};
    var h = '<div class="card"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip" style="flex:0 0 auto;background:rgba(0,121,107,.15);color:#00796b">устройство</span><div style="flex:1;min-width:0"><div style="font-size:17px"><b>' + esc(c.n) + '</b></div><div class="small muted">Контроллер MLC · ' + esc(c.gr) + '</div></div></div>';
    h += kv('Устройства в контроллере (идентификатор · номер)', c.devs.map(function (d) { return '<span class="chip" style="margin:2px 4px 2px 0">' + esc(d[0]) + ' · №' + d[2] + '</span>'; }).join(''));
    h += '<div class="small muted" style="margin-top:8px">События этого устройства (' + c.ev.length + '). Номер слева — внутренний номер события в контроллере: у разных устройств он значит разное и <b>не равен коду ошибки на терминале</b>. Перевод идентификаторов — «условно».</div>';
    CATORD.forEach(function (cat) {
      var L = c.ev.filter(function (i) { return DM.ev[i][3] === cat; });
      if (!L.length) return;
      h += '<div style="margin-top:8px"><div class="small"><b>' + esc(DM.cat[cat] || cat) + '</b> (' + L.length + ')</div>';
      L.forEach(function (i) {
        var e = DM.ev[i], cs = lk[i];
        h += '<div class="item" style="display:block;padding:4px 0;border-bottom:1px solid rgba(128,128,128,.15)"><div class="row" style="gap:6px;align-items:flex-start"><span class="chip" style="flex:0 0 auto">' + e[0] + '</span><div style="flex:1;min-width:0"><div>' + esc(e[2]) + '</div><div class="small muted" style="overflow-wrap:anywhere">' + esc(e[1]) + '</div>' +
          (cs ? '<div style="margin-top:3px"><span class="small muted">код на терминале (по названию, «условно»): </span>' + cs.map(function (k) { return '<button class="chipbtn" data-err="' + k + '" style="margin:2px 4px 2px 0">' + k + '</button>'; }).join('') + '</div>' : '') + '</div></div></div>';
      });
      h += '</div>';
    });
    h += '<div class="row wrap" style="margin-top:10px;gap:6px">' + (c.k ? '<button data-wq="' + esc(c.k) + '">🔍 Найти «' + esc(c.k) + '» в «Где что»</button>' : '') + '</div>';
    h += '<div class="small muted" style="margin-top:10px">Источник: таблица devices_messages.csv (из Devices.xml контроллера): 194 устройства, 570 пар «номер + идентификатор события». Точная связь событий с кодами ошибок терминала задаётся файлами MessageConfig_*.xml (для вашего станка — MessageConfig_RCeP_2R.xml); без них показаны только совпадения названий с каталогом сообщений.</div></div>';
    return h;
  }
  function devDoc(c) {
    var DM = RC.DEVMSG, lk = (DM.lnk || {})[c.id] || {}, items = [];
    items.push({ k: 'mach', h: 'Устройства в контроллере (идентификатор · номер)', text: c.devs.map(function (d) { return d[0] + ' · №' + d[2]; }).join('\n'), md: false });
    CATORD.forEach(function (cat) {
      var L = c.ev.filter(function (i) { return DM.ev[i][3] === cat; }); if (!L.length) return;
      items.push({ k: cat === 'err' || /err|fault|alarm/i.test(cat) ? 'err' : 'info', h: (DM.cat[cat] || cat) + ' (' + L.length + ')', md: false, text: L.map(function (i) { var e = DM.ev[i], cs = lk[i]; return '№' + e[0] + ' — ' + e[2] + (e[1] ? ' [' + e[1] + ']' : '') + (cs ? ' → код на терминале (по названию, «условно»): ' + cs.join(', ') : ''); }).join('\n') });
    });
    return { title: c.n, sub: '📍 Где что · устройство контроллера MLC · ' + c.gr, items: items, warn: 'Номер события — внутренний номер в контроллере, он не равен коду ошибки на терминале. Источник: devices_messages.csv (Devices.xml контроллера).' };
  }
  // поиск для других разделов («Распознать»): без учёта фильтров экрана
  W.find = function (q) { var s0 = { q: ST.q, f: ST.f, area: ST.area, src: ST.src }; ST.q = String(q || ''); ST.f = ''; ST.area = ''; ST.src = null; try { return search(true) || []; } catch (e) { return []; } finally { ST.q = s0.q; ST.f = s0.f; ST.area = s0.area; ST.src = s0.src; } };
  // для «Распознать» → «Определитель»: элементы по типу, зоне, станку и словам (данные справочника «Где что»)
  W.kinds = function () { return D.kinds; };
  W.zoneName = function (z) { return String(D.zones[z] || z || '—'); };
  W.zoneGroup = function (z) { return W.zoneName(z).split(':')[0].replace(/^Сигнальная панель$/, 'Сигнальные панели (пульты)'); };
  W.filter = function (o) { o = o || {}; var x = build(); return x.items.filter(function (it) { return (!o.k || it.k === o.k) && (!o.zg || W.zoneGroup(it.z) === o.zg) && (!o.s || it.s === o.s) && (!o.re || o.re.test(it.low)); }); };
  W.openAny = function (t, id) { ST.sel = { t: t, id: String(id) }; RC.go('where'); };
  W.openDev = function (id) { var x = build(); if (!x.devById[id]) return false; ST.sel = { t: 'd', id: id }; RC.go('where'); return true; };
  W.devsForCode = function (code) { var x = build(), r = (RC.DEVMSG && RC.DEVMSG.rev || {})[String(code)] || []; return r.map(function (id) { return x.devById[id]; }).filter(Boolean); };
  /* краткая справка для ИИ: подходящие карточки устройств и настройки станка (если вопрос явно про них) */
  var STOP = /^(как|какой|какая|какие|какое|чем|что|это|для|при|или|если|есть|надо|нужно|можно|почему|где|когда|станок|станке|станка|ошибка|ошибки|сообщение|сообщения|значит|означает|пишет|выдаёт|выдает|объясни|подскажи|скажи|помоги)$/;
  W.refBlock = function (q) {
    try {
      if (!RC.DEVMSG) return '';
      var x = build(), tk = tokens(q).map(function (w) { return stem(w.replace(/[^a-zа-я0-9]/g, '')); }).filter(function (w) { return w.length >= 4 && !STOP.test(w); });
      if (tk.length < 2) return '';
      var cand = [];
      x.dev.forEach(function (c) {
        var n = 0, inName = 0; tk.forEach(function (w) { if (c.nl.indexOf(w) >= 0) { n++; inName++; } else if (c.low.indexOf(w) >= 0) n++; });
        if (inName >= 1 && n >= 2) cand.push({ c: c, s: n * 10 + inName });
      });
      cand.sort(function (a, b) { return b.s - a.s; });
      var out = cand.slice(0, 2).map(function (r) {
        var c = r.c, evs = c.ev.map(function (i) { return RC.DEVMSG.ev[i]; }).filter(function (e) { var l = nrm(e[2] + ' ' + e[1]); return tk.some(function (w) { return l.indexOf(w) >= 0; }); }).slice(0, 6);
        return '— ' + c.n + ' (контроллер MLC, устройства: ' + c.devIds.slice(0, 3).join(', ') + (c.devIds.length > 3 ? '…' : '') + '); подходящие события: ' + (evs.length ? evs.map(function (e) { return e[2] + ' [' + e[1] + ']'; }).join('; ') : 'см. список событий устройства');
      });
      var ms = x.mech.filter(function (m) { return m.k.indexOf('set') >= 0 && tk.filter(function (w) { return m.low.indexOf(w) >= 0; }).length >= 2; }).slice(0, 1).map(function (m) { return '— ' + m.n + ': ' + m.f.slice(0, 500); });
      var all = out.concat(ms);
      if (!all.length) return '';
      return '\n\n[Справка из встроенных справочников приложения — не из документов; перевод и связи «условно». Номера событий контроллера не равны кодам ошибок терминала.]\n' + all.join('\n');
    } catch (e) { return ''; }
  };
  function detailMech(m, x) {
    if (!m) return '<div class="card">Узел не найден</div>';
    var h = '<div class="card"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip warn" style="flex:0 0 auto">узел</span><div style="flex:1;min-width:0"><div style="font-size:17px"><b>' + esc(m.n) + '</b></div><div class="small muted">' + esc(m.gr) + ' · станок: ' + esc(m.m) + '</div></div></div>';
    h += kv('Где находится', esc(m.w));
    h += kv('Что делает / как устроено', esc(m.f));
    h += kv('Станок / документ', esc(srcNames(m.k)));
    var rel = (m.r || []).map(function (id) { return x.byId[id]; }).filter(Boolean);
    var withMk = rel.filter(function (it) { return it.mk; });
    if (withMk.length) {
      var byView = {}; withMk.forEach(function (it) { viewsOfItem(it).forEach(function (v) { (byView[v] = byView[v] || []).push(it.id); }); });
      h += '<div style="margin-top:10px"><div class="small muted">Показать на чертеже</div>';
      Object.keys(byView).forEach(function (v) { var vw = viewOf(v); h += '<div style="margin-top:4px"><button class="pri" data-show="' + v + ':' + byView[v].map(encodeURIComponent).join(',') + '">📍 ' + esc(vw.t) + ' <span class="small">(' + byView[v].length + ' шт.)</span></button></div>'; });
      h += '</div>';
    }
    if (rel.length) h += '<div style="margin-top:10px"><div class="small muted">Связанные электрические элементы (по названиям в схеме, «условно»)</div>' + rel.map(function (it) { return chipLink('e', it.id, it.i + ' ' + it.n.slice(0, 28) + (it.mk ? ' 📍' : '')); }).join('') + '</div>';
    h += kv('Источник', esc(m.s));
    h += '<div class="small muted" style="margin-top:10px">Описание составлено по тексту руководства; сверяйте с самим станком и страницей источника.</div></div>';
    return h;
  }
  function detailTerm(t) {
    if (!t) return '<div class="card">Запись не найдена</div>';
    return '<div class="card"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip" style="flex:0 0 auto;background:rgba(123,31,162,.15);color:#8e24aa">' + (t.g === 'par' ? 'экран' : 'диагн.') + '</span><div style="flex:1;min-width:0"><div style="font-size:17px"><b>' + esc(t.n) + '</b></div><div class="small muted">терминал CRP / CRX / RCi (экран терминала, а не узел станка)</div></div></div>' +
      kv('Где найти на терминале', esc(t.w)) + kv(t.g === 'par' ? 'Что на экране (по руководству CRP)' : 'Что на форме', esc(t.f).replace(/ • /g, '<br>• ')) + kv('Источник', esc(t.s)) +
      '<div class="row wrap" style="margin-top:8px"><button data-find="' + esc(t.t) + '">🔍 Найти «' + esc(t.t.slice(0, 30)) + '» в моих документах</button></div>' +
      '<div class="small muted" style="margin-top:10px">Названия и описания экранов — из руководства CRP (русский перевод) и файлов терминала; в версии станка/терминала у вас номера могут отличаться — сверяйте на экране.</div></div>';
  }
  function detailCable(c) {
    if (!c) return '<div class="card">Кабель не найден</div>';
    var a = c.c, sk = c.s;
    return '<div class="card"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip ok" style="flex:0 0 auto;font-size:15px">' + esc(a[0]) + '</span><div style="flex:1"><div style="font-size:17px"><b>' + esc(a[1]) + '</b></div><div class="small muted">кабель по кабельному журналу схемы ' + esc(srcShort(sk)) + '</div></div></div>' +
      kv('Группа журнала (откуда)', esc(a[2])) + kv('Место / трасса (по журналу, «условно»)', esc(a[3])) + kv('Тип кабеля (артикул VDW)', esc(a[4])) + kv('Число жил', esc(a[5])) +
      (a[6] && schemDoc(sk) ? '<div class="row" style="margin-top:10px"><button data-pdf="' + a[6] + '" data-ref="кабельный журнал" data-src="' + sk + '" data-hl="' + esc(a[0]) + '">Открыть страницу журнала в схеме (PDF стр. ' + a[6] + ')</button></div>' : '') +
      '<div class="row wrap" style="margin-top:8px"><button data-find="' + esc(a[0]) + '">🔍 Найти «' + esc(a[0]) + '» в моих документах</button></div></div>';
  }
  // lang: 'ru' — страница перевода «(RU)», иначе — оригинал (если оригинала нет — перевод)
  function openPdf(page, ref, src, hl, lang) {
    var fst = mapOf(src || 'rci02').first;
    if (!lang && fst) lang = fst; // 1.62.0: «Открывать первым» из «📂 Документы схем»
    if (!lang && src === 'crt83' && schemDoc(src, 'ru')) lang = 'ru'; // скан CRT83: перевод с русскими подписями удобнее оригинала
    var d = lang === 'ru' ? (schemDoc(src, 'ru') || schemDoc(src)) : (schemDoc(src, 'en') || schemDoc(src)); if (!d) { RC.toast('Схема ' + srcShort(src || 'rci02') + ' не загружена в «Документы»', 3200); return; }
    page = ruPage(src || 'rci02', d, page);
    RC.toast((isRu(d) ? '🇷🇺 ' : '') + 'Стр. ' + page + ' PDF (лист ' + ref + ')' + (hl ? ', подсвечено «' + hl + '»' : '') + '. Если открылся другой лист — у вашего файла другая нумерация страниц', 3800);
    RC.openPage(d.id, page, hl ? [hl] : []);
  }
  // для «Карты станка» (map.js)
  // 1.60.0: распознанный заранее текст листов отсканированной схемы (обозначения, номера проводов) — добавляется в индекс документа
  RC.schOcrFor = function (doc, n) {
    var O = RC.SCHOCR; if (!O || !doc) return null;
    var nm = doc.name || '', k;
    for (k in O) {
      var r = SCH[k], o = O[k]; if (!r || n !== o.ru.length || !r[0].test(nm) || NOTSCH.test(nm)) continue;
      var ru = isRu(doc), m = RUMAP[k];
      return function (p) { var q = ru ? p : (m ? m[p - 1] : p); return q && o.ru[q - 1] ? '[распознано со скана] ' + o.ru[q - 1] : ''; };
    }
    return null;
  };
  W.api = { build: build, viewOf: function (v) { return viewOf(v); }, viewsOfItem: function (it) { return viewsOfItem(it); }, schemDoc: function (s, l) { return schemDoc(s, l); }, isRu: isRu, ruPage: ruPage, RUMAP: RUMAP, SCH: SCH, srcShort: srcShort, openPdf: function (p, r, s, h, l) { openPdf(p, r, s, h, l); }, openErr: function (c) { openErr(c); } };

  /* ---------- просмотр чертежа ---------- */
  var OV = null;
  function openViewer(vid, hl, opt) {
    closeViewer();
    var x = build(), vw = viewOf(vid); if (!vw) return;
    var st = { vid: String(vw.id), hl: hl || [], all: !!(opt && opt.all) || !(hl && hl.length), zoom: 1, cur: (hl && hl[0]) || null };
    var el = document.createElement('div'); el.id = 'loc-ov'; OV = { el: el, st: st };
    el.innerHTML = '<div class="vbar"><button id="lv-x">✕</button><div class="vtitle"><div id="lv-t" style="font-weight:700;font-size:14px"></div><div id="lv-s" class="small muted"></div></div><button id="lv-all" class="small"></button></div>' +
      '<div id="lv-wrap"><div id="lv-stage"><img id="lv-img" alt=""><svg id="lv-svg" viewBox="0 0 1000 688" preserveAspectRatio="none"></svg><div id="lv-mk"></div></div></div>' +
      '<div id="lv-info"></div><div class="vbar vbot"><button id="lv-prev">◀</button><select id="lv-sel" style="flex:1;min-width:0"></select><button id="lv-next">▶</button><button id="lv-m">−</button><button id="lv-p">+</button></div>';
    document.body.appendChild(el);
    var wrap = $('#lv-wrap', el), stage = $('#lv-stage', el);
    $('#lv-sel', el).innerHTML = D.sources.filter(function (sx) { return D.views.some(function (v) { return v.s === sx[0]; }); }).map(function (sx) { return '<optgroup label="' + esc(sx[1].split(' — ')[0]) + '">' + D.views.filter(function (v) { return v.s === sx[0]; }).map(function (v) { return '<option value="' + v.id + '">' + esc(v.ref + ' — ' + v.t) + '</option>'; }).join('') + '</optgroup>'; }).join('');
    function setZoom(z, cx, cy) {
      z = Math.max(1, Math.min(8, z));
      var old = stage.offsetWidth || 1, fx = (wrap.scrollLeft + cx) / old, fy = (wrap.scrollTop + cy) / (stage.offsetHeight || 1);
      st.zoom = z; stage.style.width = (wrap.clientWidth * z) + 'px';
      wrap.scrollLeft = fx * stage.offsetWidth - cx; wrap.scrollTop = fy * stage.offsetHeight - cy;
    }
    function centerOn(m, z) {
      st.zoom = z || st.zoom; stage.style.width = (wrap.clientWidth * st.zoom) + 'px';
      var w = stage.offsetWidth, h = stage.offsetHeight;
      wrap.scrollLeft = (m.x + m.w / 2) * w - wrap.clientWidth / 2; wrap.scrollTop = (m.y + m.h / 2) * h - wrap.clientHeight / 2;
    }
    function marksOf(it) { return (it.mk || []).filter(function (m) { return m.v === st.vid; }); }
    function draw() {
      var v = viewOf(st.vid); $('#lv-t', el).textContent = v.t; $('#lv-s', el).textContent = v.ref + ' · лист схемы ' + srcShort(v.s) + (v.s === 'crt83' ? ' (скан)' : ' (обзор)');
      $('#lv-sel', el).value = st.vid;
      var img = $('#lv-img', el); if (img.getAttribute('data-v') !== String(v.id)) { img.setAttribute('data-v', v.id); img.src = v.f; }
      var mk = '', svg = '', all = st.all;
      x.items.forEach(function (it) {
        if (it.s !== v.s) return;
        var ms = marksOf(it); if (!ms.length) return;
        var isHl = st.hl.indexOf(it.id) >= 0;
        if (!isHl && !all) return;
        ms.forEach(function (m) {
          mk += '<i class="lm' + (isHl ? ' hl' : '') + (m.g ? ' g' : '') + (st.cur === it.id ? ' cur' : '') + '" data-id="' + esc(it.id) + '" style="left:' + (m.x * 100) + '%;top:' + (m.y * 100) + '%;width:' + (m.w * 100) + '%;height:' + (m.h * 100) + '%"></i>';
          if (m.t && (isHl || st.cur === it.id)) svg += '<line x1="' + ((m.x + m.w / 2) * 1000) + '" y1="' + ((m.y + m.h / 2) * 688) + '" x2="' + (m.t[0] * 1000) + '" y2="' + (m.t[1] * 688) + '" />';
        });
      });
      if (all && D.cabs && v.s === 'rci02') Object.keys(D.cabs).forEach(function (k) {
        D.cabs[k].mk.forEach(function (m) { if (m.v !== st.vid) return; mk += '<i class="lm cab" data-cab="' + k + '" style="left:' + (m.x * 100) + '%;top:' + (m.y * 100) + '%;width:' + (m.w * 100) + '%;height:' + (m.h * 100) + '%"></i>'; });
      });
      $('#lv-mk', el).innerHTML = mk; $('#lv-svg', el).innerHTML = svg;
      $('#lv-all', el).textContent = st.all ? 'Метки: все' : 'Метки: выбр.';
      info();
    }
    function info() {
      var h = '';
      if (st.hl.length) h += st.hl.map(function (id) { var it = x.byId[id]; if (!it) return ''; var here = marksOf(it).length; return '<span class="chipbtn li' + (st.cur === id ? ' on' : '') + '" data-id="' + esc(id) + '" style="margin-right:6px;white-space:nowrap">' + esc(it.i) + (here ? '' : ' (на др. листе)') + '</span>'; }).join('');
      var c = st.cur && x.byId[st.cur];
      if (c) h += '<div class="small" style="margin-top:4px"><b>' + esc(c.i) + '</b> — ' + esc(c.n) + ' · ' + esc(c.zr) + ' <a class="pg" id="lv-card">карточка</a></div>';
      else h += '<div class="small muted">' + (st.all ? 'Нажмите на рамку — откроется подпись. Колесо/щипок — увеличение.' + (viewOf(st.vid).s === 'crt83' ? ' Скан: меток почти нет — ищите обозначение на самом чертеже.' : '') : 'Показаны только выбранные элементы.') + '</div>';
      $('#lv-info', el).innerHTML = h;
    }
    function selectId(id, pan) {
      st.cur = id; var it = x.byId[id], ms = it ? marksOf(it) : [];
      if (ms.length && pan) centerOn(ms[0], Math.max(st.zoom, 3));
      else if (it && !ms.length) { var vs = viewsOfItem(it); if (vs.length && pan) { st.vid = vs[0]; draw(); var m2 = marksOf(it)[0]; if (m2) centerOn(m2, Math.max(st.zoom, 3)); return; } }
      draw();
    }
    $('#lv-x', el).onclick = closeViewer;
    $('#lv-all', el).onclick = function () { st.all = !st.all; draw(); };
    $('#lv-sel', el).onchange = function () { st.vid = this.value; wrap.scrollLeft = wrap.scrollTop = 0; draw(); };
    function step(d) { var cs = viewOf(st.vid), L = D.views.filter(function (v) { return v.s === cs.s; }), i = 0; L.forEach(function (v, k) { if (v.id === st.vid) i = k; }); i = (i + d + L.length) % L.length; st.vid = L[i].id; wrap.scrollLeft = wrap.scrollTop = 0; draw(); }
    $('#lv-prev', el).onclick = function () { step(-1); }; $('#lv-next', el).onclick = function () { step(1); };
    $('#lv-p', el).onclick = function () { setZoom(st.zoom * 1.5, wrap.clientWidth / 2, wrap.clientHeight / 2); };
    $('#lv-m', el).onclick = function () { setZoom(st.zoom / 1.5, wrap.clientWidth / 2, wrap.clientHeight / 2); };
    el.addEventListener('click', function (ev) {
      var m = ev.target.closest('.lm'); if (m) { var id = m.getAttribute('data-id'); if (id) selectId(id, false); else if (m.getAttribute('data-cab')) RC.toast(D.cabs[m.getAttribute('data-cab')].n, 3000); return; }
      var l = ev.target.closest('.li'); if (l) { selectId(l.getAttribute('data-id'), true); return; }
      if (ev.target.id === 'lv-card') { var c = st.cur; closeViewer(); ST.sel = { t: 'e', id: c }; RC.go('where'); }
    });
    // щипок двумя пальцами
    var pd = null;
    wrap.addEventListener('touchstart', function (e) { if (e.touches.length === 2) pd = { d: dist(e.touches), z: st.zoom }; }, { passive: true });
    wrap.addEventListener('touchmove', function (e) {
      if (e.touches.length !== 2 || !pd) return;
      e.preventDefault();
      var r = wrap.getBoundingClientRect(), cx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, cy = (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top;
      setZoom(pd.z * dist(e.touches) / pd.d, cx, cy);
    }, { passive: false });
    wrap.addEventListener('touchend', function (e) { if (e.touches.length < 2) pd = null; }, { passive: true });
    wrap.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.shiftKey) return; e.preventDefault(); var r = wrap.getBoundingClientRect(); setZoom(st.zoom * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    function dist(t) { var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY; return Math.sqrt(dx * dx + dy * dy) || 1; }
    stage.style.width = wrap.clientWidth + 'px';
    draw();
    var first = st.hl.length ? x.byId[st.hl[0]] : null;
    var img = $('#lv-img', el);
    function initPan() { if (first) { var ms = marksOf(first); if (!ms.length) { var vs = viewsOfItem(first); if (vs.length) { st.vid = vs[0]; draw(); ms = marksOf(first); } } if (ms.length) { st.cur = first.id; centerOn(ms[0], 3); info(); } } }
    if (img.complete && img.naturalWidth) initPan(); else img.onload = initPan;
    setTimeout(initPan, 60);
  }
  function closeViewer() { if (OV) { try { OV.el.remove(); } catch (e) { } OV = null; return true; } return false; }
  W.back = function () {
    if (closeViewer()) return true;
    if (S.tab === 'where' && ST.mt) { ST.mt = false; RC.go('where'); return true; }
    if (S.tab === 'where' && ST.sel) { ST.sel = null; RC.go('where'); return true; }
    return false;
  };
  W.open = function (id) { var x = build(), it = x.byId[id]; if (!it) return false; ST.sel = { t: 'e', id: id }; RC.go('where'); return true; };
})(window);
