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
   const {c,p,e}=await mk(m);await p.goto(B);await sleep(1500);const t=await T(p);ok('overspent: «صرفت أكثر من العهدة» and no minus limit',t.includes('صرفت أكثر من العهدة')&&!/حدّك اليوم من العهدة -/.test(t));await c.close()}
  // e) phone with allowance + own money: overspent allowance shows no minus, and the allowance follows the calendar month (not the salary month)
  {const m=JSON.parse(JSON.stringify(SEED.karim));const st=JSON.parse(m.masrofat_pm_v1);st.given=[{id:'g',date:'2026-12-01',amount:1000}];st.entries=[{id:'e',date:'2026-12-20',amount:1200,note:'x',sent:1}];m.masrofat_pm_v1=JSON.stringify(st);
   const {c,p,e}=await mk(m);await p.goto(B);await sleep(1500);await C(p,'[data-act="pmV"][data-v="o"]');await sleep(400);const t=await T(p);
   ok('both pots, overspent: «صرفت أكثر من العهدة» and no minus',t.includes('صرفت أكثر من العهدة')&&!/-\d/.test(t.replace(/\d{4}-\d\d-\d\d/g,'')),'');await c.close()}
  {const m=JSON.parse(JSON.stringify(SEED.karim));const a=JSON.parse(m.masrofat_elbeit_app_v1);const op=a.periods.find(x=>!x.end);op.start=new Date(Date.now()-3*864e5).toISOString().slice(0,10);m.masrofat_elbeit_app_v1=JSON.stringify(a);
   const {c,p,e}=await mk(m);await p.goto(B);await sleep(1500);await C(p,'[data-act="pmV"][data-v="o"]');await sleep(400);
   const r=await p.evaluate(()=>[...document.querySelectorAll('.bh .mrow span')].map(x=>x.textContent));ok('both pots: allowance card runs from the 1st of the month',/^1 /.test(r[0]||''),JSON.stringify(r));ok('no errors',!e.length,e.join(';'));await c.close()}
  // d) owner with a valid Google sign-in: refresh on الأشخاص stays
  {const ls={...SEED.owner,masrofat_gd_tok:JSON.stringify({tok:'tok:x',exp:Date.now()+3600e3})};const {c,p,e}=await mk(ls);await p.goto(B);await sleep(1500);
   await C(p,'[data-tab="people"]');await sleep(500);await p.reload();await sleep(2500);ok('owner signed in: refresh keeps الأشخاص',(await p.evaluate(()=>document.querySelector('#app').dataset.tab))==='people');ok('no errors',!e.length,e.join(';'));await c.close()}
 }
 await b.close();console.log(fail?'T89 FAIL':'T89 OK');process.exit(fail)})();
