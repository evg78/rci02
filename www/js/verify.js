/* Локальная проверка ответа ИИ без обращения к ИИ: найденные в ответе обозначения сверяются с текстом страниц,
   на которые ИИ сослался. Проверяется только присутствие обозначения в тексте страницы (не смысл и не соединения). */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var MAXN = 60, MAXL = 30;

  function pagesText(pages, label) { return (label ? label + ' ' : '') + 'стр. ' + pages.join(', '); }

  // ctx: {docs:[{doc,S,label}], labelled, cited:[{d,p}], sent:{docId:[pages]}, question}
  // → null (нет обозначений) или {ok:[], other:[{k,w}], miss:[{k,q}], n, basis, fromSent}
  function check(text, ctx) {
    var N = RC.Notation, nts = {};
    ctx.docs.forEach(function (x) { var nt = RC.Profiles.notationOf(x.doc); if (nt.src) nts[nt.key] = nt; });
    var ntl = Object.keys(nts).map(function (k) { return nts[k]; });
    if (!ntl.length) return null;
    var clean = String(text || '').replace(/\[[^\]]*стр[^\]]*\]/gi, ' ').replace(/\bD\d{1,2}\b/g, ' ');
    var raws = {}, order = [], qk = {};
    ntl.forEach(function (nt) {
      var ex = N.extractCounts(clean, nt);
      Object.keys(ex).forEach(function (k) { if (!raws[k]) { raws[k] = ex[k].raw; order.push(k); } });
      var eq = N.extractCounts(ctx.question || '', nt); Object.keys(eq).forEach(function (k) { qk[k] = 1; });
    });
    if (!order.length) return null;
    var basis = {}, bn = 0, fromSent = false;
    (ctx.cited || []).forEach(function (c) { var b = basis[c.d] || (basis[c.d] = {}); if (!b[c.p]) { b[c.p] = 1; bn++; } });
    if (!bn) {
      fromSent = true;
      Object.keys(ctx.sent || {}).forEach(function (d) { (ctx.sent[d] || []).forEach(function (p) { var b = basis[d] || (basis[d] = {}); if (!b[p]) { b[p] = 1; bn++; } }); });
    }
    var res = { ok: [], other: [], miss: [], n: order.length, basis: bn, fromSent: fromSent };
    order.slice(0, MAXN).forEach(function (k) {
      var onB = false, else_ = [];
      ctx.docs.forEach(function (x) {
        var nt = RC.Profiles.notationOf(x.doc), e = nt.src ? N.catalog(x.S, nt).map[k] : null, pages = e ? e.pages : null;
        if (!pages) { // индекс устройств EPLAN (закладки «Device tree») — обозначения, которых может не быть в тексте
          var cp = x.S.index.components && x.S.index.components[RC.compKey(raws[k])];
          if (cp) { var pg = {}; cp.forEach(function (en) { en.refs.forEach(function (r) { if (r[0]) pg[r[0]] = 1; }); }); pages = Object.keys(pg).map(Number).sort(function (a, b) { return a - b; }); }
        }
        if (!pages || !pages.length) return;
        var hit = pages.some(function (p) { return basis[x.doc.id] && basis[x.doc.id][p]; });
        if (hit) onB = true; else else_.push({ l: ctx.labelled ? x.label : '', pages: pages.slice(0, 6) });
      });
      if (onB) { if (res.ok.length < MAXL) res.ok.push(raws[k]); }
      else if (else_.length) { if (res.other.length < MAXL) res.other.push({ k: raws[k], w: else_.map(function (z) { return pagesText(z.pages, z.l); }).join('; ') }); }
      else if (res.miss.length < MAXL) res.miss.push({ k: raws[k], q: !!qk[k] });
    });
    return res;
  }

  // блок под ответом
  function html(v) {
    if (!v) return '';
    var esc = RC.esc, parts = [];
    if (v.ok.length) parts.push('<div class="small"><b>✓ Есть на указанных страницах (' + v.ok.length + '):</b> ' + v.ok.map(esc).join(', ') + '</div>');
    if (v.other.length) parts.push('<div class="small"><b>⚠ Есть в документе, но не на указанных страницах (' + v.other.length + '):</b> ' + v.other.map(function (o) { return esc(o.k) + ' <span class="muted">(' + esc(o.w) + ')</span>'; }).join('; ') + '</div>');
    if (v.miss.length) parts.push('<div class="small"><b>✗ Не найдено в тексте документа (' + v.miss.length + '):</b> ' + v.miss.map(function (o) { return esc(o.k) + (o.q ? ' <span class="muted">(из вашего вопроса)</span>' : ''); }).join(', ') + '</div>');
    var bad = v.other.length + v.miss.filter(function (o) { return !o.q; }).length;
    return '<details class="parts"' + (bad ? ' open' : '') + '><summary>🔍 Проверка обозначений: ✓ ' + v.ok.length + (v.other.length ? ' · ⚠ ' + v.other.length : '') + (v.miss.length ? ' · ✗ ' + v.miss.length : '') + '</summary>' + parts.join('') +
      '<div class="small muted" style="margin-top:4px">Сверка выполнена приложением по тексту ' + (v.fromSent ? 'переданных ИИ страниц (ссылок на страницы в ответе нет)' : 'страниц, на которые сослался ИИ') + ': проверяется только присутствие обозначения, а не смысл и не электрические связи. «Не найдено» может означать ошибку ИИ, другое написание или ошибку OCR — проверьте по схеме.</div></details>';
  }

  RC.Verify = { check: check, html: html };
})(window);
