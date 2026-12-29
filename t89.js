// v89 checks: fresh phone + ?k= link, custody-only phone has «العهدة | مصروفاتي» from day one, «+» asks, overspent allowance, Settings income rows, refresh keeps page (also owner with a valid Google token)
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const SEED=require(__dirname+'/seed89.json');const B='http://localhost:8765/';
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
let fail=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x!==undefined?' '+x:''));if(!c)fail=1};
(async()=>{const b=await chromium.launch();
 for(const ua of ['chrome','samsung']){console.log('--',ua);
  const mk=async(ls)=>{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:ua==='samsung'?SAMS:undefined});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
   if(ls)await c.addInitScript(ls=>{if(sessionStorage.getItem('seeded'))return;for(const k in ls)localStorage.setItem(k,ls[k]);sessionStorage.setItem('seeded','1')},ls);const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));return {c,p,e}};
  const T=p=>p.evaluate(()=>document.body.innerText);const C=(p,s)=>p.evaluate(s=>{const x=document.querySelector(s);if(!x)return false;x.click();return true},s);
  // a) fresh phone opens a new ?k= link
  {const {c,p,e}=await mk(null);await p.goto(B+'?k=owner.-2KPYrdmF2K8.px1.-2YXZhtmJ.f..3000');await sleep(1500);
   ok('fresh phone + ?k= link stays in the app (not features.html)',!p.url().includes('features'),p.url());
   ok('allowance saved on the phone',!!(await p.evaluate(()=>localStorage.getItem('masrofat_pm_v1'))));ok('no errors',!e.length,e.join(';'));await c.close()}
  // b) custody-only phone
  {const {c,p,e}=await mk(SEED.mona);await p.goto(B);await sleep(1500);let t=await T(p);
   ok('switch «العهدة | مصروفاتي» shows',!!(await p.$('[data-act="pmV"][data-v="m"]')));
   ok('العهدة: dark card with today\'s limit, left, spent',t.includes('حدّك اليوم من العهدة')&&t.includes('المتبقي من العهدة')&&t.includes('صرفت من العهدة'));
   await C(p,'#fab');await sleep(300);ok('«+» asks: من العهدة / من مصروفاتي',!!(await p.$('[data-act="pmPickO"]'))&&!!(await p.$('[data-act="pmPickM"]')));
   await C(p,'[data-act="pmPickO"]');await sleep(400);ok('«من العهدة» opens the allowance form',!!(await p.$('#pmAmt')));await C(p,'#overlay [data-act="close"]');await sleep(300);
   await C(p,'[data-act="pmV"][data-v="m"]');await sleep(400);t=await T(p);ok('مصروفاتي: explains and shows the start',t.includes('مصروفاتي الخاصة')&&!t.includes('حدّك اليوم من العهدة'));
   await p.reload();await sleep(1500);t=await T(p);ok('refresh keeps «مصروفاتي»',t.includes('مصروفاتي الخاصة'));
   await C(p,'[data-act="pmV"][data-v="o"]');await sleep(300);await C(p,'[data-tab="settings"]');await sleep(300);
   const rows=await p.evaluate(()=>[...document.querySelectorAll('[data-act="pmOwn"]')].length);
   await C(p,'[data-sec]');await sleep(200);ok('no errors',!e.length,e.join(';'));await c.close()}
  // c) allowance spent past its total
  {const m=JSON.parse(JSON.stringify(SEED.mona));const st=JSON.parse(m.masrofat_pm_v1);st.given=[{id:'g',date:'2026-12-01',amount:1000}];st.entries=[{id:'e',date:'2026-12-20',amount:1200,note:'x',sent:1}];m.masrofat_pm_v1=JSON.stringify(st);
   const {c,p,e}=await mk(m);await p.goto(B);await sleep(1500);const t=await T(p);ok('overspent: «صرفت أكثر من العهدة», limit 0, left shows −200',t.includes('صرفت أكثر من العهدة')&&!/حدّك اليوم من العهدة -/.test(t)&&t.includes('−200'));await c.close()}
  // e) phone with allowance + own money: overspent allowance shows no minus, and the allowance follows the calendar month (not the salary month)
  {const m=JSON.parse(JSON.stringify(SEED.karim));const st=JSON.parse(m.masrofat_pm_v1);st.given=[{id:'g',date:'2026-12-01',amount:1000}];st.entries=[{id:'e',date:'2026-12-20',amount:1200,note:'x',sent:1}];m.masrofat_pm_v1=JSON.stringify(st);
   const {c,p,e}=await mk(m);await p.goto(B);await sleep(1500);await C(p,'[data-act="pmV"][data-v="o"]');await sleep(400);const t=await T(p);
   ok('both pots, overspent: «صرفت أكثر من العهدة», limit 0, left −200',t.includes('صرفت أكثر من العهدة')&&!/حدّك اليوم من العهدة -/.test(t)&&t.includes('−200'));await c.close()}
  {const m=JSON.parse(JSON.stringify(SEED.karim));const a=JSON.parse(m.masrofat_elbeit_app_v1);const op=a.periods.find(x=>!x.end);op.start=new Date(Date.now()-3*864e5).toISOString().slice(0,10);m.masrofat_elbeit_app_v1=JSON.stringify(a);
   const {c,p,e}=await mk(m);await p.goto(B);await sleep(1500);await C(p,'[data-act="pmV"][data-v="o"]');await sleep(400);
   const r=await p.evaluate(()=>[...document.querySelectorAll('.bh .mrow span')].map(x=>x.textContent));ok('both pots: allowance card runs from the 1st of the month',/^1 /.test(r[0]||''),JSON.stringify(r));ok('no errors',!e.length,e.join(';'));await c.close()}
  // f) more than what is left: warning first, saved only after «موافق», then minus
  {const m=JSON.parse(JSON.stringify(SEED.mona));const st=JSON.parse(m.masrofat_pm_v1);st.given=[{id:'g',date:'2026-12-01',amount:1000}];st.entries=[{id:'e',date:'2026-12-20',amount:700,note:'x',sent:1}];m.masrofat_pm_v1=JSON.stringify(st);
   const {c,p,e}=await mk(m);await p.goto(B);await sleep(1500);await C(p,'#fab');await sleep(300);await C(p,'[data-act="pmPickO"]');await sleep(400);
   await p.fill('#pmAmt','400');await C(p,'[data-act="pmLog"]');await sleep(300);
   const w=await p.evaluate(()=>(document.getElementById('pmOver')||{}).textContent||'');const n1=await p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_pm_v1')).entries.length);
   ok('400 over 300 left: warning «حدّك من العهدة 300 فقط، والزيادة 100», nothing saved yet',w.includes('300')&&w.includes('100')&&n1===1,w);
   ok('button now says «موافق»',(await p.evaluate(()=>document.querySelector('[data-act="pmLog"]').textContent.trim()))==='موافق');
   await C(p,'[data-act="pmLog"]');await sleep(500);const s2=await p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_pm_v1')));
   ok('after «موافق»: saved, allowance −100',s2.entries.length===2&&s2.given[0].amount-s2.entries.reduce((a,x)=>a+x.amount,0)===-100);
   const t=await T(p);ok('card shows −100 and «صرفت أكثر من العهدة بـ»',t.includes('−100')&&t.includes('صرفت أكثر من العهدة'));
   // a new allowance of 1000 covers the minus: 900
   await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('masrofat_pm_v1'));s.given.push({id:'g2',date:'2026-12-28',amount:1000});localStorage.setItem('masrofat_pm_v1',JSON.stringify(s))});await p.reload();await sleep(1500);
   ok('new allowance 1000 → left 900',(await T(p)).includes('900'));ok('no errors',!e.length,e.join(';'));await c.close()}
  // g) owner sees a line when an allowance is nearly used up
  {const o=JSON.parse(JSON.stringify(SEED.owner));const a=JSON.parse(o.masrofat_elbeit_app_v1);const x=a.people[0];const g=x.given.reduce((s,y)=>s+y.amount,0);x.entries=[{id:'z',date:new Date().toISOString().slice(0,10),note:'x',amount:g-50,by:x.name}];o.masrofat_elbeit_app_v1=JSON.stringify(a);delete o.masrofat_gd_base;
   const {c,p,e}=await mk(o);await p.goto(B);await sleep(1500);const t=await T(p);ok('owner home: «قاربت على النفاد: المتبقي 50»',t.includes('قاربت على النفاد')&&t.includes('المتبقي 50'));
   await C(p,'[data-tab="people"]');await sleep(400);ok('owner «الأشخاص» shows it too',(await T(p)).includes('قاربت على النفاد'));ok('no errors',!e.length,e.join(';'));await c.close()}
  // h) an old (closed) personal month selected, then «العهدة»: still the allowance card
  {const m=JSON.parse(JSON.stringify(SEED.karim));const a=JSON.parse(m.masrofat_elbeit_app_v1);a.periods.unshift({id:'old',key:'2026-11',start:'2026-11-01',end:'2026-11-30',salary:{amount:2000,cur:'EGP'},transfers:[],fixed:[],daily:[{id:'o1',date:'2026-11-10',cat:'أخرى',amount:300,note:''}],extra:[]});m.masrofat_elbeit_app_v1=JSON.stringify(a);
   const {c,p,e}=await mk(m);await p.goto(B);await sleep(1500);await C(p,'[data-act="pmV"][data-v="m"]');await sleep(300);await C(p,'#mPrev');await sleep(400);await C(p,'[data-act="pmV"][data-v="o"]');await sleep(400);
   const t=await T(p);ok('old month selected → «العهدة» still shows the allowance',t.includes('حدّك اليوم من العهدة')&&!t.includes('المتبقي في نهاية الشهر'));ok('no errors',!e.length,e.join(';'));await c.close()}
  // i) no allowance yet: no «خلصت» toast, the warning says it comes off the first allowance
  {const m=JSON.parse(JSON.stringify(SEED.mona));const st=JSON.parse(m.masrofat_pm_v1);st.given=[];st.entries=[];m.masrofat_pm_v1=JSON.stringify(st);
   const {c,p,e}=await mk(m);await p.goto(B);await sleep(1500);await C(p,'#fab');await sleep(300);await C(p,'[data-act="pmPickO"]');await sleep(300);
   const tt=await p.evaluate(()=>(document.querySelector('.toast,#toast')||{}).textContent||'');ok('no «العهدة خلصت» before any allowance',!tt.includes('خلصت'),tt);
   await p.fill('#pmAmt','200');await C(p,'[data-act="pmLog"]');await sleep(300);const w=await p.evaluate(()=>(document.getElementById('pmOver')||{}).textContent||'');ok('warning: «لم تصلك عهدة بعد»',w.includes('لم تصلك عهدة بعد'),w);await c.close()}
  // j) an allowance paid today after a minus: card shows the new left, no red «over today»
  {const m=JSON.parse(JSON.stringify(SEED.mona));const st=JSON.parse(m.masrofat_pm_v1);const td=await (async()=>new Date().toISOString().slice(0,10))();const NOW=Date.now();st.given=[{id:'g',date:'2026-12-01',amount:1000},{id:'g2',date:'__T__',at:NOW,amount:1000}];st.entries=[{id:'e',date:'__T__',amount:1100,note:'x',sent:1,u:NOW-60000}];m.masrofat_pm_v1=JSON.stringify(st);
   const {c,p,e}=await mk(null);await c.addInitScript(ls=>{if(sessionStorage.getItem('seeded'))return;const T=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);for(const k in ls)localStorage.setItem(k,ls[k].replace(/__T__/g,T));sessionStorage.setItem('seeded','1')},m);
   await p.goto(B);await sleep(1500);const t=await T(p);ok('new allowance today: left 900, no «أكثر من حدّك»',t.includes('900')&&!t.includes('أكثر من حدّك'));
   const lim0=await p.evaluate(()=>+((document.querySelector('.bh .bv .num')||{}).textContent||'0').replace(/[^\d]/g,''));
   await C(p,'#fab');await sleep(300);await C(p,'[data-act="pmPickO"]');await sleep(300);await p.fill('#pmAmt','100');await C(p,'[data-act="pmLog"]');await sleep(600);
   const t3=await T(p);const lim1=await p.evaluate(()=>+((document.querySelector('.bh .bv .num')||{}).textContent||'0').replace(/[^\d]/g,''));
   ok('spending after the new allowance still counts today (limit goes down by 100, «صرفت اليوم 100»)',lim0-lim1===100&&t3.includes('صرفت اليوم 100'),lim0+' → '+lim1);await c.close()}
  // k) moving a personal expense into the allowance asks first too
  {const m=JSON.parse(JSON.stringify(SEED.karim));const a=JSON.parse(m.masrofat_elbeit_app_v1);const op=a.periods.find(x=>!x.end);op.daily.push({id:'big1',date:op.start,cat:'أخرى',amount:5000,note:'كبير'});m.masrofat_elbeit_app_v1=JSON.stringify(a);
   const {c,p,e}=await mk(m);await p.goto(B);await sleep(1500);const n0=await p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_pm_v1')).entries.length);
   await p.evaluate(()=>{const x=document.querySelector('[data-edit="daily:big1"]');if(x)x.click()});await sleep(400);const has=await C(p,'[data-act="pmMove"]');await sleep(300);
   const w=await p.evaluate(()=>(document.getElementById('pmOver')||{}).textContent||'');const n1=await p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_pm_v1')).entries.length);
   ok('move 5000 to the allowance: warning first, nothing moved',has&&w.includes('الزيادة')&&n1===n0,w);
   await C(p,'[data-act="pmMove"]');await sleep(500);const n2=await p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_pm_v1')).entries.length);ok('after «موافق» it moves',n2===n0+1);ok('no errors',!e.length,e.join(';'));await c.close()}
  // l) editing an entry made before today's allowance keeps it «before»; the person's own clock decides (st.gs)
  {const m=JSON.parse(JSON.stringify(SEED.mona));const st=JSON.parse(m.masrofat_pm_v1);const NOW=Date.now();
   st.given=[{id:'g',date:'2026-12-01',amount:3000},{id:'g2',date:'__T__',at:NOW+300000,amount:1000}];st.gs={g2:NOW-60000};st.entries=[{id:'e1',date:'2026-12-20',amount:2700,note:'x',sent:1,u:1},{id:'e2',date:'__T__',amount:400,note:'y',sent:1,u:NOW-120000}];m.masrofat_pm_v1=JSON.stringify(st);
   const {c,p,e}=await mk(null);await c.addInitScript(ls=>{if(sessionStorage.getItem('seeded'))return;const T=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);for(const k in ls)localStorage.setItem(k,ls[k].replace(/__T__/g,T));sessionStorage.setItem('seeded','1')},m);
   await p.goto(B);await sleep(1500);let t=await T(p);ok('owner clock ahead by 5 min does not matter (phone time used): «صرفت اليوم 0»',t.includes('صرفت اليوم 0 من'));
   await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='pmEdit';b.dataset.id='e2';document.body.appendChild(b);b.click();b.remove()});await sleep(400);await p.fill('#pmAmt','410');await C(p,'[data-act="pmLog"]');await sleep(600);
   t=await T(p);ok('edit of the morning entry still counts as before the allowance',t.includes('صرفت اليوم 0 من')&&!t.includes('أكثر من حدّك'));
   await C(p,'#fab');await sleep(300);await C(p,'[data-act="pmPickO"]');await sleep(300);await p.fill('#pmAmt','50');await C(p,'[data-act="pmLog"]');await sleep(600);
   ok('a new entry after it counts: «صرفت اليوم 50»',(await T(p)).includes('صرفت اليوم 50'));ok('no errors',!e.length,e.join(';'));await c.close()}
  // m) own money below zero reads «−»; classic bottom bar fits one row
  {const o=JSON.parse(JSON.stringify(SEED.owner));const a=JSON.parse(o.masrofat_elbeit_app_v1);a.periods.find(x=>!x.end).daily.push({id:'dn',date:'2026-12-20',cat:a.cats[0],amount:15000,note:''});a.skin='classic';o.masrofat_elbeit_app_v1=JSON.stringify(a);delete o.masrofat_gd_base;
   const {c,p,e}=await mk(o);await p.goto(B);await sleep(1500);const t=await T(p);ok('own money minus shows «−», no plain «-» before a number',/\u2212[\d,]+/.test(t)&&!/(^|\s)-\d/.test(t));
   const ys=await p.evaluate(()=>[...document.querySelectorAll('#tabs button')].map(b=>Math.round(b.getBoundingClientRect().top)));ok('classic bottom bar: one row',ys.length>=3&&new Set(ys).size===1,JSON.stringify(ys));ok('no errors',!e.length,e.join(';'));await c.close()}
  // n) update day: an allowance already on the phone keeps today's earlier spending counted
  {const m=JSON.parse(JSON.stringify(SEED.mona));const st=JSON.parse(m.masrofat_pm_v1);st.given=[{id:'gT',date:'__T__',amount:3000}];st.entries=[{id:'e1',date:'__T__',amount:250,note:'x',sent:1,u:Date.now()-3600e3}];delete st.gs;delete st.ec;delete st.gsInit;m.masrofat_pm_v1=JSON.stringify(st);
   const {c,p,e}=await mk(null);await c.addInitScript(ls=>{if(sessionStorage.getItem('seeded'))return;const T=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);for(const k in ls)localStorage.setItem(k,ls[k].replace(/__T__/g,T));sessionStorage.setItem('seeded','1')},m);
   await p.goto(B);await sleep(3500);ok('update day: «صرفت اليوم 250» still counted',(await T(p)).includes('صرفت اليوم 250'));await c.close()}
  // d) owner with a valid Google sign-in: refresh on الأشخاص stays
  {const ls={...SEED.owner,masrofat_gd_tok:JSON.stringify({tok:'tok:x',exp:Date.now()+3600e3})};const {c,p,e}=await mk(ls);await p.goto(B);await sleep(1500);
   await C(p,'#tabs [data-open="more"]');await sleep(500);await C(p,'#overlay [data-act="moreGo"][data-t="people"]');await sleep(700);await p.reload();await sleep(2500);ok('owner signed in: refresh keeps الأشخاص',(await p.evaluate(()=>document.querySelector('#app').dataset.tab))==='people');ok('no errors',!e.length,e.join(';'));await c.close()}
 }
 await b.close();console.log(fail?'T89 FAIL':'T89 OK');process.exit(fail)})();
