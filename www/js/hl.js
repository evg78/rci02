/* Подсветка искомого после перехода (1.36.0).
   Нажали на результат в разделе с поиском (Поиск, Где что, Ошибки, Обозначения, Случаи, База…) — запрос «взводится»;
   на открывшемся экране (другой раздел, карточка, окно) слова запроса выделяются, экран прокручивается к первому
   совпадению, внизу — плашка «🔆 «…» 1 из N ‹ › ✕». Для PDF запрос передаётся в просмотрщик (там своя подсветка).
   ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S;
  var Q = RC.QHL = { armed: null };
  var BAR = null, MARKS = [], IDX = 0, OBS = null, TMR = null;

  function nrm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  // слова запроса → термины: фраза целиком + слова (≥3 букв или с цифрой); русские слова — по основе
  Q.terms = function (q) {
    q = String(q || '').replace(/[«»"“”]/g, ' ').trim(); if (!q) return [];
    var out = [], ph = nrm(q).replace(/\s+/g, ' ');
    if (ph.indexOf(' ') > 0 && ph.length <= 60) out.push(ph);
    ph.split(/[\s,;:!?()\[\]{}]+/).forEach(function (w) {
      w = w.replace(/^[.\-+]+|[.]+$/g, ''); if (!w) return;
      if (w.length < 3 && !/\d/.test(w)) return;
      if (/^[а-я]+$/.test(w) && w.length > 5) w = w.slice(0, w.length - 2);
      else if (/^[а-я]+$/.test(w) && w.length > 4) w = w.slice(0, w.length - 1);
      if (out.indexOf(w) < 0) out.push(w);
    });
    return out.slice(0, 10);
  };
  function reOf(terms) {
    var t = terms.slice().sort(function (a, b) { return b.length - a.length; }).map(function (x) { var r = x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/е/g, '[её]').replace(/ /g, '[а-яё]*\\s+'); return /[а-я]$/.test(x) ? r + '[а-яё]*' : r; });
    return t.length ? new RegExp(t.join('|'), 'gi') : null;
  }
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1, MARK: 1, svg: 1, SVG: 1, CANVAS: 1, BUTTON: 1 };
  // выделить в контейнере; вернуть число совпадений
  Q.apply = function (root, terms, opt) {
    opt = opt || {};
    Q.clear(true);
    var re = reOf(terms || []); if (!root || !re) return 0;
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      for (var p = n.parentNode; p && p !== root; p = p.parentNode) { if (SKIP[p.nodeName] || (p.classList && (p.classList.contains('qhl-no') || p.id === 'qhl-bar'))) return NodeFilter.FILTER_REJECT; }
      return n.nodeValue && n.nodeValue.trim().length > 1 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    } });
    var list = [], n; while ((n = tw.nextNode())) list.push(n);
    list.forEach(function (tn) {
      var s = tn.nodeValue, m, last = 0, frag = null; re.lastIndex = 0;
      while ((m = re.exec(s))) {
        if (!m[0]) { re.lastIndex++; continue; }
        // цифровые обозначения — целиком (Q1 не подсвечивать внутри Q10)
        if (/\d/.test(m[0]) && (/[a-z0-9]/i.test(s.charAt(m.index - 1)) || /[0-9]/.test(s.charAt(m.index + m[0].length)))) continue;
        frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(s.slice(last, m.index)));
        var mk = document.createElement('mark'); mk.className = 'qhl'; mk.textContent = m[0]; frag.appendChild(mk); MARKS.push(mk);
        last = m.index + m[0].length;
        if (MARKS.length > 300) break;
      }
      if (frag) { frag.appendChild(document.createTextNode(s.slice(last))); tn.parentNode.replaceChild(frag, tn); }
    });
    Q.label = opt.label || terms[0];
    // раскрыть свёрнутое, где нашлось
    MARKS.forEach(function (mk) { var d = mk.closest('details'); while (d) { d.open = true; d = d.parentNode && d.parentNode.closest ? d.parentNode.closest('details') : null; } var c = mk.closest('.clamp'); if (c) c.classList.remove('clamp'); });
    if (MARKS.length) { IDX = 0; focus(0, opt.noScroll); }
    bar();
    return MARKS.length;
  };
  function focus(k, noScroll) {
    if (!MARKS.length) return;
    IDX = (k + MARKS.length) % MARKS.length;
    MARKS.forEach(function (m, i) { m.classList.toggle('cur', i === IDX); });
    var m = MARKS[IDX];
    if (!noScroll && m.scrollIntoView) m.scrollIntoView({ block: 'center', inline: 'nearest' });
    m.classList.remove('pulse'); void m.offsetWidth; m.classList.add('pulse');
    bar();
  }
  Q.next = function (d) { focus(IDX + (d || 1)); };
  Q.count = function () { return MARKS.filter(function (m) { return document.body.contains(m); }).length; };
  Q.clear = function (keepBar) {
    MARKS.forEach(function (m) { if (m.parentNode) { var t = document.createTextNode(m.textContent); m.parentNode.replaceChild(t, m); if (t.parentNode) t.parentNode.normalize(); } });
    MARKS = []; IDX = 0; if (!keepBar) bar();
  };
  function bar() {
    if (!BAR) {
      BAR = document.createElement('div'); BAR.id = 'qhl-bar'; BAR.hidden = true;
      BAR.innerHTML = '<span id="qhl-t"></span><button data-q="-1" aria-label="Предыдущее">‹</button><button data-q="1" aria-label="Следующее">›</button><button data-q="x" aria-label="Убрать подсветку">✕</button>';
      BAR.onclick = function (e) { var b = e.target.closest('[data-q]'); if (!b) return; var a = b.getAttribute('data-q'); if (a === 'x') Q.clear(); else Q.next(+a); };
      document.body.appendChild(BAR);
    }
    MARKS = MARKS.filter(function (m) { return document.body.contains(m); });
    var vis = MARKS.length > 0;
    BAR.hidden = !vis;
    if (!vis) return;
    BAR.querySelector('#qhl-t').textContent = '🔆 «' + (Q.label || '') + '» · ' + (IDX + 1) + ' из ' + MARKS.length;
    [].forEach.call(BAR.querySelectorAll('[data-q="-1"],[data-q="1"]'), function (b) { b.hidden = MARKS.length < 2; });
  }

  /* ---------- «взвод» запроса при нажатии на результат ---------- */
  // q — текст запроса; from — откуда (раздел), для проверки «сменился ли экран»
  Q.arm = function (q, terms) {
    terms = terms && terms.length ? terms : Q.terms(q); if (!terms.length) return;
    var view = document.getElementById('view');
    Q.armed = { q: String(q || terms[0]), terms: terms, tab: S.tab, html: view ? view.innerHTML.length : 0, at: Date.now(), sig: sig() };
    watch();
  };
  function sig() { var m = document.getElementById('modal'); return S.tab + '|' + (m && !m.hidden ? 'm' + m.innerHTML.length : '') + '|' + (document.getElementById('loc-ov') ? 'ov' : ''); }
  function target() {
    var m = document.getElementById('modal');
    if (m && !m.hidden && m.innerHTML.length > 40) return m;
    return document.getElementById('view');
  }
  function tryApply() {
    var a = Q.armed; if (!a) return;
    if (Date.now() - a.at > 4500) { Q.armed = null; unwatch(); return; }
    var view = document.getElementById('view');
    if (RC.Viewer && RC.Viewer.isOpen && RC.Viewer.isOpen()) { Q.armed = null; unwatch(); return; } // PDF — своя подсветка
    var changed = sig() !== a.sig || (view && Math.abs(view.innerHTML.length - a.html) > 0 && !sameSearch(view, a.q));
    if (!changed) return;
    var t = target(), n = Q.apply(t, a.terms, { label: a.q });
    if (n) { Q.armed = null; unwatch(); }
  }
  function sameSearch(view, q) { var i = view.querySelector('input[type=search]'); return !!(i && i.value && nrm(i.value).trim() === nrm(q).trim()); }
  function watch() {
    unwatch();
    OBS = new MutationObserver(function () { clearTimeout(TMR); TMR = setTimeout(tryApply, 90); });
    OBS.observe(document.body, { childList: true, subtree: true });
    setTimeout(tryApply, 150); setTimeout(tryApply, 700); setTimeout(tryApply, 1600);
  }
  function unwatch() { if (OBS) { OBS.disconnect(); OBS = null; } }

  // запрос текущего экрана: поле поиска раздела (или сохранённый запрос раздела)
  function curQuery(view) {
    var i = view && view.querySelector('input[type=search]');
    var v = i && i.value ? i.value : '';
    return v;
  }
  Q.curQuery = function () { return curQuery(document.getElementById('view')); };
  // нажатие на результат/ссылку в разделе с поиском
  var NAV = '.wc,[data-bopen],[data-bq],[data-p],[data-sel],[data-id],[data-t],[data-pi],.tgref,[data-show],[data-pdf],[data-open],[data-e],[data-k],[data-code],[data-c],[data-it],.item.tap,.tgblk-i,a.pg';
  document.addEventListener('click', function (e) {
    if (S.settings && S.settings.qhl === false) return;
    var view = document.getElementById('view'); if (!view || !view.contains(e.target)) return;
    if (e.target.closest('input,select,textarea,.seg,.chipbtn.flt,#qhl-bar')) return;
    var t = e.target.closest(NAV); if (!t) return;
    var q = curQuery(view); if (!q || q.trim().length < 2) return;
    if (t.matches('[data-b],[data-bdel],[data-x]') || t.closest('[data-share]')) return;
    Q.arm(q);
  }, true);
  // смена раздела вручную — убрать плашку
  var go0 = RC.go;
  RC.go = function (tab) { if (!Q.armed) Q.clear(); var r = go0.apply(this, arguments); bar(); return r; };
  var cm0 = RC.closeModal;
  RC.closeModal = function () { var r = cm0.apply(this, arguments); setTimeout(bar, 0); return r; };
  // PDF: если вызвали без терминов, но запрос «взведён» — передать его
  var op0 = RC.openPage;
  RC.openPage = function (docId, page, hl, nav) {
    if ((!hl || !hl.length) && Q.armed && Date.now() - Q.armed.at < 4000) hl = Q.armed.terms;
    Q.armed = null; unwatch();
    return op0.call(this, docId, page, hl, nav);
  };
})(window);
