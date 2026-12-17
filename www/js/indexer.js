/* Индексация PDF: текстовый слой по страницам, печатные номера листов, оглавление/закладки, индекс устройств (Device tree EPLAN) */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var VERSION = 3;
  var MAXCHARS = 14000;

  // Сборка строк страницы по вертикальной позиции; далёкие надписи разделяются " | "
  function pageText(items) {
    var rows = [], i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (!it.str || !it.str.trim()) continue;
      rows.push({ x: it.transform[4], y: it.transform[5], w: it.width || 0, s: it.str.trim() });
    }
    rows.sort(function (a, b) { return b.y - a.y; });
    var lines = [], cur = null;
    rows.forEach(function (r) {
      if (cur && Math.abs(r.y - cur.y) <= 2.6) cur.items.push(r);
      else { cur = { y: r.y, items: [r] }; lines.push(cur); }
    });
    var out = lines.map(function (ln) {
      ln.items.sort(function (a, b) { return a.x - b.x; });
      var s = '', prevEnd = null;
      ln.items.forEach(function (r) {
        if (prevEnd === null) s = r.s;
        else s += (r.x - prevEnd > 14 ? ' | ' : ' ') + r.s;
        prevEnd = r.x + r.w;
      });
      return s;
    });
    var t = out.join('\n');
    return t.length > MAXCHARS ? t.slice(0, MAXCHARS) : t;
  }

  function resolveDest(pdf, dest) {
    return Promise.resolve().then(function () {
      if (typeof dest === 'string') return pdf.getDestination(dest);
      return dest;
    }).then(function (d) {
      if (!d || !d.length) return null;
      var r = d[0];
      if (typeof r === 'number') return r + 1;
      return pdf.getPageIndex(r).then(function (ix) { return ix + 1; });
    }).catch(function () { return null; });
  }

  // Преобразование дерева закладок pdf.js в компактное дерево {t, p, c}
  function convertOutline(pdf, items, budget) {
    var res = [], chain = Promise.resolve();
    (items || []).forEach(function (it) {
      chain = chain.then(function () {
        var node = { t: (it.title || '').replace(/\s+/g, ' ').trim(), p: null };
        var d = it.dest;
        var pp = (d && budget.n-- > 0) ? resolveDest(pdf, d) : Promise.resolve(null);
        return pp.then(function (p) {
          node.p = p;
          if (it.items && it.items.length) return convertOutline(pdf, it.items, budget).then(function (c) { node.c = c; });
        }).then(function () { res.push(node); });
      });
    });
    return chain.then(function () { return res; });
  }

  function stripCol(ref) { return ref.replace(/\.(\d)$/, ''); }
  function colOf(ref) { var m = /\.(\d)$/.exec(ref); return m ? +m[1] : null; }

  // Индекс устройств из закладок «Device tree» (формат EPLAN): обозначение -> где встречается
  function buildComponents(devNode, printedToPage, pages) {
    var comps = {};
    function add(designation, loc, parent) {
      var key = RC.compKey(designation);
      if (!key) return null;
      var arr = comps[key] || (comps[key] = []);
      var e = null;
      for (var i = 0; i < arr.length; i++) if (arr[i].loc === loc && arr[i].parent === parent) { e = arr[i]; break; }
      if (!e) { e = { d: designation, loc: loc, parent: parent, refs: [] }; arr.push(e); }
      return e;
    }
    function walk(node, loc, stack, depth) {
      var title = (node.title || '').replace(/\s+/g, ' ').trim();
      var leaf = !node.items || !node.items.length;
      if (depth === 1 && /^\+/.test(title)) loc = title.split(' ')[0].replace(/^\+/, '');
      else if (depth === 1 && /^Without/i.test(title)) loc = '';
      // обозначение компонента: «-A12A», но не пин вида «-24 =15/6.1» и не «-.»
      var isDesig = /^-[^\s.]/.test(title) && !(leaf && /=/.test(title));
      if (isDesig) {
        var name = title.split(' ')[0];
        var up = stack.length ? stack[stack.length - 1] : null;
        var entry = add(name, loc, up ? up.name : null);
        var comb = up ? add(up.name + name, loc, null) : null; // составной ключ, например -A38B-X100
        stack = stack.concat([{ name: name, entry: entry, comb: comb }]);
      }
      if (leaf) {
        var m = /^(.*?)\s*(=[^\s]+)$/.exec(title);
        var rec = null;
        if (m && stack.length) {
          var ref = m[2], pin = m[1].trim();
          rec = [printedToPage[stripCol(ref)] || null, colOf(ref), pin, ref];
        } else if (!m && stack.length && node._p && !/^\(empty\)$/i.test(title)) {
          // CRX82: «-Q06 › 1;2» — только страница, колонка — по подписи на листе
          var pr = pages && pages[node._p - 1] && pages[node._p - 1].printed;
          var lay = /\+\s*\(([^)]*)\)\s*$/.exec(title);
          rec = lay ? [node._p, null, '', pr || ('стр. ' + node._p), 'lay', lay[1]] : [node._p, null, isDesig ? '' : title, pr || ('стр. ' + node._p)];
        }
        if (rec) {
          var top = stack[stack.length - 1];
          top.entry.refs.push(rec);
          if (top.comb) top.comb.refs.push(rec);
        }
        return;
      }
      node.items.forEach(function (ch) { walk(ch, loc, stack, depth + 1); });
    }
    (devNode.items || []).forEach(function (ch) { walk(ch, '', [], 1); });
    // Чистка: убрать пустые, ужать дубликаты
    Object.keys(comps).forEach(function (k) {
      comps[k] = comps[k].filter(function (e) { return e.refs.length; });
      comps[k].forEach(function (e) {
        var seen = {}; e.refs = e.refs.filter(function (r) { var s = r.join('|'); if (seen[s]) return false; seen[s] = 1; return true; });
      });
      if (!comps[k].length) delete comps[k];
    });
    return comps;
  }

  // Эвристика: оглавление по строкам вида «Название ..... 12» на первых страницах
  function autoToc(pages) {
    var out = [], lim = Math.min(pages.length, 12);
    for (var i = 0; i < lim; i++) {
      pages[i].text.split('\n').forEach(function (ln) {
        var m = /^\s*(\d+(?:\.\d+)*\s+)?(.{3,80}?)[\s.·…_-]{3,}(\d{1,4})\s*$/.exec(ln.replace(/\s*\|\s*/g, ' '));
        if (m) { var p = +m[3]; if (p >= 1 && p <= pages.length) out.push({ t: ((m[1] || '') + m[2]).trim(), p: p, auto: true }); }
      });
    }
    return out.length >= 5 ? out : [];
  }

  function n_(pdf) { return pdf.numPages; }

  /* 1.41.0: EPLAN-закладки разных версий — «Page list / Page tree / Device tree» (RCi02, RCE2+)
     и «Page List / Page Tree / Component Tree» (CRX82, CRP92); имена листов «=02/1: …» и «=02+/1 …». */
  function topOf(outline, re) { for (var i = 0; i < outline.length; i++) if (re.test(String(outline[i].title || '').trim())) return outline[i]; return null; }
  function eplanTops(outline) {
    var pl = topOf(outline, /^page list$/i), pt = topOf(outline, /^page tree$/i);
    return pl && pt ? { pl: pl, pt: pt, dt: topOf(outline, /^(device|component) tree$/i) } : null;
  }
  function printedKey(s) { return String(s).replace(/:$/, ''); }
  // страницы закладок без ссылки «=лист» (CRX82: «-Q06 › 1;2») — по назначению закладки
  function leafPages(pdf, node) {
    var L = [];
    (function walk(n) { (n.items || []).forEach(function (c) { if (!c.items || !c.items.length) { if (c.dest && !/=/.test(c.title || '')) L.push(c); } else walk(c); }); })(node);
    if (!L.length) return Promise.resolve();
    var refs = {}, chain = Promise.resolve(), n = pdf.numPages;
    for (var i = 1; i <= n; i++) (function (k) { chain = chain.then(function () { return pdf.getPage(k).then(function (pg) { if (pg.ref) refs[pg.ref.num + '_' + pg.ref.gen] = k; }, function () { }); }); })(i);
    var named = null;
    return chain.then(function () {
      if (L.some(function (c) { return typeof c.dest === 'string'; })) return pdf.getDestinations().then(function (d) { named = d || {}; }, function () { named = {}; });
    }).then(function () {
      L.forEach(function (c) {
        var d = typeof c.dest === 'string' ? (named || {})[c.dest] : c.dest, r = d && d[0];
        if (typeof r === 'number') c._p = r + 1; else if (r && r.num != null) c._p = refs[r.num + '_' + r.gen] || null;
      });
    });
  }
  function eplan(pdf, outline, idx, pages) {
    var T = eplanTops(outline); if (!T) return Promise.resolve(idx);
    idx.eplan = true; idx.printedToPage = idx.printedToPage || {}; idx.components = {};
    return convertOutline(pdf, T.pl.items, { n: 5000 }).then(function (pl) {
      pl.forEach(function (it) {
        var m = /^(=[^\s]+?):?\s+(.*)$/.exec(it.t) || /^(=\S+?):?$/.exec(it.t);
        if (!m || !it.p) return;
        var k = printedKey(m[1]), k2 = k.replace(/\+\//, '/');
        idx.printedToPage[k] = it.p; if (k2 !== k && !idx.printedToPage[k2]) idx.printedToPage[k2] = it.p;
        if (pages[it.p - 1]) { pages[it.p - 1].printed = k2; pages[it.p - 1].title = m[2] || ''; }
      });
      return convertOutline(pdf, T.pt.items, { n: 5000 });
    }).then(function (tree) {
      idx.toc = tree;
      if (!T.dt) return;
      return leafPages(pdf, T.dt).then(function () { idx.components = buildComponents(T.dt, idx.printedToPage, pages); idx.cmpV = 2; });
    }).then(function () { return idx; });
  }

  RC.Indexer = {
    VERSION: VERSION,
    eplanTops: eplanTops,
    // 1.41.0: дочитать указатель устройств в уже обработанный документ (без полной переиндексации)
    upgradeEplan: function (pdf, idx) { return pdf.getOutline().then(function (o) { return o && eplanTops(o) ? eplan(pdf, o, idx, idx.pages || []) : idx; }, function () { return idx; }); },
    pageText: pageText,
    // pdf — объект pdf.js; onProgress(done,total,stage); isCancelled() -> bool
    build: function (pdf, onProgress, isCancelled, opts) {
      opts = opts || {};
      // opts.resume = {pages, ocrPages} — продолжить с контрольной точки; opts.onCheckpoint(pages, ocrPages, force) — сохранить прогресс
      var rs = opts.resume, pages = rs && rs.pages ? rs.pages.slice(0, n_(pdf)) : [], n = pdf.numPages, idx = { version: VERSION, numPages: n, builtAt: Date.now(), ocrPages: rs ? (rs.ocrPages || 0) : 0 };
      var lastCp = Date.now(), hyb = null;
      // 1.60.0: «частично скан» — на странице картинка-скан и немного текста поверх (перевод подписей): текст картинки распознаём и добавляем.
      // Включается для документа, если так устроено большинство пробных страниц (иначе обычные PDF с рисунками распознавались бы зря).
      var OPS = g.pdfjsLib && g.pdfjsLib.OPS, IMG = OPS ? [OPS.paintImageXObject, OPS.paintJpegXObject, OPS.paintInlineImageXObject].filter(function (x) { return x != null; }) : [];
      function thin(t) { return t.replace(/\s+/g, '').length < 1500; }
      // картинка-скан: изображение, занимающее больше половины листа (логотипы и мелкие рисунки не в счёт)
      function hasImg(page) {
        if (!IMG.length) return Promise.resolve(false);
        var v = page.view || [0, 0, 612, 792], area = Math.abs((v[2] - v[0]) * (v[3] - v[1])) || 1;
        return page.getOperatorList().then(function (ol) {
          var st = [], m = [1, 0, 0, 1, 0, 0], k;
          function mul(a, b) { return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
          for (k = 0; k < ol.fnArray.length; k++) {
            var f = ol.fnArray[k];
            if (f === OPS.save) st.push(m.slice());
            else if (f === OPS.restore) m = st.pop() || [1, 0, 0, 1, 0, 0];
            else if (f === OPS.transform) m = mul(m, ol.argsArray[k]);
            else if (IMG.indexOf(f) >= 0 && Math.abs(m[0] * m[3] - m[1] * m[2]) > area * 0.5) return true;
          }
          return false;
        }, function () { return false; });
      }
      function probe() {
        if (!opts.ocrPage || opts.hybrid === false || !IMG.length) return Promise.resolve(false);
        var k = Math.min(n, 6), ps = [], hit = 0, i;
        for (i = 0; i < k; i++) ps.push(Math.max(1, Math.round(1 + i * (n - 1) / Math.max(1, k - 1))));
        return ps.reduce(function (ch, pn) {
          return ch.then(function () { return pdf.getPage(pn).then(function (page) { return page.getTextContent().then(function (tc) { var t = pageText(tc.items); if (t.replace(/\s+/g, '').length < 12 || !thin(t)) return false; return hasImg(page); }).then(function (r) { if (r) hit++; page.cleanup(); }); }); });
        }, Promise.resolve()).then(function () { return hit * 2 > ps.length; }, function () { return false; });
      }
      function step(i) {
        if (i > n) return Promise.resolve();
        if (isCancelled && isCancelled()) { if (opts.onCheckpoint) opts.onCheckpoint(pages, idx.ocrPages, true); return Promise.reject(new Error('cancelled')); }
        if (opts.onCheckpoint && i > 1 && pages.length && i % 40 === 1 && Date.now() - lastCp > 15000) { lastCp = Date.now(); opts.onCheckpoint(pages, idx.ocrPages, false); }
        return pdf.getPage(i).then(function (page) {
          return page.getTextContent().then(function (tc) {
            var txt = pageText(tc.items), rec = { n: i, text: txt, printed: null, title: '' };
            pages.push(rec);
            if (onProgress && (i % 5 === 0 || i === n)) onProgress(i, n, 'Извлечение текста');
            // 1.60.0: готовый распознанный текст листов для известной схемы (CRT83) — без распознавания на телефоне
            var sup = opts.supplement ? opts.supplement(i) : '';
            if (sup) { rec.text = (txt ? txt + '\n' : '') + sup; rec.ocr = 'sup'; return; }
            // текст поверх скана: распознаём картинку и добавляем к тексту
            if (hyb && opts.ocrPage && txt.replace(/\s+/g, '').length >= 12 && thin(txt)) {
              return hasImg(page).then(function (im) {
                if (!im) return;
                if (onProgress) onProgress(i, n, 'Распознавание скана под текстом (OCR)');
                return Promise.resolve(opts.ocrPage(i)).then(function (t) { if (t && t.trim()) { rec.text = txt + '\n' + t; rec.ocr = 'mix'; idx.ocrPages++; } }).catch(function () { rec.ocrFailed = true; });
              });
            }
            // страница без текстового слоя (скан/растр) — распознавание OCR, если доступно
            if (opts.ocrPage && txt.replace(/\s+/g, '').length < 12) {
              if (onProgress) onProgress(i, n, 'Распознавание (OCR)');
              return Promise.resolve(opts.ocrPage(i)).then(function (t) {
                if (t && t.trim()) { rec.text = t; rec.ocr = true; idx.ocrPages++; }
              }).catch(function () { rec.ocrFailed = true; });
            }
          });
        }).then(function () { return pdf.getPage(i).then(function (pg) { pg.cleanup(); }, function () { }); }).then(function () { return step(i + 1); });
      }
      return probe().then(function (h) { hyb = h; idx.hybrid = h; if (h && onProgress) onProgress(0, n, 'Скан с текстом поверх — буду распознавать картинки страниц'); return step(pages.length + 1); }).then(function () {
        if (onProgress) onProgress(n, n, 'Структура документа');
        return pdf.getOutline().catch(function () { return null; });
      }).then(function (outline) {
        idx.pages = pages; idx.printedToPage = {}; idx.toc = []; idx.tocAuto = false; idx.eplan = false; idx.components = {};
        var chain = Promise.resolve();
        if (outline && outline.length) {
          if (eplanTops(outline)) chain = chain.then(function () { return eplan(pdf, outline, idx, pages); });
          else chain = chain.then(function () { return convertOutline(pdf, outline, { n: 5000 }); }).then(function (t) { idx.toc = t; });
        }
        return chain;
      }).then(function () {
        if (!idx.toc.length) { var a = autoToc(pages); if (a.length) { idx.toc = a; idx.tocAuto = true; } }
        // Метки страниц PDF (если заданы в файле) — для документов без EPLAN-структуры
        return pdf.getPageLabels().catch(function () { return null; });
      }).then(function (labels) {
        if (labels && !idx.eplan) labels.forEach(function (l, i) { if (l && pages[i] && String(l) !== String(i + 1)) pages[i].printed = String(l); });
        return idx;
      });
    }
  };
})(window);
