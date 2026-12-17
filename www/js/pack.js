/* Пакет станка для коллеги: настройки станка, глоссарий, профили и свойства документов, правки текста страниц, закладки, пометки на схеме, журнал диагностики.
   В пакет НЕ входят PDF-документы, ключи API, беседы с ИИ и сведения о провайдерах. Документы на другом устройстве сопоставляются по размеру файла и числу
   страниц (а при нескольких совпадениях — по названию); записи, относящиеся к несопоставленным документам, пропускаются и показываются в отчёте.
   Передача — любым способом, где можно переслать файл или текст: сохранить .json, скопировать текст, отправить текстом, принять файл / вставить из буфера. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, esc = RC.esc;
  var P = RC.Pack = {};
  var FORMAT = 'rci02-pack', VER = 1, MAXTXT = 4 * 1024 * 1024;
  var DOCKEYS = ['profile', 'notation', 'customRe', 'docLang', 'ocrLang'];

  function ref(i) { return 'd' + (i + 1); }

  /* ---------- Сборка ---------- */
  P.build = function (machineId) {
    var m = RC.Machines.get(machineId); if (!m) return Promise.reject(new Error('Станок не найден'));
    var docs = RC.Machines.docs(m), idToRef = {}, outDocs = [];
    docs.forEach(function (d, i) {
      idToRef[d.id] = ref(i);
      var o = { ref: ref(i), name: d.name, size: d.size || 0, pages: d.pages || 0, kind: d.kind || 'pdf' };
      DOCKEYS.forEach(function (k) { if (d[k]) o[k] = d[k]; });
      if (d.edits) { var js = JSON.stringify(d.edits); if (js.length < 400000) o.edits = d.edits; }
      outDocs.push(o);
    });
    var profs = []; outDocs.forEach(function (o) { var p = o.profile && RC.Profiles.get(o.profile); if (p && RC.Profiles.BUILTIN.indexOf(p) < 0 && !profs.some(function (x) { return x.id === p.id; })) profs.push(p); });
    return Promise.all([RC.DB.all('ubm'), RC.DB.all('ann'), RC.Diag.all()]).then(function (r) {
      var inM = function (x) { return idToRef[x.docId]; };
      var pack = {
        format: FORMAT, v: VER, created: Date.now(), app: RC.native.version(),
        machine: { id: m.id, name: m.name, note: m.note || '', glossary: m.glossary || '' },
        docs: outDocs, profiles: profs,
        ubm: r[0].filter(inM).map(function (x) { return { id: x.id, d: idToRef[x.docId], page: x.page, title: x.title, ts: x.ts }; }),
        ann: r[1].filter(inM).map(function (x) { return { id: x.id, d: idToRef[x.docId], page: x.page, x: x.x, y: x.y, type: x.type, color: x.color, text: x.text, ts: x.ts }; }),
        diag: r[2].filter(function (s) { return s.machineId === m.id; }).map(function (s) {
          var c = JSON.parse(JSON.stringify(s)); c.d = idToRef[c.docId] || null; delete c.docId; delete c.machineId;
          (c.steps || []).forEach(function (st) { st.d = idToRef[st.docId] || null; delete st.docId; });
          return c;
        })
      };
      return pack;
    });
  };
  P.text = function (pack) { return JSON.stringify(pack); };
  P.counts = function (pack) { return { docs: pack.docs.length, ubm: pack.ubm.length, ann: pack.ann.length, diag: pack.diag.length, gl: pack.machine.glossary ? RC.Glossary.parse(pack.machine.glossary).length : 0, edits: pack.docs.reduce(function (n, d) { return n + (d.edits ? Object.keys(d.edits).length : 0); }, 0) }; };
  function fname(pack) { return 'Пакет_станка_' + String(pack.machine.name || 'станок').replace(/[^\wА-Яа-яЁё.-]+/g, '_').slice(0, 40) + '.json'; }
  P.fileName = fname;

  /* ---------- Разбор ---------- */
  P.parse = function (text) {
    text = String(text || '').trim();
    if (!text) throw new Error('Пусто. Скопируйте или откройте текст пакета станка целиком.');
    if (text.length > MAXTXT) throw new Error('Текст слишком большой — это не пакет станка.');
    var i = text.indexOf('{'), j = text.lastIndexOf('}'); if (i < 0 || j <= i) throw new Error('Это не пакет станка (нет данных в формате JSON).');
    var o; try { o = JSON.parse(text.slice(i, j + 1)); } catch (e) { throw new Error('Текст повреждён или скопирован не полностью (ошибка разбора JSON).'); }
    if (!o || o.format !== FORMAT) throw new Error('Это не пакет станка этого приложения.');
    if (typeof o.v !== 'number' || o.v > VER) throw new Error('Пакет создан более новой версией приложения (формат ' + o.v + '). Обновите приложение.');
    if (!o.machine || typeof o.machine.name !== 'string' || !o.machine.name.trim()) throw new Error('В пакете нет названия станка.');
    ['docs', 'ubm', 'ann', 'diag', 'profiles'].forEach(function (k) { if (!Array.isArray(o[k])) o[k] = []; });
    if (o.docs.length > 60 || o.ubm.length > 20000 || o.ann.length > 20000 || o.diag.length > 2000) throw new Error('Пакет слишком большой.');
    var seen = {}; o.docs = o.docs.filter(function (d) { return d && typeof d.ref === 'string' && !seen[d.ref] && (seen[d.ref] = 1); });
    return o;
  };

  /* ---------- Сопоставление документов ---------- */
  function low(s) { return String(s || '').toLowerCase().replace(/\.(pdf|jpe?g|png)$/, '').replace(/[\s_]+/g, ' ').trim(); }
  P.plan = function (pack) {
    var used = {}, rows = [];
    pack.docs.forEach(function (d) {
      var c = S.docs.filter(function (x) { return !used[x.id] && x.kind === (d.kind || 'pdf') && d.size > 0 && x.size === d.size && (!d.pages || !x.pages || x.pages === d.pages); });
      var by = 'размер и число страниц';
      if (c.length > 1) { var same = c.filter(function (x) { return low(x.name) === low(d.name); }); if (same.length) { c = same; by = 'размер, страницы и название'; } }
      var loc = c[0] || null; if (loc) used[loc.id] = 1;
      rows.push({ ref: d.ref, name: d.name, size: d.size, pages: d.pages, local: loc, by: loc ? by : '', ambiguous: c.length > 1 });
    });
    return rows;
  };

  /* ---------- Применение ---------- */
  function newer(inc, cur) { return !cur || (inc.ts || 0) > (cur.ts || cur.updated || 0); }
  P.apply = function (pack, plan) {
    var map = {}; plan.forEach(function (r) { if (r.local) map[r.ref] = r.local.id; });
    var rep = { machine: '', ubm: [0, 0], ann: [0, 0], diag: [0, 0], skipped: 0, docsEdits: 0, profiles: 0, unmatched: plan.filter(function (r) { return !r.local; }).length };
    // станок
    var ml = RC.Machines.list(), ex = RC.Machines.get(pack.machine.id), ids = Object.keys(map).map(function (k) { return map[k]; });
    if (ex) {
      ex.name = pack.machine.name.slice(0, 80); ex.note = (pack.machine.note || '').slice(0, 200); ex.glossary = String(pack.machine.glossary || '').slice(0, 20000);
      ids.forEach(function (id) { if ((ex.docIds = ex.docIds || []).indexOf(id) < 0) ex.docIds.push(id); }); rep.machine = 'обновлён';
    } else {
      ml.push({ id: String(pack.machine.id || 'm' + RC.uid()).slice(0, 40), name: pack.machine.name.slice(0, 80), note: (pack.machine.note || '').slice(0, 200), docIds: ids, glossary: String(pack.machine.glossary || '').slice(0, 20000) }); rep.machine = 'добавлен';
    }
    var mid = ex ? ex.id : ml[ml.length - 1].id;
    // профили (только пользовательские, если такого id ещё нет)
    var pl = S.settings.profiles = S.settings.profiles || [];
    pack.profiles.forEach(function (p) { if (p && p.id && !RC.Profiles.get(p.id)) { pl.push(p); rep.profiles++; } });
    // свойства документов и правки текста
    var docSaves = [];
    pack.docs.forEach(function (pd) {
      var id = map[pd.ref], d = id && RC.getDoc(id); if (!d) return;
      DOCKEYS.forEach(function (k) { if (pd[k] && !d[k]) d[k] = pd[k]; });   // уже заданное на этом устройстве не затираем
      if (pd.edits && typeof pd.edits === 'object') {
        d.edits = d.edits || {}; Object.keys(pd.edits).forEach(function (n) { if (!(n in d.edits) && typeof pd.edits[n] === 'string') { d.edits[n] = pd.edits[n]; rep.docsEdits++; } });
        delete S.searchers[d.id];
      }
      docSaves.push(RC.saveDoc(d));
    });
    return Promise.all([RC.DB.all('ubm'), RC.DB.all('ann'), RC.Diag.all()]).then(function (cur) {
      var curU = {}, curA = {}, curD = {}; cur[0].forEach(function (x) { curU[x.id] = x; }); cur[1].forEach(function (x) { curA[x.id] = x; }); cur[2].forEach(function (x) { curD[x.id] = x; });
      var puts = [];
      pack.ubm.forEach(function (x) {
        var did = map[x.d]; if (!did || !x.id) { rep.skipped++; return; }
        var e = curU[x.id]; if (!newer(x, e)) return; rep.ubm[e ? 1 : 0]++;
        puts.push(RC.DB.put('ubm', { id: String(x.id), docId: did, page: x.page, title: String(x.title || '').slice(0, 120), ts: x.ts || Date.now() }));
      });
      pack.ann.forEach(function (x) {
        var did = map[x.d]; if (!did || !x.id) { rep.skipped++; return; }
        var e = curA[x.id]; if (!newer(x, e)) return; rep.ann[e ? 1 : 0]++;
        puts.push(RC.DB.put('ann', { id: String(x.id), docId: did, page: x.page, x: x.x, y: x.y, type: x.type, color: x.color, text: String(x.text || '').slice(0, 600), ts: x.ts || Date.now() }));
      });
      pack.diag.forEach(function (x) {
        if (!x || !x.id) { rep.skipped++; return; }
        var e = curD[x.id]; if (e && !((x.updated || 0) > (e.updated || 0))) return;
        var s = JSON.parse(JSON.stringify(x)); s.machineId = mid; s.docId = map[s.d] || null; delete s.d;
        (s.steps || []).forEach(function (st) { st.docId = map[st.d] || null; delete st.d; });
        rep.diag[e ? 1 : 0]++; puts.push(RC.DB.put('diag', s));
      });
      return Promise.all(docSaves.concat(puts));
    }).then(function () {
      RC.saveSettings();
      if (RC.Diag.reset) RC.Diag.reset(); if (RC.Annot.reload) RC.Annot.reload();
      return rep;
    });
  };

  /* ---------- Окна ---------- */
  function sizeText(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' МБ' : Math.max(1, Math.round(n / 1024)) + ' КБ'; }

  // отправка: файл / буфер / текст
  P.exportDialog = function (machineId) {
    P.build(machineId).then(function (pack) {
      var text = P.text(pack), c = P.counts(pack), big = text.length > 600000;
      var b = RC.modal('<h3 style="margin:0 0 4px">📦 Пакет станка «' + esc(pack.machine.name) + '»</h3>' +
        '<div class="small">В пакете: документов (описания) ' + c.docs + ' · закладок ' + c.ubm + ' · пометок ' + c.ann + ' · записей журнала ' + c.diag + ' · терминов ' + c.gl + ' · правок текста ' + c.edits + ' · размер ' + sizeText(text.length) + '.</div>' +
        '<div class="small muted" style="margin-top:6px">Не входят: PDF-документы, ключи API, беседы с ИИ. Коллега должен добавить те же PDF — приложение сопоставит их по размеру файла и числу страниц.</div>' +
        (big ? '<div class="warnbox" style="margin-top:6px">Пакет большой: через «Отправить текстом» он может не пройти, лучше сохранить файл.</div>' : '') +
        '<div class="col" style="display:flex;flex-direction:column;gap:8px;margin-top:10px"><button class="pri" id="pk-save">💾 Сохранить файл (.json)</button><button id="pk-copy">📋 Копировать текст</button><button id="pk-share"' + (big ? ' disabled' : '') + '>📤 Отправить текстом…</button><button id="pk-no">Закрыть</button></div>');
      b.querySelector('#pk-no').onclick = RC.closeModal;
      b.querySelector('#pk-copy').onclick = function () { RC.native.copy(text).then(function () { RC.toast('Текст пакета скопирован'); }, function () { RC.toast('Не удалось скопировать'); }); };
      b.querySelector('#pk-save').onclick = function () { RC.closeModal(); RC.Export.saveBytes(fname(pack), 'application/json', new TextEncoder().encode(text), false, 'Пакет сохранён'); };
      b.querySelector('#pk-share').onclick = function () { var r = RC.native.shareToApp('', text); if (String(r).indexOf('fail') === 0) RC.toast('Не удалось отправить: ' + String(r).slice(5), 4000); };
    }).catch(function (e) { RC.toast(String(e && e.message || e), 4000); });
  };

  // приём: файл / вставка
  P.importDialog = function (preText) {
    var b = RC.modal('<h3 style="margin:0 0 4px">📥 Принять пакет станка</h3><div class="small muted">Вставьте текст пакета или выберите файл .json. Ничего не изменится, пока вы не подтвердите.</div>' +
      '<textarea id="pk-t" rows="5" style="margin-top:8px;font-family:monospace;font-size:12px" placeholder="Вставьте текст пакета"></textarea><div class="small warn" id="pk-e" style="margin-top:4px"></div>' +
      '<div class="row wrap" style="margin-top:8px"><button id="pk-file"' + (g.Android && g.Android.pickText ? '' : ' disabled') + '>📂 Выбрать файл</button><button id="pk-paste">📋 Вставить из буфера</button><span class="sp"></span><button id="pk-no">Отмена</button><button class="pri" id="pk-ok">Далее</button></div>');
    var ta = b.querySelector('#pk-t'), er = b.querySelector('#pk-e'); if (preText) ta.value = preText;
    b.querySelector('#pk-no').onclick = RC.closeModal;
    b.querySelector('#pk-paste').onclick = function () { RC.native.pasteText().then(function (t) { if (t) { ta.value = t; er.textContent = ''; } else RC.toast('Буфер обмена пуст'); }); };
    b.querySelector('#pk-file').onclick = function () {
      RC.native.bk.call(function (id) { g.Android.pickText(id); }).then(function (r) { if (r && !r.cancel) { ta.value = r.text || ''; er.textContent = ''; } }).catch(function (e) { er.textContent = String(e && e.message || e); });
    };
    b.querySelector('#pk-ok').onclick = function () {
      var pack; try { pack = P.parse(ta.value); } catch (e) { er.textContent = e.message; return; }
      P.previewDialog(pack);
    };
  };

  P.previewDialog = function (pack) {
    var plan = P.plan(pack), c = P.counts(pack), ok = plan.filter(function (r) { return r.local; }).length, ex = RC.Machines.get(pack.machine.id);
    var b = RC.modal('<h3 style="margin:0 0 4px">Пакет станка «' + esc(pack.machine.name) + '»</h3>' +
      '<div class="small muted">' + (pack.created ? 'Создан ' + RC.fmtDate(pack.created) + ' · ' : '') + (ex ? 'станок уже есть — данные будут объединены' : 'станок будет добавлен') + '</div>' +
      '<div class="small" style="margin-top:6px">Закладок ' + c.ubm + ' · пометок ' + c.ann + ' · записей журнала ' + c.diag + ' · терминов ' + c.gl + ' · правок текста ' + c.edits + '</div>' +
      '<div style="margin-top:8px"><b>Документы (' + ok + ' из ' + plan.length + ' найдено на этом устройстве)</b></div><div class="picklist" style="max-height:28vh">' + plan.map(function (r) {
        return '<div class="item" style="align-items:flex-start"><span style="flex:1;overflow-wrap:anywhere">' + (r.local ? '<span class="chip ok">✓</span> ' + esc(r.name) + '<br><span class="small muted">= «' + esc(r.local.name) + '» (' + esc(r.by) + ')' + (r.ambiguous ? ' · вариантов несколько — выбран первый' : '') + '</span>' : '<span class="chip bad">нет</span> ' + esc(r.name) + '<br><span class="small muted">' + (r.size ? sizeText(r.size) : '') + (r.pages ? ', ' + r.pages + ' стр.' : '') + ' — добавьте этот PDF, затем примите пакет снова</span>') + '</span></div>';
      }).join('') + '</div>' +
      (ok < plan.length ? '<div class="warnbox" style="margin-top:6px">Закладки, пометки и записи журнала по документам без совпадения будут пропущены.</div>' : '') +
      '<div class="row wrap" style="margin-top:10px"><button id="pk-no">Отмена</button><span class="sp"></span><button class="pri" id="pk-go">Применить</button></div>');
    b.querySelector('#pk-no').onclick = RC.closeModal;
    b.querySelector('#pk-go').onclick = function () {
      var btn = this; btn.disabled = true;
      P.apply(pack, plan).then(function (rep) {
        var sum = 'Станок ' + rep.machine + '. Закладки: +' + rep.ubm[0] + ' / обн. ' + rep.ubm[1] + '; пометки: +' + rep.ann[0] + ' / обн. ' + rep.ann[1] + '; журнал: +' + rep.diag[0] + ' / обн. ' + rep.diag[1] + (rep.skipped ? '; пропущено записей: ' + rep.skipped : '') + (rep.unmatched ? '; документов без совпадения: ' + rep.unmatched : '');
        RC.closeModal(); RC.info('<h3 style="margin:0 0 6px">Пакет принят</h3><div class="small" style="overflow-wrap:anywhere">' + esc(sum) + '</div>').then(function () { if (RC.S.tab === 'docs' || RC.S.tab === 'set') RC.go(RC.S.tab, true); });
        P.last = rep;
      }).catch(function (e) { btn.disabled = false; RC.toast('Не удалось применить: ' + (e && e.message || e), 4200); });
    };
  };

  // текст из другого приложения: корректный пакет — сразу к предпросмотру, иначе окно приёма с этим текстом
  P.fromText = function (t) {
    var pack; try { pack = P.parse(t); } catch (e) { P.importDialog(t); var er = document.querySelector('#pk-e'); if (er) er.textContent = e.message; return; }
    P.previewDialog(pack);
  };
  // текст, пришедший из другого приложения: если это пакет — предложить принять
  P.looksLikePack = function (t) { return /"format"\s*:\s*"rci02-pack"/.test(String(t || '').slice(0, 2000)); };
})(window);
