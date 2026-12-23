/* Нижнее меню (1.30.0): закреплённые разделы + «☰ Ещё» (все разделы плиткой).
   Закреплённые — S.settings.navPins (по умолчанию 5), настраиваются в «☰ Ещё» → «✏️ Настроить». ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S;
  var N = RC.Nav = {};
  var filter = '';
  var DEF = ['docs', 'chat', 'search', 'tg', 'base'], MAXP = 6, edit = false;
  function all() { return [].map.call(document.querySelectorAll('#tabs button[data-tab]'), function (b) { return { id: b.getAttribute('data-tab'), icon: b.querySelector('span').textContent, name: b.textContent.replace(b.querySelector('span').textContent, '').trim(), el: b }; }); }
  function pins() {
    var p = S.settings && Array.isArray(S.settings.navPins) ? S.settings.navPins : DEF, ids = all().map(function (x) { return x.id; });
    p = p.filter(function (x, i) { return ids.indexOf(x) >= 0 && p.indexOf(x) === i; });
    return p.length ? p.slice(0, MAXP) : DEF;
  }
  N.pins = pins;
  function current() { var t = S.tab; return { cat: 'search', trace: 'search', diag: 'search', codes: 'search', cmp: 'search', cab: 'search' }[t] || t; }
  N.update = function () {
    var nav = document.getElementById('tabs'); if (!nav) return;
    var more = document.getElementById('tab-more');
    if (!more) {
      more = document.createElement('button'); more.id = 'tab-more'; more.type = 'button';
      more.onclick = function () { N.open(); };
      nav.appendChild(more);
    }
    var p = pins(), cur = current(), curIn = p.indexOf(cur) >= 0, list = all();
    list.forEach(function (x) { x.el.style.display = p.indexOf(x.id) >= 0 ? '' : 'none'; x.el.style.order = p.indexOf(x.id); });
    more.style.order = 99;
    var c = !curIn && list.filter(function (x) { return x.id === cur; })[0];
    more.innerHTML = c ? '<span>' + c.icon + '</span><em>' + RC.esc(c.name) + '</em>' : '<span>☰</span>Ещё';
    more.classList.toggle('on', !!c);
    more.title = 'Все разделы';
  };
  N.open = function () {
    edit = false; filter = ''; render();
  };
  function render() {
    var p = pins(), cur = current();
    var h = '<div class="navsheet-h"><b>' + (edit ? 'Закрепите до ' + MAXP + ' разделов в нижнем меню' : 'Все разделы') + '</b><button id="nav-edit" class="small">' + (edit ? '✓ Готово' : '✏️ Настроить') + '</button></div><input id="nav-filter" type="search" placeholder="Найти раздел…" aria-label="Поиск раздела" style="width:100%;margin:8px 0"><div class="navgrid">' +
      all().map(function (x) {
        var pinned = p.indexOf(x.id) >= 0;
        return '<button class="navtile' + (x.id === cur ? ' on' : '') + (edit && pinned ? ' pin' : '') + '" data-nt="' + x.id + '"><span>' + x.icon + '</span>' + RC.esc(x.name) + (edit ? '<i>' + (pinned ? '📌' : '＋') + '</i>' : (pinned ? '<i class="pinmark">📌</i>' : '')) + '</button>';
      }).join('') + '</div>' + (edit ? '<div class="small muted" style="margin-top:8px">📌 — в нижнем меню (по порядку нажатия). Остальные — здесь, в «☰ Ещё».</div><div class="row" style="margin-top:8px"><button id="nav-def" class="small">По умолчанию</button></div>' : '');
    var box = RC.modal('<div class="navsheet">' + h + '</div>');
    var input = box.querySelector('#nav-filter');
    var aliases = {home:'главная старт поиск код', quiz:'тест обучение экзамен учеба проверка знаний', errs:'авария ошибка код', sig:'плата датчик вход выход led', mach:'электрика симулятор двигатель', tg:'ремонт случай неисправность', base:'ремонт заметки решения', where:'компонент шкаф расположение', circ:'провод трассировка цепь', docs:'pdf документ схема', rec:'ocr камера распознавание', ph:'фотография оборудование', atlas:'3d 360 модель узлы станок rci02 атлас обзор'};
    function applyFilter() {
      var q = filter.toLowerCase().trim();
      [].forEach.call(box.querySelectorAll('[data-nt]'), function (b) {
        var text = (b.textContent + ' ' + (aliases[b.getAttribute('data-nt')] || '')).toLowerCase();
        b.style.display = (RC.Exact.on() && q ? RC.Exact.test(text, q) : text.indexOf(q) >= 0) ? '' : 'none';
      });
    }
    input.value = filter; applyFilter();
    input.oninput = function () { filter = input.value; applyFilter(); };
    box.onclick = function (e) {
      var t = e.target.closest('[data-nt]'), id;
      if (e.target.closest('#nav-edit')) { edit = !edit; RC.closeModal(); render(); return; }
      if (e.target.closest('#nav-def')) { S.settings.navPins = DEF.slice(); RC.saveSettings(); N.update(); RC.closeModal(); render(); return; }
      if (!t) return; id = t.getAttribute('data-nt');
      if (edit) {
        var p2 = pins().slice(), k = p2.indexOf(id);
        if (k >= 0) { if (p2.length > 1) p2.splice(k, 1); } else { if (p2.length >= MAXP) { RC.toast('Не больше ' + MAXP + ' — сначала открепите другой', 2500); return; } p2.push(id); }
        S.settings.navPins = p2; RC.saveSettings(); N.update(); RC.closeModal(); render(); return;
      }
      RC.closeModal(); RC.go(id);
    };
  };
  // после каждого перехода — обновить меню
  var go0 = RC.go;
  RC.go = function (tab, keep) { var r = go0.apply(this, arguments); N.update(); return r; };
  document.addEventListener('DOMContentLoaded', function () { N.update(); });
  if (document.readyState !== 'loading') setTimeout(N.update, 0);
})(window);
