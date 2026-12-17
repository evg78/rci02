// 1.40.0: нагляднее схемы «Электрики» и содержательный экспорт (элемент, вся схема, мнемосхема цепи)
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const {serve}=require('./harness');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
(async()=>{
  const srv=await serve(); const br=await chromium.launch({args:['--no-sandbox']});
  for (const [w,h,sch] of [[360,780,'light'],[412,860,'dark']]) {
  console.log('== '+w+' '+sch);
  const ctx=await br.newContext({viewport:{width:w,height:h},colorScheme:sch});
  const page=await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`); await sleep(900);
  await page.evaluate(()=>RC.Mach.openEl('ov','Q06')); await sleep(600);
  // символы
  let r=await page.evaluate(()=>({t3:document.querySelectorAll('#mel-svg .e3').length,sh:[...document.querySelectorAll('#mel-svg .esh')].map(x=>x.textContent),ip:[...document.querySelectorAll('#mel-svg text.en')].some(x=>/^I> 160/.test(x.textContent)),coil:document.querySelectorAll('#mel-svg [data-e=Q06] .ek').length,glyph:/[⏻⏼]/.test(document.body.innerText)}));
  ok(r.t3>=5,'1) три фазы одной линией — отметки «///» на силовых проводах ('+r.t3+')');
  ok(r.sh.indexOf('=09/2.1')>=0&&r.sh.indexOf('=02/4.8')>=0,'2) лист схемы у элементов (=09/2.1, =02/4.8)');
  ok(r.ip&&r.coil===1,'3) автомат — «I>», пускатель — с катушкой');
  ok(!r.glyph,'4) нет нерисуемых значков ⏻/⏼ на кнопках');
  // экспорт элемента
  r=await page.evaluate(async()=>{ const d=await RC.MachEl.elDoc('Q06'); return {h:d.items.map(i=>i.h),txt:d.items.map(i=>i.text).join('\n'),imgs:d.imgs.length,first:d.imgsFirst}; });
  ok(r.h.some(x=>/Связи на схеме/.test(x))&&r.h.some(x=>/Откуда приходит питание/.test(x))&&r.h.some(x=>/Куда уходит/.test(x))&&r.h.some(x=>/Управление/.test(x))&&r.h.some(x=>/Что проверить/.test(x))&&r.h.some(x=>/Где искать/.test(x)),'5) экспорт элемента: связи, цепь от и до, управление, что проверить, где искать');
  ok(/PL-L7[\s\S]*PB-S1/.test(r.txt)&&/M12L/.test(r.txt)&&/PTC2/.test(r.txt)&&/Шкаф A5/.test(r.txt),'6) содержание: ввод → L7 → S1, двигатели M12L, катушка через PTC2, место — шкаф A5');
  ok(r.imgs===2&&r.first,'7) две картинки в начале: фрагмент с элементом и вся схема');
  // картинка светлая даже в тёмной теме
  r=await page.evaluate(async()=>{ const p=await RC.MachEl.png('Q06'); return await new Promise(res=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const x=c.getContext('2d'); x.drawImage(im,0,0); const d=x.getImageData(5,5,1,1).data; let dark=0; const a=x.getImageData(0,0,c.width,c.height).data; for(let i=0;i<a.length;i+=4*97) if(a[i]<60&&a[i+1]<60&&a[i+2]<60) dark++; res({w:im.width,px:[d[0],d[1],d[2]],dark,theme:document.documentElement.getAttribute('data-theme')}); }; im.src=p.full; }); });
  ok(r.w===1200&&r.px[0]>240&&r.px[2]>240&&r.dark<4000,'8) картинка схемы — светлая, со стилями (фон белый, без чёрных заливок)');
  // экспорт всей схемы — кнопка и содержание
  ok(await page.$('.mel-tb .shbtn')!==null,'9) кнопка «📤 Экспорт схемы»');
  r=await page.evaluate(async()=>{ const d=await RC.MachEl.diagDoc(); return {h:d.items.map(i=>i.h),txt:d.items.map(i=>i.text).join('\n'),imgs:d.imgs.length}; });
  ok(r.h.some(x=>/Что показывает/.test(x))&&r.h.some(x=>/Элементы схемы \(\d+\)/.test(x))&&r.h.some(x=>/Условные обозначения/.test(x))&&r.imgs===1,'10) экспорт схемы: описание, все элементы, условные обозначения, картинка');
  await page.evaluate(()=>{ RC.Mach.openEl('ov','Q06'); }); await sleep(300);
  r=await page.evaluate(async()=>{ const E=RC.MachEl; E.setSt('ov','Q13',0); E.inv(); const d=await E.diagDoc(); return d.items.map(i=>i.h+' :: '+i.text).join('\n'); });
  ok(/Отключено \/ неисправно сейчас \(1\)[\s\S]*Q13/.test(r),'11) в экспорте схемы — что отключено (Q13)');
  // PDF собирается, картинки первыми
  r=await page.evaluate(async()=>{ const d=await RC.MachEl.elDoc('Q06'); const b=await RC.Share.build(d,'pdf'); return b.length; }); ok(r>50000,'12) PDF элемента собирается ('+Math.round(r/1024)+' КБ)');
  // мнемосхема цепи: значки, лист и напряжение
  r=await page.evaluate(async()=>{ RC.Circ.state.src='model'; RC.Circ.openDes('+PB-Q06'); await new Promise(r=>setTimeout(r,300)); document.getElementById('ci-mn').click(); await new Promise(r=>setTimeout(r,300)); const sv=document.querySelector('.ci-svg'); return {t:sv.textContent,c:sv.querySelectorAll('circle').length}; });
  ok(/=09\/2\.1 · 3×400 В AC/.test(r.t)&&/\+MV-M12L/.test(r.t)&&/катушка/.test(r.t)&&r.c>=2,'13) мнемосхема цепи: значки типов, лист и напряжение, двигатели M12L/M12R');
  ok(!errs.length,'без ошибок JS '+errs.join('|'));
  await ctx.close();
  }
  await br.close(); srv.close(); console.log(fails?'FAILS '+fails:'ALL OK'); process.exit(fails?1:0);
})();
