/* 1.53.0 — «Фото шкафа»: распознавание не только текста, но и предметов — ИИ со зрением.
   Шаг 1 — «что это»: какой станок, какой шкаф (A5, A27, A29, A30, A4…), какая зона (дверь, контакторная зона, приводы…)
     и какие элементы видны (автоматы, пускатели, реле, блоки питания, платы, клеммы…). ИИ получает справочник шкафов
     из базы «Где что» (зоны, число и типы элементов, примеры обозначений) — выбирает только из существующих.
     Можно спросить несколько ИИ сразу (настройка «Сколько ИИ» из «📷 Распознать») — шкаф выбирается большинством.
   Шаг 2 — «сверка со схемой расположения»: фото + чертёж этой зоны из документации (вид «Карты») + перечень элементов
     зоны (обозначение, название, тип, артикул) → ИИ сопоставляет видимые элементы с обозначениями. Обозначения, которых
     нет в перечне зоны, отбрасываются. Найденные элементы подсвечиваются на чертеже; переходы: «Карта», «Где что»,
     страницы выбранных документов. ES5. */
(function (g) {
  'use strict';
  var RC = g.RC, S = RC.S, esc = RC.esc;
  var CA = RC.CabAI = {};
  var ST = CA.state = { busy: '', err: '', a: null, b: null, cv: null };
  var MN = { rci02: 'RCi02', crx82: 'CRX82', crp92: 'CRP92', rce2s: 'RCE2+' }, ML = ['rci02', 'crx82', 'crp92', 'rce2s'];
  function D() { return RC.LOC; }
  function srcOf(it) { return it.s || 'rci02'; }
  function zname(z) { return String((D().zones || {})[z] || z); }
  function clip(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
  function pname(p) { return (RC.AI.PROVIDERS[p] && RC.AI.PROVIDERS[p].name) || p; }
  CA.mode = function () { var m = S.settings.cabMode; return m === 'off' || m === 'on' || m === 'both' ? m : 'both'; };
  CA.mach = function () { return ML.indexOf(S.settings.cabMach) >= 0 ? S.settings.cabMach : ''; };
  function ais() { return RC.Recog && RC.Recog.selAIs ? RC.Recog.selAIs() : []; }
  CA.ais = ais;

  /* ---------- справочник шкафов ---------- */
  function cabZones(m) {
    var out = {}, K = D().kinds || {};
    (D().items || []).forEach(function (it) {
      var s = srcOf(it); if (m && s !== m) return; var zn = zname(it.z); if (!/^Шкаф/i.test(zn)) return;
      var k = s + '|' + it.z, o = out[k] || (out[k] = { s: s, z: it.z, name: zn, n: 0, kinds: {}, ex: [] });
      o.n++; var kn = K[it.k] || it.k; o.kinds[kn] = (o.kinds[kn] || 0) + 1; if (o.ex.length < 6) o.ex.push(it.id + ' ' + clip(it.n, 30));
    });
    return Object.keys(out).map(function (k) { return out[k]; });
  }
  CA.zones = cabZones;
  function catalog(m) {
    return cabZones(m).map(function (o) { return MN[o.s] + ' · ' + o.z + ' — ' + o.name + ' (' + o.n + ' эл.: ' + Object.keys(o.kinds).map(function (k) { return k + ' ×' + o.kinds[k]; }).join(', ') + '; например: ' + o.ex.join('; ') + ')'; }).join('\n');
  }
  function zoneItems(m, z) { return (D().items || []).filter(function (it) { return srcOf(it) === m && it.z === z; }); }
  function zoneViews(m, z) {
    var V = (D().views || []).filter(function (v) { return (v.s || 'rci02') === m; });
    var own = V.filter(function (v) { return v.z === z; });
    // виды, на которых отмечены элементы этой зоны
    var ids = {}; zoneItems(m, z).forEach(function (it) { (it.mk || []).forEach(function (k) { ids[k.v] = (ids[k.v] || 0) + 1; }); });
    var marked = V.filter(function (v) { return ids[v.id]; }).sort(function (a, b) { return ids[b.id] - ids[a.id]; });
    var res = []; own.concat(marked).forEach(function (v) { if (res.indexOf(v) < 0) res.push(v); });
    return res.slice(0, 2);
  }
  CA.zoneViews = zoneViews;
  function imgB64(src, max) {
    return new Promise(function (res) {
      var im = new Image(); im.onload = function () { var k = Math.min(1, (max || 1600) / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.85).split(',')[1]); };
      im.onerror = function () { res(null); }; im.src = src;
    });
  }
  function parseJ(raw) { var mm = /\{[\s\S]*\}/.exec(String(raw || '').replace(/```(?:json)?/g, '')); try { return mm ? JSON.parse(mm[0]) : null; } catch (e) { return null; } }

  /* ---------- шаг 1: какой шкаф и что на фото ---------- */
  var SYS = 'Ты — инженер-электрик по ткацким станкам Van de Wiele (RCi02, CRX82, CRP92, RCE2+). По фото определи, какой это шкаф управления и какая его зона, и какие электрические элементы видны. Опирайся на СПРАВОЧНИК ШКАФОВ приложения — выбирай станок и код зоны только из него; если однозначно определить нельзя, оставь пусто и укажи варианты. Надписи и обозначения на фото переписывай точно, ничего не придумывай. Ответь ТОЛЬКО JSON.';
  function promptA(m) {
    return 'Фото шкафа / клеммника / элементов.' + (m ? ' Станок: ' + MN[m] + '.' : '') + '\n\nСПРАВОЧНИК ШКАФОВ (станок · код зоны — название, состав):\n' + catalog(m) +
      '\n\nВерни JSON: {"machine":"rci02|crx82|crp92|rce2s или пусто","zone":"код зоны из справочника или пусто","cabinet":"A5|A27|A29|A30|A4|… или пусто","alternatives":["другие возможные коды зон"],"confidence":0-100,"why":"по каким признакам (форма шкафа, расположение, типы элементов, надписи)","elements":[{"type":"автомат|пускатель/контактор|реле|блок питания|плата/модуль|клеммы|преобразователь/привод|предохранитель|фильтр|трансформатор|кнопка/лампа|разъём|другое","label":"надпись/маркировка на элементе, если читается","designation":"обозначение, если видно на фото","count":число,"where":"где на фото (сверху слева…)"}],"text":"весь читаемый текст на фото"}. До 15 групп элементов.';
  }
  function askA(c, b64, m, hs) {
    var h = RC.AI.generate({ provider: c.p, model: c.m, key: RC.getKey(c.p), system: SYS, messages: [{ role: 'user', text: promptA(m), images: [b64] }] }); hs.push(h);
    return h.promise.then(function (r) { var j = parseJ(r && r.text); if (!j) throw new Error('ответ не в формате JSON'); return { p: c.p, m: c.m, j: j }; }, function (e) { return { p: c.p, m: c.m, err: String(e && e.message || e).slice(0, 140) }; });
  }
  function voteA(list, m) {
    var ok = list.filter(function (x) { return x.j; }), cnt = {};
    var Z = {}; cabZones(m).forEach(function (o) { Z[o.s + '|' + o.z] = o; });
    var zc = {};
    ok.forEach(function (x) { var j = x.j, zz = String(j.zone || '').toUpperCase(), s = ML.indexOf(j.machine) >= 0 ? j.machine : m, k = s + '|' + zz; if (s && Z[k]) { cnt[k] = (cnt[k] || 0) + (+j.confidence || 50); } else if (!s && zz) zc[zz] = (zc[zz] || 0) + (+j.confidence || 50); });
    var best = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0], cand = [];
    // станок не определён, а зона — да: если такая зона есть только у одного станка — берём его; иначе предлагаем выбрать
    if (!best) { var zb = Object.keys(zc).sort(function (a, b) { return zc[b] - zc[a]; })[0]; if (zb) { cand = ML.map(function (s) { return Z[s + '|' + zb]; }).filter(Boolean); if (cand.length === 1) { best = cand[0].s + '|' + zb; cand = []; } } }
    var top = ok.slice().sort(function (a, b) { return (+b.j.confidence || 0) - (+a.j.confidence || 0); })[0];
    var agree = best ? ok.filter(function (x) { return String(x.j.zone || '').toUpperCase() === best.split('|')[1] && (!x.j.machine || ML.indexOf(x.j.machine) < 0 || x.j.machine === best.split('|')[0]); }).length : 0;
    return { zone: best ? Z[best] : null, cand: cand, agree: agree, of: ok.length, top: top ? top.j : null, list: list };
  }

  /* ---------- шаг 2: сверка с чертежом расположения ---------- */
  function stepB(c, b64, zo) {
    var its = zoneItems(zo.s, zo.z), vs = zoneViews(zo.s, zo.z);
    var lines = its.slice(0, 220).map(function (it) { return it.id + ' — ' + clip(it.n, 60) + ' (' + ((D().kinds || {})[it.k] || it.k) + (it.a && it.a.length ? ', арт. ' + it.a.slice(0, 2).join('/') : '') + (it.d && it.d.length ? ', ' + clip(it.d.join('; '), 50) : '') + ')'; });
    return Promise.all(vs.map(function (v) { return imgB64(v.f, 1800); })).then(function (dr) {
      var imgs = [b64].concat(dr.filter(Boolean));
      var txt = 'Первое изображение — фото пользователя. ' + (imgs.length > 1 ? 'Следующие — чертежи расположения из документации станка ' + MN[zo.s] + ': ' + vs.map(function (v) { return '«' + v.t + '»'; }).join(', ') + ' (на чертежах подписаны обозначения элементов). ' : '') +
        'Зона: ' + zo.name + ' (' + MN[zo.s] + ').\n\nПЕРЕЧЕНЬ ЭЛЕМЕНТОВ ЗОНЫ (обозначение — название (тип, артикул)):\n' + lines.join('\n') +
        '\n\nСопоставь элементы, видимые на фото, с обозначениями из перечня — по положению относительно чертежа, типу, размеру, маркировке и артикулам на элементах. Указывай только обозначения из перечня. Верни ТОЛЬКО JSON: {"items":[{"designation":"обозначение из перечня","where":"где на фото","why":"по чему сопоставлено","confidence":0-100}],"photo_part":"какая часть зоны снята","verdict":"1–2 предложения: насколько уверенно и что переснять для точности"}. До 25 элементов.';
      var h = RC.AI.generate({ provider: c.p, model: c.m, key: RC.getKey(c.p), system: 'Ты — инженер-электрик, сверяешь фото шкафа с чертежом расположения из документации. Не придумывай обозначения: только из перечня. Ответь ТОЛЬКО JSON.', messages: [{ role: 'user', text: txt, images: imgs }] });
      ST.h = h;
      return h.promise.then(function (r) {
        var j = parseJ(r && r.text) || { items: [] }, byId = {}, drop = 0;
        its.forEach(function (it) { byId[it.id] = it; byId[it.id.replace(/^\+/, '')] = it; });
        var items = (Array.isArray(j.items) ? j.items : []).map(function (x) { var it = byId[String(x.designation || '').trim()] || byId[String(x.designation || '').trim().replace(/^\+/, '')]; if (!it) { drop++; return null; } return { it: it, where: clip(x.where, 300), why: clip(x.why, 600), conf: Math.max(0, Math.min(100, +x.confidence || 0)) }; }).filter(Boolean);
        var seen = {}; items = items.filter(function (x) { if (seen[x.it.id]) return false; seen[x.it.id] = 1; return true; });
        return { p: c.p, m: c.m, zone: zo, views: vs, items: items, drop: drop, part: clip(j.photo_part, 400), verdict: clip(j.verdict, 1500) };
      });
    });
  }

  /* ---------- запуск ---------- */
  CA.run = function (cv) {
    var cs = ais(); ST.cv = cv; ST.a = ST.b = null; ST.err = '';
    if (!cs.length) { ST.err = 'Нет ИИ со зрением: укажите ключ и модель в Настройках (Gemini, Claude, OpenAI…). Сейчас доступен только поиск по тексту.'; refresh(); return Promise.resolve(); }
    var m = CA.mach(), b64 = cv.toDataURL('image/jpeg', 0.85).split(',')[1], ok = [], hs = [];
    ST.hs = hs;
    return cs.reduce(function (p, c) { return p.then(function () { return RC.ensureConsent(c.p, 'фото шкафа (уменьшенное) и справочник шкафов приложения.').then(function (y) { if (y) ok.push(c); }); }); }, Promise.resolve()).then(function () {
      if (!ok.length) { ST.err = 'Без согласия на передачу фото ИИ доступен только поиск по тексту.'; refresh(); return; }
      ST.busy = ok.length > 1 ? '🧩 Определяю шкаф и элементы — спрашиваю ' + ok.length + ' ИИ…' : '🧩 ИИ определяет шкаф и элементы…'; refresh();
      return Promise.all(ok.map(function (c) { return askA(c, b64, m, hs); })).then(function (list) {
        ST.a = voteA(list, m);
        if (!ST.a.top) { ST.err = 'ИИ не ответил: ' + list.map(function (x) { return pname(x.p) + ' — ' + x.err; }).join('; '); ST.busy = ''; refresh(); return; }
        ST.ok = ok;
        if (!ST.a.zone) { ST.busy = ''; saveHist(); refresh(); return; }
        return verify(ST.a.zone);
      });
    }).catch(function (e) { ST.busy = ''; ST.err = String(e && e.message || e); refresh(); });
  };
  function verify(zo) {
    var ok = ST.ok && ST.ok.length ? ST.ok : ais(); if (!ok.length || !ST.cv) return Promise.resolve();
    var b64 = ST.cv.toDataURL('image/jpeg', 0.85).split(',')[1];
    ST.b = null; ST.busy = '📐 Сверяю фото с чертежом расположения «' + zo.name + '» (' + MN[zo.s] + ')…'; refresh();
    var best = ok.filter(function (c) { return RC.AI.PROVIDERS[c.p] && RC.AI.PROVIDERS[c.p].kind === 'claude'; })[0] || ok[0];
    return Promise.all((CA.docs || []).map(function (d) { return RC.getSearcher(d.id).catch(function () { return null; }); })).then(function () { return stepB(best, b64, zo); }).then(function (r) { ST.b = r; }, function (e) { ST.b = { err: String(e && e.message || e).slice(0, 300) }; }).then(function () { ST.busy = ''; saveHist(); refresh(); });
  }
  // пользователь указал станок для неоднозначной зоны
  CA.pick = function (s, z) {
    var zo = cabZones(s).filter(function (o) { return o.z === z; })[0]; if (!zo || !ST.a) return Promise.resolve();
    ST.a.zone = zo; ST.a.cand = []; ST.a.manual = 1; return verify(zo);
  };

  /* ---------- история и экспорт ---------- */
  var HK = 'cab:hist', HIST = null;
  function loadHist() { if (HIST) return Promise.resolve(HIST); if (!RC.DB || !RC.DB.kvGet) return Promise.resolve(HIST = []); return RC.DB.kvGet(HK, []).then(function (h) { return (HIST = Array.isArray(h) ? h : []); }, function () { return (HIST = []); }); }
  CA.loadHist = loadHist;
  function shot(max, q) { var c = ST.cv, k = Math.min(1, max / Math.max(c.width, c.height)), o = document.createElement('canvas'); o.width = Math.round(c.width * k); o.height = Math.round(c.height * k); o.getContext('2d').drawImage(c, 0, 0, o.width, o.height); return o.toDataURL('image/jpeg', q || 0.8); }
  function packA(A) { return A ? { top: A.top, zone: A.zone ? { s: A.zone.s, z: A.zone.z } : null, cand: (A.cand || []).map(function (o) { return { s: o.s, z: o.z }; }), agree: A.agree, of: A.of, manual: A.manual, list: (A.list || []).map(function (x) { return { p: x.p, m: x.m, j: x.j, err: x.err }; }) } : null; }
  function packB(B) { return B ? (B.err ? { err: B.err } : { p: B.p, m: B.m, zone: { s: B.zone.s, z: B.zone.z }, items: B.items.map(function (x) { return { id: x.it.id, where: x.where, why: x.why, conf: x.conf }; }), drop: B.drop, part: B.part, verdict: B.verdict }) : null; }
  function zoneObj(o) { return o ? cabZones(o.s).filter(function (x) { return x.z === o.z; })[0] || null : null; }
  function unpackA(a) { if (!a) return null; return { top: a.top, zone: zoneObj(a.zone), cand: (a.cand || []).map(zoneObj).filter(Boolean), agree: a.agree, of: a.of, manual: a.manual, list: a.list || [] }; }
  function unpackB(b) { if (!b || b.err) return b; var zo = zoneObj(b.zone); if (!zo) return null; var by = {}; zoneItems(zo.s, zo.z).forEach(function (it) { by[it.id] = it; }); return { p: b.p, m: b.m, zone: zo, views: zoneViews(zo.s, zo.z), items: (b.items || []).map(function (x) { return by[x.id] ? { it: by[x.id], where: x.where, why: x.why, conf: x.conf } : null; }).filter(Boolean), drop: b.drop, part: b.part, verdict: b.verdict }; }
  function htitle() { var A = ST.a, C0 = RC.Cabinet && RC.Cabinet.state || {}; return A && A.zone ? A.zone.name + ' · ' + MN[A.zone.s] : A && A.cand && A.cand.length ? A.cand[0].name + ' · станок?' : A && A.top ? 'Шкаф не определён' : C0.text ? 'Текст: ' + clip(C0.text, 40) : 'Фото шкафа'; }
  function saveHist() {
    if (!ST.cv || !RC.DB || !RC.DB.kvSet) return;
    var C0 = RC.Cabinet && RC.Cabinet.state || {};
    var it = { t: ST.t0 || Date.now(), title: htitle(), mach: CA.mach(), th: shot(160, 0.7), img: shot(1200, 0.8), text: C0.text || '', a: packA(ST.a), b: packB(ST.b) };
    loadHist().then(function (h) { var i = h.map(function (x) { return x.t; }).indexOf(it.t); if (i >= 0) h.splice(i, 1); h.unshift(it); while (h.length > 20) h.pop(); return RC.DB.kvSet(HK, h); }).catch(function () { });
  }
  CA.saveHist = saveHist;
  // открыть запись истории: восстанавливает фото, текст и результаты
  CA.openHist = function (i) {
    return loadHist().then(function (h) {
      var it = h[i]; if (!it) return;
      return new Promise(function (res) {
        var im = new Image(); im.onload = function () {
          var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0);
          ST.cv = c; ST.t0 = it.t; ST.a = unpackA(it.a); ST.b = unpackB(it.b); ST.err = ''; ST.busy = ''; ST.ok = null;
          var C0 = RC.Cabinet && RC.Cabinet.state; if (C0) { C0.photo = true; C0.imgSrc = it.img; C0.text = it.text || ''; C0.cv = c; C0.t = it.t; }
          res();
        }; im.onerror = function () { res(); }; im.src = it.img;
      });
    }).then(function () { RC.closeModal && RC.closeModal(); refresh(); });
  };
  CA.histModal = function () {
    loadHist().then(function (h) {
      if (!h.length) { RC.toast('История пуста', 2000); return; }
      var b = RC.modal('<h3 style="margin:0 0 8px">🕘 Предыдущие поиски по фото</h3><div style="max-height:60vh;overflow:auto">' + h.map(function (it, i) { var B = it.b || {}, A = it.a || {}; return '<div class="item" style="gap:8px;align-items:center"><img data-ch="' + i + '" src="' + it.th + '" alt="" style="width:56px;height:56px;object-fit:cover;border-radius:6px;cursor:pointer;flex:0 0 auto"><span data-ch="' + i + '" style="flex:1;min-width:0;cursor:pointer;overflow-wrap:anywhere"><b>' + esc(it.title) + '</b><br><span class="small muted">' + new Date(it.t).toLocaleString('ru-RU') + (B.items ? ' · элементов: ' + B.items.length : '') + (A.top && A.top.confidence != null ? ' · ' + A.top.confidence + '%' : '') + '</span></span><button class="small ghost" data-cd="' + i + '" title="Удалить">✕</button></div>'; }).join('') + '</div><div class="row" style="margin-top:10px"><button id="ch-clr" class="small">🗑 Очистить всё</button><span class="sp"></span><button id="ch-no">Закрыть</button></div>');
      b.querySelector('#ch-no').onclick = RC.closeModal;
      b.querySelector('#ch-clr').onclick = function () { HIST = []; RC.DB.kvSet(HK, []); RC.closeModal(); RC.toast('История очищена', 1800); refresh(); };
      b.onclick = function (e) { var d = e.target.closest('[data-cd]'); if (d) { h.splice(+d.getAttribute('data-cd'), 1); RC.DB.kvSet(HK, h); RC.closeModal(); if (h.length) CA.histModal(); refresh(); return; } var t = e.target.closest('[data-ch]'); if (t) CA.openHist(+t.getAttribute('data-ch')); };
    });
  };
  // чертёж с подсвеченными элементами — картинкой для экспорта
  function markedView(v, items) {
    return new Promise(function (res) {
      var im = new Image(); im.onload = function () {
        var k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); x.strokeStyle = '#e8590c'; x.lineWidth = 3; x.font = 'bold 14px sans-serif'; x.fillStyle = '#e8590c';
        items.forEach(function (it) { (it.it.mk || []).filter(function (m) { return m.v === v.id; }).forEach(function (m) { var w = Math.max(16, m.w * c.width), hh = Math.max(16, m.h * c.height), cx = (m.x + m.w / 2) * c.width, cy = (m.y + m.h / 2) * c.height; x.strokeRect(cx - w / 2, cy - hh / 2, w, hh); x.fillText(it.it.id.split('-').pop(), cx + w / 2 + 2, cy - hh / 2); }); });
        res(c.toDataURL('image/jpeg', 0.85));
      }; im.onerror = function () { res(null); }; im.src = v.f;
    });
  }
  CA.exportDoc = function () {
    var A = ST.a, B = ST.b, j = A && A.top || {}, C0 = RC.Cabinet && RC.Cabinet.state || {}, items = [];
    if (A && A.top) {
      items.push({ k: 'info', h: 'Что на фото (ИИ)', text: (A.zone ? A.zone.name + ' · ' + MN[A.zone.s] + (A.manual ? ' (станок указан вручную)' : '') : 'Шкаф однозначно не определён') + (j.confidence != null ? '\nУверенность: ' + j.confidence + '%' : '') + (A.of > 1 ? '\nСогласны ' + A.agree + ' из ' + A.of + ' ИИ' : '') + (j.why ? '\n' + j.why : '') });
      var els = Array.isArray(j.elements) ? j.elements : [];
      if (els.length) items.push({ k: 'mach', h: 'Видимые элементы', text: els.map(function (e) { return '• ' + (e.type || '') + (e.count > 1 ? ' ×' + e.count : '') + (e.label ? ' — «' + e.label + '»' : '') + (e.designation ? ' [' + e.designation + ']' : '') + (e.where ? ' (' + e.where + ')' : ''); }).join('\n') });
      if (A.list && A.list.length > 1) items.push({ k: 'ai', h: 'Ответ каждого ИИ', text: A.list.map(function (x) { return pname(x.p) + ': ' + (x.err ? 'ошибка — ' + x.err : (MN[x.j.machine] || '') + ' ' + (x.j.zone ? zname(x.j.zone) : '—') + (x.j.confidence != null ? ' · ' + x.j.confidence + '%' : '')); }).join('\n') });
    }
    if (B && B.err) items.push({ k: 'warn', h: 'Сверка с чертежом', text: B.err });
    else if (B) items.push({ k: 'src', h: 'Сверка с чертежом расположения: ' + B.items.length + ' элементов (условно)', text: (B.part ? 'На фото: ' + B.part + '\n' : '') + (B.verdict ? B.verdict + '\n' : '') + B.items.map(function (x) { var it = x.it; return '• ' + it.id + ' — ' + it.n + ' (' + x.conf + '%)' + (it.a && it.a.length ? '; арт. ' + it.a.join(', ') : '') + (x.where ? '; на фото: ' + x.where : '') + (x.why ? '; ' + x.why : ''); }).join('\n') });
    if (C0.found && C0.found.length) items.push({ k: 'src', h: 'Найдено по тексту в документах', text: C0.found.join('\n') });
    if (C0.text) items.push({ k: 'note', h: 'Распознанный текст', text: C0.text });
    var imgs = ST.cv ? [{ src: shot(1400, 0.82), cap: 'Фото' }] : [];
    return Promise.all(B && B.views ? B.views.map(function (v) { return markedView(v, B.items).then(function (u) { return u ? { src: u, cap: v.t } : null; }); }) : []).then(function (vs) {
      return { title: '📷 ' + htitle(), sub: 'Фото шкафа · ' + new Date(ST.t0 || Date.now()).toLocaleString('ru-RU') + (B && B.p ? ' · ' + pname(B.p) : ''), meta: [], items: items.length ? items : [{ k: 'info', h: 'Результат', text: '—' }], imgs: imgs.concat(vs.filter(Boolean)), warn: 'Сопоставление по фото выполнено ИИ — условно; проверяйте по маркировке и схеме.', stem: 'Фото шкафа ' + htitle() };
    });
  };
  CA.cancel = function () { (ST.hs || []).concat(ST.h ? [ST.h] : []).forEach(function (h) { try { h.cancel(); } catch (e) { } }); ST.busy = ''; refresh(); };
  CA.reset = function () { ST.a = ST.b = null; ST.err = ''; ST.busy = ''; ST.t0 = Date.now(); ST.ok = null; };
  function refresh() { if (S.tab === 'cab') RC.go('cab', true); }

  /* ---------- вывод ---------- */
  var LINKS = [];
  function pagesFor(it, docs) {
    var out = [], short = it.id.split('-').pop();
    docs.forEach(function (d) {
      var Sx = S.searchers[d.id]; if (!Sx || !RC.Cabinet || !RC.Cabinet.match) return;
      [it.id, short].some(function (raw) { var mm; try { mm = RC.Cabinet.match(Sx, { raw: raw, key: RC.compKey(raw) }); } catch (e) { mm = null; } if (mm && mm.pages && mm.pages.length) { out.push({ d: d, pages: mm.pages.slice(0, 5), raw: raw }); return true; } return false; });
    });
    return out;
  }
  CA.html = function (docs) {
    LINKS = [];
    var h = '';
    if (ST.busy) h += '<div class="status">' + esc(ST.busy) + ' <button class="small ghost" id="ca-x">Отмена</button></div>';
    if (ST.err) h += '<div class="warnbox">' + esc(ST.err) + '</div>';
    var A = ST.a; if (!A || !A.top) return h;
    var j = A.top, zo = A.zone;
    h += '<div class="card ca-card"><div class="row" style="align-items:center;gap:6px"><b style="flex:1">🧩 Что на фото (ИИ)</b>' + (RC.Share ? RC.Share.btn(CA.exportDoc, '📤 Экспорт', 'small') : '') + '</div>';
    if (zo) h += '<div style="font-size:17px;margin:6px 0 2px;overflow-wrap:anywhere"><b>' + esc(zo.name) + '</b> · ' + esc(MN[zo.s]) + (A.manual ? ' <span class="small muted">(станок указан вручную)</span>' : '') + '</div>';
    else if (A.cand && A.cand.length) h += '<div style="margin:6px 0"><b>' + esc(A.cand[0].name) + '</b><div class="small" style="margin:4px 0">Такая зона есть у нескольких станков — по фото станок не различить. Укажите, какой это станок, и фото сверится с его чертежом:</div><div class="row wrap" style="gap:4px">' + A.cand.map(function (o) { var li = LINKS.push(function () { CA.pick(o.s, o.z); }) - 1; return '<button class="small pri" data-cal="' + li + '">' + esc(MN[o.s]) + ' (' + o.n + ' эл.)</button>'; }).join('') + '</div></div>';
    else h += '<div class="small" style="margin:6px 0">Шкаф однозначно не определён' + (j.alternatives && j.alternatives.length ? ' — возможно: ' + esc([].concat(j.alternatives).join(', ')) : '') + '. Выберите станок выше или снимите шкаф целиком (общий вид), затем — крупно нужную зону.</div>';
    h += '<div class="row wrap" style="gap:4px;margin:4px 0">' + (A.of > 1 ? '<span class="chip ' + (A.agree / A.of >= 0.6 ? 'ok' : 'warn') + '">согласны ' + A.agree + ' из ' + A.of + ' ИИ</span>' : '') + (j.confidence != null ? '<span class="chip ' + (+j.confidence >= 70 ? 'ok' : 'warn') + '">уверенность ' + esc(j.confidence) + '%</span>' : '') + '</div>' +
      (j.why ? '<div class="small muted">' + esc(j.why) + '</div>' : '');
    var els = Array.isArray(j.elements) ? j.elements : [];
    if (els.length) h += '<div style="margin-top:6px"><b>Видимые элементы:</b>' + els.slice(0, 15).map(function (e) { return '<div class="small">• ' + esc(e.type || '') + (e.count > 1 ? ' ×' + esc(e.count) : '') + (e.label ? ' — «' + esc(e.label) + '»' : '') + (e.designation ? ' <span class="chip">' + esc(e.designation) + '</span>' : '') + (e.where ? ' <span class="muted">(' + esc(e.where) + ')</span>' : '') + '</div>'; }).join('') + '</div>';
    if (A.list.length > 1) h += '<details class="small" style="margin-top:6px"><summary>Ответ каждого ИИ</summary>' + A.list.map(function (x) { return '<div>• <b>' + esc(pname(x.p)) + '</b>: ' + (x.err ? esc(x.err) : esc((MN[x.j.machine] || '') + ' ' + (x.j.zone ? zname(x.j.zone) : '—') + (x.j.confidence != null ? ' · ' + x.j.confidence + '%' : ''))) + '</div>'; }).join('') + '</details>';
    h += '</div>';
    var B = ST.b;
    if (B && B.err) h += '<div class="card"><b>📐 Сверка с чертежом</b><div class="warnbox">' + esc(B.err) + '</div></div>';
    else if (B) {
      h += '<div class="card ca-card"><b>📐 Сверка с чертежом расположения: ' + B.items.length + ' элементов</b><div class="small muted">' + esc(pname(B.p)) + (B.part ? ' · на фото: ' + esc(B.part) : '') + (B.drop ? ' · отброшено обозначений не из перечня зоны: ' + B.drop : '') + '</div>' + (B.verdict ? '<div class="small" style="margin:4px 0">' + esc(B.verdict) + '</div>' : '');
      B.views.forEach(function (v) { h += '<div class="ca-view"><div class="small muted">' + esc(v.t) + '</div><div class="ca-vw"><img src="' + esc(v.f) + '" alt="">' + B.items.map(function (x) { return (x.it.mk || []).filter(function (k) { return k.v === v.id; }).map(function (k) { return '<span class="ca-mk" style="left:' + ((k.x + k.w / 2) * 100) + '%;top:' + ((k.y + k.h / 2) * 100) + '%;width:max(' + (k.w * 100) + '%,14px);height:max(' + (k.h * 100) + '%,14px)"></span>'; }).join(''); }).join('') + '</div></div>'; });
      h += B.items.map(function (x) {
        var it = x.it, pg = pagesFor(it, docs || []), lw = LINKS.push(function () { RC.Where.open(it.id); }) - 1, lm = it.mk && it.mk.length ? LINKS.push(function () { RC.MapTab.show(it.id); }) - 1 : -1;
        return '<div class="ca-it"><div><b>' + esc(it.id) + '</b> — ' + esc(it.n) + ' <span class="chip ' + (x.conf >= 70 ? 'ok' : 'warn') + '">' + x.conf + '%</span></div>' +
          '<div class="small muted">' + esc(((D().kinds || {})[it.k] || it.k) + (it.a && it.a.length ? ' · арт. ' + it.a.join(', ') : '')) + (x.where ? ' · на фото: ' + esc(x.where) : '') + (x.why ? ' · ' + esc(x.why) : '') + '</div>' +
          '<div class="row wrap" style="gap:4px;margin-top:4px"><button class="small" data-cal="' + lw + '">📍 Где что</button>' + (lm >= 0 ? '<button class="small" data-cal="' + lm + '">🗺 Карта</button>' : '') +
          pg.map(function (p0) { return p0.pages.map(function (n) { var li = LINKS.push(function () { RC.openPage(p0.d.id, n, [p0.raw]); }) - 1; return '<button class="small" data-cal="' + li + '">📄 ' + esc(clip(p0.d.name, 18)) + ' стр. ' + n + '</button>'; }).join(''); }).join('') + '</div></div>';
      }).join('') + '<div class="small muted" style="margin-top:6px">Сопоставление ИИ по чертежу — условно: проверяйте по маркировке на элементе и по схеме.</div></div>';
    }
    return h;
  };
  CA.wire = function (view) {
    var x = view.querySelector('#ca-x'); if (x) x.onclick = CA.cancel;
    [].forEach.call(view.querySelectorAll('[data-cal]'), function (b) { b.onclick = function () { var f = LINKS[+b.getAttribute('data-cal')]; if (f) f(); }; });
  };
})(window);
