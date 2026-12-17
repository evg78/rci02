/* 1.31.0 — Экспорт и отправка из любого раздела: PDF, HTML, интерактивный HTML, TXT; сохранение, отправка файлом
   в Telegram / другое приложение, текстом в Telegram, копирование. Единая модель документа:
   doc = { title, sub, meta:[строки], warn, items:[{k, h, time, text, md}], imgs:[{src:dataURL, cap}], stem }
   k — вид блока (цвет): user, ai, err, cause, fix, info, note, warn, src, mach. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S;
  var SH = RC.Share = {};
  var APP = 'Электросхема RCi02 — ИИ-помощник';
  var TG = 'org.telegram.messenger';

  // цвета: светлая / тёмная тема (одинаковые с «Базой» и с CSS приложения)
  var K = SH.KINDS = {
    user: { t: 'Вопрос', i: '❓', c: '#1f5fbf', d: '#79b0ff', rgb: [31, 95, 191] },
    ai: { t: 'Ответ', i: '💬', c: '#1d7a4c', d: '#5fd38f', rgb: [29, 122, 76] },
    err: { t: 'Ошибка / неполадка', i: '⚠️', c: '#d9480f', d: '#ff8a50', rgb: [217, 72, 15] },
    cause: { t: 'Причина', i: '🔎', c: '#a86a12', d: '#f2c14e', rgb: [168, 106, 18] },
    fix: { t: 'Решение', i: '✅', c: '#2e8b57', d: '#5fd38f', rgb: [46, 139, 87] },
    info: { t: 'Сведения', i: 'ℹ️', c: '#0b5fd0', d: '#6aa5ff', rgb: [11, 95, 208] },
    mach: { t: 'Станок', i: '🏭', c: '#7048e8', d: '#b197fc', rgb: [112, 72, 232] },
    src: { t: 'Источник', i: '📄', c: '#0c7d8c', d: '#4fd1e0', rgb: [12, 125, 140] },
    note: { t: 'Примечание', i: '📝', c: '#5c6670', d: '#a7b1bc', rgb: [92, 102, 112] },
    warn: { t: 'Внимание', i: '⛔', c: '#c62828', d: '#ff7b72', rgb: [198, 40, 40] }
  };
  function kind(k) { return K[k] || K.info; }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function now() { var d = new Date(); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function stamp() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + pad(d.getMinutes()); }
  SH.safeName = function (t) { return String(t || 'экспорт').replace(/[\\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'экспорт'; };
  function fileName(doc, ext) { return SH.safeName(doc.stem || doc.title) + ' ' + stamp() + '.' + ext; }
  function plain(t) { return String(t == null ? '' : t).replace(/\r/g, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/^\s{0,3}#{1,6}\s+/gm, ''); }

  /* ---------- TXT и короткий текст для мессенджера ---------- */
  SH.txt = function (doc) {
    var o = [doc.title];
    if (doc.sub) o.push(doc.sub);
    (doc.meta || []).forEach(function (m) { o.push(m); });
    o.push('Экспорт: ' + now() + ' · ' + APP);
    if (doc.warn) o.push(doc.warn);
    o.push('', '='.repeat(50), '');
    (doc.items || []).forEach(function (it) {
      var k = kind(it.k);
      o.push(k.i + ' ' + (it.h || k.t).toUpperCase() + (it.time ? ' · ' + it.time : ''), plain(it.text), '');
    });
    if (doc.imgs && doc.imgs.length) o.push('Изображений: ' + doc.imgs.length + ' (есть в PDF и HTML)');
    return o.join('\n').replace(/\n{3,}/g, '\n\n');
  };
  // Telegram принимает до 4096 символов в сообщении
  SH.short = function (doc, max) {
    max = max || 3900;
    var o = ['📌 ' + doc.title];
    if (doc.sub) o.push(doc.sub);
    (doc.items || []).forEach(function (it) { var k = kind(it.k); o.push('', k.i + ' ' + (it.h || k.t).toUpperCase() + (it.time ? ' · ' + it.time : ''), plain(it.text).trim()); });
    o.push('', '— ' + APP);
    var s = o.join('\n').replace(/\n{3,}/g, '\n\n');
    return s.length > max ? s.slice(0, max - 80).replace(/\s+\S*$/, '') + '\n…\n(полный текст — в файле PDF/HTML)' : s;
  };

  /* ---------- HTML (обычный и интерактивный) ---------- */
  function mdHtml(it) {
    var h = it.md === false ? '<p>' + RC.esc(it.text || '').replace(/\n/g, '<br>') + '</p>' : RC.md(it.text || '');
    // внутренние ссылки приложения в файле не работают — оставляем текстом
    return h.replace(/<a class="pg[^"]*"[^>]*>([\s\S]*?)<\/a>/g, '<span class="pg">$1</span>');
  }
  function css(inter) {
    var vars = Object.keys(K).map(function (k) { return '.k-' + k + '{--c:' + K[k].c + '}'; }).join('');
    var dvars = Object.keys(K).map(function (k) { return '.k-' + k + '{--c:' + K[k].d + '}'; }).join('');
    return ':root{--bg:#f4f5f7;--card:#fff;--fg:#1b1f24;--muted:#626b75;--line:#dfe3e8;--acc:#0b5fd0;--mark:#ffe36b;color-scheme:light}' +
      '@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#101317;--card:#1a1f26;--fg:#e8ecf1;--muted:#9aa5b1;--line:#2b333d;--acc:#6aa5ff;--mark:#8a6d00;color-scheme:dark}:root:not([data-theme=light]) ' + dvars.replace(/\}\./g, '}:root:not([data-theme=light]) .') + '}' +
      ':root[data-theme=dark]{--bg:#101317;--card:#1a1f26;--fg:#e8ecf1;--muted:#9aa5b1;--line:#2b333d;--acc:#6aa5ff;--mark:#8a6d00;color-scheme:dark}:root[data-theme=dark] ' + dvars.replace(/\}\./g, '}:root[data-theme=dark] .') +
      '*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 system-ui,-apple-system,Roboto,"Segoe UI",sans-serif}' +
      '.wrap{max-width:860px;margin:0 auto;padding:16px}h1{font-size:22px;margin:0 0 4px;line-height:1.25}.sub{color:var(--muted);font-size:14px}.meta{color:var(--muted);font-size:13px;margin-top:2px}' +
      '.warn{margin:10px 0;padding:8px 10px;border-radius:10px;border:1px solid #c62828;color:#c62828;font-size:13px}' +
      vars + '.it{background:var(--card);border:1px solid var(--line);border-left:5px solid var(--c);border-radius:12px;margin:12px 0;padding:0;overflow:hidden}' +
      '.it>.hd,.it>summary{display:flex;gap:8px;align-items:center;padding:9px 12px;font-weight:800;font-size:13px;letter-spacing:.3px;text-transform:uppercase;color:var(--c);background:var(--bg);background:color-mix(in srgb,var(--c) 10%,transparent);cursor:default;list-style:none}' +
      '.it>summary::-webkit-details-marker{display:none}.it>summary{cursor:pointer}.it>summary .ar{margin-left:auto;transition:transform .15s}.it[open]>summary .ar{transform:rotate(90deg)}' +
      '.tm{font-weight:500;text-transform:none;letter-spacing:0;color:var(--muted);font-size:12px}' +
      '.x{padding:6px 14px 12px;overflow-wrap:anywhere}.x p{margin:.45em 0}.x h3,.x h4,.x h5{margin:.7em 0 .3em;color:var(--c)}.x ul,.x ol{padding-left:22px;margin:.4em 0}' +
      '.x code{background:var(--bg);padding:1px 5px;border-radius:5px}.x pre{background:var(--bg);padding:8px;border-radius:8px;overflow:auto}.tbl{overflow:auto}table{border-collapse:collapse;font-size:14px}th,td{border:1px solid var(--line);padding:4px 7px}' +
      '.x b{color:var(--c)}.pg{color:var(--acc);font-weight:700}' +
      '.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:12px 0}.gal figure{margin:0;background:var(--card);border:1px solid var(--line);border-radius:10px;overflow:hidden}.gal img{width:100%;display:block;cursor:zoom-in}.gal figcaption{font-size:12px;color:var(--muted);padding:4px 6px}' +
      '.ft{color:var(--muted);font-size:12px;margin:18px 0 8px;text-align:center}' +
      (inter ? '.tb{position:sticky;top:0;z-index:5;background:var(--bg);padding:8px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;border-bottom:1px solid var(--line)}' +
        '.tb input{flex:1 1 180px;min-width:0;padding:9px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--fg);font-size:15px}' +
        '.tb button,.cp{border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:10px;padding:7px 11px;font-size:14px;cursor:pointer}' +
        '.cp{margin-left:6px;padding:2px 8px;font-size:12px;text-transform:none;font-weight:500;letter-spacing:0}' +
        '.cnt{color:var(--muted);font-size:13px}.hide{display:none}mark{background:var(--mark);color:inherit;border-radius:3px}' +
        '.toc{margin:10px 0;display:flex;flex-wrap:wrap;gap:6px}.toc a{font-size:13px;text-decoration:none;color:var(--c);border:1px solid var(--c);border-radius:999px;padding:2px 10px}' +
        '.flt{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.flt label{font-size:13px;border:1px solid var(--c);color:var(--c);border-radius:999px;padding:3px 10px;cursor:pointer;user-select:none}.flt input{margin:0 4px 0 0}' +
        '#lb{position:fixed;inset:0;background:rgba(0,0,0,.88);display:none;align-items:center;justify-content:center;z-index:20;overflow:auto}#lb img{max-width:none;width:100%;cursor:zoom-out}#lb.on{display:flex}' : '') +
      '@media print{.tb,.cp,.toc,.flt{display:none!important}.it{break-inside:avoid}body{background:#fff}}';
  }
  var JS = '(function(){var R=document.documentElement,q=document.getElementById("q"),its=[].slice.call(document.querySelectorAll(".it")),cnt=document.getElementById("cnt"),fs=16;' +
    'try{var t=localStorage.getItem("rc-theme");if(t)R.setAttribute("data-theme",t)}catch(e){}' +
    'function unmark(el){[].slice.call(el.querySelectorAll("mark")).forEach(function(m){m.parentNode.replaceChild(document.createTextNode(m.textContent),m)});el.normalize()}' +
    'function mark(el,w){var tw=document.createTreeWalker(el,4,null,false),n,a=[];while(n=tw.nextNode())a.push(n);a.forEach(function(n){var s=n.nodeValue,l=s.toLowerCase(),i=l.indexOf(w);if(i<0||n.parentNode.closest("summary .cp"))return;var f=document.createDocumentFragment(),p=0;while(i>=0){f.appendChild(document.createTextNode(s.slice(p,i)));var m=document.createElement("mark");m.textContent=s.slice(i,i+w.length);f.appendChild(m);p=i+w.length;i=l.indexOf(w,p)}f.appendChild(document.createTextNode(s.slice(p)));n.parentNode.replaceChild(f,n)})}' +
    'function kinds(){var on={};[].slice.call(document.querySelectorAll(".flt input")).forEach(function(c){on[c.value]=c.checked});return on}' +
    'function run(){var w=(q.value||"").trim().toLowerCase(),on=kinds(),n=0;its.forEach(function(it){unmark(it);var okK=on[it.getAttribute("data-k")]!==false,okW=!w||it.textContent.toLowerCase().indexOf(w)>=0;it.classList.toggle("hide",!(okK&&okW));if(okK&&okW){n++;if(w){it.open=true;mark(it.querySelector(".x"),w)}}});cnt.textContent=w||document.querySelector(".flt input:not(:checked)")?"Найдено: "+n+" из "+its.length:"Блоков: "+its.length}' +
    'q.addEventListener("input",run);[].slice.call(document.querySelectorAll(".flt input")).forEach(function(c){c.addEventListener("change",run)});' +
    'document.getElementById("ex").onclick=function(){its.forEach(function(i){i.open=true})};document.getElementById("co").onclick=function(){its.forEach(function(i){i.open=false})};' +
    'document.getElementById("th").onclick=function(){var d=R.getAttribute("data-theme")==="dark"||(!R.getAttribute("data-theme")&&matchMedia("(prefers-color-scheme: dark)").matches);R.setAttribute("data-theme",d?"light":"dark");try{localStorage.setItem("rc-theme",d?"light":"dark")}catch(e){}};' +
    'document.getElementById("fp").onclick=function(){fs=Math.min(26,fs+2);document.body.style.fontSize=fs+"px"};document.getElementById("fm").onclick=function(){fs=Math.max(12,fs-2);document.body.style.fontSize=fs+"px"};' +
    'document.getElementById("pr").onclick=function(){its.forEach(function(i){i.open=true});setTimeout(function(){print()},50)};' +
    'document.addEventListener("click",function(e){var b=e.target.closest(".cp");if(b){e.preventDefault();e.stopPropagation();var x=b.closest(".it").querySelector(".x").innerText;(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(function(){b.textContent="✓ Скопировано"},function(){var r=document.createRange();r.selectNodeContents(b.closest(".it").querySelector(".x"));var s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent="Выделено — скопируйте"});setTimeout(function(){b.textContent="Копировать"},1800);return}' +
    'var im=e.target.closest(".gal img");var lb=document.getElementById("lb");if(im){lb.innerHTML="<img src=\\""+im.src+"\\">";lb.classList.add("on");return}if(e.target.closest("#lb"))lb.classList.remove("on")});run()})();';

  SH.html = function (doc, inter) {
    var items = doc.items || [], used = {};
    items.forEach(function (it) { used[it.k || 'info'] = 1; });
    var body = items.map(function (it, i) {
      var k = kind(it.k), head = '<span>' + k.i + ' ' + RC.esc(it.h || k.t) + '</span>' + (it.time ? '<span class="tm">· ' + RC.esc(it.time) + '</span>' : '');
      var x = '<div class="x">' + mdHtml(it) + '</div>';
      return inter ? '<details class="it k-' + (it.k || 'info') + '" data-k="' + (it.k || 'info') + '" id="b' + i + '" open><summary>' + head + '<button class="cp" type="button">Копировать</button><span class="ar">▸</span></summary>' + x + '</details>'
        : '<section class="it k-' + (it.k || 'info') + '"><div class="hd">' + head + '</div>' + x + '</section>';
    }).join('\n');
    var gal = doc.imgs && doc.imgs.length ? '<h3>Изображения (' + doc.imgs.length + ')</h3><div class="gal">' + doc.imgs.map(function (im) { return '<figure><img src="' + im.src + '" alt="">' + (im.cap ? '<figcaption>' + RC.esc(im.cap) + '</figcaption>' : '') + '</figure>'; }).join('') + '</div>' : '';
    var tools = inter ? '<div class="tb"><input id="q" type="search" placeholder="🔎 Поиск по тексту…"><button id="ex" type="button">▾ Все</button><button id="co" type="button">▴ Свернуть</button><button id="fm" type="button">A−</button><button id="fp" type="button">A+</button><button id="th" type="button">☀/🌙</button><button id="pr" type="button">🖨 PDF</button><span class="cnt" id="cnt"></span></div>' +
      (Object.keys(used).length > 1 ? '<div class="flt">' + Object.keys(used).map(function (k) { return '<label class="k-' + k + '"><input type="checkbox" value="' + k + '" checked>' + kind(k).i + ' ' + kind(k).t + '</label>'; }).join('') + '</div>' : '') +
      (items.length > 5 ? '<div class="toc">' + items.map(function (it, i) { var k = kind(it.k); return '<a class="k-' + (it.k || 'info') + '" href="#b' + i + '">' + (i + 1) + '. ' + RC.esc((it.h || k.t) + (it.time ? ' ' + it.time.slice(0, 5) : '')).slice(0, 40) + '</a>'; }).join('') + '</div>' : '') : '';
    return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + RC.esc(doc.title) + '</title><style>' + css(inter) + '</style></head><body><div class="wrap">' +
      '<h1>' + RC.esc(doc.title) + '</h1>' + (doc.sub ? '<div class="sub">' + RC.esc(doc.sub) + '</div>' : '') +
      (doc.meta || []).map(function (m) { return '<div class="meta">' + RC.esc(m) + '</div>'; }).join('') +
      '<div class="meta">Экспорт: ' + now() + ' · ' + APP + '</div>' + (doc.warn ? '<div class="warn">' + RC.esc(doc.warn) + '</div>' : '') +
      tools + (doc.imgsFirst ? gal + body : body + gal) + '<div class="ft">' + APP + (inter ? ' · интерактивный файл: поиск, фильтр, сворачивание, тема, печать в PDF' : '') + '</div></div>' +
      (inter ? '<div id="lb"></div><script>' + JS + '</script>' : '') + '</body></html>';
  };

  /* ---------- PDF (jsPDF + шрифт DejaVu из модуля экспорта) ---------- */
  function cleanPdf(t) {
    return plain(t).replace(/ /g, ' ').replace(/[‘’]/g, "'").replace(/[“”«»]/g, '"')
      .replace(/[^\n\t\x20-\x7e\xa0-\xffЀ-ӿ‐-•…‰←-↓−№≈≠≤≥✓⚠Ωμ]/g, '')
      .replace(/[ \t]+\n/g, '\n');
  }
  function imgSize(src) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res({ w: i.naturalWidth, h: i.naturalHeight }); }; i.onerror = function () { res(null); }; i.src = src; }); }
  SH.pdf = function (doc) {
    return RC.Export.ensureLibs().then(function () {
      return Promise.all((doc.imgs || []).map(function (im) { return imgSize(im.src); }));
    }).then(function (sizes) {
      var J = g.jspdf.jsPDF, pd = new J({ unit: 'mm', format: 'a4', compress: true });
      pd.addFileToVFS('DejaVuSans.ttf', RC.PDFFONT.regular); pd.addFont('DejaVuSans.ttf', 'DV', 'normal');
      pd.addFileToVFS('DejaVuSans-Bold.ttf', RC.PDFFONT.bold); pd.addFont('DejaVuSans-Bold.ttf', 'DV', 'bold');
      pd.setProperties({ title: doc.title, creator: APP });
      var W = 210, H = 297, ML = 16, MR = 16, MT = 16, MB = 18, CW = W - ML - MR, y = MT, bar = null;
      function font(st, sz) { pd.setFont('DV', st); pd.setFontSize(sz); }
      function newPage() { pd.addPage(); y = MT; }
      function need(h) { if (y + h > H - MB) newPage(); }
      function write(str, st, sz, ind, col, lh) {
        font(st, sz); pd.setTextColor(col[0], col[1], col[2]); lh = lh || sz * 0.5;
        pd.splitTextToSize(str, CW - ind).forEach(function (ln) {
          need(lh);
          if (bar) { pd.setFillColor(bar[0], bar[1], bar[2]); pd.rect(ML, y, 1.3, lh, 'F'); }
          pd.text(ln, ML + ind, y + lh * 0.78); y += lh;
        });
      }
      var INK = [30, 30, 30], MUTED = [110, 110, 110];
      write(cleanPdf(doc.title), 'bold', 16, 0, INK, 7.5); y += 1;
      if (doc.sub) write(cleanPdf(doc.sub), 'normal', 10, 0, MUTED, 5);
      (doc.meta || []).forEach(function (m) { write(cleanPdf(m), 'normal', 9, 0, MUTED, 4.6); });
      write('Экспорт: ' + now() + ' · ' + APP, 'normal', 9, 0, MUTED, 4.6);
      if (doc.warn) write(cleanPdf(doc.warn), 'normal', 8.5, 0, K.warn.rgb, 4.4);
      y += 2; pd.setDrawColor(170); pd.setLineWidth(0.3); pd.line(ML, y, W - MR, y); y += 5;
      function pics() {
        (doc.imgs || []).forEach(function (im, i) {
          var s = sizes[i]; if (!s) return;
          var w = CW, h = w * s.h / s.w, maxH = H - MT - MB - 8;
          if (h > maxH) { h = maxH; w = h * s.w / s.h; }
          need(h + 7);
          try { pd.addImage(im.src, /png/i.test(im.src.slice(0, 30)) ? 'PNG' : 'JPEG', ML + (CW - w) / 2, y, w, h); } catch (e) { return; }
          y += h + 1;
          write((doc.imgsFirst || doc.imgLabel ? 'Рисунок ' : 'Фото ') + (i + 1) + (im.cap ? ': ' + cleanPdf(im.cap) : ''), 'normal', 8.5, 0, MUTED, 4.4); y += 3;
        });
      }
      if (doc.imgsFirst) pics();
      (doc.items || []).forEach(function (it) {
        var k = kind(it.k); need(14);
        // цветная плашка заголовка
        pd.setFillColor(Math.round(255 - (255 - k.rgb[0]) * 0.12), Math.round(255 - (255 - k.rgb[1]) * 0.12), Math.round(255 - (255 - k.rgb[2]) * 0.12));
        pd.rect(ML, y, CW, 6.6, 'F'); pd.setFillColor(k.rgb[0], k.rgb[1], k.rgb[2]); pd.rect(ML, y, 1.3, 6.6, 'F');
        font('bold', 9.5); pd.setTextColor(k.rgb[0], k.rgb[1], k.rgb[2]);
        pd.text(cleanPdf((it.h || k.t).toUpperCase()) + (it.time ? '   ' + cleanPdf(it.time) : ''), ML + 4, y + 4.6); y += 8.2;
        bar = k.rgb;
        String(cleanPdf(it.text || '')).split('\n').forEach(function (raw) {
          if (!raw.trim()) { y += 1.6; return; }
          var li = /^(\s*)([-*•]|\d+[.)])\s+(.*)$/.exec(raw), hd = /^\s{0,3}#{1,6}\s+(.*)$/.exec(raw);
          if (/^\s*\|?[\s:|-]{3,}\|?\s*$/.test(raw) && raw.indexOf('-') >= 0) return;
          if (/^\s*```/.test(raw)) return;
          if (li) { write((/\d/.test(li[2]) ? li[2] : '•') + ' ' + li[3], 'normal', 10, 7, INK, 5); return; }
          if (/^\s*\|.*\|\s*$/.test(raw)) { write(raw.trim().replace(/^\||\|$/g, '').split('|').map(function (x) { return x.trim(); }).join('  |  '), 'normal', 9.5, 4, INK, 4.8); return; }
          write(raw.trim(), 'normal', 10, 4, INK, 5);
        });
        bar = null; y += 4;
      });
      if (!doc.imgsFirst) pics();
      var n = pd.getNumberOfPages();
      for (var i = 1; i <= n; i++) { pd.setPage(i); font('normal', 8); pd.setTextColor(130, 130, 130); pd.text('Стр. ' + i + ' из ' + n, W - MR, H - 9, { align: 'right' }); pd.text(cleanPdf(doc.title).slice(0, 70), ML, H - 9); }
      return new Uint8Array(pd.output('arraybuffer'));
    });
  };

  /* ---------- Сборка файла и отправка ---------- */
  var FMT = {
    pdf: { n: 'PDF', ext: 'pdf', mime: 'application/pdf', d: 'для печати и пересылки, открывается везде' },
    ihtml: { n: 'Интерактивный HTML', ext: 'html', mime: 'text/html', d: 'поиск, фильтр по цветам, сворачивание, тёмная тема, увеличение фото — в любом браузере' },
    html: { n: 'HTML', ext: 'html', mime: 'text/html', d: 'веб-страница с цветными блоками и фото' },
    txt: { n: 'Текст (TXT)', ext: 'txt', mime: 'text/plain', d: 'только текст, самый маленький файл' }
  };
  SH.FMT = FMT;
  SH.build = function (doc, f) {
    if (f === 'pdf') return SH.pdf(doc);
    var s = f === 'txt' ? SH.txt(doc) : SH.html(doc, f === 'ihtml');
    return Promise.resolve(new TextEncoder().encode(s));
  };
  function toB64(u) { var s = '', CH = 0x8000; for (var i = 0; i < u.length; i += CH) s += String.fromCharCode.apply(null, u.subarray(i, i + CH)); return btoa(s); }
  function webDownload(name, mime, bytes) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: mime })); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  SH.last = null; // для тестов: {name, mime, size, how}
  // how: save | saveas | tg | app
  SH.run = function (doc, f, how) {
    var fm = FMT[f] || FMT.pdf, name = fileName(doc, fm.ext);
    RC.toast('Готовлю «' + name + '»…', 1800);
    return SH.build(doc, f).then(function (bytes) {
      SH.last = { name: name, mime: fm.mime, size: bytes.length, how: how };
      if (how === 'save' || how === 'saveas') return RC.Export.saveBytes(name, fm.mime, bytes, how === 'saveas', 'Файл сохранён');
      var pkg = how === 'tg' ? TG : '';
      if (how === 'tg' && RC.native.available && !RC.native.isInstalled(TG)) RC.toast('Telegram не найден — выберите приложение', 3000);
      if (!RC.native.available || !RC.native.shareFile) { webDownload(name, fm.mime, bytes); RC.toast('Файл скачан (режим без приложения)', 3000); return { web: true }; }
      var cap = SH.short(doc, 900).split('\n').slice(0, 3).join('\n');
      var r = RC.native.shareFile(pkg, name, fm.mime, toB64(bytes), cap);
      if (r.indexOf('fail') === 0) { RC.toast('Отправить файл не удалось (' + r.replace(/^fail:?/, '') + ') — сохраняю в «Документы»', 4500); return RC.Export.saveBytes(name, fm.mime, bytes, false, 'Файл сохранён'); }
      return { sent: r };
    }).catch(function (e) { RC.toast('Не удалось подготовить файл: ' + (e && e.message || e), 5000); return null; });
  };
  SH.sendText = function (doc, pkg) {
    var t = SH.short(doc);
    RC.native.copy(t).catch(function () { });
    var r = RC.native.shareToApp ? RC.native.shareToApp(pkg, t) : 'fail';
    if (String(r).indexOf('fail') === 0) RC.toast('Текст скопирован — вставьте его в нужный чат', 3500);
    return r;
  };

  /* ---------- Окно «Экспорт и отправка» ---------- */
  SH.open = function (doc) {
    if (typeof doc === 'function') doc = doc();
    if (!doc || !(doc.items || []).length) { RC.toast('Нечего экспортировать', 2500); return; }
    var f = (S.settings && FMT[S.settings.shareFmt]) ? S.settings.shareFmt : 'pdf';
    var nImg = (doc.imgs || []).length;
    function draw() {
      var b = RC.modal('<h3 style="margin:0 0 2px">📤 Экспорт и отправка</h3><div class="small muted" style="margin-bottom:10px;overflow-wrap:anywhere">«' + RC.esc(doc.title) + '» · блоков: ' + doc.items.length + (nImg ? ' · фото: ' + nImg : '') + '</div>' +
        '<div class="shfmt">' + Object.keys(FMT).map(function (k) { return '<button class="chipbtn' + (k === f ? ' on' : '') + '" data-f="' + k + '">' + (k === 'pdf' ? '📄 ' : k === 'ihtml' ? '✨ ' : k === 'html' ? '🌐 ' : '📝 ') + FMT[k].n + '</button>'; }).join('') + '</div>' +
        '<div class="small muted" style="margin:6px 0 12px">' + RC.esc(FMT[f].d) + (f === 'txt' && nImg ? ' · фото в TXT не попадут' : '') + '</div>' +
        '<div class="shgrid">' +
        '<button class="pri" data-h="tg">✈️ Отправить файлом в Telegram</button>' +
        '<button data-h="app">📤 Отправить файлом в другое приложение…</button>' +
        '<button data-h="save">💾 Сохранить в «Документы»</button>' +
        '<button data-h="saveas">📂 Сохранить как… (выбрать папку)</button>' +
        '<button data-h="ttg">💬 Текстом в Telegram</button>' +
        '<button data-h="tapp">💬 Текстом в другое приложение…</button>' +
        '<button data-h="copy">📋 Копировать текст</button>' +
        '<button data-h="print">🖨 Печать: принтер, PDF, JPG…</button>' +
        '<button data-h="no">Закрыть</button></div>');
      b.onclick = function (e) {
        var x = e.target.closest('[data-f]');
        if (x) { f = x.getAttribute('data-f'); S.settings.shareFmt = f; RC.saveSettings(); RC.closeModal(); draw(); return; }
        var h = e.target.closest('[data-h]'); if (!h) return; h = h.getAttribute('data-h'); RC.closeModal();
        if (h === 'no') return;
        if (h === 'print') { if (RC.Print) RC.Print.dialog({ title: doc.title, doc: doc }); return; }
        if (h === 'copy') { RC.native.copy(SH.txt(doc)).then(function () { RC.toast('Текст скопирован'); }, function () { RC.toast('Не удалось скопировать'); }); return; }
        if (h === 'ttg') { SH.sendText(doc, TG); return; }
        if (h === 'tapp') { SH.sendText(doc, ''); return; }
        SH.run(doc, f, h);
      };
    }
    draw();
  };

  /* ---------- Кнопки «📤» в разделах: <button data-share="id"> ---------- */
  var REG = {}, seq = 0, order = [];
  // экспорт карточки «как на экране»: заголовок + все подписанные блоки (метка → текст) и блоки .bsec
  SH.fromCard = function (card, sub) {
    var t = card.querySelector('b'), title = t ? t.textContent.trim() : 'Карточка', items = [];
    var chip = card.querySelector('.chip'); if (chip && /\d/.test(chip.textContent) && chip.textContent.trim().length < 20 && title.indexOf(chip.textContent.trim()) < 0) title = chip.textContent.trim() + ' — ' + title;
    var subl = card.querySelector('.row .small.muted');
    [].forEach.call(card.querySelectorAll('.bsec, div > .small.muted:first-child'), function (el) {
      if (el.classList.contains('bsec')) { var h = el.querySelector('.bsec-t,.bsec-h'), x = el.querySelector('.bsec-x') || el; var tx = (x === el ? el.innerText.replace(h ? h.innerText : '', '') : x.innerText).trim(); if (tx) items.push({ k: /fix/.test(el.className) ? 'fix' : /mach/.test(el.className) ? 'mach' : /note/.test(el.className) ? 'note' : 'info', h: (h ? h.innerText : '').replace(/^[^\wА-Яа-яЁё]+/, '').trim(), text: tx, md: false }); return; }
      if (el === subl) return;
      var box = el.parentNode, txt = [].filter.call(box.children, function (c) { return c !== el; }).map(function (c) { var cs = c.querySelectorAll('.chipbtn,.wl,.chip'); return cs.length > 1 ? [].map.call(cs, function (q) { return q.innerText.trim(); }).join('\n') : (cs.length === 1 && c.children.length === 1 ? cs[0].innerText.trim() : c.innerText.trim()); }).join('\n').trim();
      if (!txt && box.querySelectorAll('.chipbtn,.wl').length) txt = [].map.call(box.querySelectorAll('.chipbtn,.wl'), function (q) { return q.innerText.trim(); }).join('\n');
      if (txt) items.push({ k: /где/i.test(el.innerText) ? 'mach' : /источник|лист|страниц/i.test(el.innerText) ? 'src' : 'info', h: el.innerText.trim(), text: txt.replace(/📍/g, '').trim(), md: false });
    });
    var foot = card.querySelector(':scope > .small.muted:last-child');
    return { title: title, sub: (sub || '') + (subl ? (sub ? ' · ' : '') + subl.innerText.trim() : ''), items: items, warn: foot ? foot.innerText.trim() : '' };
  };
  SH.reg = function (fn) { var id = 's' + (++seq); REG[id] = fn; order.push(id); if (order.length > 300) delete REG[order.shift()]; return id; };
  SH.regGet = function (id) { return REG[id]; };
  // 1.64.0: рядом с «📤 Экспорт» — «🖨» (печать на принтер / PDF / JPG того же содержимого)
  SH.btn = function (fn, label, cls) { var id = SH.reg(fn); return '<button class="' + (cls || 'small') + ' shbtn" data-share="' + id + '">' + (label || '📤 Экспорт') + '</button><button class="' + (cls || 'small') + ' prbtn" data-print="' + id + '" title="Печать: принтер, PDF, JPG" aria-label="Печать">🖨</button>'; };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-share]'); if (!b) return;
    var fn = REG[b.getAttribute('data-share')]; if (!fn) return;
    e.preventDefault(); e.stopPropagation();
    var r; try { r = fn(); } catch (er) { RC.toast('Не удалось собрать данные: ' + er.message, 4000); return; }
    if (r && typeof r.then === 'function') r.then(SH.open); else SH.open(r);
  }, true);
})(window);
