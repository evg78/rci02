/* Вкладки: Поиск, Закладки документа, Избранное, Настройки */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, $ = RC.$, esc = RC.esc;
  function provName(p) { return RC.AI.PROVIDERS[p] ? RC.AI.PROVIDERS[p].name : p; }
  function readyDocs() { return S.docs.filter(function (d) { return d.status === 'ready'; }); }
  function needDocs(view, icon, text) {
    view.innerHTML = '<div class="empty"><div class="big">' + icon + '</div><h3>Нет готовых документов</h3><p>' + text + '</p><button class="pri" id="n-go">К документам</button>' + RC.DocAdd.gbtn() + '</div>';
    $('#n-go', view).onclick = function () { RC.go('docs'); };
  }

  /* =====================  ПОИСК  ===================== */
  var SS = { q: '', mode: 'exact', sel: null, last: null };
  var searchBusy = null;

  RC.tabs.search = function (view) {
    var docs = readyDocs();
    if (!docs.length) return needDocs(view, '🔍', 'Добавьте PDF и дождитесь статуса «Готов к поиску».');
    if (!SS.sel) SS.sel = {};
    var act = RC.activeDoc();
    var anySel = docs.some(function (d) { return SS.sel[d.id]; });
    if (!anySel) SS.sel[(act && act.status === 'ready' ? act : docs[0]).id] = true;
    var h = '<div class="card"><div class="row"><input type="search" id="s-q" placeholder="Слово, обозначение (S50, -X100F), лист (=03/1), стр. 76…" value="' + esc(SS.q) + '">' + (RC.Attach ? RC.Attach.btn('s-pic') : '') + '<button class="pri" id="s-go">Найти</button></div>' +
      '<div class="seg" style="margin-top:8px"><button data-m="exact" class="' + (SS.mode === 'exact' ? 'on' : '') + '">По словам</button><button data-m="smart" class="' + (SS.mode === 'smart' ? 'on' : '') + '">По смыслу (ИИ)</button></div>' +
      '<div class="small muted" style="margin-top:6px">' + (RC.Exact.on() ? '🎯 Включено «Точное совпадение»: ищется введённое целиком, без расширений и ИИ.' : SS.mode === 'exact' ? 'Слова, обозначения, листы, номера страниц, коды ошибок; русские запросы расширяются английскими терминами схемы.' : 'Обычная речь: ИИ переводит запрос в ключевые слова документа (передаётся только текст запроса и оглавление), поиск выполняется локально.') + '</div>';
    if (docs.length > 1) {
      var nSel = docs.filter(function (d) { return SS.sel[d.id]; }).length;
// 1.72.0: список документов свёрнут — при десятках файлов он занимал весь экран
      var one = nSel === 1 ? docs.filter(function (d) { return SS.sel[d.id]; })[0].name : '';
      h += '<details class="s-docs" id="s-docs"' + (SS.docsOpen ? ' open' : '') + '><summary><b class="small">Где искать: ' + (nSel === docs.length ? 'во всех документах (' + docs.length + ')' : nSel + ' из ' + docs.length) + '</b>' + (one ? '<span class="small muted"> · ' + esc(one) + '</span>' : '') + '</summary>' +
        '<div class="row" style="margin:6px 0;gap:6px"><button class="small bmini" id="s-all"' + (nSel === docs.length ? ' disabled' : '') + '>☑ Выделить всё</button><button class="small bmini" id="s-none"' + (nSel <= 1 ? ' disabled' : '') + '>☐ Снять</button></div><div class="row wrap">' + docs.map(function (d) { return '<label class="chip' + (SS.sel[d.id] ? '' : ' warn') + '" style="cursor:pointer"><input type="checkbox" data-d="' + d.id + '"' + (SS.sel[d.id] ? ' checked' : '') + '> ' + esc(d.name) + '</label>'; }).join('') + '</div></details>';
    } else h += '<div class="small muted" style="margin-top:6px">Документ: ' + esc(docs[0].name) + '</div>';
    h += '<div class="row" style="margin-top:6px">' + RC.DocAdd.btn('s-addd', '➕ Добавить документы') + '</div>';
    h += '</div>';
    if (SS.ret && RC.getDoc(SS.ret.docId)) h += '<div class="row" style="margin-bottom:8px"><button id="s-ret">↩ Вернуться в «' + esc(RC.getDoc(SS.ret.docId).name) + '», стр. ' + SS.ret.page + '</button></div>';
    h += '<div class="s-tools"><button id="s-cat">📚 Каталог компонентов</button><button id="s-trace">🧭 Трассировка</button><button id="s-diag">🩺 Журнал диагностики</button><button id="s-codes">🔢 Коды и разделы</button><button id="s-cmp">⇄ Сравнить ревизии</button><button id="s-cab">📷 Фото шкафа</button><button id="s-where">📍 Где что</button></div><div id="s-out"></div>';
    view.innerHTML = h;
    var sdd = $('#s-docs', view); if (sdd) sdd.addEventListener('toggle', function () { SS.docsOpen = sdd.open; });
    RC.DocAdd.wire(view, 's-addd', { title: 'для поиска', onAdded: function (ds) { ds.forEach(function (d) { SS.sel[d.id] = true; }); RC.toast('Новые документы будут отмечены для поиска, когда обработаются', 3200); } });
    var spic = $('#s-pic', view); if (spic) spic.onclick = function () { RC.Attach.ocrInto($('#s-q', view), '', function () { $('#s-go', view).click(); }); };
    $('#s-trace', view).onclick = function () { var sel = selectedDocs()[0] || docs[0]; if (sel && RC.Trace.state.docId !== sel.id) { RC.Trace.state.docId = sel.id; RC.Trace.state.page = null; RC.Trace.state.trail = []; RC.Trace.state.res = null; } RC.go('trace'); };
    $('#s-codes', view).onclick = function () { var sel = selectedDocs()[0] || docs[0]; if (sel) RC.Codes.state.docId = sel.id; RC.go('codes'); };
    $('#s-cmp', view).onclick = function () { RC.go('cmp'); };
    $('#s-cab', view).onclick = function () { RC.go('cab'); };
    $('#s-where', view).onclick = function () { RC.go('where'); };
    $('#s-diag', view).onclick = function () { S.diagCur = null; RC.go('diag'); };
    $('#s-cat', view).onclick = function () { var sel = selectedDocs()[0] || docs[0]; CS.docId = sel.id; CS.q = ''; CS.grp = ''; CS.lim = 120; RC.go('cat'); };
    if (SS.ret) { var rb = $('#s-ret', view); if (rb) rb.onclick = function () { var r = SS.ret; SS.ret = null; RC.openPage(r.docId, r.page); }; }
    var inp = $('#s-q', view);
    $('#s-go', view).onclick = function () { SS.q = inp.value; runSearch(); };
    inp.onkeydown = function (e) { if (e.key === 'Enter') { SS.q = inp.value; runSearch(); } };
    [].forEach.call(view.querySelectorAll('.seg button'), function (b) { b.onclick = function () { SS.q = inp.value; SS.mode = b.getAttribute('data-m'); SS.last = null; RC.go('search'); }; });
    [].forEach.call(view.querySelectorAll('input[data-d]'), function (c) { c.onchange = function () { SS.sel[c.getAttribute('data-d')] = c.checked; SS.q = inp.value; RC.go('search', true); }; });
    var sa = $('#s-all', view); if (sa) sa.onclick = function () { docs.forEach(function (d) { SS.sel[d.id] = true; }); SS.q = inp.value; SS.last = null; RC.go('search', true); };
    var sn = $('#s-none', view); if (sn) sn.onclick = function () { docs.forEach(function (d) { SS.sel[d.id] = false; }); var a0 = RC.activeDoc(); SS.sel[(a0 && a0.status === 'ready' ? a0 : docs[0]).id] = true; SS.q = inp.value; SS.last = null; RC.go('search', true); };
    $('#s-out', view).onclick = onResultClick;
    if (SS.last && SS.last.q === SS.q && !!SS.last.ex === RC.Exact.on()) renderResults(SS.last); else if (SS.q) runSearch();
  };

  // вызывается из просмотрщика: искать выделенный фрагмент по всем готовым документам
  RC.searchFor = function (text, ret, onlyIds) {
    text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    SS.q = text; SS.mode = 'exact'; SS.last = null; SS.ret = ret || null;
    SS.sel = {}; readyDocs().forEach(function (d) { SS.sel[d.id] = true; });
    if (onlyIds && onlyIds.length) { var any = false; readyDocs().forEach(function (d) { SS.sel[d.id] = onlyIds.indexOf(d.id) >= 0; if (SS.sel[d.id]) any = true; }); if (!any) readyDocs().forEach(function (d) { SS.sel[d.id] = true; }); }
    RC.go('search');
  };

  function selectedDocs() { return readyDocs().filter(function (d) { return SS.sel[d.id]; }); }

  function runSearch() {
    var q = (SS.q || '').trim(), out = $('#s-out'); if (!q || !out) return;
    var docs = selectedDocs(); if (!docs.length) { out.innerHTML = '<div class="warnbox">Выберите хотя бы один документ.</div>'; return; }
    if (searchBusy) searchBusy.cancelled = true;
    var job = searchBusy = { cancelled: false, h: null };
    out.innerHTML = '<div class="status">Поиск…</div>';
    var pre = Promise.resolve({ keywords: [], pages: [] }), note = '', ex = RC.Exact.on();
    if (SS.mode === 'smart' && !ex) {
      var prov = S.settings.provider, model = S.settings.model[prov], key = RC.getKey(prov);
      if (!key || !model) { out.innerHTML = '<div class="warnbox">Для поиска по смыслу нужен ключ API и выбранная модель (Настройки). Пока доступен точный поиск.</div>'; return; }
      if (docs.some(function (d) { return d.noCloud; }) && !RC.Usage.isLocal(prov)) { out.innerHTML = '<div class="warnbox">🔒 Среди выбранных документов есть помеченные «не отправлять в облако» — поиск по смыслу (ИИ) для них недоступен. Используйте точный поиск или локальный ИИ.</div>'; return; }
      pre = RC.ensureConsent(prov, 'текст вашего поискового запроса и оглавление выбранного документа (названия разделов и страниц).').then(function (ok) {
        if (!ok) return null;
        out.innerHTML = '<div class="status">ИИ формулирует ключевые слова… <button class="ghost" id="s-cancel">Отмена</button></div>';
        var c = $('#s-cancel'); if (c) c.onclick = function () { job.cancelled = true; if (job.h) job.h.cancel(); out.innerHTML = ''; };
        return RC.getSearcher(docs[0].id).then(function (Sx) {
          var hd = RC.AI.rewriteQuery({ provider: prov, model: model, key: key, query: q, index: docs.length === 1 && Sx ? Sx.index : null });
          job.h = hd; return hd.promise;
        }).catch(function (e) { if (job.cancelled) throw e; note = 'ИИ недоступен (' + (e.message || '').slice(0, 100) + ') — выполнен обычный поиск.'; return { keywords: [], pages: [] }; });
      });
    }
    pre.then(function (ai) {
      if (job.cancelled || ai === null) { if (ai === null) out.innerHTML = '<div class="warnbox">Без согласия на передачу данных доступен только точный поиск.</div>'; return; }
      return Promise.all(docs.map(function (d) { return RC.getSearcher(d.id).then(function (Sx) { return { d: d, S: Sx }; }); })).then(function (arr) {
        var res = [], devices = [], terms = [], hlT = [], missing = [];
        arr.forEach(function (x) {
          if (!x.S) { missing.push(x.d.name); return; }
          var r = RC.Search.search(x.S, q, ex ? { limit: 200, exact: true } : { limit: 30, extraWords: ai.keywords.join(' ') });
          r.results.forEach(function (it) { it.doc = x.d; res.push(it); });
          r.devices.forEach(function (dv) { dv.doc = x.d; devices.push(dv); });
          terms = terms.concat(r.terms); hlT = hlT.concat(r.hlTerms || r.terms);
          // страницы, предложенные ИИ по оглавлению, но не найденные текстовым поиском
          if (docs.length === 1) ai.pages.forEach(function (p) {
            if (!r.results.some(function (it) { return it.page === p; }) && x.S.index.pages[p - 1]) { var pg = x.S.index.pages[p - 1]; res.push({ doc: x.d, page: p, printed: pg.printed, title: pg.title, score: 0.5, why: ['предложено ИИ по оглавлению'], snippet: RC.Search.snippet(pg.text, ai.keywords) }); }
          });
        });
        res.sort(function (a, b) { return b.score - a.score; });
        SS.last = { q: SS.q, ex: ex, results: res.slice(0, ex ? 200 : 40), devices: devices, terms: terms.concat(ai.keywords), hl: hlT.concat(ai.keywords), keywords: ai.keywords, note: note, missing: missing };
        renderResults(SS.last);
      });
    }).catch(function (e) { if (!job.cancelled) out.innerHTML = '<div class="warnbox">Ошибка поиска: ' + esc(e.message || e) + '</div>'; });
  }

  var navDev = [];
  function renderResults(R) {
    var out = $('#s-out'); if (!out) return;
    var h = RC.Overview && R.q ? RC.Overview.html(R.q) : ''; navDev = [];
    if (R.note) h += '<div class="warnbox" style="margin-bottom:8px">' + esc(R.note) + '</div>';
    if (R.missing && R.missing.length) h += '<div class="warnbox" style="margin-bottom:8px">Не проиндексированы (обработайте заново): ' + esc(R.missing.join(', ')) + '</div>';
    if (R.keywords && R.keywords.length) h += '<div class="small muted" style="margin-bottom:6px">Ключевые слова от ИИ: ' + esc(R.keywords.join(', ')) + '</div>';
    if (R.devices.length) {
      h += '<div class="card"><b>Обозначения в документе</b>';
      R.devices.slice(0, 8).forEach(function (dv, dvi) {
        var pages = {}; dv.refs.forEach(function (r) { if (r[0]) pages[r[0]] = 1; });
        var pl = Object.keys(pages).map(Number).sort(function (a, b) { return a - b; });
        navDev[dvi] = { label: dv.d, items: pl.map(function (p) { return { d: dv.doc.id, p: p }; }) };
        h += '<div class="item"><div style="flex:1"><div class="t">' + esc(dv.d) + (dv.loc ? ' <span class="muted small">[+' + esc(dv.loc) + ']</span>' : '') + (dv.parent ? ' <span class="muted small">в составе ' + esc(dv.parent) + '</span>' : '') + '</div><div class="small">Страницы: ' + (pl.length ? pl.slice(0, 14).map(function (p) { return '<a class="pg" data-dv="' + dvi + '" data-d="' + dv.doc.id + '" data-p="' + p + '">' + p + '</a>'; }).join(', ') : 'не определены') + (pl.length > 14 ? ' …' : '') + '</div>' + (R.devices.length > 1 && S.docs.length > 1 ? '<div class="small muted">' + esc(dv.doc.name) + '</div>' : '') + '<div class="small muted">Источник: закладки PDF «Device tree» (прямое подтверждение)</div></div></div>';
      });
      h += '</div>';
    }
    if (!R.results.length) h += '<div class="empty"><p>' + (R.ex ? 'Точного совпадения нет. Снимите галочку «🎯 Точное совпадение», чтобы искать любые совпадения.' : 'Ничего не найдено. Попробуйте другое написание, английский термин, обозначение или режим «По смыслу».') + '</p></div>';
    else {
      h += '<div class="card res"><div class="row" style="align-items:center;gap:6px"><b style="flex:1">Найдено страниц: ' + R.results.length + '</b>' + (RC.Share ? RC.Share.btn(function () {
        var its = [];
        if (R.keywords && R.keywords.length) its.push({ k: 'note', h: 'Ключевые слова от ИИ', text: R.keywords.join(', '), md: false });
        (R.devices || []).slice(0, 8).forEach(function (dv) { var pg = {}; dv.refs.forEach(function (x) { if (x[0]) pg[x[0]] = 1; }); its.push({ k: 'mach', h: 'Обозначение ' + dv.d + (dv.loc ? ' [+' + dv.loc + ']' : ''), text: (dv.parent ? 'В составе ' + dv.parent + '\n' : '') + dv.doc.name + ', страницы: ' + (Object.keys(pg).sort(function (a, b) { return a - b; }).join(', ') || 'не определены'), md: false }); });
        R.results.slice(0, 80).forEach(function (r) { its.push({ k: 'src', h: r.doc.name + ' — стр. ' + r.page + (r.printed ? ' (' + r.printed + ')' : '') + (r.title ? ' · ' + r.title : ''), text: r.snippet + (r.why.length ? '\n' + r.why.join('; ') : ''), md: false }); });
        if (RC.Base && RC.Base.search) RC.Base.search(SS.q).slice(0, 10).forEach(function (o) { var b = o.r; its.push({ k: 'cause', h: 'Из вашей базы' + (b.date ? ' · ' + b.date : '') + (b.mach ? ' · станок ' + b.mach : ''), text: b.err + (b.cause ? '\nПричина: ' + b.cause : '') + (b.fix ? '\nРешение: ' + b.fix : ''), md: false }); });
        if (RC.MapTab && RC.MapTab.search) { var mf = []; ['rci02', 'crx82', 'crp92', 'rce2s', 'crt83'].forEach(function (k) { mf = mf.concat(RC.MapTab.search(SS.q, k)); }); if (mf.length) its.push({ k: 'mach', h: 'На карте станка: ' + mf.length, text: mf.slice(0, 20).map(function (it) { return it.i + ' — ' + it.n + ' (' + it.zr + ')'; }).join('\n'), md: false }); }
        return { title: 'Поиск: «' + SS.q + '»', sub: '🔍 Найдено страниц: ' + R.results.length + (R.results.length > 80 ? ' (в файле первые 80)' : ''), items: its };
      }) : '') + '</div>';
      R.results.forEach(function (r) {
        var sk = r.doc.id + ':' + r.page, seen = R.seen && R.seen[sk];
        h += '<div class="item tap' + (seen ? ' seen' : '') + '" data-d="' + r.doc.id + '" data-p="' + r.page + '"><div class="pgn chip" style="min-width:56px;text-align:center">стр. ' + r.page + '</div><div style="flex:1;min-width:0"><div class="t">' + (seen ? '<span class="seenmk">👁 </span>' : '') + (r.printed ? esc(r.printed) + ' · ' : '') + esc(r.title || 'без названия') + '</div>' +
          (S.docs.length > 1 ? '<div class="small muted">' + esc(r.doc.name) + '</div>' : '') +
          '<div class="sn">' + RC.accent(RC.Search.mark(esc(r.snippet), R.hl || R.terms)) + '</div>' + (r.why.length ? '<div class="small muted">' + esc(r.why.join('; ')) + '</div>' : '') + '</div></div>';
      });
      h += '</div>';
    }
    h += '<div id="s-other"></div>';
    if (RC.Atlas && SS.q) h += RC.Atlas.blockHtml(SS.q);
    if (RC.MapTab && SS.q) h += RC.MapTab.blockHtml(SS.q);
    if (RC.Base && SS.q) h += RC.Base.blockHtml(SS.q, { title: 'В вашей базе' });
    if (RC.TG && RC.TG.blockHtml && SS.q) h += RC.TG.blockHtml(SS.q, { title: 'Похожее было в канале' });
    if (RC.Photos && SS.q) h += RC.Photos.blockHtml(SS.q);
    out.innerHTML = h;
    otherDocs(R);
    if (RC.Photos) RC.Photos.wire(out);
    if (R.cur) { var ce = out.querySelector('.res .item[data-d="' + R.cur.split(':')[0] + '"][data-p="' + R.cur.split(':')[1] + '"]'); if (ce) setTimeout(function () { try { ce.scrollIntoView({ block: 'center' }); } catch (e) { } }, 30); }
  }

  // 1.72.0: поиск идёт по отмеченным документам, а здесь — проверка остальных: раньше «Ничего не найдено» не говорило, что ответ есть в соседнем файле
  function otherDocs(R) {
    var rest = readyDocs().filter(function (d) { return !SS.sel[d.id]; }); if (!rest.length || !R.q) return;
    function show() {
      var box = $('#s-other'); if (!box || SS.last !== R) return;
      var L = R.other || [], left = R.otherLeft || 0;
      if (!L.length) { box.innerHTML = left ? '<div class="small muted" style="margin:6px 2px">Проверяю остальные документы… осталось ' + left + '</div>' : ''; return; }
      box.innerHTML = '<div class="card bblk"><div class="row" style="align-items:center"><b style="flex:1">📚 Есть и в других документах: ' + L.length + (left ? ' <span class="small muted">(ещё проверяю ' + left + ')</span>' : '') + '</b>' + (L.length > 1 ? '<button class="small" data-oth="*">Искать во всех</button>' : '') + '</div>' +
        L.slice(0, 12).map(function (x) { return '<div class="item tap" data-oth="' + esc(x.id) + '"><div style="flex:1;min-width:0"><div class="t">' + esc(x.name) + '</div><div class="small muted">страниц: ' + x.n + (x.n >= 30 ? '+' : '') + ' · лучшая — стр. ' + x.page + '</div></div><span>›</span></div>'; }).join('') + '</div>';
      box.onclick = function (e) {
        var t = e.target.closest('[data-oth]'); if (!t) return; e.stopPropagation();
        var id = t.getAttribute('data-oth'); if (id === '*') L.forEach(function (x) { SS.sel[x.id] = true; }); else { SS.sel = {}; SS.sel[id] = true; }
        SS.last = null; RC.go('search');
      };
    }
    if (R.other) { show(); return; }
    R.other = []; R.otherLeft = rest.length; show();
    var i = 0;
    (function next() {
      if (SS.last !== R || i >= rest.length) return;
      var d = rest[i++], had = !!S.searchers[d.id];
      RC.getSearcher(d.id).then(function (Sx) {
        if (!Sx) return;
        var r = RC.Search.search(Sx, R.q, R.ex ? { limit: 200, exact: true } : { limit: 30 });
        // только уверенные совпадения: найдено обозначение или слово запроса есть в тексте страницы
        var ok = r.results.filter(function (x) { return (x.why && x.why.some(function (w) { return w !== 'номер страницы PDF'; })) || /qhit/.test(RC.Search.mark(esc(x.snippet), r.hlTerms || r.terms)); });
        if (ok.length) { R.other.push({ id: d.id, name: d.name, n: ok.length, page: ok[0].page, s: ok[0].score || 0 }); R.other.sort(function (a, b) { return b.s - a.s; }); }
        if (!had && S.searchers[d.id] && rest.length > 6) delete S.searchers[d.id]; // не держим в памяти индексы всех файлов
      }).catch(function () { }).then(function () { R.otherLeft = rest.length - i; show(); setTimeout(next, 0); });
    })();
  }

  // 1.61.0: просмотренные ответы помечаются, список прокручивается к текущему (виден после закрытия просмотрщика)
  function markSeen(i, d, p) {
    if (!SS.last) return;
    var r = i >= 0 ? SS.last.results[i] : null; if (r) { d = r.doc.id; p = r.page; }
    SS.last.seen = SS.last.seen || {}; SS.last.seen[d + ':' + p] = 1; SS.last.cur = d + ':' + p;
    var out = $('#s-out'); if (!out) return;
    var el = out.querySelector('.res .item[data-d="' + d + '"][data-p="' + p + '"]'); if (!el) return;
    el.classList.add('seen');
    if (!el.querySelector('.seenmk')) { var t = el.querySelector('.t'); if (t) t.insertAdjacentHTML('afterbegin', '<span class="seenmk">👁 </span>'); }
    try { el.scrollIntoView({ block: 'center' }); } catch (e) { }
  }
  function onResultClick(e) {
    var a = e.target.closest('[data-p]'); if (!a) return;
    var terms = SS.last ? SS.last.terms.filter(function (t, i, ar) { return t && ar.indexOf(t) === i; }).slice(0, 12) : [];
    var d = a.getAttribute('data-d'), p = +a.getAttribute('data-p'), nav = null, dvi = a.getAttribute('data-dv');
    if (dvi !== null && navDev[+dvi]) {
      var nd = navDev[+dvi], ix = -1; nd.items.forEach(function (it, i) { if (ix < 0 && it.d === d && it.p === p) ix = i; });
      if (nd.items.length > 1) nav = { items: nd.items, idx: Math.max(0, ix), label: nd.label, hl: terms };
    } else if (SS.last && SS.last.results && SS.last.results.length > 1 && a.closest('.res')) {
      var its = SS.last.results.map(function (r) { return { d: r.doc.id, p: r.page }; }), ix2 = -1;
      its.forEach(function (it, i) { if (ix2 < 0 && it.d === d && it.p === p) ix2 = i; });
      nav = { items: its, idx: Math.max(0, ix2), label: SS.last.q, hl: terms, onIdx: markSeen };
    }
    if (!nav && a.closest('.res')) markSeen(-1, d, p);
    RC.openPage(d, p, terms, nav);
  }

  /* =====================  ЗАКЛАДКИ ДОКУМЕНТА  ===================== */
  var BS = { docId: null, mode: 'toc', filter: '' };

  function tocHtml(nodes, docId, filter, depth) {
    var h = '';
    nodes.forEach(function (n) {
      var ru = RC.translateTitle(n.t);
      var match = !filter || (RC.Exact.on() ? RC.Exact.test(n.t + ' \u2022 ' + (ru || ''), filter) : n.t.toLowerCase().indexOf(filter) >= 0 || (ru && ru.toLowerCase().indexOf(filter) >= 0));
      var kids = n.c && n.c.length ? tocHtml(n.c, docId, filter, depth + 1) : '';
      if (!match && !kids) return;
      var label = '<span class="pgn">' + (n.p || '') + '</span><span style="flex:1"><span>' + esc(n.t || '—') + '</span>' + (ru ? '<span class="ru">' + esc(ru) + ' <i>(перевод приложения)</i></span>' : '') + (n.auto ? '<span class="ru"><i>сформировано приложением</i></span>' : '') + '</span>';
      if (kids) h += '<details' + (filter || depth < 0 ? ' open' : '') + '><summary><span ' + (n.p ? 'data-p="' + n.p + '" data-d="' + docId + '" style="color:var(--acc);font-weight:700"' : '') + '>' + (n.p ? '→ ' + n.p : '') + '</span> ' + esc(n.t) + (ru ? '<span class="ru">' + esc(ru) + ' <i>(перевод приложения)</i></span>' : '') + '</summary>' + kids + '</details>';
      else h += '<div class="leaf" ' + (n.p ? 'data-p="' + n.p + '" data-d="' + docId + '"' : '') + '>' + label + '</div>';
    });
    return h;
  }

  RC.tabs.bm = function (view) {
    var docs = readyDocs();
    if (!docs.length) return needDocs(view, '🔖', 'Закладки строятся по оглавлению PDF после индексации.');
    if (!BS.docId || !docs.some(function (d) { return d.id === BS.docId; })) BS.docId = (RC.activeDoc() && RC.activeDoc().status === 'ready' ? RC.activeDoc() : docs[0]).id;
    var doc = RC.getDoc(BS.docId);
    view.innerHTML = '<select id="b-doc">' + docs.map(function (d) { return '<option value="' + d.id + '"' + (d.id === BS.docId ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') + '</select><div class="row" style="margin-top:4px">' + RC.DocAdd.gbtn('➕ Добавить документы') + '</div>' +
      '<div class="seg" style="margin:8px 0"><button data-m="toc" class="' + (BS.mode === 'toc' ? 'on' : '') + '">Оглавление PDF</button><button data-m="user" class="' + (BS.mode === 'user' ? 'on' : '') + '">Мои закладки</button></div><div id="b-body"></div>';
    $('#b-doc', view).onchange = function () { BS.docId = this.value; RC.go('bm'); };
    [].forEach.call(view.querySelectorAll('.seg button'), function (b) { b.onclick = function () { BS.mode = b.getAttribute('data-m'); RC.go('bm'); }; });
    var body = $('#b-body', view);
    body.onclick = function (e) {
      var t = e.target.closest('[data-p]'); if (!t || e.target.closest('button')) return;
      if (t.tagName === 'SPAN') e.preventDefault();
      RC.openPage(t.getAttribute('data-d'), +t.getAttribute('data-p'));
    };
    if (BS.mode === 'toc') renderToc(body, doc); else renderUser(body, doc);
  };

  function renderToc(body, doc) {
    RC.loadIndex(doc.id).then(function (ix) {
      if (!ix || !ix.toc || !ix.toc.length) {
        body.innerHTML = '<div class="empty"><p>В документе нет оглавления или закладок, и приложению не удалось сформировать структуру автоматически.</p><p class="small">Добавляйте собственные закладки во вкладке «Мои закладки» или кнопкой 🔖 в просмотрщике.</p></div>'; return;
      }
      var h = '<input type="search" id="b-f" placeholder="Фильтр по названию…" value="' + esc(BS.filter) + '" style="margin-bottom:8px">';
      if (ix.tocAuto) h += '<div class="warnbox" style="margin-bottom:8px">В PDF нет встроенных закладок. Структура <b>сформирована приложением</b> автоматически по тексту первых страниц и может быть неполной.</div>';
      else h += '<div class="small muted" style="margin-bottom:6px">Оригинальные названия из PDF. Русская подпись — перевод приложения по словарю терминов, не часть документа.</div>';
      h += '<div class="card tree" id="b-tree">' + tocHtml(ix.toc, doc.id, BS.filter.toLowerCase(), 0) + '</div>';
      body.innerHTML = h;
      var f = $('#b-f', body);
      f.oninput = RC.debounce(function () { BS.filter = f.value; var t = $('#b-tree', body); t.innerHTML = tocHtml(ix.toc, doc.id, BS.filter.toLowerCase(), 0) || '<div class="empty">Ничего не найдено</div>'; }, 200);
    });
  }

  function renderUser(body, doc) {
    RC.DB.all('ubm').then(function (all) {
      var list = all.filter(function (b) { return b.docId === doc.id; }).sort(function (a, b) { return a.page - b.page; });
      var h = '<div class="row" style="margin-bottom:8px"><button class="pri" id="u-add">＋ Закладка</button><span class="sp"></span></div>';
      if (!list.length) h += '<div class="empty"><p>Своих закладок пока нет. Добавьте здесь или кнопкой 🔖 в просмотрщике.</p></div>';
      else h += '<div class="card">' + list.map(function (b) {
        return '<div class="item" data-id="' + b.id + '"><div class="pgn chip tapp" data-p="' + b.page + '" data-d="' + doc.id + '" style="cursor:pointer">стр. ' + b.page + '</div><div style="flex:1;min-width:0" class="tapp" data-p="' + b.page + '" data-d="' + doc.id + '"><div class="t">' + esc(b.title) + '</div><div class="small muted">' + RC.fmtDate(b.ts) + '</div></div><button data-a="edit">✎</button><button data-a="del" class="danger">✕</button></div>';
      }).join('') + '</div>';
      body.innerHTML = h;
      $('#u-add', body).onclick = function () {
        RC.prompt('Номер страницы (1–' + doc.pages + ')', '', 'Например, 76').then(function (pv) {
          var p = parseInt(pv, 10); if (pv === null) return;
          if (!(p >= 1 && p <= doc.pages)) { RC.toast('Некорректный номер страницы'); return; }
          return RC.prompt('Название закладки', '', 'Название').then(function (t) {
            if (t === null) return;
            return RC.DB.put('ubm', { id: RC.uid(), docId: doc.id, page: p, title: t.trim() || ('Стр. ' + p), ts: Date.now() }).then(function () { RC.go('bm', true); });
          });
        });
      };
      [].forEach.call(body.querySelectorAll('.item button'), function (b) {
        b.onclick = function (ev) {
          ev.stopPropagation();
          var id = b.closest('.item').getAttribute('data-id'), bm = list.filter(function (x) { return x.id === id; })[0];
          if (b.getAttribute('data-a') === 'del') RC.confirm('Удалить закладку?', bm.title, 'Удалить', true).then(function (ok) { if (ok) RC.DB.del('ubm', id).then(function () { RC.go('bm', true); }); });
          else RC.prompt('Название закладки', bm.title).then(function (t) { if (t !== null && t.trim()) { bm.title = t.trim(); RC.DB.put('ubm', bm).then(function () { RC.go('bm', true); }); } });
        };
      });
    });
  }

  /* =====================  ИЗБРАННОЕ  ===================== */
  var FS = { q: '', cat: '', sort: 'new' };

  RC.tabs.fav = function (view) {
    Promise.all([RC.DB.all('fav'), RC.DB.all('cats')]).then(function (r) {
      var all = r[0], cats = r[1].map(function (c) { return c.name; }).sort();
      all.forEach(function (f) { if (f.cat && cats.indexOf(f.cat) < 0) cats.push(f.cat); });
      var q = FS.q.toLowerCase();
      var list = all.filter(function (f) {
        if (FS.cat === '__none') { if (f.cat) return false; } else if (FS.cat && f.cat !== FS.cat) return false;
        if (!q) return true;
        var hay = [f.question, f.answer, f.note, f.docName, f.cat].join('\n');
        return RC.Exact.on() ? RC.Exact.test(hay, q) : hay.toLowerCase().indexOf(q) >= 0;
      });
      list.sort(function (a, b) {
        if (FS.sort === 'old') return a.ts - b.ts;
        if (FS.sort === 'doc') return (a.docName || '').localeCompare(b.docName || '') || b.ts - a.ts;
        if (FS.sort === 'cat') return (a.cat || '￿').localeCompare(b.cat || '￿') || b.ts - a.ts;
        return b.ts - a.ts;
      });
      var h = '<div class="card"><input type="search" id="f-q" placeholder="Поиск по вопросам, ответам, заметкам…" value="' + esc(FS.q) + '"><div class="row" style="margin-top:8px"><select id="f-cat"><option value="">Все категории</option><option value="__none"' + (FS.cat === '__none' ? ' selected' : '') + '>Без категории</option>' + cats.map(function (c) { return '<option' + (FS.cat === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select><select id="f-sort"><option value="new"' + (FS.sort === 'new' ? ' selected' : '') + '>Сначала новые</option><option value="old"' + (FS.sort === 'old' ? ' selected' : '') + '>Сначала старые</option><option value="doc"' + (FS.sort === 'doc' ? ' selected' : '') + '>По документу</option><option value="cat"' + (FS.sort === 'cat' ? ' selected' : '') + '>По категории</option></select></div><div class="row" style="margin-top:8px"><button id="f-newcat">＋ Категория</button><button id="f-note">＋ Заметка</button><span class="sp"></span><span class="small muted">' + list.length + ' из ' + all.length + '</span></div></div>';
      if (!all.length) h += '<div class="empty"><div class="big">⭐</div><p>Пока пусто. В чате нажмите «☆ В избранное» под ответом ИИ.</p></div>';
      list.forEach(function (f) {
        var doc = RC.getDoc(f.docId), gone = f.docId && !doc;
        if (f.docs) gone = f.docs.some(function (d) { return !RC.getDoc(d.id); });
        var cited = (f.pages || []);
        var ansHtml = f.kind === 'note' ? '' : f.docs ? RC.linkMulti(RC.md(f.answer || ''), { docs: f.docs, sentBy: f.sentBy || {} }) : RC.linkPages(RC.md(f.answer || ''), (function () { var s = {}; (f.sent || []).forEach(function (p) { s[p] = 1; }); return s; })(), doc ? doc.pages : 9999).replace(/<a class="pg( unv)?" data-p/g, function (a) { return a.replace('data-p', 'data-d="' + (doc ? doc.id : '') + '" data-p'); });
        h += '<div class="card fav" data-id="' + f.id + '">' +
          (f.question ? '<div class="q">' + esc(f.question) + '</div>' : '<div class="q">Заметка</div>') +
          '<div class="small muted">' + RC.fmtDate(f.ts) + ' · ' + esc(f.docName || '—') + (gone ? ' <span class="chip bad">' + (f.docs ? 'часть документов удалена' : 'документ удалён') + '</span>' : '') + (f.provider ? ' · ' + esc(provName(f.provider)) + ' ' + esc(f.model || '') : '') + (f.cat ? ' · <span class="chip">' + esc(f.cat) + '</span>' : '') + '</div>' +
          (ansHtml ? '<details style="margin-top:6px"><summary>Ответ ИИ</summary><div class="msg ai" style="max-width:100%;margin-top:6px">' + ansHtml + '</div></details>' : '') +
          (f.docs ? '<div class="srcs">' + (function () { var seen = {}; return (f.refs || []).filter(function (r) { var k = r.d + ':' + r.p; if (seen[k]) return false; seen[k] = 1; return true; }).map(function (r) { return '<a class="pg" data-d="' + (RC.getDoc(r.d) ? r.d : '') + '" data-p="' + r.p + '">' + r.l + ' стр. ' + r.p + '</a>'; }).join(''); })() + '</div>' : '') +
          (cited.length ? '<div class="srcs">' + cited.map(function (p) { return '<a class="pg" data-d="' + (doc ? doc.id : '') + '" data-p="' + p + '">стр. ' + p + '</a>'; }).join('') + '</div>' : '') +
          (f.note ? '<div class="okbox" style="margin-top:8px;white-space:pre-wrap">📝 ' + esc(f.note) + '</div>' : '') +
          (gone ? '<div class="small muted" style="margin-top:6px">Ссылки на страницы недоступны для удалённых документов. Ответ и заметка сохранены.</div>' : '') +
          '<div class="acts"><button data-a="note">📝 Заметка</button><button data-a="cat">Категория</button><button data-a="copy">Копировать</button><button data-a="del" class="danger">Удалить</button></div></div>';
      });
      view.innerHTML = h;
      $('#f-q', view).oninput = RC.debounce(function () { FS.q = $('#f-q').value; RC.go('fav', true); setTimeout(function () { var i = $('#f-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 0); }, 350);
      $('#f-cat', view).onchange = function () { FS.cat = this.value; RC.go('fav'); };
      $('#f-sort', view).onchange = function () { FS.sort = this.value; RC.go('fav'); };
      $('#f-newcat', view).onclick = function () { RC.prompt('Новая категория', '').then(function (v) { if (v && v.trim()) RC.DB.put('cats', { name: v.trim() }).then(function () { RC.go('fav', true); }); }); };
      $('#f-note', view).onclick = function () {
        RC.prompt('Заметка', '', 'Текст заметки', true).then(function (v) {
          if (!v || !v.trim()) return;
          var d = RC.activeDoc(), now = Date.now();
          RC.DB.put('fav', { id: RC.uid(), kind: 'note', docId: d ? d.id : null, docName: d ? d.name : '', question: '', answer: '', pages: [], note: v.trim(), cat: '', ts: now, mod: now }).then(function () { RC.go('fav', true); });
        });
      };
      view.onclick = function (e) {
        var a = e.target.closest('a.pg');
        if (a) { var did = a.getAttribute('data-d'); if (!did || !RC.getDoc(did)) { RC.toast('Исходный документ удалён — страница недоступна', 3800); return; } RC.openPage(did, +a.getAttribute('data-p')); return; }
        var b = e.target.closest('button[data-a]'); if (!b) return;
        var card = b.closest('.fav'), id = card.getAttribute('data-id'), f = all.filter(function (x) { return x.id === id; })[0], act = b.getAttribute('data-a');
        if (act === 'del') RC.confirm('Удалить из избранного?', f.question || f.note.slice(0, 80), 'Удалить', true).then(function (ok) { if (ok) RC.DB.del('fav', id).then(function () { clearFavMark(f); RC.go('fav', true); }); });
        else if (act === 'note') RC.prompt('Заметка', f.note || '', 'Ваша заметка…', true).then(function (v) { if (v !== null) { f.note = v; f.mod = Date.now(); RC.DB.put('fav', f).then(function () { RC.go('fav', true); }); } });
        else if (act === 'copy') RC.native.copy((f.question ? f.question + '\n\n' : '') + (f.answer || '') + (f.note ? '\n\nЗаметка: ' + f.note : '')).then(function () { RC.toast('Скопировано'); }, function () { RC.toast('Не удалось скопировать'); });
        else if (act === 'cat') {
          var bx = RC.modal('<h3>Категория</h3><div class="row wrap" id="c-list">' + cats.map(function (c) { return '<button data-c="' + esc(c) + '"' + (f.cat === c ? ' class="pri"' : '') + '>' + esc(c) + '</button>'; }).join('') + '</div><div class="row" style="margin-top:10px"><button id="c-new">＋ Новая</button><button id="c-none">Без категории</button><span class="sp"></span><button id="c-x">Закрыть</button></div>');
          function setCat(v) { f.cat = v; f.mod = Date.now(); Promise.all([RC.DB.put('fav', f), v ? RC.DB.put('cats', { name: v }) : null]).then(function () { RC.closeModal(); RC.go('fav', true); }); }
          [].forEach.call(bx.querySelectorAll('[data-c]'), function (x) { x.onclick = function () { setCat(x.getAttribute('data-c')); }; });
          bx.querySelector('#c-none').onclick = function () { setCat(''); };
          bx.querySelector('#c-x').onclick = RC.closeModal;
          bx.querySelector('#c-new').onclick = function () { RC.closeModal(); RC.prompt('Новая категория', '').then(function (v) { if (v && v.trim()) setCat(v.trim()); }); };
        }
      };
    });
  };
  function clearFavMark(f) {
    // снять отметку «в избранном» у сообщения чата
    var ms = S.msgs[f.docId]; if (!ms) return;
    var ch = false; ms.forEach(function (m) { if (m.favId === f.id) { delete m.favId; ch = true; } });
    if (ch) RC.DB.put('chats', { id: f.docId, docId: f.docId, messages: ms });
  }

  /* =====================  НАСТРОЙКИ  ===================== */
  RC.applyTheme = function () {
    var t = S.settings.theme || 'auto', el = document.documentElement;
    if (t === 'auto') { var d = RC.native.isDark(); if (d === null) el.removeAttribute('data-theme'); else el.setAttribute('data-theme', d ? 'dark' : 'light'); }
    else el.setAttribute('data-theme', t);
  };

  // 1.31.0: настройки — сворачиваемые группы (запоминается, какие открыты) + поиск по настройкам
  var SETOPEN = null, SETCOL = ['#0b5fd0', '#2e8b57', '#b7791f', '#6741d9', '#0c7d8c', '#d9480f', '#5c6670'];
  function groupSettings(view) {
    if (!SETOPEN) { SETOPEN = (S.settings.setOpen && typeof S.settings.setOpen === 'object') ? S.settings.setOpen : {}; }
    var cards = [].filter.call(view.children, function (c) { return c.classList.contains('card'); });
    var bar = document.createElement('div'); bar.className = 'setbar';
    bar.innerHTML = '<div class="row setq"><input type="search" id="set-q" placeholder="🔎 Найти настройку: ключ, тема…"></div><button class="small" id="set-all">▾ Раскрыть все</button><button class="small" id="set-none">▴ Свернуть</button>';
    view.insertBefore(bar, view.firstChild);
    var groups = cards.map(function (c, i) {
      var h3 = c.querySelector('h3'), title = h3 ? h3.textContent.trim() : 'Раздел ' + (i + 1), key = title.replace(/[^A-Za-zА-Яа-яЁё0-9]+/g, '').slice(0, 30);
      var d = document.createElement('details'); d.className = 'setg'; d.style.setProperty('--c', SETCOL[i % SETCOL.length]);
      var n = c.querySelectorAll('input,select,button').length;
      d.innerHTML = '<summary><span>' + RC.esc(title) + '</span><span class="sg-n">' + n + '</span></summary><div class="sg-b"></div>';
      if (h3) h3.remove();
      c.parentNode.insertBefore(d, c); d.lastChild.appendChild(c);
      if (SETOPEN[key]) d.open = true;
      d.addEventListener('toggle', function () { SETOPEN[key] = d.open; S.settings.setOpen = SETOPEN; RC.saveSettings(); });
      return d;
    });
    var q = bar.querySelector('#set-q');
    q.oninput = function () {
      var w = q.value.trim().toLowerCase();
      groups.forEach(function (d) { var hit = !w || (RC.Exact.on() ? RC.Exact.test(d.textContent, w) : d.textContent.toLowerCase().indexOf(w) >= 0); d.style.display = hit ? '' : 'none'; if (w && hit) d.open = true; });
    };
    bar.querySelector('#set-all').onclick = function () { groups.forEach(function (d) { d.open = true; }); };
    bar.querySelector('#set-none').onclick = function () { groups.forEach(function (d) { d.open = false; }); };
  }
  RC.tabs.set = function (view) {
    var st = S.settings, prov = st.provider, hasKey = !!RC.getKey(prov);
    var models = RC.AI.sorted(prov, st.models[prov] || []);
    var isManual = RC.AI.PROVIDERS[prov].kind === 'manual', isCustom = !!RC.AI.PROVIDERS[prov].custom;
    function claudeCard() {
      return '<div class="okbox" style="margin-top:8px"><label class="row"><input type="checkbox" id="cl-cite"' + (st.claudeCite !== false ? ' checked' : '') + '> <span><b>Цитаты Claude (Citations API).</b> Страницы схемы передаются отдельным документом, а Claude возвращает точные фрагменты и номера страниц — они показываются под ответом в разделе «📑 Цитаты». Если модель или запрос не поддерживают цитаты, запрос автоматически выполняется обычным способом. Расход токенов немного выше.</span></label>' +
        '<label class="row" style="margin-top:8px"><input type="checkbox" id="cl-auto"' + (st.claudeAuto !== false ? ' checked' : '') + '> <span><b>Автовыбор модели по режиму:</b> «⚡ Быстро» — новейшая Haiku (дешевле и быстрее), «🎯 Точно» — модель, выбранная ниже (если выбрана Haiku — новейшая Sonnet). Выбранная модель указывается в примечании к ответу.</span></label>' +
        '<div class="small muted" style="margin-top:6px">Кэширование: системная инструкция отправляется с пометкой кэша (экономия работает при серии вопросов в течение 5 минут и только для моделей с достаточным минимальным размером). Страницы схемы не кэшируются: они меняются от вопроса к вопросу, поэтому кэш для них не сработал бы.</div></div>';
    }
    function agentCard() {
      if (isManual) return '';
      if (!RC.Agent.supported(prov)) return '<div class="small muted" style="margin-top:8px">🧭 Режим агента доступен для Claude и OpenAI-совместимых сервисов без жёсткого лимита токенов; для выбранного провайдера он не используется.</div>';
      return '<div class="okbox" style="margin-top:8px"><label class="row"><input type="checkbox" id="ag-on"' + (st.agent === true ? ' checked' : '') + '> <span><b>🧭 Режим агента (экспериментально).</b> Страницы в запрос не вкладываются: ИИ сам ищет страницы, открывает нужные и идёт по перекрёстным ссылкам — шаг за шагом, до 10 запросов на вопрос («Быстро» — до 6). Инструменты только читают индекс на устройстве; ключи, настройки и удаление данных ИИ недоступны, закладку ИИ может лишь <i>предложить</i> — добавится после вашего подтверждения. Под ответом виден журнал шагов; ссылки на страницы, которые ИИ не открывал, помечаются ⚠. Расход токенов и время ответа выше, чем в обычном режиме; изображения страниц и цитаты Claude в этом режиме не используются. Если сервис или модель не принимает инструменты, запрос выполняется обычным способом. Не работает в режимах «Совет» и «Через приложения ИИ».</span></label></div>';
    }
    function customHost() { return RC.AI.customHostOf(st.customBase); }
    function customCard() {
      var host = customHost(), okH = host && RC.native.hostAllowed(host);
      return '<div class="small" style="margin:4px 0 2px"><b>🏠 Локальный ИИ — быстрый выбор:</b></div><div class="row wrap" style="gap:6px">' + RC.AIPlus.LOCAL.map(function (x, i) { return '<button class="small" data-lp="' + i + '">' + esc(x.n) + '</button>'; }).join('') + '</div>' +
        '<label class="f">Адрес сервера (https, до «/v1»; для локального ИИ — http://127.0.0.1:11434/v1 на телефоне или http://192.168.x.x:порт/v1 на ПК в сети)</label><input type="text" id="cu-base" value="' + esc(st.customBase || '') + '" placeholder="https://api.example.com/v1" autocapitalize="off" spellcheck="false">' +
        '<div class="row wrap" style="margin-top:8px"><button class="pri" id="cu-ok">Подтвердить адрес</button>' + (okH ? '<button id="cu-forget">Отозвать подтверждение</button>' : '') + '</div>' +
        '<div class="' + (okH ? 'okbox' : 'warnbox') + '" id="cu-state" style="margin-top:8px">' + (okH ? '✓ Сервер ' + esc(host) + ' подтверждён вами на этом устройстве: ключ и запросы уходят только на него.' : 'Адрес не подтверждён: пока вы не подтвердите его в окне Android, ключ и запросы на этот сервер не отправляются. Подтверждение хранится только на этом устройстве (при переносе данных на другое устройство его нужно дать заново).') + '</div>' +
        '<label class="f">Модель (идентификатор у вашего сервера)</label><input type="text" id="m-cus" value="' + esc(st.model.custom || '') + '" placeholder="например, @cf/meta/llama-3.3-70b-instruct-fp8-fast" autocapitalize="off" spellcheck="false">';
    }
    function manualCard() {
      var cur = st.model.manual || 'chatgpt';
      return '<div class="okbox" style="margin-top:8px">📱 <b>Работа по вашей подписке, без ключа API.</b> Приложение подготовит запрос по схеме (найденные страницы и ваш вопрос) и передаст его в установленное на телефоне приложение ИИ, где вы уже вошли в свой аккаунт. Ответ вы скопируете там и вернёте в беседу кнопкой «Вставить ответ».</div>' +
        '<label class="f">ИИ-приложение по умолчанию</label><select id="w-site">' + RC.AI.APPS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === cur ? ' selected' : '') + '>' + esc(x.name) + (RC.native.isInstalled(x.pkg) ? ' ✓ установлено' : '') + '</option>'; }).join('') + '</select>' +
        '<div class="row wrap" style="margin-top:8px"><button id="w-open">Открыть приложение ↗</button></div>' +
        '<label class="row small" style="margin-top:8px"><input type="checkbox" id="w-auto"' + (st.manualAutoSend !== false ? ' checked' : '') + '> <span>Сразу передавать запрос в приложение ИИ (он всегда копируется в буфер)</span></label>' +
        '<label class="f">Что отправлять</label><select id="w-fmt"><option value="proj"' + ((st.manualFmt || 'proj') === 'proj' ? ' selected' : '') + '>Для проекта «Вопросы по ткацким» — инструкция + только текущий вопрос</option><option value="q"' + (st.manualFmt === 'q' ? ' selected' : '') + '>Только вопрос</option><option value="full"' + (st.manualFmt === 'full' ? ' selected' : '') + '>Полный: инструкция + найденные страницы документов</option></select>' +
        '<label class="f">Ссылка на проект Claude «Вопросы по ткацким»</label><input id="w-proj" placeholder="https://claude.ai/project/…" value="' + esc(st.claudeProjectUrl || '') + '">' +
        '<label class="f">Куда отправлять в Claude</label><select id="w-tgt"><option value="proj"' + (st.claudeTarget !== 'chat' ? ' selected' : '') + '>В проект (откроется проект, запрос — вставить из буфера)</option><option value="chat"' + (st.claudeTarget === 'chat' ? ' selected' : '') + '>В новый чат (текст вставится сам, без файлов проекта)</option></select>' +
        '<div class="small muted" style="margin-top:6px">Проект Claude — это постоянное пространство с вашими файлами: схемы, коды ошибок, журнал неполадок. В проекте Claude ищет по файлам и в интернете, поэтому в запрос уходит только ваш вопрос.</div><div class="row wrap" style="margin-top:6px"><button id="w-projhelp">📁 Как создать проект «Вопросы по ткацким»</button></div>' +
        '<label class="row small" style="margin-top:10px"><input type="checkbox" id="w-ap"' + (st.claudeAutoPaste !== false ? ' checked' : '') + '> <span><b>Автовставка вопроса в Claude</b> — после «Отправить» вопрос сам появляется в поле сообщения проекта (нужна служба «Спецвозможности»)</span></label>' +
        '<label class="f">Название проекта в Claude (по нему служба находит проект)</label><input id="w-pname" value="' + esc(st.claudeProjName || 'Вопросы по ткацким') + '">' +
        '<label class="f">Как открывать проект</label><select id="w-open2"><option value="auto"' + ((st.claudeOpen || 'auto') === 'auto' ? ' selected' : '') + '>Авто: со службой — открыть Claude, служба сама зайдёт «Проекты → ' + esc(st.claudeProjName || 'Вопросы по ткацким') + '»; без службы — по ссылке</option><option value="url"' + (st.claudeOpen === 'url' ? ' selected' : '') + '>Всегда по ссылке на проект</option></select>' +
        '<div data-cpbox="w-cp" style="margin-top:4px">' + RC.ClaudePaste.html('w-cp') + '</div>' +
        '<div class="small muted" style="margin-top:8px">Вход выполняется в самом приложении ИИ — логин и пароль этому приложению не передаются и не запрашиваются. Ответ автоматически не читается: его нужно скопировать и вставить. Страницы можно приложить картинками (первые 2 страницы): в окне запроса отметьте «Приложить страницы картинками» — приложение попытается передать их в приложение ИИ вместе с текстом; принимает ли приложение вложения, зависит от него. Если приложение не найдено, откроется системное окно «Отправить». У подписки есть свои лимиты сообщений и длины.</div>';
    }
    var h = '<div class="card"><h3 style="margin-top:0">Искусственный интеллект</h3>' +
      '<label class="f">Провайдер ИИ</label><select id="p-sel">' + RC.AIPlus.ROUTES.map(function (x) { return '<option value="__' + x.id + '"' + (RC.AIPlus.defRoute() === x.id ? ' selected' : '') + '>' + esc(x.n) + '</option>'; }).join('') + RC.AI.ORDER.map(function (k) { var pv = RC.AI.PROVIDERS[k]; return '<option value="' + k + '"' + (k === prov && !RC.AIPlus.defRoute() ? ' selected' : '') + '>' + esc(pv.name) + (pv.exp ? ' (экспериментально)' : '') + (pv.kind !== 'manual' && RC.getKey(k) ? ' ✓' : '') + '</option>'; }).join('') + '</select>' + (RC.AIPlus.defRoute() ? RC.AIPlus.probeCard() : '') + '' +
      '<div class="row wrap" style="margin-top:8px"><button id="p-hc">🩺 Проверить и починить все ИИ</button><button id="p-disc">🔎 Найти и добавить ИИ</button></div>' +
      (RC.AI.PROVIDERS[prov].note ? '<div class="' + (RC.AI.PROVIDERS[prov].exp ? 'warnbox' : 'small muted') + '" style="margin-top:8px">' + esc(RC.AI.PROVIDERS[prov].note) + '</div>' : '') +
      (prov === 'claude' ? claudeCard() : '') + agentCard() + (isManual ? manualCard() : '') + (isCustom ? customCard() : '') + '<div' + (isManual ? ' hidden' : '') + '>' +
      '<div class="small muted" style="margin:6px 0">Подключение по <b>ключу API</b> (подписки ChatGPT, Gemini и Claude API-доступа не дают; вход в консоль провайдера выполняется в браузере, пароль в приложение не вводится и им не запрашивается). Смена провайдера не затрагивает документы, историю и избранное.</div>' +
      '<div class="' + (hasKey ? 'okbox' : 'warnbox') + '" id="k-state">' + (hasKey ? '🔒 Ключ сохранён на устройстве (Android Keystore).' : 'Ключ не задан.') + '</div>' +
      '<label class="f">Ключ API ' + esc(provName(prov)) + '</label><input type="password" id="k-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + (RC.AI.PROVIDERS[prov].noKey ? 'ключ не нужен — оставьте пустым' : RC.AI.PROVIDERS[prov].acct ? 'ACCOUNT_ID:API_TOKEN' : hasKey ? 'введите новый ключ для замены' : 'вставьте ключ') + '">' +
      '<div class="row wrap" style="margin-top:8px"><button id="k-web">Войти и получить ключ ↗</button></div><div class="row wrap" style="margin-top:8px"><button class="pri" id="k-save">Сохранить и проверить</button><button id="k-check"' + (hasKey ? '' : ' disabled') + '>Проверить подключение</button><button class="danger" id="k-del"' + (hasKey ? '' : ' disabled') + '>Удалить ключ</button></div><div id="k-msg" class="small" style="margin-top:6px"></div>' +
      (RC.AI.PROVIDERS[prov].manualModel ? '<label class="f">Модель (вводится вручную)</label><input type="text" id="m-man" list="m-hints" value="' + esc(st.model[prov] || '') + '" placeholder="' + esc(RC.AI.PROVIDERS[prov].modelHint || '') + '" autocapitalize="off" spellcheck="false"><datalist id="m-hints"><option value="' + esc(RC.AI.PROVIDERS[prov].modelHint || '') + '"></datalist><div class="small muted" style="margin-top:6px">У сервиса нет списка моделей. Актуальные идентификаторы — в документации провайдера.</div><div style="display:none">' : '') + '<label class="f">Модель</label><div class="row"><select id="m-sel">' + (models.length ? models.map(function (m) { return '<option value="' + esc(m.id) + '"' + (m.id === st.model[prov] ? ' selected' : '') + '>' + esc(RC.AI.modelLabel(prov, m)) + '</option>'; }).join('') : '<option value="">— сначала загрузите список —</option>') + '</select><button id="m-load"' + (hasKey ? '' : ' disabled') + '>Обновить список</button></div>' +
      (prov === 'openrouter' ? '<label class="row" style="margin-top:8px"><input type="checkbox" id="or-free"' + (st.orFree ? ' checked' : '') + '> <span>Только бесплатные модели (id с «:free»)</span></label>' : '') +
      '<div class="small muted" id="m-note">' + (models.length ? 'Показаны модели, доступные вашему ключу (' + models.length + '), сверху новые и мощные, ниже старые и слабые. Значки: <b>$</b> платно · <b>*</b> бесплатно (с лимитами) · <b>+</b> условно (пробные кредиты, срок или ограничения); значок определяется по правилам приложения и названию модели — уточняйте условия у провайдера. Доступность и поддержка изображений зависят от модели и тарифа.' : 'Список моделей запрашивается у провайдера по вашему ключу.') + '</div>' + (RC.AI.PROVIDERS[prov].manualModel ? '</div>' : '') + '</div></div>';

    // бесплатные ИИ и автопереключение
    var fbs = st.fallback = st.fallback || { on: false, list: [] };
    h += '<div class="card"><h3 style="margin-top:0">🆓 Бесплатные ИИ и автопереключение</h3>' +
      '<div class="small muted">Все эти сервисы дают бесплатный уровень с лимитами (условия определяют сами сервисы и могут меняться). Нажмите «Получить ключ ↗» — откроется страница создания ключа; затем «Ввести ключ». Отметьте «резерв», и при исчерпании лимита приложение само повторит вопрос у следующего. Бесплатные уровни слабее платных, а данные могут использоваться провайдером для улучшения продуктов — не отправляйте то, что нельзя раскрывать.</div>' +
      '<label class="row" style="margin:10px 0"><input type="checkbox" id="fb-on"' + (fbs.on ? ' checked' : '') + '> <span><b>Автоматически переключаться на резервный ИИ</b>, когда у текущего кончился лимит или баланс, ключ не принят или сервис недоступен</span></label>' +
      RC.AI.FREE.map(function (f) {
        var pv = RC.AI.PROVIDERS[f.id], has = !!RC.getKey(f.id);
        return '<div style="border-top:1px solid var(--line,#ddd);padding:8px 0"><div><b>' + esc(pv.name) + '</b> ' + (has ? '<span style="color:var(--ok)">✓ ключ есть</span>' : '<span class="muted">ключа нет</span>') + (pv.exp ? ' <span class="small muted">(эксп.)</span>' : '') + '</div>' +
          '<div class="small muted">' + esc(f.limits) + '</div>' +
          '<div class="row wrap" style="margin-top:6px"><label class="row small"><input type="checkbox" class="fb-c" data-p="' + f.id + '"' + (fbs.list.indexOf(f.id) >= 0 ? ' checked' : '') + '> <span>резерв</span></label><span class="sp"></span><button data-fa="get" data-p="' + f.id + '">Получить ключ ↗</button><button data-fa="set" data-p="' + f.id + '">Ввести ключ</button></div></div>';
      }).join('') + '</div>';

    // каталог бесплатных и пробных предложений
    h += '<div class="card" id="ks-card"><h3 style="margin-top:0">🔎 Поиск бесплатных и пробных ключей API</h3>' +
      '<div class="small muted">Каталог официальных предложений сервисов: бесплатный уровень с лимитами, пробные кредиты или ограничение по сроку. «Получить ключ ↗» открывает страницу, где вы создаёте <b>собственный</b> ключ. Приложение не ищет и не использует чужие, найденные в сети или утёкшие ключи. Безлимитного бесплатного ИИ не бывает: у всех есть лимиты по запросам, токенам или сроку, а условия меняются — пометка «сверено ' + esc(RC.AI.CATALOG_DATE) + '» значит, что условия сверены с документацией сервиса на эту дату, «не подтверждено» — что данные прежние: проверьте на сайте.</div>' +
      '<div class="row wrap" style="margin-top:8px"><input type="search" id="ks-q" placeholder="Поиск по названию и условиям" style="flex:1;min-width:140px"><select id="ks-t"><option value="all">Все</option><option value="free">' + RC.AI.CATALOG_TYPES.free + '</option><option value="trial">' + RC.AI.CATALOG_TYPES.trial + '</option><option value="paid">' + RC.AI.CATALOG_TYPES.paid + '</option></select></div>' +
      '<div class="small muted" style="margin:6px 0">Значки у моделей: <b>$</b> — платно · <b>*</b> — бесплатно (лимиты есть всегда) · <b>+</b> — условно (пробные кредиты, срок или ограничения). Значок ставится по правилам приложения и названию модели и может отличаться от текущих условий сервиса.</div>' +
      '<div id="ks-list"></div></div>';

    // работа в фоне
    h += '<div class="card" id="bg-card"><h3 style="margin-top:0">🔋 Работа в фоне</h3>' +
      '<div class="small muted">Если вы свернули приложение, перешли в другое или выключили экран, подготовка ответа продолжается: на это время приложение показывает уведомление «Готовлю ответ…» (служба переднего плана) и не даёт процессору уснуть. Если связь оборвалась, запрос автоматически повторяется до 3 раз.</div>' +
      ((RC.Voice.available() || RC.Voice.ttsAvailable()) ? '<label class="row" style="margin-top:10px"><input type="checkbox" id="vc-on"' + (st.voice !== false ? ' checked' : '') + '> <span>Голос: кнопки 🎤 (ввод вопроса) и 🔊 (озвучка ответа)</span></label>' : '') +
      '<label class="row" style="margin-top:10px"><input type="checkbox" id="bg-on"' + (st.bgWork !== false ? ' checked' : '') + '> <span>Продолжать готовить ответ в фоне</span></label>' +
      '<label class="row" style="margin-top:8px"><input type="checkbox" id="bg-ar"' + (st.autoResume !== false ? ' checked' : '') + '> <span>Если приложение было выгружено системой, пока готовился ответ, — сам повторить вопрос при следующем открытии (до 2 раз)</span></label>' +
      '<label class="row" style="margin-top:8px"><input type="checkbox" id="bg-nt"' + (st.bgNotify !== false ? ' checked' : '') + '> <span>Уведомлять, когда ответ готов (если приложение свёрнуто)</span></label>' +
      '<div class="small" id="bg-st" style="margin-top:8px"></div>' +
      '<div class="row wrap" style="margin-top:8px"><button id="bg-bat">Не ограничивать батарею для приложения</button><button id="bg-set">Настройки приложения (Android)</button></div><div class="small" id="bg-tip" style="margin-top:8px"></div>' +
      '<div class="small muted" style="margin-top:8px">Ограничения: в некоторых оболочках (Xiaomi, Huawei, Samsung и др.) есть собственная «экономия» или «спящие приложения» — её нужно отключить для этого приложения вручную. Если приложение закрыто смахиванием или выгружено системой, ответ прервётся: при открытии чата появится ошибка с кнопкой «Повторить».</div></div>';

    // пользовательские инструкции (промпты)
    var pr = st.prompts = st.prompts || {};
    h += '<div class="card"><h3 style="margin-top:0">Промпт (инструкции для ИИ)</h3>' +
      '<div class="small muted">Ваши инструкции добавляются к системному промпту приложения (стиль, язык, формат ответа, терминология). Они <b>не отменяют</b> жёсткие правила приложения: ссылки «стр. N», разделение фактов и предположений, запрет выдумывать содержимое схемы, электробезопасность.</div>' +
      '<label class="f">Общий промпт — для всех ИИ</label><textarea id="pr-common" rows="3" maxlength="2000" placeholder="Например: отвечай кратко, терминологию схемы оставляй на английском, добавляй перевод в скобках">' + esc(pr.common || '') + '</textarea>' +
      '<label class="f">Промпт для «' + esc(provName(prov)) + '» (выбранный выше провайдер)</label><textarea id="pr-prov" rows="3" maxlength="2000" placeholder="Дополнительно только для этого ИИ">' + esc(pr[prov] || '') + '</textarea>' +
      '<div class="row wrap" style="margin-top:8px"><button class="pri" id="pr-save">Сохранить промпт</button><button id="pr-clear">Очистить</button><span class="small muted" id="pr-note"></span></div></div>';

    h += '<div class="card"><h3 style="margin-top:0">Gemini-блокноты (NotebookLM)</h3>' +
      '<div class="warnbox">Блокноты Gemini/NotebookLM <b>недоступны приложению напрямую</b>: у Google нет публичного API для блокнотов личных аккаунтов, а входить в чужой аккаунт неофициальными способами приложение не будет. Ключ Gemini API с блокнотами не связан.</div>' +
      '<div class="small" style="margin-top:8px"><b>Как использовать материалы блокнота:</b> сохраните его исходные файлы (PDF, изображения; например, из Google Диска), если они у вас есть, в папку на телефоне и назначьте эту папку на вкладке «Документы» — файлы подхватятся автоматически, и ИИ сможет анализировать их вместе со схемой. Текст ответов блокнота можно скопировать в «Избранное» как заметку.</div>' +
      '<div class="row wrap" style="margin-top:8px"><button id="nb-gem">Открыть Gemini ↗</button><button id="nb-nlm">Открыть NotebookLM ↗</button><button id="nb-folder">К папке документов</button></div></div>';
    h += '<div class="card"><h3 style="margin-top:0">Контекст для ИИ</h3>' +
      '<label class="f">Страниц в запросе (макс.)</label><select id="o-pages">' + [3, 4, 6, 8, 12].map(function (n) { return '<option' + (st.maxPages === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>' +
      '<label class="f">Лимит текста, символов</label><select id="o-chars">' + [12000, 30000, 60000, 100000, 150000].map(function (n) { return '<option value="' + n + '"' + (st.maxChars === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>' +
      '<label class="f" style="margin-top:12px">📷 Поиск по фото: нечёткие надписи</label><select id="o-ocrai"><option value="auto"' + ((st.ocrAI || 'auto') === 'auto' ? ' selected' : '') + '>Если офлайн-распознавание не уверено — сразу через ИИ с фото</option><option value="ask"' + (st.ocrAI === 'ask' ? ' selected' : '') + '>Показать распознанное, ИИ — по кнопке</option><option value="off"' + (st.ocrAI === 'off' ? ' selected' : '') + '>Только офлайн (фото не уходит в интернет)</option></select><div class="small muted">ИИ с фото: Gemini, GPT, Claude, Grok или OpenRouter с vision-моделью. Отправляется только выделенный фрагмент снимка.</div>' +
      '<label class="row" style="margin-top:12px"><input type="checkbox" id="o-img"' + (st.useImages ? ' checked' : '') + '> <span>Отправлять изображения 2 главных страниц (нужна модель с поддержкой изображений; увеличивает трафик и стоимость)</span></label>' +
      '<label class="row" style="margin-top:8px"><input type="checkbox" id="o-plan"' + (st.planner ? ' checked' : '') + '> <span>Предварительный выбор страниц ИИ по оглавлению (точнее, но +1 запрос; передаётся оглавление)</span></label></div>';

    h += '<div class="card"><h3 style="margin-top:0">Просмотр PDF</h3><div class="seg"><button data-v="builtin" class="' + (st.viewer === 'builtin' ? 'on' : '') + '">Встроенный</button><button data-v="external" class="' + (st.viewer === 'external' ? 'on' : '') + '">Внешний (Moon+ Reader)</button></div>' +
      '<label class="f">Пакет внешнего просмотрщика</label><input type="text" id="v-pkg" value="' + esc(st.extPkg) + '"><div class="small muted" id="v-note" style="margin-top:6px"></div>' +
      '<div class="small muted" style="margin-top:6px">Moon+ Reader не имеет документированного способа открыть PDF на заданной странице, поэтому приложение открывает файл и показывает номер страницы. Если Moon+ не установлен, используется встроенный просмотрщик — установка Moon+ не требуется.</div></div>';

    var LK = RC.Lock, lkOn = LK && LK.enabled(), AUT = { '0': 'сразу', '1': 'через 1 мин', '5': 'через 5 мин', '15': 'через 15 мин', '60': 'через 1 час', '-1': 'только при запуске' };
    if (LK) h += '<div class="card"><h3 style="margin-top:0">🔒 Пароль на запуск</h3>' +
      (lkOn ? '<div class="okbox small">Включён: ' + (LK.cfg.type === 'pin' ? 'PIN' : 'пароль') + '. Блокировка при возврате — ' + (AUT[String(LK.cfg.auto)] || 'через 1 мин') + '.</div>' : '<div class="small muted">Сейчас приложение открывается без пароля. Можно задать PIN (4–8 цифр) или пароль — он будет спрашиваться при запуске и при возврате в приложение.</div>') +
      '<div class="row wrap" style="gap:6px;margin-top:8px">' + (lkOn ? '<button id="lk-chg">Изменить</button><button id="lk-now">🔒 Заблокировать сейчас</button><button id="lk-del">Убрать пароль</button>' : '<button class="pri" id="lk-set">Установить пароль</button>') + '</div>' +
      (lkOn ? '<label class="small" style="display:block;margin-top:8px">Блокировать при возврате</label><select id="lk-auto">' + [0, 1, 5, 15, 60, -1].map(function (v) { return '<option value="' + v + '"' + (String(LK.cfg.auto) === String(v) ? ' selected' : '') + '>' + AUT[String(v)] + '</option>'; }).join('') + '</select>' : '') + '</div>';
    h += '<div class="card"><h3 style="margin-top:0">Оформление</h3><div class="seg"><button data-t="auto" class="' + ((st.theme || 'auto') === 'auto' ? 'on' : '') + '">Системная</button><button data-t="light" class="' + (st.theme === 'light' ? 'on' : '') + '">Светлая</button><button data-t="dark" class="' + (st.theme === 'dark' ? 'on' : '') + '">Тёмная</button></div>' +
      '<label class="row" style="margin-top:10px"><input type="checkbox" id="o-acc"' + (st.accents !== false ? ' checked' : '') + '> <span><b>🎨 Цветовые акценты в тексте.</b> В ответах ИИ, справочнике ошибок, «Где что» и «Обозначениях» выделяются цветом: <span class="ac-d">-K12</span> обозначения, <span class="ac-u">24 В</span> величины, <span class="ac-w">Внимание</span> предупреждения; блоки «Ошибка», «Причина», «Решение» — своими цветами. Цвета подобраны для светлой и тёмной темы.</span></label>' +
      '<label class="row" style="margin-top:10px"><input type="checkbox" id="o-qhl"' + (st.qhl !== false ? ' checked' : '') + '> <span><b>🔆 Подсвечивать искомое после перехода.</b> Из Поиска, «Где что», «Ошибок», «Случаев» и других разделов: на открытой странице PDF (с приближением к найденному, ‹ › — по совпадениям) и на экране раздела слова запроса выделяются, внизу — плашка «1 из N».</span></label></div>';

    h += '<div class="card"><h3 style="margin-top:0">💾 Резервная копия и перенос данных</h3>' +
      '<div class="small muted">Все данные программы — документы (PDF и изображения), индексы поиска, беседы, избранное, закладки и настройки — можно сохранить в один файл (ZIP) и восстановить на этом или другом устройстве. Так работает перенос «устройство 1 ⇄ устройство 2» и защита от сбоев. API-ключи в копию по умолчанию не попадают: их можно добавить отдельным разделом, зашифрованным вашим паролем.</div>' +
      '<div class="row wrap" style="margin-top:10px"><button class="pri" id="bk-exp">⬆ Создать копию…</button><button id="bk-imp">⬇ Восстановить из копии…</button></div>' +
      '<div class="small" style="margin-top:10px">Последняя копия: <b>' + esc(RC.Backup.lastText()) + '</b></div>' +
      '<label class="row" style="margin-top:6px"><input type="checkbox" id="bk-auto"' + (st.bkAuto ? ' checked' : '') + '> <span>Делать копию самой раз в неделю — в «Документы/RCi02» (беседы, база, журналы, заметки, закладки и настройки; без PDF и без ключей API, файл не зашифрован)</span></label></div>';
    h += '<div class="card"><h3 style="margin-top:0">Приватность и данные</h3><div class="small">Документы, индексы, история и избранное хранятся только на этом устройстве. Провайдеру ИИ уходят: текст вопроса, текст отобранных страниц (и их изображения, если включено), предыдущие реплики диалога; для выбора страниц — оглавление. Весь PDF не отправляется.</div>' +
      '<label class="row" style="margin-top:8px"><input type="checkbox" id="o-consent"' + (RC.hasConsent(prov) ? ' checked' : '') + '> <span>Я согласен на передачу этих данных провайдеру «' + esc(provName(prov)) + '» (согласие запоминается для каждого провайдера отдельно)</span></label>' +
      '<div class="row wrap" style="margin-top:10px"><button id="x-chats">Удалить историю чатов</button><button id="x-idx">Удалить индексы</button><button class="danger" id="x-all">Удалить все данные</button></div></div>';

    h += '<div class="card" id="tl-card"><h3 style="margin-top:0">🧰 Оборудование, глоссарий, расходы</h3>' +
      '<div class="small muted" style="margin-bottom:8px">Профиль по умолчанию: <b>' + esc(RC.Profiles.defaultProfile().name) + '</b>. Свой профиль и нотацию документа можно задать в Документы → «Свойства».</div>' +
      '<div class="row wrap"><button id="t-prof">Профили оборудования</button><button id="t-gl">📖 Глоссарий (' + (st.glossary || []).length + ')</button><button id="t-mach">🏭 Станки / установки (' + RC.Machines.list().length + ')</button><button id="t-tpl">📋 Шаблоны</button><button id="t-pkin">📥 Принять пакет станка</button><button id="t-us">📊 Расходы и лимиты</button><button id="t-ab">О приложении</button></div>' +
      '</div><div class="card"><h3 style="margin-top:0">🔗 Связи разделов, быстрые ответы, проверка</h3>' +
      '<label class="row" style="margin-top:4px"><input type="checkbox" id="t-bapp"' + (st.baseInApp !== false ? ' checked' : '') + '> <span><b>🗄 Карточка «В вашей базе»</b> в Поиске, «Где что», справочнике ошибок и «Случаях».</span></label>' +
      '<label class="row" style="margin-top:10px"><input type="checkbox" id="t-bchat"' + (st.baseInChat !== false ? ' checked' : '') + '> <span><b>🗄 Записи базы под ответом ИИ-чата</b> (в «ℹ️ Подробности», значок 🗄).</span></label>' +
      '<label class="row" style="margin-top:10px"><input type="checkbox" id="t-bai"' + (st.baseToAI !== false ? ' checked' : '') + '> <span><b>🗄 Передавать ИИ подходящие записи базы</b> — до 5 записей (ошибка, причина, решение) добавляются к вопросу.</span></label>' +
      '<label class="row" style="margin-top:10px"><input type="checkbox" id="t-tgchat"' + (st.tgInChat !== false ? ' checked' : '') + '> <span><b>📣 Случаи из канала под ответом ИИ-чата.</b> В «ℹ️ Подробности» (значок 📣) — ссылки на похожие разговоры из Telegram-канала.</span></label>' +
      '<label class="row" style="margin-top:10px"><input type="checkbox" id="t-tgai"' + (st.tgToAI !== false ? ' checked' : '') + '> <span><b>📣 Передавать ИИ похожие случаи из канала.</b> До 3 похожих разговоров добавляются к вопросу как «журнал неполадок» — ИИ учитывает опыт бригады (это увеличивает запрос).</span></label>' +
      '<label class="row" style="margin-top:10px"><input type="checkbox" id="t-tgapp"' + (st.tgInApp !== false ? ' checked' : '') + '> <span><b>📣 Карточка «Было в канале»</b> в Поиске, «Где что» и справочнике ошибок.</span></label>' +
      '<label class="row" style="margin-top:10px"><input type="checkbox" id="t-quick"' + (st.quickAnswers !== false ? ' checked' : '') + '> <span><b>⚡ Быстрые ответы без ИИ.</b> Простые вопросы — код сообщения терминала («ошибка 261»), обозначение («что такое K75», «где S63A»), «на какой странице …» — приложение отвечает сразу из справочников и индекса документов на телефоне: без интернета и токенов. Под таким ответом есть кнопка «🤖 Спросить ИИ подробнее». Вопросы «почему / как проверить / что делать» всегда уходят ИИ.</span></label>' +
      '<label class="row" style="margin-top:10px"><input type="checkbox" id="t-ver"' + (st.verifyOn !== false ? ' checked' : '') + '> <span><b>Проверка обозначений в ответе ИИ.</b> После ответа приложение само сверяет названные в нём обозначения (K36, X100F…) с текстом страниц, на которые сослался ИИ, и показывает, что подтвердилось, а что нет. Выполняется на устройстве, без ИИ; проверяет присутствие обозначения, а не смысл.</span></label></div>';
    h += '<div class="card"><h3 style="margin-top:0">Справка</h3><div class="row wrap"><button id="h-conn">Подключение ИИ</button><button id="h-docs">Документы</button><button id="h-use">Как пользоваться</button><button id="h-safe">Безопасность</button><button id="h-lim">Ограничения</button></div><div class="small muted" style="margin-top:8px">Версия оболочки: ' + esc(RC.native.version()) + '</div></div>';
    view.innerHTML = h;
    var bka = view.querySelector('#bk-auto'); if (bka) bka.onchange = function () { RC.Backup.setAuto(this.checked); };
    groupSettings(view);
    (function () {
      var re = function () { RC.go('set', true); };
      var a = $('#lk-set', view); if (a) a.onclick = function () { RC.Lock.setupDialog(re); };
      a = $('#lk-chg', view); if (a) a.onclick = function () { RC.Lock.setupDialog(re); };
      a = $('#lk-del', view); if (a) a.onclick = function () { RC.Lock.removeDialog(re); };
      a = $('#lk-now', view); if (a) a.onclick = function () { RC.Lock.lock(); };
      a = $('#lk-auto', view); if (a) a.onchange = function () { RC.Lock.update({ auto: +a.value }).then(function () { RC.toast('Сохранено'); }); };
    })();
    var oq = $('#o-qhl', view); if (oq) oq.onchange = function () { st.qhl = oq.checked; RC.saveSettings(); };
    var oa = $('#o-acc', view); if (oa) oa.onchange = function () { st.accents = oa.checked; RC.saveSettings(); RC.toast(oa.checked ? 'Акценты включены' : 'Акценты выключены'); };
    var msg = $('#k-msg', view);
    function say(t, c) { msg.className = 'small ' + (c || ''); msg.textContent = t; msg.style.color = c === 'bad' ? 'var(--bad)' : c === 'ok' ? 'var(--ok)' : ''; }
    function fetchModels(key) {
      return RC.AI.listModels(prov, key).then(function (list) {
        st.models[prov] = list;
        if (!list.some(function (m) { return m.id === st.model[prov]; })) st.model[prov] = RC.AI.defaultModel(prov, list);
        RC.saveSettings(); return list;
      });
    }
    var phc = $('#p-hc', view); if (phc) phc.onclick = function () { RC.AIPlus.healthCheck(); };
    var pds = $('#p-disc', view); if (pds) pds.onclick = function () { RC.AIPlus.discover(); };
      $('#p-sel', view).onchange = function () { var v = this.value; if (v.indexOf('__') === 0) { st.defRoute = v.slice(2); st.probeAll = st.defRoute === 'probe'; } else { st.defRoute = ''; st.probeAll = false; st.provider = v; } RC.saveSettings(); (S.tab === 'set' && RC.go('set', true)); };
      if ($('#p-sel2', view)) $('#p-sel2', view).onchange = function () { st.provider = this.value; RC.saveSettings(); (S.tab === 'set' && RC.go('set', true)); };
    if (isManual) {
      $('#w-site', view).onchange = function () { st.model.manual = this.value; RC.saveSettings(); };
      $('#w-auto', view).onchange = function () { st.manualAutoSend = this.checked; RC.saveSettings(); };
      $('#w-fmt', view).onchange = function () { st.manualFmt = this.value; RC.saveSettings(); };
      $('#w-ap', view).onchange = function () { st.claudeAutoPaste = this.checked; RC.saveSettings(); };
      $('#w-pname', view).onchange = function () { st.claudeProjName = this.value.trim() || 'Вопросы по ткацким'; RC.saveSettings(); RC.toast('Название проекта сохранено', 2000); };
      $('#w-open2', view).onchange = function () { st.claudeOpen = this.value; RC.saveSettings(); };
      var cpb = view.querySelector('[data-cpbox="w-cp"]'); if (cpb) RC.ClaudePaste.wire(cpb, 'w-cp', function () { cpb.innerHTML = RC.ClaudePaste.html('w-cp'); RC.ClaudePaste.wire(cpb, 'w-cp'); });
      $('#w-projhelp', view).onclick = function () { RC.info('<h3 style="margin:0 0 6px">📁 Проект Claude «Вопросы по ткацким»</h3><ol class="small" style="padding-left:18px;margin:0">' +
        '<li>Распакуйте архив <b>Вопросы_по_ткацким_проект_Claude.zip</b> (набор файлов из данных программы: коды ошибок, каталог CRP, журнал неполадок бригады, тексты схем CRX82, CRP92, CRT, RCi02, RCE2+ и руководств, готовые разборы).</li>' +
        '<li>В Claude: <b>Projects → Create project</b>, название «Вопросы по ткацким».</li>' +
        '<li>Текст файла <b>00_Инструкция_проекта.md</b> вставьте в <b>Instructions</b> проекта, остальные файлы загрузите в <b>Files</b> (с компьютера удобнее: claude.ai в браузере). При желании добавьте и сами PDF схем (до 30 МБ каждый).</li>' +
        '<li>Включите в проекте поиск в интернете (значок настроек в поле сообщения → Web search).</li>' +
        '<li>Откройте проект, скопируйте ссылку (https://claude.ai/project/…) и вставьте её в поле «Ссылка на проект Claude» здесь, в настройках.</li>' +
        '<li>Теперь в чате приложения выберите «Через приложения ИИ → Claude»: запрос (инструкция + ваш вопрос + фото) скопируется в буфер и откроется проект — вставьте его в поле сообщения. Ответ скопируйте — приложение подхватит его само.</li></ol>' +
        '<p class="small muted" style="margin-top:6px">Проект живёт в вашем аккаунте Claude и доступен с телефона и компьютера. Новые случаи журнала можно добавлять в проект, загрузив обновлённый файл.</p>'); };
      $('#w-tgt', view).onchange = function () { st.claudeTarget = this.value; RC.saveSettings(); };
      $('#w-proj', view).onchange = function () { var v = this.value.trim(); if (v && !/^https:\/\/claude\.ai\//.test(v)) { RC.toast('Ссылка должна начинаться с https://claude.ai/', 3500); return; } st.claudeProjectUrl = v; RC.saveSettings(); RC.toast(v ? 'Ссылка на проект сохранена' : 'Ссылка удалена', 2000); };
      $('#w-open', view).onclick = function () { var x = RC.AI.app(st.model.manual), r = RC.native.shareToApp(x.pkg, ''); if (r !== 'launch' && !RC.native.openUrl(x.url)) RC.toast('Не удалось открыть ' + x.name, 4000); };
    }
    if (prov === 'claude') {
      $('#cl-cite', view).onchange = function () { st.claudeCite = this.checked; RC.saveSettings(); };
      $('#cl-auto', view).onchange = function () { st.claudeAuto = this.checked; RC.saveSettings(); };
    }
    if ($('#ag-on', view)) $('#ag-on', view).onchange = function () { st.agent = this.checked; RC.saveSettings(); RC.toast(this.checked ? 'Режим агента включён' : 'Режим агента выключен', 2200); };
    $('#fb-on', view).onchange = function () { fbs.on = this.checked; RC.saveSettings(); if (this.checked && !fbs.list.length) RC.toast('Отметьте хотя бы один резервный ИИ ниже', 3600); };
    [].forEach.call(view.querySelectorAll('.fb-c'), function (c) {
      c.onchange = function () {
        var on = {}; [].forEach.call(view.querySelectorAll('.fb-c'), function (x) { if (x.checked) on[x.getAttribute('data-p')] = 1; });
        fbs.list = RC.AI.FREE.map(function (f) { return f.id; }).filter(function (id) { return on[id]; }); RC.saveSettings();
        if (this.checked && !RC.getKey(this.getAttribute('data-p'))) RC.toast('Для этого ИИ ещё нет ключа — получите и введите его', 3600);
      };
    });
    [].forEach.call(view.querySelectorAll('[data-fa]'), function (b) {
      b.onclick = function () {
        var p = b.getAttribute('data-p');
        if (b.getAttribute('data-fa') === 'get') openWeb(RC.AI.PROVIDERS[p].keyUrl);
        else { st.provider = p; RC.saveSettings(); RC.go('set', true); setTimeout(function () { var k = document.getElementById('k-in'); if (k) { k.scrollIntoView({ block: 'center' }); k.focus(); } }, 150); }
      };
    });
    var orf = $('#or-free', view);
    if (orf) orf.onchange = function () { st.orFree = this.checked; RC.saveSettings(); var k = RC.getKey(prov); if (k) fetchModels(k).then(function () { (S.tab === 'set' && RC.go('set', true)); }, function () { }); else RC.toast('Фильтр сохранён; список моделей обновится после ввода ключа', 3200); };
    function openWeb(u) { RC.confirm('Открыть в браузере?', u, 'Открыть').then(function (ok) { if (ok && !RC.native.openUrl(u)) RC.toast('Не удалось открыть браузер: ' + u, 4500); }); }
    // каталог ключей
    (function () {
      var listEl = $('#ks-list', view), qEl = $('#ks-q', view), tEl = $('#ks-t', view);
      function draw() {
        var q = (qEl.value || '').trim().toLowerCase(), t = tEl.value;
        var items = RC.AI.CATALOG.map(function (e, i) { return { e: e, i: i }; }).filter(function (x) {
          return (t === 'all' || x.e.type === t) && (!q || (RC.Exact.on() ? RC.Exact.test(x.e.name + ' \u2022 ' + x.e.terms + ' \u2022 ' + x.e.id, q) : (x.e.name + ' ' + x.e.terms + ' ' + x.e.id).toLowerCase().indexOf(q) >= 0));
        });
        listEl.innerHTML = items.length ? items.map(function (x) {
          var e = x.e, has = e.id !== 'custom' && RC.getKey(e.id);
          return '<div style="border-top:1px solid var(--line,#ddd);padding:8px 0"><div><b>' + esc(e.name) + '</b> <span class="small muted">' + esc(RC.AI.CATALOG_TYPES[e.type]) + '</span>' + (has ? ' <span style="color:var(--ok)">✓ ключ есть</span>' : '') + '</div>' +
            '<div class="small muted">' + esc(e.terms) + '</div><div class="small ' + (e.v ? '' : 'muted') + '">' + (e.v ? '✓ условия сверены ' + esc(RC.AI.CATALOG_DATE) : '⚠ условия не подтверждены — проверьте на сайте') + '</div>' +
            '<div class="row wrap" style="margin-top:6px"><span class="sp"></span><button data-ks="get" data-i="' + x.i + '">Получить ключ ↗</button><button data-ks="use" data-i="' + x.i + '">Подключить</button></div></div>';
        }).join('') : '<div class="small muted">Ничего не найдено.</div>';
      }
      draw();
      qEl.oninput = draw; tEl.onchange = draw;
      listEl.onclick = function (ev) {
        var b = ev.target.closest ? ev.target.closest('[data-ks]') : null; if (!b) return;
        var e = RC.AI.CATALOG[+b.getAttribute('data-i')]; if (!e) return;
        if (b.getAttribute('data-ks') === 'get') openWeb(e.url);
        else { st.provider = e.id; RC.saveSettings(); RC.go('set', true); setTimeout(function () { var k = document.getElementById(e.id === 'custom' ? 'cu-base' : 'k-in'); if (k) { k.scrollIntoView({ block: 'center' }); k.focus(); } }, 150); }
      };
    })();
    // работа в фоне
    (function () {
      var stEl = $('#bg-st', view);
      function show() {
        var b = RC.native.bgState();
        if (!b) { stEl.className = 'small muted'; stEl.textContent = 'Состояние батареи и уведомлений видно только в приложении на телефоне.'; return; }
        stEl.className = 'small';
        stEl.innerHTML = 'Экономия заряда: ' + (b.ignoring ? '<b style="color:var(--ok)">приложение исключено из ограничений ✓</b>' : '<b>действует ограничение Android</b> — рекомендуется разрешить') + '<br>Уведомления: ' + (b.notif ? '<b style="color:var(--ok)">разрешены ✓</b>' : '<b>не разрешены</b> — разрешите в настройках Android для этого приложения (иначе «ответ готов» не будет показан)');
        $('#bg-bat', view).disabled = !!b.ignoring;
        var ex = RC.native.lastExit();
        stEl.innerHTML += '<br>Служба фона: ' + (b.active ? (b.svc ? '<b style="color:var(--ok)">работает ✓</b>' : '<b>не запущена</b>') : 'сейчас не нужна (ответ не готовится)') + (b.err ? ' · последняя ошибка запуска: ' + esc(b.err) : '') +
          '<br>Последняя остановка приложения по данным Android: ' + (ex ? esc(RC.exitText(ex)) + ' · ' + esc(RC.fmtDate(ex.ts)) : 'нет данных (доступно на Android 11+)');
        var mk = b.maker || '', tip = '';
        if (/xiaomi|redmi|poco/.test(mk)) tip = 'Xiaomi / Redmi / POCO: «Настройки приложения» → «Экономия заряда» → <b>Нет ограничений</b>; включите <b>Автозапуск</b>; в списке недавних приложений закрепите это приложение (значок замка или долгое нажатие на карточку).';
        else if (/huawei|honor/.test(mk)) tip = 'Huawei / Honor: «Настройки приложения» → «Батарея» → «Запуск приложений» → отключите автоматическое управление и включите все переключатели; закрепите приложение в списке недавних.';
        else if (/samsung/.test(mk)) tip = 'Samsung: «Настройки приложения» → «Батарея» → <b>Без ограничений</b>; в «Уход за устройством → Батарея → Фоновые ограничения» уберите приложение из «Спящих» и «Глубоко спящих»; закрепите приложение в недавних.';
        else if (/oppo|realme|oneplus|vivo|iqoo/.test(mk)) tip = 'OPPO / Realme / OnePlus / vivo: «Настройки приложения» → «Батарея» → разрешите работу в фоне и автозапуск; закрепите приложение в списке недавних.';
        else tip = 'На многих телефонах помогает: «Настройки приложения» → «Батарея» → «Без ограничений» и закрепление приложения в списке недавних.';
        $('#bg-tip', view).innerHTML = '<b>Если ответ всё равно прерывается:</b> ' + tip;
      }
      show();
      $('#bg-ar', view).onchange = function () { st.autoResume = this.checked; RC.saveSettings(); };
      $('#bg-set', view).onclick = function () { if (!RC.native.openAppSettings()) RC.toast('Не удалось открыть настройки. Откройте вручную: Настройки Android → Приложения → это приложение.', 5000); };
      $('#bg-on', view).onchange = function () { st.bgWork = this.checked; RC.saveSettings(); };
      $('#bg-nt', view).onchange = function () { st.bgNotify = this.checked; RC.saveSettings(); };
      $('#bg-bat', view).onclick = function () {
        if (!RC.native.bgRequestIgnoreBattery()) RC.toast('Не удалось открыть настройки батареи. Откройте их вручную: Настройки Android → Приложения → это приложение → Батарея.', 6000);
        setTimeout(show, 4000);
      };
      document.addEventListener('visibilitychange', function f() { if (S.tab !== 'set' || !document.body.contains(stEl)) { document.removeEventListener('visibilitychange', f); return; } if (!document.hidden) show(); });
    })();
    // «Свой сервер»
    if (isCustom) {
      var cuB = $('#cu-base', view);
      cuB.onchange = function () { st.customBase = this.value.trim().replace(/\/+$/, ''); RC.saveSettings(); };
      [].forEach.call(view.querySelectorAll('[data-lp]'), function (b) { b.onclick = function () { var x = RC.AIPlus.LOCAL[+b.getAttribute('data-lp')]; cuB.value = x.u; st.customBase = x.u.replace(/\/+$/, ''); if (x.m && !st.model.custom) st.model.custom = x.m; RC.saveSettings(); RC.toast(x.tip, 6000); if (/x\.x/.test(x.u)) { cuB.focus(); try { cuB.setSelectionRange(x.u.indexOf('x.x'), x.u.indexOf('x.x') + 3); } catch (e) { } } }; });
      $('#cu-ok', view).onclick = function () {
        var v = cuB.value.trim().replace(/\/+$/, '');
        var hn = RC.AI.customHostOf(v);
        if (!hn) { RC.toast('Нужен адрес вида https://api.example.com/v1 (http допустим только для http://127.0.0.1:порт/v1 и http://localhost:порт/v1)', 5200); return; }
        st.customBase = v; RC.saveSettings();
        RC.native.allowHost(hn).then(function () { RC.toast('Адрес подтверждён'); (S.tab === 'set' && RC.go('set', true)); }, function (e) { RC.toast(e && e.message ? e.message : 'Адрес не подтверждён', 4500); });
      };
      if ($('#cu-forget', view)) $('#cu-forget', view).onclick = function () { RC.native.forgetHost(customHost()); RC.toast('Подтверждение отозвано'); (S.tab === 'set' && RC.go('set', true)); };
      $('#m-cus', view).onchange = function () { st.model.custom = this.value.trim(); RC.saveSettings(); RC.toast('Модель сохранена'); };
    }
    $('#bk-exp', view).onclick = function () { if (RC.Backup) RC.Backup.exportFlow(); };
    $('#bk-imp', view).onclick = function () { if (RC.Backup) RC.Backup.importFlow(); };
    $('#nb-gem', view).onclick = function () { openWeb('https://gemini.google.com/'); };
    $('#nb-nlm', view).onclick = function () { openWeb('https://notebooklm.google.com/'); };
    $('#nb-folder', view).onclick = function () { RC.go('docs'); };
    $('#k-web', view).onclick = function () {
      var url = RC.AI.PROVIDERS[prov].keyUrl;
      RC.confirm('Открыть страницу ключей?', 'Откроется браузер: ' + url + '. Войдите в аккаунт ' + provName(prov) + ', создайте ключ API, скопируйте его и вернитесь в приложение, чтобы вставить ключ.', 'Открыть').then(function (ok) { if (ok && !RC.native.openUrl(url)) RC.toast('Не удалось открыть браузер. Откройте адрес вручную: ' + url, 5000); });
    };
    $('#k-save', view).onclick = function () {
      var k = $('#k-in').value.trim(); if (!k && isCustom && RC.AI.isLocalHost(customHost())) k = 'ollama'; if (!k && RC.AI.PROVIDERS[prov].noKey) k = 'anon'; // сервис работает без ключа (анонимный лимит) // локальному серверу ключ не нужен — подставляется условный
      if (!k) { say('Введите ключ.', 'bad'); return; }
      var pv = RC.AI.PROVIDERS[prov];
      if (isCustom) {
        if (!customHost() || !RC.native.hostAllowed(customHost())) { say('Сначала укажите адрес сервера и подтвердите его кнопкой выше.', 'bad'); return; }
        say('Проверка ключа…');
        fetchModels(k).then(function (list) { RC.native.secureSet('key_' + prov, k); say('Ключ сохранён. Доступно моделей: ' + list.length + '.', 'ok'); setTimeout(function () { (S.tab === 'set' && RC.go('set', true)); }, 1200); })
          .catch(function (e) {
            if (e.kind === 'auth') { say('Ключ отклонён сервером: ' + e.message + ' Ключ не сохранён.', 'bad'); return; }
            RC.native.secureSet('key_' + prov, k); say('Ключ сохранён, но список моделей получить не удалось (' + e.message + '). Укажите модель вручную; корректность проверится при первом вопросе.', 'ok');
          });
        return;
      }
      if (pv.kind === 'pplx' || pv.noList) { RC.native.secureSet('key_' + prov, k); say('Ключ сохранён. Проверочного запроса у сервиса нет — корректность проверится при первом вопросе. Не забудьте указать модель.', 'ok'); setTimeout(function () { (S.tab === 'set' && RC.go('set', true)); }, 1400); return; }
      say('Проверка ключа…');
      fetchModels(k).then(function (list) {
        RC.native.secureSet('key_' + prov, k); say((pv.noAuthList ? 'Ключ сохранён, список моделей загружен (' + list.length + '). Сам ключ проверится при первом вопросе.' : 'Ключ принят. Доступно моделей: ' + list.length + '.'), 'ok'); setTimeout(function () { (S.tab === 'set' && RC.go('set', true)); }, 1200);
      }).catch(function (e) {
        if (e.kind === 'auth') say('Ключ отклонён сервисом: ' + e.message + ' Ключ не сохранён.', 'bad');
        else say('Не удалось проверить ключ: ' + e.message + ' Ключ не сохранён.', 'bad');
      });
    };
    $('#k-check', view).onclick = function () {
      if (RC.AI.PROVIDERS[prov].kind === 'pplx' || RC.AI.PROVIDERS[prov].noList) { say('У сервиса нет проверочного запроса — подключение проверяется при первом вопросе в чате.'); return; }
      say('Проверка подключения…');
      fetchModels(RC.getKey(prov)).then(function (list) { say('Подключение работает. Доступно моделей: ' + list.length + '.', 'ok'); setTimeout(function () { (S.tab === 'set' && RC.go('set', true)); }, 900); })
        .catch(function (e) { say((e.kind === 'auth' ? 'Ошибка авторизации: ' : 'Ошибка: ') + e.message, 'bad'); });
    };
    $('#m-load', view).onclick = $('#k-check', view).onclick;
    $('#k-del', view).onclick = function () {
      RC.confirm('Удалить ключ?', 'Ключ ' + provName(prov) + ' будет удалён с устройства.', 'Удалить', true).then(function (ok) { if (ok) { RC.native.secureDelete('key_' + prov); st.models[prov] = []; st.model[prov] = ''; RC.saveSettings(); RC.toast('Ключ удалён'); (S.tab === 'set' && RC.go('set', true)); } });
    };
    $('#m-sel', view).onchange = function () { st.model[prov] = this.value; RC.saveSettings(); };
    if ($('#m-man', view)) $('#m-man', view).onchange = function () { st.model[prov] = this.value.trim(); RC.saveSettings(); RC.toast('Модель сохранена'); };
    $('#pr-save', view).onclick = function () {
      pr.common = $('#pr-common', view).value.slice(0, 2000); pr[prov] = $('#pr-prov', view).value.slice(0, 2000); RC.saveSettings();
      $('#pr-note', view).textContent = 'Сохранено. Действует со следующего вопроса, в том числе в уже начатых беседах.';
    };
    $('#pr-clear', view).onclick = function () { pr.common = ''; pr[prov] = ''; RC.saveSettings(); (S.tab === 'set' && RC.go('set', true)); };
    $('#o-pages', view).onchange = function () { st.maxPages = +this.value; RC.saveSettings(); };
    $('#o-chars', view).onchange = function () { st.maxChars = +this.value; RC.saveSettings(); };
    $('#o-img', view).onchange = function () { st.useImages = this.checked; RC.saveSettings(); };
    if ($('#o-ocrai', view)) $('#o-ocrai', view).onchange = function () { st.ocrAI = this.value; RC.saveSettings(); };
    $('#o-plan', view).onchange = function () { st.planner = this.checked; RC.saveSettings(); };
    $('#o-consent', view).onchange = function () { var on = this.checked; st.consentBy = st.consentBy || {}; st.consentBy[prov] = on; if (!on && (prov === 'gemini' || prov === 'openai' || prov === 'claude')) st.consent = false; RC.saveSettings(); };
    [].forEach.call(view.querySelectorAll('[data-v]'), function (b) { b.onclick = function () { st.viewer = b.getAttribute('data-v'); RC.saveSettings(); (S.tab === 'set' && RC.go('set', true)); }; });
    [].forEach.call(view.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { st.theme = b.getAttribute('data-t'); RC.saveSettings(); RC.applyTheme(); (S.tab === 'set' && RC.go('set', true)); }; });
    var pkg = $('#v-pkg', view);
    function pkgNote() { var n = $('#v-note', view); var ok = RC.native.isInstalled(pkg.value.trim()); n.textContent = ok ? '✓ Приложение ' + pkg.value.trim() + ' установлено.' : 'Приложение ' + pkg.value.trim() + ' не найдено на устройстве — будет использован встроенный просмотрщик.'; }
    pkg.onchange = function () { st.extPkg = pkg.value.trim() || 'com.flyersoft.moonreaderp'; RC.saveSettings(); pkgNote(); }; pkgNote();
    $('#x-chats', view).onclick = function () { RC.confirm('Удалить историю чатов?', 'История диалогов по всем документам будет удалена. Избранное не затрагивается.', 'Удалить', true).then(function (ok) { if (ok) RC.DB.clear('chats').then(function () { S.msgs = {}; RC.toast('История удалена'); }); }); };
    $('#x-idx', view).onclick = function () { RC.confirm('Удалить индексы?', 'Файлы документов сохранятся, но их нужно будет обработать заново.', 'Удалить', true).then(function (ok) { if (!ok) return; RC.DB.clear('index').then(function () { S.searchers = {}; S.docs.forEach(function (d) { d.status = 'none'; RC.saveDoc(d); }); RC.toast('Индексы удалены'); }); }); };
    $('#x-all', view).onclick = function () {
      RC.confirm('Удалить ВСЕ данные?', 'Будут удалены документы, индексы, история, закладки, избранное, настройки и ключи API. Действие необратимо.', 'Удалить всё', true).then(function (ok) {
        if (!ok) return;
        var ids = S.docs.map(function (d) { return d.id; });
        ids.forEach(function (id) { RC.Pdf.release(id); RC.native.deleteDoc(id); });
        RC.native.secureDelete('key_gemini'); RC.native.secureDelete('key_openai'); RC.native.secureDelete('key_claude');
        Promise.all(['docs', 'index', 'chats', 'fav', 'cats', 'ubm', 'kv'].map(function (s) { return RC.DB.clear(s); })).then(function () {
          S.docs = []; S.searchers = {}; S.msgs = {}; S.settings = JSON.parse(JSON.stringify({ provider: 'gemini', model: { gemini: '', openai: '', claude: '' }, models: { gemini: [], openai: [], claude: [] }, viewer: 'builtin', extPkg: 'com.flyersoft.moonreaderp', maxPages: 8, maxChars: 60000, useImages: false, planner: true, consent: false, activeDoc: null, tab: 'docs' }));
          RC.applyTheme(); RC.toast('Все данные удалены'); RC.go('docs');
        });
      });
    };
    $('#t-prof', view).onclick = RC.Profiles.manage;
    $('#t-gl', view).onclick = RC.Glossary.edit;
    $('#t-mach', view).onclick = RC.Machines.manage;
    $('#t-tpl', view).onclick = RC.Templates.manage;
    $('#t-pkin', view).onclick = function () { RC.Pack.importDialog(); };
    var vc = $('#vc-on', view); if (vc) vc.onchange = function () { st.voice = this.checked; RC.saveSettings(); };
    $('#t-us', view).onclick = function () { RC.Usage.show(7); };
    $('#t-ab', view).onclick = RC.About.show;
    $('#t-ver', view).onchange = function () { st.verifyOn = this.checked; RC.saveSettings(); };
    $('#t-quick', view).onchange = function () { st.quickAnswers = this.checked; RC.saveSettings(); };
    $('#t-bapp', view).onchange = function () { st.baseInApp = this.checked; RC.saveSettings(); };
    $('#t-bchat', view).onchange = function () { st.baseInChat = this.checked; RC.saveSettings(); };
    $('#t-bai', view).onchange = function () { st.baseToAI = this.checked; RC.saveSettings(); };
    $('#t-tgchat', view).onchange = function () { st.tgInChat = this.checked; RC.saveSettings(); };
    $('#t-tgai', view).onchange = function () { st.tgToAI = this.checked; RC.saveSettings(); };
    $('#t-tgapp', view).onchange = function () { st.tgInApp = this.checked; RC.saveSettings(); };
    $('#h-conn', view).onclick = function () { RC.info(RC.HELP.connect); };
    $('#h-docs', view).onclick = function () { RC.info(RC.HELP.docs); };
    $('#h-use', view).onclick = function () { RC.info(RC.HELP.usage); };
    $('#h-safe', view).onclick = function () { RC.info(RC.HELP.safety); };
    $('#h-lim', view).onclick = function () { RC.info(RC.HELP.limits); };
  };

  /* =====================  КАТАЛОГ КОМПОНЕНТОВ  ===================== */
  // список обозначений документа по его нотации: на каких страницах встречается, сколько раз; офлайн, без ИИ
  var CS = { docId: null, q: '', grp: '', lim: 120, open: {} };
  RC.tabs.cat = function (view) {
    var docs = readyDocs();
    if (!docs.length) return needDocs(view, '📚', 'Добавьте PDF и дождитесь статуса «Готов к поиску».');
    var doc = RC.getDoc(CS.docId); if (!doc || doc.status !== 'ready') { doc = docs[0]; CS.docId = doc.id; }
    $('#topright').innerHTML = '';
    view.innerHTML = '<div class="status">Строю каталог…</div>';
    RC.getSearcher(doc.id).then(function (Sx) {
      if (S.tab !== 'cat') return;
      if (!Sx) { view.innerHTML = '<div class="warnbox">Документ не проиндексирован — обработайте его на вкладке «Документы».</div>'; return; }
      var nt = RC.Profiles.notationOf(doc), cat = RC.Notation.catalog(Sx, nt), q = CS.q.trim().toLowerCase();
      var keys = cat.keys.filter(function (k) { return (!CS.grp || (/^[^\d]*/.exec(k) || [''])[0] === CS.grp) && (!q || (RC.Exact.on() ? RC.Exact.test(k, q) || RC.Exact.test(k, RC.Notation.norm(q)) || RC.Exact.test(cat.map[k].raw || '', q) : k.toLowerCase().indexOf(RC.Notation.norm(q).toLowerCase()) >= 0 || (cat.map[k].raw || '').toLowerCase().indexOf(q) >= 0)); });
      var groups = Object.keys(cat.groups).sort(function (a, b) { return cat.groups[b] - cat.groups[a]; }).slice(0, 16);
      var h = '<div class="row" style="margin-bottom:8px"><button id="c-back">← Поиск</button><span class="sp"></span><button id="c-props">Свойства документа</button></div>' +
        '<div class="card">' + (docs.length > 1 ? '<select id="c-doc">' + docs.map(function (d) { return '<option value="' + d.id + '"' + (d.id === doc.id ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') + '</select><div class="row" style="margin-top:4px">' + RC.DocAdd.gbtn('➕ Добавить документы') + '</div>' : '<b>' + esc(doc.name) + '</b>') +
        '<div class="small muted" style="margin-top:4px">Нотация: <b>' + esc(nt.name) + '</b> · найдено обозначений: <b>' + cat.keys.length + '</b>' + (keys.length !== cat.keys.length ? ' · показано по фильтру: ' + keys.length : '') + '</div>' +
        (nt.bad ? '<div class="warnbox" style="margin-top:6px">Свой шаблон не принят: ' + esc(nt.bad) + '</div>' : '') +
        '<div class="row" style="margin-top:8px"><input type="search" id="c-q" placeholder="Фильтр: K3, X10, MW…" value="' + esc(CS.q) + '" style="flex:1"></div>' +
        '<div class="row wrap" style="margin-top:6px"><label class="chip' + (CS.grp ? ' warn' : '') + '" style="cursor:pointer" data-g="">Все</label>' + groups.map(function (g0) { return '<label class="chip' + (CS.grp === g0 ? '' : ' warn') + '" style="cursor:pointer" data-g="' + esc(g0) + '">' + esc(g0 === '#' ? '#' : g0) + ' · ' + cat.groups[g0] + '</label>'; }).join('') + '</div></div>';
      if (!cat.keys.length) h += '<div class="empty"><p>Обозначений по этой нотации не найдено. Проверьте нотацию в «Свойствах документа» (например, «Универсальный» для руководств и каталогов).</p></div>';
      else {
        h += '<div class="card res">' + keys.slice(0, CS.lim).map(function (k) {
          var e = cat.map[k], open = CS.open[k], pl = open ? e.pages : e.pages.slice(0, 8);
          return '<div class="item" data-k="' + esc(k) + '"><div style="flex:1;min-width:0"><div class="t"><b>' + esc(e.raw) + '</b> <span class="muted small">упоминаний: ' + e.n + ' · страниц: ' + e.pages.length + '</span></div><div class="srcs">' +
            pl.map(function (p) { return '<a class="pg" data-d="' + doc.id + '" data-p="' + p + '" data-t="' + esc(e.raw) + '">стр. ' + p + '</a>'; }).join('') +
            (e.pages.length > 8 ? '<a class="pg more" data-more="' + esc(k) + '">' + (open ? 'свернуть' : '… ещё ' + (e.pages.length - 8)) + '</a>' : '') + '</div></div></div>';
        }).join('') + (keys.length > CS.lim ? '<div class="row" style="margin-top:8px"><button id="c-more">Показать ещё (' + (keys.length - CS.lim) + ')</button></div>' : '') + '</div>' +
          '<div class="row wrap"><button id="c-copy">Копировать список (' + keys.length + ')</button></div>';
      }
      h += '<p class="small muted">Каталог строится по тексту страниц на устройстве, без ИИ. Номера страниц — физические страницы PDF. Для сканов качество зависит от OCR; обозначение, найденное в тексте, ещё не доказывает электрическое соединение.</p>';
      view.innerHTML = h;
      $('#c-back', view).onclick = function () { RC.go('search'); };
      $('#c-props', view).onclick = function () { RC.Profiles.docProps(doc.id); };
      var ds = $('#c-doc', view); if (ds) ds.onchange = function () { CS.docId = this.value; CS.grp = ''; CS.lim = 120; CS.open = {}; RC.go('cat'); };
      var qi = $('#c-q', view); qi.onchange = function () { CS.q = qi.value; CS.lim = 120; RC.go('cat'); }; qi.onkeydown = function (e) { if (e.key === 'Enter') { CS.q = qi.value; CS.lim = 120; RC.go('cat'); } };
      [].forEach.call(view.querySelectorAll('[data-g]'), function (c) { c.onclick = function () { CS.grp = c.getAttribute('data-g'); CS.lim = 120; RC.go('cat', true); }; });
      var mo = $('#c-more', view); if (mo) mo.onclick = function () { CS.lim += 200; RC.go('cat', true); };
      var cp = $('#c-copy', view); if (cp) cp.onclick = function () { RC.native.copy(keys.map(function (k) { return cat.map[k].raw + ': стр. ' + cat.map[k].pages.join(', '); }).join('\n')).then(function () { RC.toast('Список скопирован'); }, function () { RC.toast('Не удалось скопировать'); }); };
      view.onclick = function (e) {
        var mr = e.target.closest('[data-more]'); if (mr) { var k0 = mr.getAttribute('data-more'); CS.open[k0] = !CS.open[k0]; RC.go('cat', true); return; }
        var a = e.target.closest('a.pg[data-p]'); if (a) RC.openPage(a.getAttribute('data-d'), +a.getAttribute('data-p'), [a.getAttribute('data-t')]);
      };
    });
  };
})(window);
