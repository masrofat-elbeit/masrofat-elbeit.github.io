// v95: bottom bar. Default short bar in every look (classic too); «الأشخاص» never in the bar unless chosen (reachable from «المزيد»); «متقدم» opens on its options; the user ticks the bar pages (max 5 + «الرئيسية»); «المزيد» lists exactly the rest; one row; «رجّع الشريط الافتراضي»; an old «full» choice is kept
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');
const B='http://localhost:'+(process.env.PORT||8765)+'/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)bad++};
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
const ev=(p,f,a)=>p.evaluate(f,a);const btn=(p,k,v)=>p.evaluate(([k,v])=>{const b=document.createElement('button');b.dataset[k]=v;document.body.appendChild(b);b.click();b.remove()},[k,v]);
async function mk(b,ua,w,skin,mod){const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);delete a.nav;delete a.bar;a.skin=skin;mod&&mod(a);const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a),masrofat_skin:skin};delete s.masrofat_gd;delete s.masrofat_gd_tok;
 const c=await b.newContext({viewport:{width:w,height:780},isMobile:true,hasTouch:true,...(ua?{userAgent:ua}:{})});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(B);await sleep(1500);return {c,p}}
const bar=p=>ev(p,()=>{const t=[...document.querySelectorAll('#tabs > *')].filter(e=>e.offsetParent);return {keys:t.map(e=>e.dataset.tab||(e.dataset.open==='more'?'more':'+')),rows:new Set(t.map(e=>Math.round(e.getBoundingClientRect().top/10))).size}});
(async()=>{const b=await chromium.launch();
for(const [nm,ua,w] of [['chrome',null,390],['samsung',SAMS,360]]){
 {const {c,p}=await mk(b,ua,w,'classic',a=>{a.people=[];a.dist='me'});const r=await bar(p);ok(nm+': classic, never changed → short bar',r.keys.join()==='home,daily,wallets,more'&&r.rows===1,JSON.stringify(r));ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 {const {c,p}=await mk(b,ua,w,'classic',a=>{a.nav='full'});const r=await bar(p);ok(nm+': a phone that chose «كل الصفحات» keeps a full bar in one row',r.keys.includes('reports')&&r.keys.includes('settings')&&r.rows===1,JSON.stringify(r));await c.close()}
 {const {c,p}=await mk(b,ua,w,'beit');let r=await bar(p);
  ok(nm+': owner with people, «البيت»: no «الأشخاص» in the bar, one row',!r.keys.includes('people')&&r.rows===1&&r.keys.includes('more'),JSON.stringify(r));
  await p.click('#tabs [data-open="more"]');await sleep(600);let m=await ev(p,()=>[...document.querySelectorAll('#overlay [data-act="moreGo"]')].map(e=>e.dataset.t));
  ok(nm+': «المزيد» lists exactly the pages not in the bar, «الأشخاص» included',m.includes('people')&&!m.some(k=>r.keys.includes(k)),m.join());
  await p.click('#overlay [data-act="moreGo"][data-t="people"]');await sleep(700);ok(nm+': «الأشخاص» opens from «المزيد»',await ev(p,()=>document.querySelector('#app').dataset.tab==='people'));
  await btn(p,'open','look');await sleep(700);ok(nm+': page 1 is the look, with «اعتماد والتالي»',!!(await p.$('[data-act="lookDone"]'))&&!(await p.$('#bar-daily')));
  await p.click('[data-act="lookDone"]');await sleep(900);
  ok(nm+': «اعتماد» opens page 2 (Home and bottom bar) at its top',!!(await p.$('#bar-daily'))&&await ev(p,()=>document.querySelector('.sheet>div').scrollTop===0));
  ok(nm+': page picker shown with «الأشخاص»',!!(await p.$('#bar-people'))&&!!(await p.$('#bar-daily')));
  await ev(p,()=>document.getElementById('bar-people').scrollIntoView({block:'center'}));await sleep(300);const st0=await ev(p,()=>document.querySelector('.sheet>div').scrollTop);
  await ev(p,()=>document.getElementById('bar-people').click());await sleep(500);ok(nm+': ticking keeps the sheet open where it was',!!(await p.$('#bar-people'))&&Math.abs(await ev(p,()=>document.querySelector('.sheet>div').scrollTop)-st0)<30,String(st0));r=await bar(p);ok(nm+': ticking «الأشخاص» puts it in the bar',r.keys.includes('people')&&r.rows===1,JSON.stringify(r));
  for(const k of ['daily','fixed','money','reports'])await ev(p,k=>{const e=document.getElementById('bar-'+k);if(e&&!e.checked)e.click()},k);await sleep(400);
  const nOn=await ev(p,()=>[...document.querySelectorAll('[data-bar]')].filter(e=>e.checked).length);ok(nm+': no more than 5 pages can be ticked',nOn<=5,String(nOn));
  r=await bar(p);ok(nm+': bar stays one row with 5 pages',r.rows===1,JSON.stringify(r));
  await p.click('[data-bardef]');await sleep(600);r=await bar(p);ok(nm+': «رجّع الشريط الافتراضي» brings the default back',!r.keys.includes('people')&&r.keys.includes('wallets'),JSON.stringify(r));
  await p.reload();await sleep(1200);r=await bar(p);ok(nm+': default kept after reload',!r.keys.includes('people'),JSON.stringify(r));
  await btn(p,'open','look');await sleep(600);await p.click('[data-act="lookDone"]');await sleep(600);await p.click('[data-act="lookFin"]');await sleep(500);ok(nm+': «تم» closes and saves',!(await p.$('.sheet>div')));
  await btn(p,'tab','home');await sleep(700);await p.click('#view [data-open="look"][data-pg="2"]').catch(()=>{});await sleep(700);ok(nm+': Home «✎ تخصيص» opens page 2 directly',!!(await p.$('#bar-daily')));
  ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}}
await b.close();console.log(bad?'T95N FAIL':'T95N OK');process.exit(bad?1:0)})();
