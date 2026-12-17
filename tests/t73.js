// 1.53.2: встроенный справочник сообщений — карточки раскрываются, пояснение VDW из каталога CRP, каталог CRP пересобран
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  const page=await (await br.newContext({viewport:{width:400,height:850},hasTouch:true})).newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  let r=await page.evaluate(()=>{ const L=RC.ErrorsBuiltin.all(), g=(k,c)=>L.filter(e=>e.k===k&&e.code===c);
    const a=g('CRP','4619')[0], b=g('CRP','9998')[0], c=g('CRP','10008')[0], d=g('CRP','35')[0], f=g('CRP','2051')[0];
    return {n:L.filter(e=>e.k==='CRP').length, a:{d:a.desc,acts:a.acts}, b:{d:b.desc,acts:b.acts}, c:c&&c.ru, d:d&&d.desc.slice(0,40), f:f.acts}; });
  ok(r.n>=1040,'1) каталог CRP: '+r.n+' сообщений (было 1000 — добавлены пропущенные: 35, 421, 3182…)');
  ok(r.a.d==='Управление двигателя разорегулятора на момент включения пульта управления разорегулятора не было готово.'&&r.a.acts.length===1&&/\(см\. Часть 1 – 9\.4\.2\.3\. Диагностика разорегулятора\), и обратиться/.test(r.a.acts[0]),'2) 4619: пояснение и «что делать» — как в руководстве (стр. 247), без обрывов «(см.»');
  ok(r.b.d==='Системная ошибка.'&&r.b.acts.join()==='Обратитесь в MVDW.'&&/ОТПРАВКИ НИТИ/.test(r.c||''),'3) 9998/9999 больше не склеены с 10008 и частью 4 руководства');
  ok(/^Ключ БЫСТРО/.test(r.d||'')&&/Повторно включите блок подачи ворса \(см\. Часть 1/.test(r.f[0]),'4) 35 и 2051 разобраны верно');
  await page.evaluate(()=>{ RC.Errors.state.src='builtin'; RC.go('errs'); }); await sleep(400);
  await page.fill('#eb-q','4619'); await page.click('#eb-go'); await sleep(800);
  r=await page.evaluate(()=>{ const cs=[...document.querySelectorAll('.eb-card')]; const tg=document.querySelector('.tgblk'); return {n:cs.length, vdw:cs[1]&&cs[1].innerText, tg:tg?[...tg.querySelectorAll('.tgblk-i')].map(x=>x.innerText):null}; });
  ok(r.n===2&&/Пояснение \(каталог CRP \(руководство\), стр\. 247\)/.test(r.vdw)&&!/Пояснения в источнике нет/.test(r.vdw),'5) карточка VDW 4619 показывает пояснение из каталога CRP');
  ok(r.tg===null||r.tg.every(t=>/4619/.test(t)),'6) «Было в канале» — только разговоры с номером 4619 ('+(r.tg?r.tg.length:'нет')+')');
  // нажатие по заголовку карточки
  await page.locator('.eb-card b').first().click(); await sleep(300);
  r=await page.evaluate(()=>{ const c=[...document.querySelectorAll('.eb-card')]; return c.map(x=>({open:!!x.querySelector('.bsec-fix'),t:x.innerText})); });
  ok(r.some(x=>x.open),'7) нажатие по заголовку раскрывает карточку');
  await page.evaluate(()=>{ RC.ErrorsBuiltin.state.open={}; }); await page.click('#eb-go'); await sleep(400);
  const v=await page.$$('.eb-card'); await v[1].click({position:{x:200,y:40}}); await sleep(300);
  r=await page.evaluate(()=>{ const c=document.querySelectorAll('.eb-card')[1]; return {t:c.innerText, btn:[...c.querySelectorAll('[data-eb]')].map(b=>b.getAttribute('data-eb'))}; });
  ok(/только заголовок/.test(r.t)&&/Необходимо отметить первые 2 линии/.test(r.t)&&/9\.4\.2\.3\. Диагностика разорегулятора\), и обратиться/.test(r.t)&&r.btn.indexOf('ai')>=0,'8) раскрытая VDW 4619: пояснение и «что делать» из CRP стр. 247, кнопки поиска и ИИ');
  // запись без пояснения нигде
  r=await page.evaluate(async()=>{ const L=RC.ErrorsBuiltin.all(); const e=L.find(x=>x.k==='VDW'&&!x.desc&&!x.acts.length&&!x.twins.some(t=>t.desc||t.acts.length)); RC.ErrorsBuiltin.state.q=e.code; RC.ErrorsBuiltin.state.open={}; RC.go('errs',true); await new Promise(r=>setTimeout(r,300));
    const c=[...document.querySelectorAll('.eb-card')].find(x=>+x.getAttribute('data-id')===e.id); const t1=c.innerText; c.click(); await new Promise(r=>setTimeout(r,300));
    const c2=document.querySelector('.eb-card[data-id="'+e.id+'"]'); const t2=c2.innerText; let draft=''; RC.chatDraft=p=>{draft=p;}; c2.querySelector('[data-eb=ai]').click(); return {code:e.code,t1,t2,draft}; });
  ok(/Пояснения нет ни в файле терминала, ни в каталоге CRP/.test(r.t1)&&/что можно сделать/.test(r.t1),'9) сообщение '+r.code+' без пояснения: честно сказано, что пояснения нет нигде');
  ok(/Попробуйте найти/.test(r.t2)&&new RegExp(r.code).test(r.draft),'10) раскрывается: подсказки и «💬 Спросить ИИ» (вопрос с номером подставлен в чат)');
  // экспорт VDW 4619 содержит пояснение CRP
  r=await page.evaluate(()=>{ const e=RC.ErrorsBuiltin.all().find(x=>x.k==='VDW'&&x.code==='4619'); const d=RC.ErrorsBuiltin.doc([e],'x'); return d.items.map(i=>i.h+': '+i.text).join('\n'); });
  ok(/Каталог CRP, стр\. 247/.test(r)&&/Необходимо отметить/.test(r),'11) экспорт VDW 4619 включает пояснение из CRP');
  ok(!errs.length,'12) без ошибок JS '+errs.join('; '));
  await br.close(); srv.close(); console.log(fails?fails+' FAILS':'ALL OK'); process.exit(fails?1:0);
})();
