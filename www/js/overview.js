/* 1.72.0: «Сводка по разделам» — один запрос сразу показывает, сколько нашлось в каждом разделе программы.
   Нажатие на плашку открывает раздел с этим же запросом. Всё считается на телефоне, без интернета. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, esc = RC.esc, O = RC.Overview = {};
  function safe(f) { try { return f() || 0; } catch (e) { return 0; } }
  function short(q) { return String(q || '').trim().split(/\s+/).length <= 4; }
  // раздел: [id, значок, название, сколько найдено, открыть]
  var SRC = [
    ['errs', '⚠️', 'Коды ошибок', function (q, ex) {
      var B = RC.ErrorsBuiltin; if (!B) return 0;
      var s0 = B.state.src; B.state.src = 'all'; try { return B.search(q, ex).length; } finally { B.state.src = s0; }
    }, function (q) { RC.Errors.state.src = 'builtin'; RC.Errors.state.open = {}; Object.assign(RC.ErrorsBuiltin.state, { q: q, src: 'all', more: 50, open: {} }); RC.go('errs'); }],
    ['where', '📍', 'Где что', function (q) { return RC.Where ? RC.Where.find(q).length : 0; },
      function (q) { Object.assign(RC.Where.state, { q: q, sel: null, f: '', area: '', src: null, more: 60 }); RC.go('where'); }],
    ['atlas', '🧊', 'Атлас', function (q) { return RC.Atlas ? RC.Atlas.find(q, 50, 3).length : 0; },
      function (q) { var f = RC.Atlas.find(q, 1, 3)[0]; if (f) RC.Atlas.open(f.id); }],
    ['tg', '📣', 'Случаи', function (q, ex) {
      if (!RC.TG || S.settings.tgInApp === false) return 0;
      var c = RC.TG.search(q, { exact: ex }).cases; if (!c.length) return 0;
      var cut = ex ? 0 : Math.max(5, c[0].score * 0.45); return c.filter(function (x) { return x.score >= cut; }).length;
    }, function (q) { var b = document.createElement('button'); b.setAttribute('data-tgq', q); b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); }],
    ['base', '🗄', 'База', function (q, ex) { return RC.Base ? RC.Base.search(q, { min: 0.45, exact: ex }).length : 0; },
      function (q) { Object.assign(RC.Base.state, { q: q, mach: '', edit: null, focus: null }); RC.go('base'); }],
    ['ph', '📸', 'Фото', function (q, ex) { return RC.Photos ? RC.Photos.search(q, 200, ex).length : 0; },
      function (q) { Object.assign(RC.Photos.state, { q: q, open: null, m: '', al: '', ds: '' }); RC.go('ph'); }],
    // «В сети» ищет по любому слову — в сводку берём только короткие запросы и совпадение целиком
    ['net', '🌐', 'В сети', function (q) { return RC.Net && short(q) ? RC.Net.search(q, 99, true).length : 0; },
      function (q) { Object.assign(RC.Net.state, { q: q, m: '', sec: '' }); RC.go('net'); }]
  ];
  O.count = function (q) {
    q = String(q || '').trim(); if (q.length < 2) return [];
    var ex = !!(RC.Exact && RC.Exact.on());
    return SRC.map(function (s) { return { id: s[0], icon: s[1], name: s[2], n: safe(function () { return s[3](q, ex); }) }; }).filter(function (x) { return x.n > 0; });
  };
  O.html = function (q, skip) {
    var L = O.count(q).filter(function (x) { return x.id !== skip; }); if (!L.length) return '';
    return '<div class="ovw"><span class="small muted">Ещё в разделах:</span>' + L.map(function (x) {
      return '<button class="chipbtn" data-ovw="' + x.id + '" data-ovq="' + esc(q) + '">' + x.icon + ' ' + esc(x.name) + ' <b>' + (x.n > 199 ? '199+' : x.n) + '</b></button>';
    }).join('') + '</div>';
  };
  O.open = function (id, q) { SRC.some(function (s) { if (s[0] !== id) return false; s[4](q); return true; }); };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-ovw]'); if (!t) return;
    e.stopPropagation(); O.open(t.getAttribute('data-ovw'), t.getAttribute('data-ovq'));
  }, true);
})(window);
