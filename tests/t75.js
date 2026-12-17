// 1.55.0: даташиты реально установленных компонентов: выдержки, «Скачать PDF», «Внедрить в программу», калькулятор Pt100, коды в «Ошибках»
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850}})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  let r=await page.evaluate(()=>{ const D=RC.NETDATA, c=D.e.filter(e=>e.sec==='comp'); return {n:c.length, pdf:c.filter(e=>e.pdf).length, mt:c.filter(e=>e.mt).length, cnt:c.filter(e=>e.mt).map(e=>e.id+':'+RC.Net.devCount(e)), ids:c.map(e=>e.id)}; });
  ok(r.n>=13&&r.pdf>=10,'1) даташитов: '+r.n+', с PDF: '+r.pdf);
  ok(r.cnt.every(x=>+x.split(':')[1]>0),'2) каждая выдержка привязана к позициям «Где что»: '+r.cnt.join(' '));
  ok(['d-vacon-f','d-vacon-opt','d-cx9020','d-dsd2','d-sie-3rt2016','d-pt100'].every(i=>r.ids.indexOf(i)>=0),'3) Vacon NX, Beckhoff CX9020, Baumüller DSD2, Siemens 3RT2016, Pt100');
  r=await page.evaluate(()=>[RC.Net.ptTemp(138.5055),RC.Net.ptTemp(100),RC.Net.ptTemp(92.1599),RC.Net.ptTemp(107.7935)].map(x=>x.toFixed(2)));
  ok(r.join()==='100.00,0.00,-20.00,20.00','4) Pt100: 138,51 Ом → 100 °C, 100 → 0, 92,16 → −20, 107,79 → 20 ('+r.join(', ')+')');
  // внедрение → карточка «Где что»
  r=await page.evaluate(async()=>{ RC.S.settings.netPin={}; const it=RC.LOC.items.find(i=>/NXOPTA1/.test((i.d||[]).join(' '))); const before=RC.Net.devHtml(it);
    RC.Net.state.open={'d-vacon-f':true}; RC.Net.state.sec='comp'; RC.go('net'); await new Promise(r=>setTimeout(r,300));
    const c=document.querySelector('.net[data-n="d-vacon-f"]'); const btn=c.querySelector('[data-na=pin]'); const hint=c.innerText; btn.click(); await new Promise(r=>setTimeout(r,300));
    const after=RC.Net.devHtml(it); RC.Where.open(it.id); await new Promise(r=>setTimeout(r,400)); const w=document.getElementById('view').innerText;
    return {before, hint:/Где у вас/.test(hint)&&/Скачать PDF/.test(hint), pinned:RC.Net.pinned('d-vacon-f'), after:/Vacon NX: коды/.test(after), w:/Даташит \(внедрено/.test(w)&&/F14/.test(document.getElementById('view').innerHTML)}; });
  ok(r.before===''&&r.hint&&r.pinned&&r.after,'5) «📥 Внедрить в программу» привязывает выдержку к плате NXOPTA1');
  ok(r.w,'6) в карточке «Где что» появился блок «📘 Даташит» с кодами Vacon');
  // скачать: нативный http (b64) → saveFile → окно «Добавить в Файлы»
  r=await page.evaluate(async()=>{ const N=RC.native, calls=[]; N.hostAllowed=()=>true; N.http=o=>{calls.push(o);return {promise:Promise.resolve({status:200,body:'JVBERi0xLjQK'}),cancel(){}};}; N.saveFile=(n,m,b)=>{calls.push({n,m,b});return Promise.resolve({where:'Документы/RCi02'});};
    RC.Net.state.open={'d-cx9020':true}; RC.go('net',true); await new Promise(r=>setTimeout(r,200)); document.querySelector('.net[data-n="d-cx9020"] [data-na=dl]').click(); await new Promise(r=>setTimeout(r,400));
    const m=document.getElementById('modal').innerText; RC.closeModal(); return {b64:calls[0]&&calls[0].b64, get:calls[0]&&calls[0].method, n:calls[1]&&calls[1].n, mime:calls[1]&&calls[1].m, m}; });
  ok(r.b64===true&&r.get==='GET'&&r.n==='cx9020_en.pdf'&&r.mime==='application/pdf','7) «⬇ Скачать PDF»: GET в base64 → сохранение cx9020_en.pdf');
  ok(/Даташит скачан/.test(r.m)&&/Добавить в «Файлы»/.test(r.m),'8) после скачивания — предложение добавить в «Файлы»');
  r=await page.evaluate(async()=>{ let u=''; RC.native.http=o=>({promise:Promise.resolve({status:302,body:''}),cancel(){}}); RC.native.openUrl=x=>{u=x;return true;}; await RC.Net.download(RC.NETDATA.e.find(e=>e.id==='d-dsd2')); return u; });
  ok(/baumueller\.com.*\.pdf$/.test(r),'9) если сайт не отдал PDF — ссылка открывается в браузере');
  // калькулятор в карточке
  r=await page.evaluate(async()=>{ RC.Net.state.open={'d-pt100':true}; RC.go('net',true); await new Promise(r=>setTimeout(r,200)); const c=document.querySelector('.net[data-n="d-pt100"]'); c.querySelector('#pt-r').value='1385.06'; c.querySelector('#pt-t').value='1000'; c.querySelector('[data-na=pt]').click(); return c.querySelector('#pt-o').textContent; });
  ok(/100\.0 °C/.test(r),'10) калькулятор Pt1000: 1385,06 Ом → '+r);
  // «Ошибки»: код F14
  r=await page.evaluate(async()=>{ RC.Errors.state.src='builtin'; RC.ErrorsBuiltin.state.q='F14'; RC.go('errs'); await new Promise(r=>setTimeout(r,300)); return document.getElementById('view').innerText; });
  ok(/Код «F14» есть в разделе «В сети»/.test(r)&&/Перегрев преобразователя/.test(r),'11) в «Ошибках» по коду F14 — подсказка из даташита Vacon');
  r=await page.evaluate(()=>RC.Net.kb('Vacon перегрев'));
  ok(/^• Vacon NX: коды/.test(r),'12) ИИ-агент: внедрённые записи первыми');
  ok(!errs.length,'13) без ошибок JS '+errs.join('; '));
  await br.close(); srv.close(); console.log(fails?fails+' FAILS':'ALL OK'); process.exit(fails?1:0);
})();
