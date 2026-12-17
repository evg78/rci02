// дымовой тест: все вкладки открываются без ошибок JS (светлая/тёмная, телефон/планшет)
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  for (const [w,h,sch] of [[360,740,'light'],[412,860,'dark'],[1000,600,'dark']]) {
    const page=await (await br.newContext({viewport:{width:w,height:h},colorScheme:sch})).newPage();
    const errs=[]; page.on('pageerror',e=>errs.push(e.message));
    await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(800);
    const tabs=await page.evaluate(()=>[...document.querySelectorAll('#tabs button[data-tab]')].map(b=>b.getAttribute('data-tab')));
    for (const t of tabs) { await page.evaluate(t=>RC.go(t),t); await sleep(250); }
    const hs=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
    ok(!errs.length&&hs,`${w}×${h} ${sch}: ${tabs.length} вкладок без ошибок, без гориз. прокрутки ${errs.join('|')}`);
    await page.close();
  }
  await br.close(); srv.close(); console.log(fails?'FAILS: '+fails:'ALL OK'); process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
