/* Поиск: обратный индекс BM25 по страницам + точный поиск по обозначениям (Device tree) + печатные номера листов */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var K1 = 1.2, B = 0.75;
  var REFRE = /=\d{1,3}(?:\+[A-Z]{1,3})?\/\d{1,4}[A-Za-z]?(?:\.[a-z0-9])?/g;

  function build(index) {
    var inv = Object.create(null), lens = [], total = 0, N = index.pages.length;
    index.pages.forEach(function (pg, i) {
      var toks = RC.tokenize(pg.text), tf = Object.create(null);
      var tt = RC.tokenize((pg.title || '') + ' ' + (pg.printed || ''));
      for (var r = 0; r < 3; r++) toks = toks.concat(tt); // заголовок страницы весомее
      toks.forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
      Object.keys(tf).forEach(function (t) { (inv[t] || (inv[t] = [])).push([i, tf[t]]); });
      lens[i] = toks.length; total += toks.length;
    });
    return { index: index, inv: inv, vocab: Object.keys(inv), lens: lens, avg: total / Math.max(1, N), N: N };
  }

  function idf(df, N) { return Math.log(1 + (N - df + 0.5) / (df + 0.5)); }

  // Разбор запроса: прямые ссылки на страницы/листы, обозначения, слова
  function parseQuery(S, q) {
    var out = { direct: [], words: [], expanded: [], keys: [], terms: [] };
    var m;
    var low = q.toLowerCase();
    var pg = /(?:стр(?:аниц\w*)?\.?|page|p\.)\s*(\d{1,6})\b/i.exec(q) || /^\s*(\d{1,6})\s*$/.exec(q);
    if (pg && +pg[1] >= 1 && +pg[1] <= S.N) out.direct.push({ page: +pg[1], why: 'номер страницы PDF' });
    var re = /=\d{1,3}(?:\+[A-Z]{1,3})?\/\d{1,4}[A-Za-z]?(?:\.[a-z0-9])?/g;
    while ((m = re.exec(q.toUpperCase()))) {
      var ref = m[0].replace(/\.(\d)$/, '');
      var p = S.index.printedToPage[ref] || S.index.printedToPage[m[0]];
      if (p >= 1 && p <= S.N) out.direct.push({ page: p, why: 'печатный лист ' + ref });
    }
    out.words = RC.tokenize(q);
    out.expanded = RC.tokenize(RC.expandRu(low));
    // обозначения: любое слово запроса, совпавшее с ключом индекса устройств
    var seen = Object.create(null);
    q.split(/[\s,;()«»"]+/).forEach(function (w) {
      var k = RC.compKey(w);
      if (k && k.length >= 2 && Object.prototype.hasOwnProperty.call(S.index.components, k) && !seen[k]) { seen[k] = 1; out.keys.push(k); }
    });
    out.terms = out.keys.slice();
    out.words.forEach(function (w) { if (/\d/.test(w) && out.terms.indexOf(w) < 0) out.terms.push(w); });
    return out;
  }

  function scoreWords(S, words, weight, scores, prefix) {
    var seenTok = Object.create(null);
    words.forEach(function (w) {
      if (seenTok[w]) return; seenTok[w] = 1;
      var cands = [[w, 1]];
      if (prefix && (w.length >= 3) && (/\d/.test(w) || w.length >= 4)) {
        for (var i = 0; i < S.vocab.length; i++) { var v = S.vocab[i]; if (v !== w && v.indexOf(w) === 0 && v.length <= w.length + 3) cands.push([v, 0.5]); }
      }
      cands.forEach(function (c) {
        var post = S.inv[c[0]]; if (!post) return;
        var wi = idf(post.length, S.N);
        post.forEach(function (pr) {
          var tf = pr[1], dl = S.lens[pr[0]];
          var s = wi * (tf * (K1 + 1)) / (tf + K1 * (1 - B + B * dl / S.avg));
          scores[pr[0]] = (scores[pr[0]] || 0) + s * weight * c[1];
        });
      });
    });
  }

  // 1.67: совпадение — целое слово/обозначение (C7 не находит C70, C17); сначала ищутся точные термины запроса, потом расширенные
  var WCH = 'A-Za-z0-9\u0410-\u044f\u0401\u0451';
  function reEsc(t) { return String(t).replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }
  function termRe(terms, flags) {
    var ts = (terms || []).map(function (t) { return String(t || '').replace(/^[+\-=]+(?=[A-Za-z0-9])/, ''); }).filter(function (t, i, a) { return t.length >= 2 && a.indexOf(t) === i; });
    if (!ts.length) return null;
    ts.sort(function (a, b) { return b.length - a.length; });
    return new RegExp('(^|[^' + WCH + '])(' + ts.map(reEsc).join('|') + ')(?![' + WCH + '])', flags || 'gi');
  }
  function snippet(text, terms, more) {
    var best = -1, bl = 0;
    [terms, more].forEach(function (ts) {
      if (best >= 0 || !ts || !ts.length) return;
      var re = termRe(ts, 'i'), m = re && re.exec(text);
      if (m) { best = m.index + m[1].length; bl = m[2].length; }
    });
    if (best < 0) {
      var low = text.toLowerCase();
      (terms || []).concat(more || []).forEach(function (t) { if (!t || t.length < 3) return; var i = low.indexOf(String(t).toLowerCase()); if (i >= 0 && (best < 0 || i < best)) { best = i; bl = t.length; } });
    }
    if (best < 0) return text.replace(/\s+/g, ' ').slice(0, 140);
    var a = Math.max(0, best - 60), b = Math.min(text.length, best + bl + 90);
    return (a > 0 ? '…' : '') + text.slice(a, b).replace(/\s+/g, ' ') + (b < text.length ? '…' : '');
  }
  // подсветка найденного в уже экранированном тексте сниппета: <mark class="qhit">
  function mark(html, terms) {
    if (RC.Exact && RC.Exact.on() && terms && terms.length === 1) return RC.Exact.mark(html, terms[0]);
    var re = termRe((terms || []).map(function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }));
    return re ? String(html).replace(re, '$1<mark class="qhit">$2</mark>') : html;
  }

  // Основной поиск. opts: {extraWords: слова от ИИ-переписывания запроса, limit}
  function search(S, q, opts) {
    opts = opts || {};
    if (opts.exact && RC.Exact) return searchExact(S, q, opts);
    var pq = parseQuery(S, q), scores = {}, why = {}, why_title = {};
    scoreWords(S, pq.words, 1.0, scores, true);
    scoreWords(S, pq.expanded, 0.6, scores, false);
    if (opts.extraWords) scoreWords(S, RC.tokenize(opts.extraWords), 0.8, scores, true);
    // Заголовок листа — самый надёжный признак темы: бонус за каждое совпавшее слово
    var qset = Object.create(null);
    pq.words.concat(pq.expanded, opts.extraWords ? RC.tokenize(opts.extraWords) : []).forEach(function (w) { if (w.length >= 3) qset[w] = 1; });
    S.index.pages.forEach(function (pg, i) {
      if (!pg.title) return;
      var tt = RC.tokenize(pg.title), hit = 0, seenT = Object.create(null);
      tt.forEach(function (t) { if (qset[t] && !seenT[t]) { seenT[t] = 1; hit++; } });
      if (hit) { scores[i] = (scores[i] || 0) + 3.2 * hit; (why_title[i] = 1); }
    });
    var devices = [];
    pq.keys.forEach(function (k) {
      S.index.components[k].forEach(function (e) {
        devices.push({ key: k, d: e.d, loc: e.loc, parent: e.parent, refs: e.refs });
        var pagesSeen = {};
        e.refs.forEach(function (r) { if (r[0] >= 1 && r[0] <= S.N) pagesSeen[r[0]] = (pagesSeen[r[0]] || 0) + 1; });
        Object.keys(pagesSeen).forEach(function (p) {
          scores[p - 1] = (scores[p - 1] || 0) + 7 + Math.min(3, pagesSeen[p]);
          (why[p - 1] = why[p - 1] || []).push('обозначение ' + e.d);
        });
      });
    });
    pq.direct.forEach(function (d) { scores[d.page - 1] = (scores[d.page - 1] || 0) + 100; (why[d.page - 1] = why[d.page - 1] || []).push(d.why); });
    var ids = Object.keys(scores).map(Number).sort(function (a, b) { return scores[b] - scores[a]; }).slice(0, opts.limit || 30);
    var snipTerms = pq.terms.concat(pq.words), snipMore = pq.expanded.slice(0, 6);
    var results = ids.map(function (i) {
      var pg = S.index.pages[i];
      return { page: pg.n, printed: pg.printed, title: pg.title, score: scores[i], why: why[i] || [], snippet: snippet(pg.text, snipTerms, snipMore) };
    });
    return { results: results, devices: devices, terms: pq.terms, hlTerms: snipTerms, parsed: pq };
  }

  // 1.68: точное совпадение — все страницы, где запрос встречается целиком (без расширений и «по началу слова»)
  function searchExact(S, q, opts) {
    var X = RC.Exact, qc = X.clean(q), scores = {}, why = {}, devices = [];
    var pg0 = /^\s*(\d{1,6})\s*$/.exec(qc);
    if (pg0 && +pg0[1] >= 1 && +pg0[1] <= S.N) { scores[+pg0[1] - 1] = 100; why[+pg0[1] - 1] = ['номер страницы PDF']; }
    var ref = /^=\d{1,3}(?:\+[A-Z]{1,3})?\/\d{1,4}[A-Za-z]?$/i.test(qc) ? S.index.printedToPage[qc.toUpperCase()] : 0;
    if (ref >= 1 && ref <= S.N) { scores[ref - 1] = (scores[ref - 1] || 0) + 100; (why[ref - 1] = why[ref - 1] || []).push('печатный лист ' + qc.toUpperCase()); }
    // обозначение — только если запрос целиком совпадает с ключом устройства
    if (!/\s/.test(qc)) {
      var k = RC.compKey(qc);
      if (k && k.length >= 2 && Object.prototype.hasOwnProperty.call(S.index.components, k)) S.index.components[k].forEach(function (e) {
        if (!X.test(e.d, qc) && RC.compKey(e.d) !== k) return;
        devices.push({ key: k, d: e.d, loc: e.loc, parent: e.parent, refs: e.refs });
        e.refs.forEach(function (r) { if (r[0] >= 1 && r[0] <= S.N) { scores[r[0] - 1] = (scores[r[0] - 1] || 0) + 7; (why[r[0] - 1] = why[r[0] - 1] || []).push('обозначение ' + e.d); } });
      });
    }
    S.index.pages.forEach(function (pg, i) {
      var n = X.count(pg.text, qc), nt = X.count((pg.title || '') + ' ' + (pg.printed || ''), qc);
      if (n || nt) { scores[i] = (scores[i] || 0) + n + nt * 3; (why[i] = why[i] || []).push('точно: ' + (n + nt) + ' раз'); }
    });
    var ids = Object.keys(scores).map(Number).sort(function (a, b) { return scores[b] - scores[a] || a - b; }).slice(0, opts.limit || 200);
    var results = ids.map(function (i) {
      var pg = S.index.pages[i], re = X.re(qc, ''), m = re && re.exec(pg.text), sn;
      if (m) { var a = Math.max(0, m.index + m[1].length - 60), b = Math.min(pg.text.length, m.index + m[0].length + 90); sn = (a > 0 ? '…' : '') + pg.text.slice(a, b).replace(/\s+/g, ' ') + (b < pg.text.length ? '…' : ''); }
      else sn = pg.text.replace(/\s+/g, ' ').slice(0, 140);
      return { page: pg.n, printed: pg.printed, title: pg.title, score: scores[i], why: why[i] || [], snippet: sn };
    });
    return { results: results, devices: devices, terms: [qc], hlTerms: [qc], parsed: { words: [qc], expanded: [], keys: devices.length ? [devices[0].key] : [], terms: [qc], direct: [] }, exact: true };
  }

  // Страницы, на которые ссылаются перекрёстные ссылки текста страницы: {page: count}
  function crossRefs(S, pageNo) {
    var txt = S.index.pages[pageNo - 1].text, m, out = {};
    REFRE.lastIndex = 0;
    while ((m = REFRE.exec(txt))) {
      var ref = m[0].replace(/\.\d$/, '');
      var p = S.index.printedToPage[ref] || S.index.printedToPage[m[0]];
      if (p >= 1 && p <= S.N && p !== pageNo) out[p] = (out[p] || 0) + 1;
    }
    return out;
  }

  // Отбор страниц для контекста ИИ: лучшие по поиску + страницы, на которые ведут перекрёстные ссылки
  function retrieve(S, question, history, opts) {
    opts = opts || {};
    var maxPages = opts.maxPages || 8, maxChars = opts.maxChars || 60000;
    var q = question;
    // уточняющие вопросы: добавляем слова из предыдущего вопроса пользователя
    if (history && history.length && q.split(/\s+/).length < 6) {
      for (var i = history.length - 1; i >= 0; i--) if (history[i].role === 'user') { q = history[i].text + ' ' + question; break; }
    }
    var r = search(S, q, { limit: maxPages, extraWords: opts.extraWords });
    var chosen = r.results.map(function (x) { return x.page; });
    var extra = [];
    if (opts.followRefs !== false && chosen.length) {
      var cnt = {};
      chosen.slice(0, 3).forEach(function (p) {
        var c = crossRefs(S, p);
        Object.keys(c).forEach(function (k) { if (chosen.indexOf(+k) < 0) cnt[k] = (cnt[k] || 0) + c[k]; });
      });
      extra = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 3).map(Number);
    }
    var pages = chosen.concat(extra), total = 0, final = [];
    for (var j = 0; j < pages.length; j++) {
      var len = S.index.pages[pages[j] - 1].text.length;
      if (final.length && total + len > maxChars) continue;
      final.push(pages[j]); total += len;
    }
    return { pages: final, devices: r.devices, terms: r.terms, results: r.results, extra: extra };
  }

  RC.Search = { build: build, search: search, retrieve: retrieve, crossRefs: crossRefs, snippet: snippet, mark: mark, termRe: termRe, REFRE: REFRE };
})(window);
