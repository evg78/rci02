// Связь датчиков/кнопок (перечни элементов) с сообщениями терминала (ErrorMessage XML) — по совпадению названий (условно)
global.window=global;global.RC={};
require('/tmp/proj/www/js/data/sig_data.js');require('/tmp/proj/www/js/data/vdw_msgs.js');
const V=window.Sim.VDWMSG, fs=require('fs');
const SYN=[[/\bl\.\s?h\.?/g,'left '],[/\br\.\s?h\.?/g,'right '],[/\bspiked\b/g,'spike'],[/\brollers?\b/g,'roll'],[/\bselvages?\b/g,'selvedge'],[/\bcupboard\b/g,'cabinet'],[/\blight ?switch(es)?\b/g,'lightbarrier'],[/\blight ?barriers?\b/g,'lightbarrier'],[/\bpull ?cables?\b/g,'pullcable'],[/\bpull ?rope\b/g,'pullcable'],[/\be-?stop\b/g,'emergency'],[/\bemergency stop\b/g,'emergency'],[/\btake-?up\b/g,'takeup'],[/\bpick ?finding\b/g,'pickfinding'],[/\bpile ?knife\b/g,'pileknife'],[/\bheald ?frames?\b/g,'frames'],[/\bjacquard\b/g,'jacquard'],[/\boil\b/g,'oil'],[/\blubrication\b/g,'lubrication'],[/\bweftmodule/g,'weft module'],[/\bthermal\b/g,'thermal'],[/\btemp\.?\b/g,'temperature'],[/\bpress\.\b/g,'pressure']];
const STOP=new Set('the of and for on in at to a an by with is are be or not no machine switch detection sensor device signal input output enable foreseen spare reserve check circuit error fault motor contact contactor relay valve button lamp unit drive module board'.split(' '));
const ACT=new Set('depress press pressed active activat activated open interrupt interrupted start started key on off'.split(' '));
const MOD=new Set('left right top bottom middle front rear back upper lower 1 2 3 4 5 6 l r'.split(' '));
function norm(s){s=' '+String(s||'').toLowerCase().replace(/[“”"'()]/g,' ')+' ';SYN.forEach(([a,b])=>{s=s.replace(a,b)});return s.replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(Boolean).map(w=>w.length>4?w.replace(/(ing|ed|es|s)$/,''):w);}
const msgs=V.r.map(r=>({n:r[0],ru:V.s[r[1]],en:V.s[r[2]],t:norm(V.s[r[2]])}));
const df={};msgs.forEach(m=>new Set(m.t).forEach(w=>df[w]=(df[w]||0)+1));
const idf=w=>Math.log(1+msgs.length/((df[w]||0)+1));
function content(t){return [...new Set(t)].filter(w=>!STOP.has(w)&&!ACT.has(w)&&w.length>1);}
function stateOf(en){ if(/SHORT CIRCUIT|\bSHORT\b/.test(en))return [3]; if(/OPEN CIRCUIT|BROKEN WIRE|WIRE BREAK/.test(en))return [2]; if(/ERROR|FAULT|DEFECT|FAIL|OVERLOAD|TIMEOUT|NOT OK|NO SIGNAL|COMMUNICATION|CHECK/.test(en))return [2,3]; if(/PRESSED|DEPRESSED|ACTIVE|ACTIVATED|INTERRUPTED|\bOPEN\b|STOP|LIMIT|BREAK|EMPTY|FULL|LOW|HIGH|TOO|THERMAL|PTC|OVERHEAT|TEMPERATURE|LEVEL|PRESSURE|FLOW|NOT READY|BLOCKED/.test(en))return [1,2,3]; return [1,2,3]; }
const OUT={m:{},msg:{}};
for(const m of Object.keys(RC.SIGD)){
  const D=RC.SIGD[m],txt={};
  const add=(dv,s)=>{if(!s)return;(txt[dv]=txt[dv]||new Set()).add(s)};
  Object.keys(D.N||{}).forEach(dv=>{const p=String(D.N[dv]).split(' · ');const f=(p[0]||'').trim();add(dv,f&&f!=='='?f:(p[1]||''));});
  const devsOf=(ref,desc)=>{if(desc&&/^(spare|reserve)\b/i.test(desc))return[];if(desc&&D.R2&&D.R2[ref+'|'+desc])return D.R2[ref+'|'+desc];return D.R[ref]||[];};
  D.U.forEach(u=>{(u.g||[]).forEach(g=>g[2].forEach(r=>{const ds=devsOf(r[1],r[2]);if(ds.length===1)add(ds[0],r[2]);}));(u.o||[]).forEach(p=>{const ds=devsOf(p[1],p[2]);if(ds.length===1)add(ds[0],p[2]);});});
  const res={};
  Object.keys(txt).forEach(dv=>{
    if(!/-(S|B|F|Q|K|M|Y|H)\d/.test(dv))return;
    const dt=[];txt[dv].forEach(s=>dt.push(...norm(s)));const dc=content(dt);if(!dc.length)return;
    const core=dc.filter(w=>!MOD.has(w));if(!core.length)return;
    const cand=[];
    msgs.forEach(M=>{const mc=content(M.t);if(!mc.length)return;const sh=mc.filter(w=>dc.includes(w));const shCore=sh.filter(w=>!MOD.has(w));if(!shCore.length)return;
      const wsum=a=>a.reduce((s,w)=>s+idf(w)*(MOD.has(w)?0.4:1),0);
      const cm=wsum(sh)/wsum(mc), cd=wsum(shCore)/wsum(core);
      // модификаторы сообщения (лево/право…) не должны противоречить устройству
      const mm=mc.filter(w=>MOD.has(w)), dm=dc.filter(w=>MOD.has(w)); if(mm.some(w=>!dm.includes(w))&&dm.length) return;
      const sc=cm*0.6+cd*0.4+0.04*mm.filter(w=>dm.includes(w)).length; if(cm>=0.6&&(cd>=0.34||(cm>=0.99&&cd>=0.15))&&sc>=0.5) cand.push([M.n,+sc.toFixed(2),stateOf(M.en)]);
    });
    cand.sort((a,b)=>b[1]-a[1]);const top=cand.slice(0,3);
    if(top.length){res[dv]=top;top.forEach(c=>{const M=msgs.find(x=>x.n===c[0]);OUT.msg[c[0]]=[M.ru,M.en];});}
  });
  OUT.m[m]=res;console.error(m,'devices with messages:',Object.keys(res).length);
}
fs.writeFileSync('/tmp/claude-0/msg/out.json',JSON.stringify(OUT));
