/* Вкладка «Обозначения» (1.26.0): справочник условных обозначений электро- и механических элементов, кодов и типовых схем.
   Данные: js/data/sym_el.js, sym_me.js, sym_codes.js. Реальные примеры берутся из RC.LOC («Где что»). */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var D = RC.SYM = RC.SYM || { items: [] };
  var S = RC.S;
  var esc = function (s) { return RC.esc(s); };
  var ST = { q: '', sec: 'sym', sub: 'letters', cat: '', kind: '', sel: null, circ: null, st: 0, more: 40, stack: [], open: '' };
  var Y = RC.Sym = { state: ST };

  var QUICK = ['контактор', 'K1', '13-14', 'аварийный стоп', '+PD-A1', 'тормоз', 'клапан 5/2', 'датчик'];
  var CYR = { 'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'Х': 'X', 'У': 'Y' };

  function nrm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  function lat(s) { return String(s || '').toUpperCase().replace(/[АВЕКМНОРСТХУ]/g, function (c) { return CYR[c] || c; }); }
  function byId(id) { return D.byId ? D.byId[id] : null; }

  /* ---------- индекс ---------- */
  function prep() {
    if (D.ready) return;
    D.byId = {}; D.groups = { el: [], me: [] };
    D.items.forEach(function (it) {
      D.byId[it.id] = it;
      it._n = nrm(it.n); it._en = nrm(it.en); it._g = nrm(it.g);
      it._c = (it.c || []).map(function (c) { return lat(c); });
      it._cs = it._c.join(' ');
      it._t = nrm((it.d || '') + ' ' + (it.w || '') + ' ' + (it.ex || ''));
      var gl = D.groups[it.k];
      if (gl && gl.indexOf(it.g) < 0) gl.push(it.g);
    });
    D.ready = true;
  }

  /* ---------- реальные позиции из «Где что» ---------- */
  var LI = null;
  function locIdx() {
    if (LI) return LI;
    LI = { list: [], cnt: {}, byCls: {} };
    var L = RC.LOC; if (!L || !L.items) return LI;
    var seen = {};
    L.items.forEach(function (it) {
      var id = String(it.id), seg = id.split('|').pop().split('-').pop(), m = /^([A-Z]+)\d/.exec(seg), cls = m ? m[1] : '';
      var key = id.split('|').pop() + '|' + (it.n || '');
      if (seen[key]) return; seen[key] = 1;
      var e = { id: id, n: it.n || '', nl: nrm(it.n), cls: cls, k: it.k, s: it.s || 'rci02' };
      LI.list.push(e);
      LI.cnt[cls] = (LI.cnt[cls] || 0) + 1;
      var bs = LI.bySrc || (LI.bySrc = {}); bs[cls] = bs[cls] || {}; bs[cls][e.s] = (bs[cls][e.s] || 0) + 1;
      (LI.byCls[cls] = LI.byCls[cls] || []).push(e);
    });
    return LI;
  }
  function symLoc(sym) {
    var r = sym.loc; if (!r) return null;
    var li = locIdx(), re;
    try { re = new RegExp(nrm(r.re), 'i'); } catch (e) { return null; }
    var out = li.list.filter(function (e) { return re.test(e.nl) && (!r.cls || e.cls === r.cls) && (!r.k || e.k === r.k); });
    return { total: out.length, list: out };
  }
  Y.symLoc = symLoc;

  /* ---------- поиск ---------- */
  function score(it, toks) {
    var tot = 0, i;
    for (i = 0; i < toks.length; i++) {
      var tk = toks[i].t, tl = toks[i].l, s = 0, st = tk.length >= 6 ? tk.slice(0, -2) : '';
      if (it._c.indexOf(tl) >= 0) s += 12;
      else if (tk.length >= 2 && it._cs.indexOf(tl) >= 0) s += 4;
      if (it._n.indexOf(tk) === 0 || it._n.indexOf(' ' + tk) >= 0) s += 8;
      else if (tk.length >= 2 && it._n.indexOf(tk) >= 0) s += 6;
      else if (st && it._n.indexOf(st) >= 0) s += 4;
      if (tk.length >= 2) {
        if (it._en.indexOf(tk) >= 0) s += 4; else if (st && it._en.indexOf(st) >= 0) s += 2;
        if (it._g.indexOf(tk) >= 0) s += 2;
        if (it._t.indexOf(tk) >= 0) s += 1; else if (st && it._t.indexOf(st) >= 0) s += 0.5;
      }
      if (!s) return 0;
      tot += s;
    }
    return tot;
  }
  function tokens(q) {
    return String(q || '').trim().split(/[\s,;]+/).filter(Boolean).map(function (t) { return { t: nrm(t), l: lat(t).replace(/^[-+=]+/, '') }; });
  }
  Y.find = function (q) {
    prep();
    var toks = tokens(q); if (!toks.length) return [];
    var out = [];
    D.items.forEach(function (it, i) { var s = score(it, toks); if (s) out.push({ it: it, s: s, i: i }); });
    out.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
    return out.map(function (x) { return x.it; });
  };
  function findCodes(q) {
    var toks = tokens(q), out = [];
    if (!toks.length) return out;
    function has(hay, tk) { return hay.indexOf(tk.t) >= 0 || (tk.l && lat(hay).indexOf(tk.l) >= 0 && tk.l.length >= 2); }
    (D.letters || []).forEach(function (r) {
      var hay = nrm(r.l + ' ' + r.n + ' ' + r.here);
      if (toks.every(function (tk) { return tk.t.length >= 2 ? has(hay, tk) : lat(r.l) === tk.l; })) out.push({ sub: 'letters', c: r.l, n: r.n, d: r.here });
    });
    (D.pairs || []).forEach(function (r) {
      var hay = nrm(r.c + ' ' + r.n + ' ' + r.d);
      if (toks.every(function (tk) { return tk.t.length >= 2 ? has(hay, tk) : hay.indexOf(tk.t) >= 0; })) out.push({ sub: 'pairs', c: r.c, n: r.n, d: r.d });
    });
    (D.syntax || []).forEach(function (r) {
      var hay = nrm(r.c + ' ' + r.n + ' ' + r.d + ' ' + r.ex);
      if (toks.every(function (tk) { return tk.t.length >= 2 && hay.indexOf(tk.t) >= 0; })) out.push({ sub: 'syntax', c: r.c, n: r.n, d: r.d });
    });
    (D.wires || []).forEach(function (r) {
      var hay = nrm(r.c + ' ' + r.ru + ' ' + r.use);
      if (toks.every(function (tk) { return tk.t.length >= 2 && hay.indexOf(tk.t) >= 0; })) out.push({ sub: 'wires', c: r.c, n: r.ru, d: r.use });
    });
    return out.slice(0, 8);
  }
  Y.findCodes = findCodes;
  function findCircuits(q) {
    var toks = tokens(q), out = [];
    Object.keys(D.circuits || {}).forEach(function (k) {
      var c = D.circuits[k], hay = nrm(c.n + ' ' + c.d + ' ' + c.steps.join(' '));
      if (toks.length && toks.every(function (tk) { return tk.t.length >= 2 && (hay.indexOf(tk.t) >= 0 || (tk.t.length >= 6 && hay.indexOf(tk.t.slice(0, -2)) >= 0)); })) out.push(c);
    });
    return out;
  }

  /* ---------- расшифровка обозначения ---------- */
  function letterRow(l) { var r = null; (D.letters || []).forEach(function (x) { if (x.l === l) r = x; }); return r; }
  Y.decode = function (raw) {
    var s = lat(String(raw || '').replace(/\s+/g, '').replace(/[−–—]/g, '-')), m, out = null, z = (RC.LOC && RC.LOC.zones) || {};
    if (!s || s.length > 28) return null;
    /* лист: =03/4.3 */
    if ((m = /^=?(\d{1,2})\/(\d+)(?:\.(\d+))?$/.exec(s)) && /\//.test(s)) {
      return { kind: 'sheet', title: s, rows: [['Формат', 'ссылка на лист схемы'], ['Глава / раздел', m[1] + ' (условно)'], ['Лист', m[2] + (m[3] ? ', положение .' + m[3] + ' на сетке листа (условно)' : '')]], note: 'Формат «=глава/лист.положение» в этой схеме встречается в перечнях «где использовано»; расшифровка положения — условно, проверяйте по листу.' };
    }
    /* пара выводов 13-14 */
    if ((m = /^(\d)(\d)-(\d)(\d)$/.exec(s)) && m[1] === m[3] && +m[4] === +m[2] + 1) {
      var fn = { '1': 'размыкающий (NC)', '3': 'замыкающий (NO)', '5': 'размыкающий, специальная функция', '7': 'замыкающий, специальная функция' }[m[2]];
      if (fn) return { kind: 'pair', title: s, rows: [['Тип вывода', 'пара выводов контакта'], ['Порядковый номер контакта', m[1]], ['Функция (последняя цифра пары)', m[2] + '-' + m[4] + ' — ' + fn]], note: s === '95-96' ? 'Тепловое реле: размыкающий контакт цепи катушки.' : (s === '97-98' ? 'Тепловое реле: замыкающий контакт сигнала.' : '') };
    }
    if (/^(95-96|97-98)$/.test(s)) return { kind: 'pair', title: s, rows: [['Тип вывода', 'контакт теплового реле'], ['Функция', s === '95-96' ? 'размыкающий (NC) — в цепи катушки' : 'замыкающий (NO) — сигнал']], note: '' };
    if ((m = /^(\d)-(\d)$/.exec(s)) && +m[2] === +m[1] + 1 && +m[1] % 2 === 1) return { kind: 'pair', title: s, rows: [['Тип вывода', 'силовая пара контактора'], ['Вход / выход', m[1] + ' — со стороны сети, ' + m[2] + ' — к нагрузке']], note: '' };
    /* зона-элемент: +PD-A1[:3] */
    if ((m = /^([+=])?([A-Z]{1,3})-([A-Z]{1,4})(\d+[A-Z]?\d*)(?:[:.\/-]([A-Z0-9]+))?$/.exec(s)) && z[m[2]] !== undefined) {
      var cl = letterRow(m[3]);
      out = { kind: 'full', title: (m[1] || '+') + m[2] + '-' + m[3] + m[4] + (m[5] ? ':' + m[5] : ''), rows: [['Место (зона)', '+' + m[2] + ' — ' + z[m[2]]], ['Класс элемента', m[3] + (cl ? ' — ' + cl.n : ' — не из таблицы')], ['Номер', m[4]]], cls: m[3], zone: m[2], num: m[4], pin: m[5] };
      if (m[5]) out.rows.push(['Вывод / контакт', m[5]]);
      if (cl && cl.dev) out.note = 'Внимание: в этой схеме буква ' + m[3] + ' используется иначе, чем в IEC: ' + cl.here;
      var full = (m[1] || '+') + m[2] + '-' + m[3] + m[4];
      out.id = full;
      return out;
    }
    /* элемент без зоны: -X100F, K1, A1:3 */
    if ((m = /^-?([A-Z]{1,4})(\d+[A-Z]?\d*)(?::([A-Z0-9]+))?$/.exec(s))) {
      var c2 = letterRow(m[1]);
      if (!c2 && m[1].length > 1 && letterRow(m[1].charAt(0))) c2 = letterRow(m[1].charAt(0));
      if (!c2) return null;
      out = { kind: 'el', title: '-' + m[1] + m[2] + (m[3] ? ':' + m[3] : ''), rows: [['Класс элемента', m[1] + ' — ' + c2.n], ['Номер', m[2]]], cls: letterRow(m[1]) ? m[1] : c2.l, num: m[2], pin: m[3] };
      if (m[3]) out.rows.push(['Вывод / контакт', m[3]]);
      if (m[1] === 'A' && /^[1-4]$/.test(m[2]) && !m[3]) out.rows.push(['Возможно', 'вывод катушки A1/A2 (если это выводы контактора/реле) — условно']);
      if (c2.dev) out.note = 'Внимание: в этой схеме буква ' + c2.l + ' используется иначе, чем в IEC: ' + c2.here;
      return out;
    }
    return null;
  };
  function findActual(dec) {
    if (!dec || !dec.cls) return [];
    var li = locIdx(), res = [];
    var list = li.byCls[dec.cls] || [];
    list.forEach(function (e) {
      var seg = e.id.split('|').pop(), tail = seg.split('-').pop();
      if (dec.id && seg.toUpperCase() === dec.id) { res.unshift(e); return; }
      if (dec.num && tail === dec.cls + dec.num) res.push(e);
    });
    return res.slice(0, 8);
  }

  /* ---------- вёрстка ---------- */
  function svgBox(inner, vb, cls) { return '<svg class="' + cls + '" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + inner + '</svg>'; }
  function chips(arr) { return (arr || []).map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join(' '); }
  function kindName(k) { return k === 'el' ? 'электро' : 'механика / пневматика'; }
  function itemCard(it) {
    return '<div class="sy-it" data-sy="open" data-id="' + esc(it.id) + '"><div class="sy-thw">' + svgBox(it.svg, '0 0 80 60', 'sy-th') + '</div><div class="sy-ti"><b>' + esc(it.n) + '</b>' +
      (it.c && it.c.length ? '<div class="sy-ch">' + chips(it.c.slice(0, 5)) + '</div>' : '') + '<div class="small muted">' + esc(it.g) + ' · ' + kindName(it.k) + '</div></div></div>';
  }
  function seg(items, cur, act) {
    return '<div class="seg">' + items.map(function (x) { return '<button data-sy="' + act + '" data-v="' + x[0] + '"' + (cur === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function locList(r, max) {
    if (!r || !r.total) return '';
    var h = '<div class="sy-loc">';
    r.list.slice(0, max || 6).forEach(function (e) {
      h += '<button class="sy-lb" data-sy="loc" data-id="' + esc(e.id) + '"><b>' + esc(e.id.split('|').pop()) + '</b><span>' + esc(e.n) + '</span></button>';
    });
    if (r.total > (max || 6)) h += '<div class="small muted" style="margin-top:4px">…и ещё ' + (r.total - (max || 6)) + ' в «Где что».</div>';
    return h + '</div>';
  }
  function relChips(arr) {
    var h = '';
    (arr || []).forEach(function (id) { var it = byId(id); if (it) h += '<button class="chipbtn" data-sy="open" data-id="' + esc(id) + '">' + esc(it.n.replace(/\s*\(.*$/, '')) + '</button> '; });
    return h;
  }

  function decoderCard(q) {
    var dec = Y.decode(q); if (!dec) return '';
    var h = '<div class="card sy-dec"><div class="row"><b>🔎 Расшифровка «' + esc(dec.title) + '»</b></div><table class="sy-tb">';
    dec.rows.forEach(function (r) { h += '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; });
    h += '</table>';
    if (dec.note) h += '<div class="warnbox" style="margin-top:6px">' + esc(dec.note) + '</div>';
    var cl = dec.cls && letterRow(dec.cls);
    if (cl) {
      h += '<div class="small" style="margin-top:6px">' + esc(cl.here) + '</div><div style="margin-top:6px">' + relChips(cl.el) + '</div>';
    }
    var act = findActual(dec);
    if (act.length) {
      h += '<div class="small muted" style="margin-top:8px">Найдено в базе станка («Где что»):</div>' + locList({ total: act.length, list: act }, 6);
    } else if (dec.kind === 'full' || dec.kind === 'el') {
      h += '<div class="small muted" style="margin-top:8px">Такого элемента в базе «Где что» нет — смотрите по листу схемы или перечню.</div>';
    }
    return h + '</div>';
  }

  /* ---------- главный экран ---------- */
  function secBar() { return seg([['sym', '🔣 Символы'], ['codes', '🔤 Коды'], ['circ', '📐 Схемы']], ST.sec, 'sec'); }

  function renderResults() {
    prep();
    var h = '', q = ST.q.trim();
    if (q) {
      var dh = decoderCard(q), res = Y.find(q), cd = findCodes(q), ci = findCircuits(q);
      if (RC.Exact.on()) { // 1.68: точное совпадение
        var X = RC.Exact;
        res = D.items.filter(function (it) { return X.test([it._c, it._n, it._en, it._g, it._t].join(' \u2022 '), q); });
        cd = X.keep(cd, q, function (r) { return r.c + ' \u2022 ' + r.n + ' \u2022 ' + r.d; });
        ci = X.keep(ci, q, function (c) { return c.n + ' \u2022 ' + c.d + ' \u2022 ' + c.steps.join(' \u2022 '); });
        h += X.note(q);
      }
      h += dh;
      h += '<div class="small muted" style="margin:4px 2px 6px">Символы: найдено ' + res.length + (res.length > ST.more ? ', показано ' + ST.more : '') + '</div>';
      res.slice(0, ST.more).forEach(function (it) { h += itemCard(it); });
      if (res.length > ST.more) h += '<button id="sy-more" data-sy="more" style="width:100%;margin-bottom:8px">Показать ещё</button>';
      if (cd.length) {
        h += '<h4 style="margin:12px 2px 6px">В таблицах кодов</h4>';
        cd.forEach(function (r) { h += '<div class="sy-row" data-sy="code" data-sub="' + r.sub + '"><span class="chip">' + esc(r.c) + '</span> <b>' + esc(r.n) + '</b><div class="small muted">' + esc((r.d || '').slice(0, 140)) + '</div></div>'; });
      }
      if (ci.length) {
        h += '<h4 style="margin:12px 2px 6px">Типовые схемы</h4>';
        ci.forEach(function (c) { h += circuitCard(c); });
      }
      if (!res.length && !dh && !cd.length && !ci.length) h += '<div class="empty"><div class="big">🔍</div><div>Ничего не найдено.<br><span class="small">Попробуйте код (K, S, 13-14, A1), русское или английское слово: «реле», «clutch».</span></div></div>';
      return h;
    }
    if (ST.sec === 'sym') return renderCatalog();
    if (ST.sec === 'codes') return renderCodes();
    return renderCircList();
  }

  function renderCatalog() {
    var h = '', all = D.items;
    var kinds = [['', 'Все (' + all.length + ')'], ['el', '⚡ Электро (' + all.filter(function (x) { return x.k === 'el'; }).length + ')'], ['me', '⚙ Механика, пневматика (' + all.filter(function (x) { return x.k === 'me'; }).length + ')']];
    h += '<div class="row wrap" style="gap:6px;margin:4px 0">' + kinds.map(function (k) { return '<button class="chipbtn' + (ST.kind === k[0] ? ' on' : '') + '" data-sy="kind" data-v="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>';
    var gs = [];
    all.forEach(function (it) { if ((!ST.kind || it.k === ST.kind) && gs.indexOf(it.g) < 0) gs.push(it.g); });
    h += '<div class="row wrap" style="gap:6px;margin:4px 0 10px"><button class="chipbtn' + (!ST.cat ? ' on' : '') + '" data-sy="cat" data-v="">Все группы</button>' +
      gs.map(function (gname) { return '<button class="chipbtn' + (ST.cat === gname ? ' on' : '') + '" data-sy="cat" data-v="' + esc(gname) + '">' + esc(gname) + '</button>'; }).join('') + '</div>';
    var list = all.filter(function (it) { return (!ST.kind || it.k === ST.kind) && (!ST.cat || it.g === ST.cat); });
    var cur = '';
    list.forEach(function (it) {
      if (it.g !== cur) { cur = it.g; h += '<h4 class="sy-gh">' + esc(cur) + '</h4>'; }
      h += itemCard(it);
    });
    return h;
  }

  function renderCodes() {
    var h = seg([['letters', 'Буквы'], ['pairs', 'Выводы'], ['syntax', 'Синтаксис'], ['wires', 'Провода']], ST.sub, 'sub') + '<div style="height:10px"></div>';
    var li = locIdx(), i;
    if (ST.sub === 'letters') {
      h += '<div class="card small">Первая буква (или буквы) в обозначении элемента показывает его <b>класс</b> по IEC 81346-2 (прежде IEC 61346 / ГОСТ 2.710): K — реле и контакторы, M — двигатели, S — кнопки, X — клеммы. Справа — сколько таких позиций во всех схемах базы «Где что»; по каждой схеме — при раскрытии строки.<br><b>Схемы VDW местами отступают от IEC</b> (B = тормоза, L = фильтры и муфты, E — только модули ПЛК в RCE2+) — такие строки помечены.' + (D.verified ? '<div class="okbox" style="margin-top:8px">✓ ' + esc(D.verified) + '</div>' : '') + '</div>';
      D.letters.forEach(function (r) {
        var n = li.cnt[r.l] || 0, open = ST.open === r.l;
        h += '<div class="card sy-l' + (r.dev ? ' dev' : '') + '"><div class="row" data-sy="let" data-l="' + esc(r.l) + '"><span class="sy-big">' + esc(r.l) + '</span><div style="flex:1;min-width:0"><b>' + esc(r.n) + '</b><div class="small muted">' + esc(r.ex) + '</div></div><span class="chip' + (n ? '' : ' warn') + '">' + n + ' шт.</span></div>';
        if (open) {
          h += '<div class="small" style="margin-top:8px">' + esc(r.here) + '</div>';
          if (r.dev) h += '<div class="warnbox" style="margin-top:6px">Конвенция схем VDW (отличается от IEC) — проверяйте по перечню элементов вашей схемы.</div>';
          var bsc = (li.bySrc || {})[r.l] || {}, sn = RC.SYM.srcNames || {};
          if (Object.keys(bsc).length) h += '<div class="row wrap" style="gap:4px;margin-top:8px">' + Object.keys(sn).filter(function (k) { return bsc[k]; }).map(function (k) { return '<span class="chip">' + esc(sn[k]) + ': ' + bsc[k] + '</span>'; }).join('') + '</div>';
          if (r.el && r.el.length) h += '<div style="margin-top:8px">' + relChips(r.el) + '</div>';
          var arr = (li.byCls[r.l] || []);
          if (arr.length) h += '<div class="small muted" style="margin-top:8px">Примеры из базы станка:</div>' + locList({ total: arr.length, list: arr }, 8);
        }
        h += '</div>';
      });
    } else if (ST.sub === 'pairs') {
      h += '<div class="card small">Номера выводов и контактов. Для вспомогательных контактов: <b>первая цифра</b> — номер контакта по порядку (1, 2, 3…), <b>последняя пара</b> задаёт функцию: 1-2 — размыкающий (NC), 3-4 — замыкающий (NO).</div>';
      D.pairs.forEach(function (r) {
        h += '<div class="card"><div class="row"><span class="chip big">' + esc(r.c) + '</span><b style="flex:1">' + esc(r.n) + '</b></div><div class="small" style="margin-top:6px">' + esc(r.d) + '</div><div class="small muted" style="margin-top:4px">Пример: ' + esc(r.ex) + '</div>' +
          (r.el && r.el.length ? '<div style="margin-top:6px">' + relChips(r.el) + '</div>' : '') + '</div>';
      });
    } else if (ST.sub === 'syntax') {
      h += '<div class="card small">Как читать полное обозначение элемента на схеме и в базе станка. Введите обозначение в строке поиска (например, <b>+PD-A1</b>, <b>-X100F:3</b>, <b>=03/4.3</b>) — приложение расшифрует его по частям.</div>';
      D.syntax.forEach(function (r) {
        h += '<div class="card"><div class="row"><span class="chip big">' + esc(r.c) + '</span><b style="flex:1">' + esc(r.n) + '</b><span class="small muted">' + esc(r.ex) + '</span></div><div class="small" style="margin-top:6px">' + esc(r.d) + '</div></div>';
      });
      var zs = (RC.LOC && RC.LOC.zones) || {}, zk = Object.keys(zs);
      if (zk.length) {
        h += '<div class="card"><b>Зоны этого станка (+XX)</b><table class="sy-tb" style="margin-top:6px">' + zk.map(function (k) { return '<tr><td><b>+' + esc(k) + '</b></td><td>' + esc(zs[k]) + '</td></tr>'; }).join('') + '</table></div>';
      }
    } else {
      h += '<div class="warnbox" style="margin-bottom:10px">' + esc(RC.SYM.wireNote || D.wireNote) + '</div>';
      if (RC.SYM.din47100) {
        var WC = {}; D.wires.forEach(function (w) { WC[w.c] = w.hex; });
        h += '<div class="card"><b>Номер жилы → цвет (DIN 47100, из схемы RCi02)</b><div class="small muted" style="margin:4px 0 8px">' + esc(RC.SYM.dinNote) + '</div><div class="sy-din">' +
          RC.SYM.din47100.map(function (c, i) { var p = c.split('/'); return '<div class="sy-dn"><b>' + (i + 1) + '</b><span class="sy-sw">' + p.map(function (x) { var hx = WC[x] || '#888'; return '<i style="background:' + (hx === 'gny' ? 'linear-gradient(90deg,#2e7d32 50%,#fbc02d 50%)' : hx) + '"></i>'; }).join('') + '</span><span>' + esc(c) + '</span></div>'; }).join('') + '</div></div>';
      }
      h += '<div class="sy-wires">';
      D.wires.forEach(function (w) {
        var bg = w.hex === 'gny' ? 'repeating-linear-gradient(90deg,#2e7d32 0 8px,#fbc02d 8px 16px)' : w.hex;
        h += '<div class="card sy-w"><div class="sy-sw" style="background:' + bg + '"></div><div style="flex:1;min-width:0"><b>' + esc(w.c) + '</b> — ' + esc(w.ru) + '<div class="small muted">' + esc(w.use) + '</div></div></div>';
      });
      h += '</div>';
    }
    return h;
  }

  function circuitCard(c) {
    return '<div class="sy-it" data-sy="circ" data-id="' + c.id + '"><div class="sy-thw wide">' + svgBox(c.svg2, c.vb, 'sy-th sy-c') + '</div><div class="sy-ti"><b>' + esc(c.n) + '</b><div class="small muted">' + esc(c.d.slice(0, 110)) + '…</div></div></div>';
  }
  function renderCircList() {
    var h = '<div class="card small">Типовые схемы с показом двух состояний: переключайте «исходное» ↔ «работает» и читайте шаги. Схемы упрощены и показывают принцип; точные цепи станка — в схеме RCi02.</div>';
    Object.keys(D.circuits).forEach(function (k) { h += circuitCard(D.circuits[k]); });
    return h;
  }

  /* ---------- карточка символа ---------- */
  function stBar(it, withSt) {
    if (!it.svg2) return '';
    return '<div style="margin:8px 0 4px">' + seg([['0', '1 · исходное'], ['1', '2 · действует']], String(ST.st), 'st') + '</div>' +
      (it.st ? '<div class="small sy-cap">' + esc(it.st[ST.st] || '') + '</div>' : '');
  }
  function renderDetail(it) {
    var h = '<div class="row" style="margin-bottom:8px"><button data-sy="back">‹ Назад</button><span class="sp"></span><span class="chip">' + kindName(it.k) + '</span></div>';
    h += '<div class="card"><h3 style="margin:0 0 6px">' + esc(it.n) + '</h3>' +
      '<div class="sy-big-wrap">' + svgBox(ST.st && it.svg2 ? it.svg2 : it.svg, '0 0 80 60', 'sy-bigsvg') + '</div>' + stBar(it) +
      '<div class="row wrap" style="gap:6px;margin-top:8px">' + (it.c && it.c.length ? '<span class="small muted">Коды:</span> ' + chips(it.c) : '<span class="small muted">Буквенного кода нет</span>') + '</div>' +
      '<div class="small muted" style="margin-top:6px">Стандарт: ' + esc(it.std || '—') + ' · группа: ' + esc(it.g) + '</div></div>';
    h += '<div class="card"><h4 style="margin-top:0">Что это</h4><div>' + esc(it.d) + '</div><h4>Как работает</h4><div>' + esc(it.w) + '</div><h4>Где встречается</h4><div>' + esc(it.ex) + '</div>' +
      (it.kab ? '<div class="warnbox" style="margin-top:8px">Цвет и номер провода — по кабельному журналу станка («Где что» → Кабели).</div>' : '') + '</div>';
    var r = symLoc(it);
    if (r && r.total) {
      h += '<div class="card"><h4 style="margin-top:0">📍 На вашем станке (' + r.total + ')</h4><div class="small muted" style="margin-bottom:6px">Реальные позиции из базы «Где что». Коснитесь — откроется карточка элемента.</div>' + locList(r, 8) + '</div>';
    }
    if (it.ck && D.circuits[it.ck]) {
      h += '<div class="card"><h4 style="margin-top:0">📐 Как это работает в схеме</h4><div class="small">' + esc(D.circuits[it.ck].n) + '</div><button class="pri" data-sy="circ" data-id="' + it.ck + '" style="margin-top:8px">Показать схему</button></div>';
    }
    if (it.rel && it.rel.length) h += '<div class="card"><h4 style="margin-top:0">Связанные символы</h4>' + relChips(it.rel) + '</div>';
    return h;
  }
  function renderCircuit(c) {
    var h = '<div class="row" style="margin-bottom:8px"><button data-sy="back">‹ Назад</button></div>';
    h += '<div class="card"><h3 style="margin:0 0 6px">' + esc(c.n) + '</h3><div class="small" style="margin-bottom:8px">' + esc(c.d) + '</div>' +
      '<div class="sy-big-wrap">' + svgBox(ST.st ? c.svg2 : c.svg, c.vb, 'sy-bigsvg sy-c') + '</div>' +
      '<div style="margin:8px 0 4px">' + seg([['0', '1 · исходное'], ['1', '2 · работает']], String(ST.st), 'st') + '</div><div class="small sy-cap">' + esc(c.st[ST.st]) + '</div>' +
      '<div class="small muted" style="margin-top:6px">Цвет: <span style="color:var(--acc);font-weight:700">синий</span> — цепь под напряжением / ток идёт. Схема упрощена.</div></div>';
    h += '<div class="card"><h4 style="margin-top:0">Как это работает по шагам</h4><ol class="sy-ol">' + c.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>';
    h += '<div class="card"><h4 style="margin-top:0">Элементы на схеме</h4>' + relChips(c.el) + '</div>';
    return h;
  }

  /* ---------- навигация ---------- */
  function nav(sel, circ) {
    ST.stack.push({ sel: ST.sel, circ: ST.circ });
    if (ST.stack.length > 30) ST.stack.shift();
    ST.sel = sel; ST.circ = circ; ST.st = 0;
    RC.go('sym');
  }
  Y.open = function (id) { prep(); if (!byId(id)) return false; ST.q = ''; nav(id, null); return true; };
  Y.back = function () {
    if (S.tab !== 'sym') return false;
    if (ST.sel || ST.circ) { var p = ST.stack.pop() || {}; ST.sel = p.sel || null; ST.circ = p.circ || null; ST.st = 0; RC.go('sym'); return true; }
    return false;
  };

  RC.tabs.sym = function (view) {
    prep();
    var h = '';
    if (ST.sel && byId(ST.sel)) { view.innerHTML = renderDetail(byId(ST.sel)); }
    else if (ST.circ && D.circuits[ST.circ]) { view.innerHTML = renderCircuit(D.circuits[ST.circ]); }
    else {
      ST.sel = ST.circ = null;
      h += '<div class="card"><div class="row"><b>Условные обозначения</b><span class="sp"></span><span class="small muted">' + D.items.length + ' символов</span></div>' +
        '<div class="small muted" style="margin:4px 0 8px">Символ · код · рисунок · описание · пример. Ищите по названию, коду (K, S, 13-14, A1), по-английски или введите обозначение с чертежа (+PD-A1, -X100F) — оно будет расшифровано.</div>' +
        '<input type="search" id="sy-q" placeholder="Контактор, K1, 13-14, clutch, +PD-A1…" value="' + esc(ST.q) + '" autocomplete="off" autocapitalize="off">' +
        '<div class="row wrap" style="gap:6px;margin-top:8px">' + QUICK.map(function (q) { return '<button class="chipbtn" data-sy="q" data-v="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div></div>';
      h += '<div id="sy-secbar" style="margin-bottom:10px;' + (ST.q.trim() ? 'display:none' : '') + '">' + secBar() + '</div><div id="sy-res">' + renderResults() + '</div>';
      view.innerHTML = h;
      var inp = view.querySelector('#sy-q'), tm = null;
      if (inp) inp.oninput = function () {
        ST.q = inp.value; ST.more = 40;
        clearTimeout(tm);
        tm = setTimeout(function () {
          view.querySelector('#sy-res').innerHTML = renderResults();
          view.querySelector('#sy-secbar').style.display = ST.q.trim() ? 'none' : '';
        }, 120);
      };
    }
    view.onclick = function (e) {
      var t = e.target;
      while (t && t !== view && !(t.getAttribute && t.getAttribute('data-sy'))) t = t.parentNode;
      if (!t || t === view) return;
      var a = t.getAttribute('data-sy'), v = t.getAttribute('data-v'), id = t.getAttribute('data-id');
      if (a === 'open') { nav(id, null); }
      else if (a === 'circ') { nav(null, id); }
      else if (a === 'back') { Y.back(); }
      else if (a === 'st') { ST.st = +v; RC.go('sym', true); }
      else if (a === 'sec') { ST.sec = v; ST.open = ''; RC.go('sym'); }
      else if (a === 'sub') { ST.sub = v; ST.open = ''; RC.go('sym'); }
      else if (a === 'kind') { ST.kind = v; ST.cat = ''; RC.go('sym', true); }
      else if (a === 'cat') { ST.cat = v; RC.go('sym', true); }
      else if (a === 'q') { ST.q = v; ST.more = 40; RC.go('sym'); }
      else if (a === 'more') { ST.more += 40; view.querySelector('#sy-res').innerHTML = renderResults(); }
      else if (a === 'code') { ST.q = ''; ST.sec = 'codes'; ST.sub = t.getAttribute('data-sub'); ST.open = ''; RC.go('sym'); }
      else if (a === 'let') { var l = t.getAttribute('data-l'); ST.open = ST.open === l ? '' : l; RC.go('sym', true); }
      else if (a === 'loc') { if (RC.Where && RC.Where.open && RC.Where.open(id)) return; RC.toast('Элемент не найден в базе «Где что»'); }
    };
  };

  /* для тестов */
  Y._prep = prep; Y._locIdx = locIdx;
})(window);
