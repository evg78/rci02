/* Экспорт беседы: PDF (jsPDF + встроенный шрифт DejaVu Sans с кириллицей) и TXT; сохранение в «Документы/RCi02» или «Сохранить как…» */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S;
  var E = RC.Export = {};

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(t) { var d = new Date(t || Date.now()); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function provName(p) { return RC.AI && RC.AI.PROVIDERS[p] ? RC.AI.PROVIDERS[p].name : (p || 'ИИ'); }

  // символы вне подмножества шрифта (эмодзи и т. п.) убираются, чтобы в PDF не было «квадратиков»
  function clean(t) {
    return String(t == null ? '' : t).replace(/\r/g, '').replace(/ /g, ' ')
      .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/→/g, '→')
      .replace(/[^\n\t -~ -ÿЀ-ӿ‐-•…‰←-↓−№≈≠≤≥✓⚠Ωμ]/g, '')
      .replace(/[ \t]+\n/g, '\n');
  }
  function inline(t) {
    return t.replace(/\*\*(.+?)\*\*/g, '$1').replace(/__(.+?)__/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '$1 ($2)').replace(/^\s{0,3}#{1,6}\s+/, '');
  }

  // метки D1… в старых ответах заменяются названиями документов
  function withNames(m) {
    var text = m.text || '';
    if (m.docs && m.docs.length) {
      var map = {}; m.docs.forEach(function (d) { map[d.label] = d.name; });
      text = text.replace(/\b(D\d+)(\s+стр)/g, function (all, l, rest) { return map[l] ? '«' + map[l] + '»' + rest : all; });
    }
    if (m.parts && m.parts.length && !/Итог не составлен/.test(text)) text += '\n\nОтветы отдельных ИИ:\n\n' + m.parts.map(function (pt) { return '### ' + provName(pt.provider) + (pt.model ? ' / ' + pt.model : '') + '\n\n' + pt.text; }).join('\n\n');
    return text;
  }
  function sources(m) {
    if (m.docs && m.sentBy) {
      return m.docs.map(function (d) { var p = m.sentBy[d.id]; return d.kind === 'image' ? '«' + d.name + '» (изображение)' : '«' + d.name + '»: стр. ' + (p && p.length ? p.join(', ') : '—'); }).join('; ');
    }
    if (m.sent && m.sent.length) { var d = RC.getDoc(m.docId); return (d ? '«' + d.name + '»: ' : '') + 'стр. ' + m.sent.join(', '); }
    return '';
  }

  // Общая модель: заголовок + список блоков (для PDF и TXT)
  E.model = function (c) {
    var ai = RC.AI ? null : null; void ai;
    var msgs = (S.msgs[c.id] || c.messages || []).filter(function (m) { return m.text; });
    var names = {};
    (c.docIds || []).forEach(function (id) { var d = RC.getDoc(id); if (d) names[id] = d.name; });
    msgs.forEach(function (m) { (m.docs || []).forEach(function (d) { names[d.id] = d.name; }); if (m.docId) { var d1 = RC.getDoc(m.docId); if (d1) names[m.docId] = d1.name; } });
    var provs = {};
    msgs.forEach(function (m) { if (m.role === 'assistant' && !m.error && m.provider) provs[provName(m.provider) + (m.model ? ' / ' + m.model : '')] = 1; });
    var title = (c.title && c.title.trim()) || (function () { var u = msgs.filter(function (m) { return m.role === 'user'; })[0]; return u ? u.text.replace(/\s+/g, ' ').trim().slice(0, 60) : 'Беседа'; })();
    return {
      title: title, exported: fmt(Date.now()), created: fmt(c.created),
      docs: Object.keys(names).map(function (k) { return names[k]; }), ais: Object.keys(provs),
      items: msgs.map(function (m) {
        return {
          who: m.role === 'user' ? 'Вы' : ('ИИ' + (m.provider ? ' · ' + provName(m.provider) + (m.model ? ' / ' + m.model : '') : '')),
          user: m.role === 'user', error: !!m.error, time: fmt(m.ts), text: withNames(m), src: m.role === 'assistant' && !m.error ? sources(m) : '', note: m.note || ''
        };
      })
    };
  };

  function safeName(t) { return String(t || 'беседа').replace(/[\\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 50) || 'беседа'; }
  function fileStem(c, model) { var d = new Date(); return 'Беседа ' + safeName(model.title) + ' ' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + pad(d.getMinutes()); }

  E.buildText = function (c) {
    var m = E.model(c), o = [];
    o.push(m.title, 'Электросхема RCi02 — ИИ-помощник · экспорт беседы', 'Дата экспорта: ' + m.exported);
    if (m.docs.length) o.push('Документы: ' + m.docs.join('; '));
    if (m.ais.length) o.push('ИИ: ' + m.ais.join('; '));
    o.push('Ответы ИИ — подсказка, а не заключение: проверяйте по схеме и соблюдайте электробезопасность.', '', '='.repeat(60), '');
    m.items.forEach(function (it) {
      o.push('[' + it.time + '] ' + it.who + (it.error ? ' (ошибка)' : '') + ':', it.text.replace(/\r/g, ''));
      if (it.src) o.push('Страницы, переданные ИИ: ' + it.src);
      if (it.note) o.push('Примечание: ' + it.note);
      o.push('', '-'.repeat(60), '');
    });
    return o.join('\n');
  };

  // Разбор простой разметки ответа в блоки
  function blocks(text) {
    var out = [], lines = clean(text).split('\n'), code = false;
    lines.forEach(function (raw) {
      if (/^\s*```/.test(raw)) { code = !code; return; }
      if (code) { out.push({ t: 'code', s: raw }); return; }
      if (!raw.trim()) { out.push({ t: 'gap' }); return; }
      if (/^\s*\|?[\s:|-]{3,}\|?\s*$/.test(raw) && raw.indexOf('-') >= 0) return; // разделитель таблицы
      var h = /^\s{0,3}(#{1,6})\s+(.*)$/.exec(raw);
      if (h) { out.push({ t: 'h', s: inline(h[2]) }); return; }
      var li = /^(\s*)([-*•]|\d+[.)])\s+(.*)$/.exec(raw);
      if (li) { out.push({ t: 'li', s: inline(li[3]), mark: /\d/.test(li[2]) ? li[2] : '•', lvl: Math.min(3, Math.floor(li[1].length / 2)) }); return; }
      if (/^\s*\|.*\|\s*$/.test(raw)) { out.push({ t: 'p', s: inline(raw.trim().replace(/^\||\|$/g, '').split('|').map(function (x) { return x.trim(); }).join('  |  ')) }); return; }
      out.push({ t: 'p', s: inline(raw) });
    });
    return out;
  }

  E.buildPdf = function (c) {
    var J = g.jspdf && g.jspdf.jsPDF; if (!J) throw new Error('Библиотека PDF не загружена');
    if (!RC.PDFFONT) throw new Error('Шрифт для PDF не загружен');
    var m = E.model(c);
    var doc = new J({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
    doc.addFileToVFS('DejaVuSans.ttf', RC.PDFFONT.regular); doc.addFont('DejaVuSans.ttf', 'DV', 'normal');
    doc.addFileToVFS('DejaVuSans-Bold.ttf', RC.PDFFONT.bold); doc.addFont('DejaVuSans-Bold.ttf', 'DV', 'bold');
    doc.setProperties({ title: m.title, subject: 'Беседа с ИИ — Электросхема RCi02', creator: 'Электросхема RCi02 — ИИ-помощник' });
    var W = 210, H = 297, ML = 16, MR = 16, MT = 16, MB = 18, CW = W - ML - MR, y = MT, pages = 1;
    function font(style, size) { doc.setFont('DV', style); doc.setFontSize(size); }
    function newPage() { doc.addPage(); pages++; y = MT; }
    function need(h) { if (y + h > H - MB) newPage(); }
    function write(str, style, size, indent, color, lh) {
      font(style, size); doc.setTextColor(color[0], color[1], color[2]); lh = lh || size * 0.5;
      var lines = doc.splitTextToSize(str, CW - indent);
      lines.forEach(function (ln) { need(lh); doc.text(ln, ML + indent, y + lh * 0.78); y += lh; });
    }
    var INK = [30, 30, 30], MUTED = [110, 110, 110], BLUE = [20, 80, 160], GREEN = [20, 110, 70], RED = [170, 40, 40];

    write(m.title, 'bold', 16, 0, INK, 7.5); y += 1;
    write('Электросхема RCi02 — ИИ-помощник · экспорт беседы', 'normal', 9, 0, MUTED, 4.6);
    write('Дата экспорта: ' + m.exported + (m.created ? ' · беседа начата: ' + m.created : ''), 'normal', 9, 0, MUTED, 4.6);
    if (m.docs.length) write('Документы: ' + m.docs.join('; '), 'normal', 9, 0, MUTED, 4.6);
    if (m.ais.length) write('ИИ: ' + m.ais.join('; '), 'normal', 9, 0, MUTED, 4.6);
    write('Ответы ИИ — подсказка, а не заключение: проверяйте по схеме и соблюдайте электробезопасность.', 'normal', 8.5, 0, RED, 4.4);
    y += 2; doc.setDrawColor(170); doc.setLineWidth(0.3); doc.line(ML, y, W - MR, y); y += 5;

    m.items.forEach(function (it) {
      need(16);
      var col = it.error ? RED : (it.user ? BLUE : GREEN);
      write(it.who + (it.error ? ' — ошибка' : '') + '   ' + it.time, 'bold', 9.5, 0, col, 5);
      blocks(it.text).forEach(function (b) {
        if (b.t === 'gap') { y += 1.6; return; }
        if (b.t === 'h') { y += 1; write(b.s, 'bold', 10.5, 0, INK, 5.4); return; }
        if (b.t === 'li') { var ind = 4 + b.lvl * 4; need(5); font('normal', 10); doc.setTextColor(INK[0], INK[1], INK[2]); doc.text(b.mark, ML + ind - 3.4, y + 3.9); write(b.s, 'normal', 10, ind, INK, 5); return; }
        if (b.t === 'code') { write(b.s || ' ', 'normal', 8.8, 3, [60, 60, 60], 4.4); return; }
        write(b.s, 'normal', 10, 0, INK, 5);
      });
      if (it.src) write('Страницы, переданные ИИ: ' + it.src, 'normal', 8.5, 0, MUTED, 4.4);
      if (it.note) write('Примечание: ' + it.note, 'normal', 8.5, 0, MUTED, 4.4);
      y += 2; need(4); doc.setDrawColor(215); doc.setLineWidth(0.2); doc.line(ML, y, W - MR, y); y += 4;
    });
    if (!m.items.length) write('В беседе пока нет сообщений.', 'normal', 10, 0, MUTED, 5);

    var n = doc.getNumberOfPages();
    for (var i = 1; i <= n; i++) { doc.setPage(i); font('normal', 8); doc.setTextColor(130, 130, 130); doc.text('Стр. ' + i + ' из ' + n, W - MR, H - 9, { align: 'right' }); doc.text(m.title.slice(0, 70), ML, H - 9); }
    return doc.output('arraybuffer');
  };

  function toB64(buf) {
    var u = buf instanceof Uint8Array ? buf : new Uint8Array(buf), s = '', CH = 0x8000;
    for (var i = 0; i < u.length; i += CH) s += String.fromCharCode.apply(null, u.subarray(i, i + CH));
    return btoa(s);
  }
  function utf8(str) { return new TextEncoder().encode(str); }

  function webDownload(name, mime, bytes) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: mime })); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }

  // библиотека PDF и шрифт загружаются только при первом экспорте (чтобы не замедлять запуск)
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var el = document.createElement('script'); el.src = src; el.onload = function () { res(); }; el.onerror = function () { rej(new Error('не удалось загрузить ' + src)); };
      document.head.appendChild(el);
    });
  }
  E.ensureLibs = function () {
    var p = Promise.resolve();
    if (!(g.jspdf && g.jspdf.jsPDF)) p = p.then(function () { return loadScript('js/lib/jspdf.umd.min.js'); });
    if (!RC.PDFFONT) p = p.then(function () { return loadScript('js/lib/pdffont.js'); });
    return p;
  };

  // kind: 'pdf' | 'txt'; asFlag: true — «Сохранить как…» (выбор папки)
  E.conversation = function (c, kind, asFlag) {
    var model = E.model(c);
    if (!model.items.length) { RC.toast('В беседе пока нет сообщений — сохранять нечего', 3200); return Promise.resolve(null); }
    var bytes, mime, name = fileStem(c, model) + (kind === 'txt' ? '.txt' : '.pdf');
    RC.toast('Готовлю «' + name + '»…', 1800);
    return (kind === 'txt' ? Promise.resolve() : E.ensureLibs()).then(function () {
      if (kind === 'txt') { bytes = utf8(E.buildText(c)); mime = 'text/plain'; }
      else { bytes = new Uint8Array(E.buildPdf(c)); mime = 'application/pdf'; }
      return save(c, name, mime, bytes, asFlag);
    }).catch(function (e) { RC.toast('Не удалось подготовить файл: ' + (e && e.message || e), 5000); return null; });
  };
  // сохранение произвольного файла тем же способом (отчёты и т. п.): what — заголовок итогового окна
  E.saveBytes = function (name, mime, bytes, asFlag, what) { return save(null, name, mime, bytes, asFlag, what); };
  function save(c, name, mime, bytes, asFlag, what) {
    function done(r) {
      if (r && r.cancel) { RC.toast('Сохранение отменено'); return r; }
      RC.info('<h3 style="margin:0 0 8px">' + (what || 'Беседа сохранена') + '</h3><p style="overflow-wrap:anywhere">Файл: <b>' + RC.esc(name) + '</b><br>Место: <b>' + RC.esc((r && r.where) || 'выбранная папка') + '</b></p><p class="small muted">Найти его можно в приложении «Файлы» → «Документы».</p>');
      return r;
    }
    function fail(e) { RC.toast('Сохранить не удалось: ' + (e && e.message || e), 6000); return null; }
    if (!RC.native.available || !RC.native.saveFile) { webDownload(name, mime, bytes); RC.toast('Файл скачан (режим без приложения)', 3000); return Promise.resolve({ web: true }); }
    var b64 = toB64(bytes);
    if (asFlag) return RC.native.saveFileAs(name, mime, b64).then(done, fail);
    return RC.native.saveFile(name, mime, b64).then(done, function (e) {
      if (e && e.message === 'legacy') { RC.toast('На этой версии Android папку «Документы» напрямую выбрать нельзя — выберите место сохранения', 4200); return RC.native.saveFileAs(name, mime, b64).then(done, fail); }
      return fail(e);
    });
  }
})(window);
