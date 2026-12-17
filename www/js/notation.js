/* Нотации обозначений: как в тексте страниц находить обозначения компонентов/адресов/артикулов.
   Используется для проверки ответа ИИ, каталога компонентов и (в следующих версиях) трассировки цепи.
   Пресеты + «свой шаблон» (регулярное выражение). Разбор идёт только по тексту страниц на устройстве. */
(function (g) {
  'use strict';
  var RC = g.RC = g.RC || {};
  var L = 'A-Za-zА-Яа-яЁё0-9';
  var CYR = { 'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'Х': 'X', 'У': 'Y', 'Ё': 'E' };

  var PRESETS = [
    { id: 'eplan', name: 'EPLAN / IEC 81346 — K36, -X100F, -A38B', inner: '[A-Z]{1,3}\\d{1,4}[A-Z]?', hint: 'K36, S50, X100F, A38B' },
    { id: 'iec', name: 'IEC общий — K1, K1.2, Q3A', inner: '[A-Z]{1,3}\\d{1,4}(?:\\.\\d{1,2})?[A-Z]?', hint: 'K1, K1.2, Q3A' },
    { id: 'gost', name: 'ГОСТ 2.710 — KM1, QF2, КМ1 (кириллица)', inner: '[A-ZА-Я]{1,3}\\d{1,3}(?:\\.\\d{1,2})?', hint: 'KM1, QF2, ХТ1 (кириллица приводится к латинице)' },
    { id: 'siemens', name: 'Siemens / PLC — I0.0, Q0.1, MW10, DB1.DBX0.0, FC10', inner: '(?:[IQM]\\d{1,4}\\.[0-7]|[IQM][BWD]\\d{1,4}|DB\\d{1,4}(?:\\.DB[XBWD]\\d{1,4}(?:\\.[0-7])?)?|(?:FC|FB|OB|SFC|SFB)\\d{1,4})', hint: 'I0.0, Q0.1, MW10, DB1, FC10' },
    { id: 'ab', name: 'Allen-Bradley — I:1/0, O:2/3, N7:0, B3:1/2', inner: '[IOBNTCRFSLA]\\d{0,2}:\\d{1,3}(?:[/.][A-Z0-9]{1,4})?', hint: 'I:1/0, N7:0, B3:1/2' },
    { id: 'generic', name: 'Универсальный — буквы и цифры (шумно: артикулы, размеры)', inner: '[A-Za-z]{1,4}[-_]?\\d{1,5}[A-Za-z]?', hint: 'AB123, M12, P-100' },
    { id: 'custom', name: 'Свой шаблон (регулярное выражение)', inner: '', hint: '' }
  ];
  var byId = {}; PRESETS.forEach(function (p) { byId[p.id] = p; });

  // нормализация: верхний регистр, кириллические «двойники» → латиница, без ведущих - + = %
  function norm(s) {
    s = String(s || '').toUpperCase().replace(/[АВЕКМНОРСТХУЁ]/g, function (c) { return CYR[c] || c; });
    return s.replace(/^[-+=%]+/, '').replace(/\s+/g, '');
  }

  // проверка пользовательского шаблона: компилируется, не пустой, не «катастрофический», не совпадает с пустой строкой
  function validate(src) {
    src = String(src || '');
    if (!src.trim()) return { ok: false, err: 'Шаблон пуст.' };
    if (src.length > 150) return { ok: false, err: 'Шаблон длиннее 150 символов.' };
    if (/\([^)]*[+*][^)]*\)\s*[+*{]/.test(src) || /\(\?[=!<]/.test(src)) return { ok: false, err: 'Недопустимая конструкция: вложенные повторы «(…+)+» и просмотр вперёд/назад не поддерживаются.' };
    var rx;
    try { rx = new RegExp(src, 'g'); } catch (e) { return { ok: false, err: 'Ошибка в выражении: ' + String(e.message || e).slice(0, 80) }; }
    if (rx.test('')) return { ok: false, err: 'Шаблон не должен совпадать с пустой строкой.' };
    var t0 = Date.now(), probe = new Array(400).join('K36 -X100F A1B2C3 ');
    probe.replace(rx, ''); // пробный прогон по длинному тексту
    if (Date.now() - t0 > 150) return { ok: false, err: 'Шаблон слишком медленный.' };
    return { ok: true };
  }

  // объект нотации: {id, name, src, flags, key, bad}
  function make(id, customRe, ci) {
    var p = byId[id] || byId.eplan;
    if (p.id === 'custom') {
      var v = validate(customRe);
      if (!v.ok) return { id: 'custom', name: p.name, src: null, flags: 'g', key: 'custom:invalid', bad: v.err };
      return { id: 'custom', name: p.name, src: String(customRe), flags: 'g' + (ci ? 'i' : ''), key: 'custom:' + customRe + (ci ? ':i' : ''), custom: true };
    }
    return { id: p.id, name: p.name, src: '(?:^|[^' + L + '])(' + p.inner + ')(?![' + L + '])', flags: 'g', key: p.id };
  }

  // {ключ: {raw, c}} — обозначения в тексте с числом упоминаний
  function extractCounts(text, nt) {
    var out = {};
    if (!nt || !nt.src || !text) return out;
    var rx = new RegExp(nt.src, nt.flags), m, n = 0;
    while ((m = rx.exec(text)) && n++ < 3000) {
      if (m[0] === '') { rx.lastIndex++; continue; }
      var raw = m[1] != null ? m[1] : m[0], k = norm(raw);
      if (k.length < 2 || !/\d/.test(k)) continue;
      var e = out[k] || (out[k] = { raw: raw, c: 0 }); e.c++;
    }
    return out;
  }

  function cmp(a, b) {
    var ma = /^([^\d]*)(\d+)(.*)$/.exec(a), mb = /^([^\d]*)(\d+)(.*)$/.exec(b);
    if (ma && mb) {
      if (ma[1] !== mb[1]) return ma[1] < mb[1] ? -1 : 1;
      if (+ma[2] !== +mb[2]) return +ma[2] - +mb[2];
      return ma[3] < mb[3] ? -1 : ma[3] > mb[3] ? 1 : 0;
    }
    return a < b ? -1 : a > b ? 1 : 0;
  }

  // каталог документа: {map:{ключ:{k,raw,pages:[],n}}, keys:[отсортированные], groups:{буквы:число}}; кэш в поисковом объекте
  function catalog(Sx, nt) {
    if (!Sx || !nt || !nt.src) return { map: {}, keys: [], groups: {}, bad: nt && nt.bad };
    Sx._cat = Sx._cat || {};
    if (Sx._cat[nt.key]) return Sx._cat[nt.key];
    var map = {};
    Sx.index.pages.forEach(function (pg) {
      var ex = extractCounts(pg.text, nt);
      Object.keys(ex).forEach(function (k) {
        var e = map[k] || (map[k] = { k: k, raw: ex[k].raw, pages: [], n: 0 });
        e.pages.push(pg.n); e.n += ex[k].c;
      });
    });
    var keys = Object.keys(map).sort(cmp), groups = {};
    keys.forEach(function (k) { var g0 = (/^[^\d]*/.exec(k) || [''])[0] || '#'; groups[g0] = (groups[g0] || 0) + 1; });
    return (Sx._cat[nt.key] = { map: map, keys: keys, groups: groups });
  }

  RC.Notation = {
    PRESETS: PRESETS, get: function (id) { return byId[id] || null; },
    norm: norm, validate: validate, make: make, extractCounts: extractCounts, catalog: catalog, cmp: cmp
  };
})(window);
