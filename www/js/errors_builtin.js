/* Встроенный справочник сообщений терминала (вкладка «Ошибки» → «Встроенный»): работает без загруженных документов.
   Источники: (1) каталог CRP — русский перевод руководства CRP/RCi/RCe, часть 3 «Сообщения об ошибках» (печатные стр. 174–286): код, заголовок, описание и действия;
   (2) каталог VDW — сообщения из файлов терминала (ErrorMessage XML): номер, заголовок RU/EN, описание и способ устранения.
   Часть русских заголовков и описаний VDW — перевод с английского текста файла (помечено «перевод»); разбор текста руководства на «описание/действия» автоматический — сверяйте со страницей. */
(function (g) {
  'use strict';
  var RC = g.RC, esc = RC.esc, $ = RC.$, E = RC.Errors, B = RC.ErrorsBuiltin = {};
  var ST = B.state = { q: '', src: 'all', open: {}, more: 50 };
  var list = null;

  function build() {
    if (list) return list;
    var out = [], Sm = g.Sim || {};
    if (Sm.CRPCAT) {
      var c = Sm.CRPCAT, s = c.s;
      c.r.forEach(function (r) {
        out.push({ k: 'CRP', code: String(r[0]), ru: r[1] || '', en: '', page: r[2], desc: r[3] >= 0 ? s[r[3]] : '', acts: (r[4] || []).map(function (i) { return s[i]; }), tr: false });
      });
    }
    if (Sm.VDWMSG) {
      var v = Sm.VDWMSG, t = v.s;
      v.r.forEach(function (r) {
        out.push({ k: 'VDW', code: String(r[0]), ru: t[r[1]] || '', en: t[r[2]] || '', page: 0, desc: r[4] >= 0 ? t[r[4]] : '', acts: r[5] >= 0 ? [t[r[5]]] : [], tr: !!(r[3] & 6), inCrp: !!(r[3] & 1) });
      });
    }
    // 1.58.0: сообщения нового HMI (MLC) и окон загрузки Windows HMI — по фото экранов пользователя (hmi.js)
    if (RC.HMI && RC.HMI.msgs) RC.HMI.msgs.forEach(function (m) {
      out.push({ k: 'HMI', code: m.c, ru: m.ru || m.en || m.uz, en: m.en && m.ru ? m.en : '', uz: m.uz || '', page: 0, desc: m.d || '', acts: m.a || [], tr: false, cond: !!m.cond });
    });
    list = out.map(function (e, i) { e.id = i; e.low = (e.code + ' ' + e.ru + ' ' + e.en + ' ' + (e.uz || '') + ' ' + e.desc + ' ' + e.acts.join(' ')).toLowerCase().replace(/ё/g, 'е'); return e; });
    // 1.53.2: записи с тем же кодом из другого источника (у большинства сообщений VDW пояснения нет — оно есть в каталоге CRP)
    var byCode = {}; list.forEach(function (e) { (byCode[e.code] = byCode[e.code] || []).push(e); });
    list.forEach(function (e) { e.twins = byCode[e.code].filter(function (x) { return x !== e; }); });
    return list;
  }
  function devLine(e) {
    var W = RC.Where, ds = W && W.devsForCode ? W.devsForCode(e.code) : [];
    return ds.length ? '<div class="small" style="margin-top:3px">🖧 Устройство контроллера (по совпадению названий, «условно»): ' + ds.slice(0, 4).map(function (d) { return '<a class="pg" data-dev="' + esc(d.id) + '" style="cursor:pointer">' + esc(d.n.slice(0, 44)) + '</a>'; }).join(', ') + '</div>' : '';
  }
  B.count = function () { return build().length; };
  B.all = function () { return build(); };
  B.search = function (q, exact) {
    var L = build().filter(function (e) { return ST.src === 'all' || e.k === ST.src; });
    q = String(q || '').trim().toLowerCase().replace(/ё/g, 'е');
    if (!q) return L.map(function (e) { return { e: e, score: 0 }; });
    if (exact && RC.Exact) { // 1.68: номер — только этот код; текст — фраза целиком
      var qc = RC.Exact.clean(q), num = /^\d+$/.test(qc);
      return L.filter(function (e) { return num ? String(e.code) === qc || (/^\d+$/.test(String(e.code)) && Number(e.code) === Number(qc)) : RC.Exact.test([e.code, e.ru, e.en, e.uz, e.desc, (e.acts || []).join(' \u2022 ')].join(' \u2022 '), qc); })
        .map(function (e) { return { e: e, score: 1 }; });
    }
    var m = /^"(.+)"$/.exec(q), words = m ? [m[1]] : q.split(/\s+/).filter(Boolean), res = [];
    var W = RC.Weaver, extra = [];
    // слова вопроса по-русски → английские термины офлайн-словаря (если есть)
    if (!m && W && W.DICT) W.DICT.forEach(function (d) { if (d.t.test(q)) d.en.split(' ').forEach(function (x) { if (extra.indexOf(x) < 0) extra.push(x); }); });
    L.forEach(function (e) {
      var sc = 0, all = true;
      if (/^\d+$/.test(q)) { if (e.code === q) sc = 100; else if (e.code.indexOf(q) === 0) sc = 20; else all = false; }
      else {
        words.forEach(function (w) {
          var stem = w.length > 5 ? w.slice(0, w.length - 2) : w;
          if (e.low.indexOf(stem) < 0) all = false; else sc += (e.ru.toLowerCase().indexOf(stem) >= 0 || e.en.toLowerCase().indexOf(stem) >= 0) ? 3 : 1;
        });
        if (!all && extra.length && !m) {
          var n = 0; extra.forEach(function (x) { if (e.en.toLowerCase().indexOf(x) >= 0) n++; });
          if (n >= Math.min(2, extra.length)) { all = true; sc = n; }
        }
      }
      if (all && sc) res.push({ e: e, score: sc });
    });
    return res.sort(function (a, b) { return b.score - a.score; }).slice(0, 300);
  };

  // 1.31.0: записи справочника → документ экспорта
  function errDoc(list, title) {
    var items = [];
    list.slice(0, 150).forEach(function (e) {
      items.push({ k: 'err', h: e.code + ' — ' + (e.ru || e.en), text: (e.en && e.ru !== e.en ? e.en + '\n' : '') + (e.uz ? e.uz + '\n' : '') + (e.k === 'CRP' ? 'Каталог CRP, стр. ' + e.page : e.k === 'HMI' ? 'По фото экранов терминала' + (e.cond ? ' (пояснение условно)' : '') : 'Файл терминала VDW'), md: false });
      var tw = (e.desc || e.acts.length || !e.twins) ? null : e.twins.filter(function (t) { return t.desc || t.acts.length; })[0];
      if (tw) { items.push({ k: 'note', h: 'Пояснение — из записи с тем же номером', text: (tw.k === 'CRP' ? 'Каталог CRP, стр. ' + tw.page : 'Файл терминала VDW') + (tw.ru ? ': ' + tw.ru : ''), md: false }); e = { code: e.code, desc: tw.desc, acts: tw.acts }; }
      if (e.desc) items.push({ k: 'info', h: 'Пояснение', text: e.desc, md: false });
      var ds = RC.Where && RC.Where.devsForCode ? RC.Where.devsForCode(e.code) : [];
      if (ds.length) items.push({ k: 'mach', h: 'Устройство контроллера (по совпадению названий, «условно»)', text: ds.slice(0, 6).map(function (d) { return d.n; }).join('\n'), md: false });
      if (e.acts.length) items.push({ k: 'fix', h: 'Что делать', text: e.acts.map(function (a) { return '• ' + a; }).join('\n'), md: false });
    });
    return { title: title, sub: '⚠️ Справочник сообщений · записей: ' + Math.min(150, list.length), items: items, warn: 'Сверяйте номер и пояснение со страницей руководства и обозначением на вашем станке.' };
  }
  B.doc = errDoc;
  B.draw = function (view, hasDocs) {
    var ex = RC.Exact.on() && !!String(ST.q || '').trim(), res = B.search(ST.q, ex), shown = res.slice(0, ST.more);
    var h = '<div class="card"><b>Встроенный справочник сообщений</b>' +
      '<div class="small muted" style="margin-top:4px">' + B.count() + ' сообщений: каталог CRP (русский перевод руководства, стр. 174–286), файлы терминала VDW (RU/EN) и сообщения с ваших фото экранов — новый HMI (MLC:…), окна загрузки Windows HMI, CAN-диагностика. Работает без документов и без ИИ.</div>' +
      (hasDocs ? '<div class="row" style="margin-top:6px"><button id="eb-doc">📄 Список кодов из моего документа</button></div>' : '') +
      '<div class="row" style="margin-top:8px"><input type="search" id="eb-q" placeholder="Номер (214), слова (датчик утка), по-русски или English" value="' + esc(ST.q) + '" style="flex:1">' + (RC.Attach ? RC.Attach.btn('eb-pic') : '') + '<button class="pri" id="eb-go">Найти</button></div>' +
      '<div class="row wrap" style="margin-top:6px;gap:6px">' + [['all', 'Все'], ['CRP', 'Каталог CRP'], ['VDW', 'Файлы VDW'], ['HMI', '🖥 Экраны HMI']].map(function (x) { return '<button data-src="' + x[0] + '"' + (ST.src === x[0] ? ' class="pri"' : '') + '>' + x[1] + '</button>'; }).join('') + (ST.q ? '<button id="eb-clr">Сбросить</button>' : '') + '</div></div>';
    h += '<div class="row" style="margin:4px 2px;align-items:center;gap:6px"><span class="small muted" style="flex:1">' + (ST.q ? 'Найдено: <b>' + res.length + '</b>' + (res.length >= 300 ? ' (первые 300)' : '') : 'Все записи по порядку (' + res.length + ')') + '</span>' +
      (RC.Share && res.length ? RC.Share.btn(function () { return errDoc(shown.map(function (x) { return x.e; }), ST.q ? 'Сообщения по запросу «' + ST.q + '»' : 'Справочник сообщений'); }) : '') + '</div>';
    if (ex) h += RC.Exact.note(ST.q);
    if (ST.q && RC.Base) h += RC.Base.blockHtml(ST.q, { title: 'В вашей базе', exact: ex });
    if (ST.q && RC.Atlas && !/^\d+$/.test(ST.q.trim())) h += RC.Atlas.blockHtml(ST.q);
    // для номера — только разговоры, где этот номер действительно упоминается
    // 1.55.0: коды приводов и модулей (Vacon F14, Lenze OC1, светодиоды…) — из раздела «В сети»
    if (ST.q && RC.Net && RC.Net.hitsHtml) h += RC.Net.hitsHtml(ST.q.trim());
    if (ST.q && RC.TG && RC.TG.blockHtml) { var qn = /^\d+$/.test(ST.q.trim()) ? ST.q.trim() : ''; h += RC.TG.blockHtml(ex ? ST.q : qn ? 'ошибка ' + qn + ' ' + qn : ST.q, ex ? { title: 'Было в канале (точно «' + ST.q.trim() + '»)', exact: true } : qn ? { title: 'Было в канале: упоминается «' + qn + '»', must: new RegExp('(^|\\D)' + qn + '(\\D|$)') } : { title: 'Было в канале', min: 4 }); }
    if (ST.q && !res.length) h += '<div class="card"><div class="small">Ничего не найдено. Попробуйте другое слово или номер; это не значит, что сообщения нет на станке.</div></div>';
    shown.forEach(function (x) {
      var e = x.e, open = !!ST.open[e.id], own = !!(e.desc || e.acts.length);
      // у записи нет своего пояснения → берём из записи с тем же кодом (обычно каталог CRP)
      var tw = own ? null : e.twins.filter(function (t) { return t.desc || t.acts.length; })[0], src = own ? e : tw;
      var body = src ? [src.desc].concat(src.acts.length ? ['Что делать: ' + src.acts.join(' • ')] : []).filter(Boolean).join('\n') : '';
      var srcName = function (t) { return t.k === 'CRP' ? 'каталог CRP (руководство), стр. ' + t.page : t.k === 'HMI' ? 'фото экранов терминала' : 'файл терминала VDW'; };
      h += '<div class="card err eb-card" data-id="' + e.id + '"><div class="row" style="align-items:flex-start;gap:8px"><span class="chip' + (e.k === 'CRP' ? ' ok' : '') + '" style="flex:0 0 auto">' + esc(e.code) + '</span><div style="flex:1;min-width:0">' +
        '<div><b>' + esc(e.ru || e.en) + '</b></div>' + (e.en && e.ru !== e.en ? '<div class="small muted">' + esc(e.en) + '</div>' : '') + (e.uz && e.uz !== e.ru ? '<div class="small muted">🇺🇿 ' + esc(e.uz) + '</div>' : '') +
        devLine(e) + '<div class="small muted">' + (e.k === 'CRP' ? 'каталог CRP, стр. ' + e.page : e.k === 'HMI' ? '🖥 по фото экранов терминала' + (e.cond ? ' · <span class="chip warn">условно</span>' : '') : 'файл терминала VDW' + (e.tr ? ' · перевод тренажёра' : '') + (e.inCrp ? ' · есть в каталоге CRP' : '')) + '</div></div><span class="eb-arr">' + (open ? '▴' : '▾') + '</span></div>';
      if (!open) {
        h += body ? '<div class="small" style="margin-top:6px;overflow-wrap:anywhere">' + (tw ? '<span class="muted">Пояснение (' + esc(srcName(tw)) + '): </span>' : '') + RC.accent(esc(body.slice(0, 140) + (body.length > 140 ? '…' : ''))) + '</div><a class="small" data-a="more" style="cursor:pointer">▾ полностью</a>'
          : '<div class="small muted" style="margin-top:6px">Пояснения нет ни в файле терминала, ни в каталоге CRP. <a class="small" data-a="more" style="cursor:pointer">▾ что можно сделать</a></div>';
      } else {
        if (tw) h += '<div class="small muted" style="margin-top:6px">В файле терминала VDW у этого сообщения только заголовок. Пояснение — из записи с тем же номером: ' + esc(srcName(tw)) + (tw.ru ? ' («' + esc(tw.ru) + '»)' : '') + '.</div>';
        if (src && src.desc) h += '<div class="bsec bsec-info sm"><div class="bsec-t">ℹ️ Пояснение</div><div class="bsec-x" style="white-space:pre-wrap;overflow-wrap:anywhere">' + RC.accent(esc(src.desc)) + '</div></div>';
        if (src && src.acts.length) h += '<div class="bsec bsec-fix sm"><div class="bsec-t">✅ Что делать</div><div class="bsec-x" style="overflow-wrap:anywhere">' + src.acts.map(function (a) { return '• ' + RC.accent(esc(a)); }).join('<br>') + '</div></div>';
        if (!src) h += '<div class="bsec bsec-info sm"><div class="bsec-t">ℹ️ Пояснение</div><div class="bsec-x">Ни в файле терминала VDW, ни в каталоге CRP (руководство, стр. 174–286) пояснения к этому номеру нет — там только заголовок. Попробуйте найти его в своих документах, в журнале канала или спросить ИИ (ответ ИИ — условно, сверяйте с документацией).</div></div>';
        var oth = own ? e.twins : e.twins.filter(function (t) { return t !== tw; });
        if (oth.length) h += '<div class="small" style="margin-top:4px">Тот же номер в другом источнике: ' + oth.map(function (t) { return '<a class="pg" data-twin="' + t.id + '" style="cursor:pointer">' + esc(t.ru || t.en) + '</a> <span class="muted">(' + esc(srcName(t)) + ')</span>'; }).join('; ') + '</div>';
        if (RC.HMI && RC.HMI.cardExtra) h += RC.HMI.cardExtra(e);
        if (src && src.k === 'HMI') h += '<div class="small muted" style="margin-top:4px">Тексты EN / RU / UZ — как на экранах терминала (русский интерфейс нового HMI переведён машинно). Пояснение составлено по смыслу текста и схемам' + (src.cond ? '; помечено «условно» — сверяйте с документацией VDW' : '') + '.</div>';
        if (src && src.k === 'CRP') h += '<div class="small muted" style="margin-top:4px">Текст — из русского руководства по эксплуатации терминала CRP, стр. ' + src.page + ' (печатный номер); разбивка на «пояснение» и «что делать» автоматическая.</div>';
        h += '<div class="row wrap" style="gap:6px;margin-top:6px"><a class="small" data-a="more" style="cursor:pointer">▴ свернуть</a><span class="sp"></span>' +
          (RC.searchFor && hasDocs ? '<button class="small" data-eb="find">🔍 В документах</button>' : '') + (RC.TG ? '<button class="small" data-eb="tg">📣 В канале</button>' : '') + (RC.chatDraft ? '<button class="small" data-eb="ai">💬 Спросить ИИ</button>' : '') +
          (RC.Share ? RC.Share.btn(function () { return errDoc([e], 'Сообщение ' + e.code); }) : '') + '</div>';
      }
      h += '</div>';
    });
    if (res.length > shown.length) h += '<div class="row" style="margin:8px 0"><button id="eb-more" style="flex:1">Показать ещё (' + (res.length - shown.length) + ')</button></div>';
    h += '<div class="small muted" style="margin:10px 2px">Справочник — перевод и разбор из файлов терминала и руководства; сверяйте номер и пояснение со страницей руководства и обозначением на вашем станке. Ничего не отправляется в сеть.</div>';
    view.innerHTML = h; if (RC.Net && RC.Net.wireDev) RC.Net.wireDev(view); if (RC.HMI) RC.HMI.wire(view);
    function go() { ST.q = $('#eb-q', view).value; ST.more = 50; ST.open = {}; B.draw(view, hasDocs); }
    var ebp = $('#eb-pic', view); if (ebp) ebp.onclick = function () { RC.Attach.ocrInto($('#eb-q', view), 'codes', go, 'Номер сообщения с фото'); };
    $('#eb-go', view).onclick = go; $('#eb-q', view).onkeydown = function (ev) { if (ev.key === 'Enter') go(); };
    var cl = $('#eb-clr', view); if (cl) cl.onclick = function () { ST.q = ''; ST.more = 50; B.draw(view, hasDocs); };
    var mo = $('#eb-more', view); if (mo) mo.onclick = function () { ST.more += 50; B.draw(view, hasDocs); };
    var dc = $('#eb-doc', view); if (dc) dc.onclick = function () { E.state.src = 'doc'; RC.go('errs', true); };
    [].forEach.call(view.querySelectorAll('[data-src]'), function (b) { b.onclick = function () { ST.src = b.getAttribute('data-src'); ST.more = 50; B.draw(view, hasDocs); }; });
    view.onclick = function (ev) {
      var dv = ev.target.closest('[data-dev]'); if (dv) { if (RC.Where && RC.Where.openDev) { RC.go('where'); RC.Where.openDev(dv.getAttribute('data-dev')); } return; }
      var tw = ev.target.closest('[data-twin]'); if (tw) { var id = tw.getAttribute('data-twin'); ST.open[id] = true; B.draw(view, hasDocs); var el = view.querySelector('.err[data-id="' + id + '"]'); if (el) el.scrollIntoView({ block: 'start' }); else { var t0 = build()[+id]; ST.q = t0.code; ST.src = 'all'; ST.open = {}; ST.open[id] = true; B.draw(view, hasDocs); } return; }
      var card = ev.target.closest('.eb-card'); if (!card) return;
      var e = build()[+card.getAttribute('data-id')], eb = ev.target.closest('[data-eb]');
      if (eb) {
        var w = eb.getAttribute('data-eb');
        if (w === 'find') RC.searchFor(e.code);
        else if (w === 'tg') { if (RC.TG && RC.TG.blockHtml) { var tmp = document.createElement('div'); tmp.innerHTML = '<button data-tgq="ошибка ' + esc(e.code) + '"></button>'; document.body.appendChild(tmp); tmp.firstChild.click(); tmp.remove(); } }
        else if (w === 'ai') RC.chatDraft('Сообщение терминала станка Van de Wiele № ' + e.code + ' «' + (e.ru || e.en) + '»' + (e.en && e.en !== e.ru ? ' (' + e.en + ')' : '') + '. Что оно означает, какие возможные причины и что проверить? Опирайся на документы; если в них нет — так и скажи.');
        return;
      }
      // нажатие по карточке (кроме ссылок и кнопок) — развернуть/свернуть
      if (ev.target.closest('button, a:not([data-a]), input, [data-share]')) return;
      if (window.getSelection && String(window.getSelection()).length > 2) return;
      ST.open[e.id] = !ST.open[e.id]; B.draw(view, hasDocs);
      var c2 = view.querySelector('.err[data-id="' + e.id + '"]'); if (c2 && c2.getBoundingClientRect().top < 0) c2.scrollIntoView({ block: 'start' });
    };
  };
})(window);
