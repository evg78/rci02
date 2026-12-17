/* 1.68: «Точное совпадение» — общая галочка у всех полей поиска.
   Включено: находится только введённое целиком (символ, слово, обозначение или фраза), без синонимов, перевода, опечаток и «по началу слова»:
   регистр не важен, похожие кириллица/латиница (К/K, С/C…) и ё/е считаются одной буквой, пробелы — любые;
   слева и справа от найденного не должно быть буквы или цифры (K3 не находит K36, «датчик» не находит «датчика»).
   Настройка одна на всё приложение (S.settings.exactSearch + localStorage). */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var W = 'A-Za-z0-9\u0410-\u044f\u0401\u0451\u040e\u045e\u049a\u049b\u0492\u0493\u04b2\u04b3';
  var WRE = new RegExp('[' + W + ']');
  var LOOK = { 'A': 'А', 'B': 'В', 'E': 'Е', 'K': 'К', 'M': 'М', 'H': 'Н', 'O': 'О', 'P': 'Р', 'C': 'С', 'T': 'Т', 'X': 'Х', 'Y': 'У' };
  var VAR = Object.create(null); // символ → набор равнозначных символов
  function link(list) { list.forEach(function (c) { VAR[c] = (VAR[c] || []).concat(list).filter(function (x, i, a) { return a.indexOf(x) === i; }); }); }
  Object.keys(LOOK).forEach(function (L) { link([L, L.toLowerCase(), LOOK[L], LOOK[L].toLowerCase()]); });
  link(['Е', 'е', 'Ё', 'ё', 'E', 'e']);
  function reEsc(c) { return c.replace(/[.*+?^${}()|[\]\\\/\-]/g, '\\$&'); }
  function cls(c) {
    var v = VAR[c];
    if (!v) { var lo = c.toLowerCase(), up = c.toUpperCase(); v = lo === up ? [c] : [lo, up]; }
    return v.length === 1 ? reEsc(v[0]) : '[' + v.map(reEsc).join('') + ']';
  }
  var cache = { q: null, re: null };
  var X = RC.Exact = {
    on: function () {
      try { var St = RC.S; if (St && St.settings && St.settings.exactSearch != null) return !!St.settings.exactSearch; } catch (e) { }
      try { return localStorage.getItem('rc_exact') === '1'; } catch (e) { return false; }
    },
    set: function (v) {
      v = !!v;
      try { localStorage.setItem('rc_exact', v ? '1' : '0'); } catch (e) { }
      try { var St = RC.S; if (St && St.settings) { St.settings.exactSearch = v; if (RC.saveSettings) RC.saveSettings(); } } catch (e) { }
      [].forEach.call(document.querySelectorAll('label.exq input'), function (c) { c.checked = v; });
    },
    // запрос без внешних кавычек и лишних пробелов
    clean: function (q) { return String(q == null ? '' : q).replace(/^\s*["«“„']+|["»”']+\s*$/g, '').replace(/\s+/g, ' ').trim(); },
    // RegExp: группа 1 — граница слева, группа 2 — найденное (формат как у RC.Search.termRe — '$1<mark>$2</mark>')
    re: function (q, flags) {
      q = X.clean(q); if (!q) return null;
      var key = q + '\u0001' + (flags || 'g');
      if (cache.q === key) { cache.re.lastIndex = 0; return cache.re; }
      var body = '';
      for (var i = 0; i < q.length; i++) { var c = q.charAt(i); body += c === ' ' ? '\\s+' : cls(c); }
      var a = WRE.test(q.charAt(0)) ? '(^|[^' + W + '])' : '()', b = WRE.test(q.charAt(q.length - 1)) ? '(?![' + W + '])' : '';
      var re = new RegExp(a + '(' + body + ')' + b, flags || 'g');
      cache.q = key; cache.re = re; return re;
    },
    test: function (text, q) { if (text == null) return false; var re = X.re(q, ''); return !!re && re.test(String(text)); },
    count: function (text, q) { var re = X.re(q, 'g'), n = 0; if (!re || text == null) return 0; re.lastIndex = 0; var s = String(text), m; while ((m = re.exec(s))) { n++; if (m[0] === '') re.lastIndex++; } return n; },
    // все строковые/числовые поля объекта (для записей справочников)
    text: function (o, depth) {
      depth = depth == null ? 3 : depth;
      if (o == null) return '';
      if (typeof o === 'string') return o;
      if (typeof o === 'number') return String(o);
      if (depth <= 0 || typeof o !== 'object' || o instanceof RegExp || (g.Node && o instanceof Node)) return '';
      var out = [];
      if (Array.isArray(o)) { for (var i = 0; i < o.length && i < 400; i++) out.push(X.text(o[i], depth - 1)); }
      else Object.keys(o).forEach(function (k) { if (k === 'doc' || k === 'img' || k === 'th' || k === 'data' || k === 'b64') return; out.push(X.text(o[k], depth - 1)); });
      return out.join(' \u2022 ');
    },
    // отфильтровать список: fn(item) → текст (по умолчанию — все поля)
    keep: function (list, q, fn) { if (!q || !X.clean(q)) return list; return (list || []).filter(function (it) { return X.test(fn ? fn(it) : X.text(it), q); }); },
    // подсветка в уже экранированном HTML
    mark: function (html, q) {
      var hq = String(X.clean(q)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      var re = X.re(hq, 'g'); return re ? String(html).replace(re, '$1<mark class="qhit">$2</mark>') : html;
    },
    // пометка в выдаче
    note: function (q) { return '<div class="small muted exq-note" style="margin:4px 2px">🎯 Точное совпадение: только «' + RC.esc(X.clean(q)) + '» целиком</div>'; }
  };

  /* ---------- галочка у каждого поля поиска ---------- */
  var SKIP = {};
  function retrigger(inp) {
    if (!inp || !document.contains(inp)) return;
    var gid = inp.getAttribute('data-exq-go'), gb = gid && document.getElementById(gid);
    if (gb) { if (inp.getAttribute('data-exq-only') !== 'res' || document.querySelector(inp.getAttribute('data-exq-res') || '#none')) gb.click(); return; }
    var box = inp.closest('.row, form, .vp-head, .tb') || inp.parentNode;
    var go = box && (box.querySelector('button.pri, button[id$="-go"], button[id$="go"]'));
    if (inp.form) { if (inp.form.requestSubmit) inp.form.requestSubmit(); else inp.form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); return; }
    if (go && !go.disabled && go.id !== 'b-new') { go.click(); return; }
    if (inp.oninput) { inp.dispatchEvent(new Event('input', { bubbles: true })); return; }
    if (inp.onkeydown || inp.onkeyup) { inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); if (inp.onkeyup && document.contains(inp)) inp.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true })); return; }
    if (inp.onsearch) { inp.dispatchEvent(new Event('search', { bubbles: true })); return; }
    if (inp.onchange) { inp.dispatchEvent(new Event('change', { bubbles: true })); return; }
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  }
  X.retrigger = retrigger;
  function attach(inp) {
    if (inp.hasAttribute('data-exq') || SKIP[inp.id] || inp.hasAttribute('data-noexact')) return;
    inp.setAttribute('data-exq', '1');
    var lab = document.createElement('label');
    lab.className = 'exq small';
    lab.title = 'Искать только то, что введено, целиком: символ, слово, обозначение или фразу (K3 не найдёт K36). Снято — обычный поиск любых совпадений.';
    lab.innerHTML = '<input type="checkbox"' + (X.on() ? ' checked' : '') + '> 🎯 Точное совпадение';
    lab.firstChild.onchange = function () { X.set(this.checked); if (String(inp.value || '').trim()) retrigger(inp); };
    var box = inp.parentNode, after = inp;
    // поле внутри строки с кнопками — галочка под строкой
    if (box && box !== document.body && /(^|\s)(row|vp-head|tb)(\s|$)/.test(box.className || '') || (box && box.tagName === 'FORM')) after = box;
    after.parentNode.insertBefore(lab, after.nextSibling);
  }
  X.scan = function (root) { [].forEach.call((root || document).querySelectorAll('input[type="search"]:not([data-exq]), textarea[data-exq-go]:not([data-exq])'), attach); };
  function start() {
    X.scan(document);
    if (g.MutationObserver) new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { X.scan(document); return; }
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window);
