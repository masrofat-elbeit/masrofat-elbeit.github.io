// v94: phone in Egypt with the app in dollars (friend's case) is asked «بتصرف بإيه يوميًا؟»; «بالجنيه» keeps all entries, salary becomes $ not converted in «المحافظ» with a working conversion; «بالدولار» hides the question for good; a pounds user and a non-Egypt dollar user are not asked
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');
const B='http://localhost:'+(process.env.PORT||8765)+'/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)bad++};
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
function data(cur){const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);a.cur=cur;a.rateAuto=false;a.rates={USD:50};a.rate=50;a.people=[];a.wallets=(a.wallets||[]).filter(x=>!x.cur);const d=a.periods[0];d.salary={amount:1406,cur:'EGP'};d.transfers=[];d.fixed=[];d.daily=[{id:'d1',date:d.start,cat:a.cats[0],amount:200,note:'x'}];a.periods=[d];return a}
async function mk(b,a,ua,w,tz){const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a),masrofat_look48:'1',masrofat_skin:'beit',masrofat_store:'local'};delete s.masrofat_gd;delete s.masrofat_gd_tok;
 const c=await b.newContext({viewport:{width:w,height:800},isMobile:true,hasTouch:true,timezoneId:tz,locale:'ar-EG',...(ua?{userAgent:ua}:{})});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.clock.setSystemTime(new Date('2026-12-29T10:00:00+02:00'));await p.goto(B);await sleep(1500);return {c,p}}
const txt=p=>p.evaluate(()=>document.querySelector('#view').innerText);const st=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')));
(async()=>{const b=await chromium.launch();
for(const [nm,ua,w] of [['chrome',null,390],['samsung',SAMS,360]]){
 {const {c,p}=await mk(b,data('USD'),ua,w,'Africa/Cairo');
  ok(nm+': dollar app in Egypt: Home asks «بتصرف بإيه يوميًا؟»',(await txt(p)).includes('بتصرف بإيه يوميًا'));
  await p.click('#tabs [data-tab="wallets"]');await sleep(600);ok(nm+': also asked in «المحافظ»',(await txt(p)).includes('بتصرف بإيه يوميًا'));
  await p.click('[data-act="curToEGP"]');await sleep(800);const a=await st(p);let t=await txt(p);
  ok(nm+': «بالجنيه» → app in pounds, salary $1,406, expense kept',a.cur==='EGP'&&a.periods[0].salary.cur==='USD'&&a.periods[0].salary.amount===1406&&a.periods[0].daily.length===1,JSON.stringify({cur:a.cur,sal:a.periods[0].salary}));
  ok(nm+': question gone; «المحافظ» shows $1,406 not converted',!t.includes('بتصرف بإيه يوميًا')&&t.includes('1,406')&&t.includes('$'),t.slice(0,200).replace(/\s+/g,' '));
  const cv=await p.$('#view [data-open="conv"], #view [data-act="conv"], #view [data-open*="onv"]');ok(nm+': conversion button there',!!cv);
  await p.click('#tabs [data-tab="home"]');await sleep(700);t=await txt(p);ok(nm+': no red «المال لا يكفي» while nothing is converted',!t.includes('المال لا يكفي'));ok(nm+': Home says the salary is not converted and offers to convert',t.includes('لم يُحوَّل للجنيه بعد')&&!!(await p.$('#view [data-open="conv"]')));
  await p.click('#view [data-open="conv"]');await sleep(700);await p.fill('#cvUsd','500');await p.fill('#cvRate','50');await sleep(300);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('#overlay button')].find(x=>/سجّل|تحويل/.test(x.innerText)&&!/×/.test(x.innerText)&&x.dataset.act!=='cvAll');b&&b.click()});await sleep(900);t=await txt(p);
  ok(nm+': after converting $500 at 50 Home shows (25,000−200)/3 = 8,267 a day and no nudge',(await st(p)).periods[0].transfers.length===1&&/8,267/.test(t)&&!t.includes('لم يُحوَّل للجنيه بعد'),t.slice(0,160).replace(/\s+/g,' '));
  await p.reload();await sleep(1200);ok(nm+': after reload not asked again',!(await txt(p)).includes('بتصرف بإيه يوميًا'));
  ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 {const {c,p}=await mk(b,data('USD'),ua,w,'Africa/Cairo');await p.click('[data-act="curKeep"]');await sleep(600);const a=await st(p);await p.reload();await sleep(1200);
  ok(nm+': «بالدولار» keeps dollars and is not asked again',a.cur==='USD'&&!(await txt(p)).includes('بتصرف بإيه يوميًا'));ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 {const a=data('USD');const d=a.periods[0];const nov={...JSON.parse(JSON.stringify(d)),id:'pn',key:'2026-11',start:'2026-11-26',end:'2026-11-30',usdLink:1,daily:[{id:'n1',date:'2026-11-27',cat:a.cats[0],amount:300,note:''}]};d.start='2026-12-01';d.usdLink=1;a.periods=[nov,d];
  const {c,p}=await mk(b,a,ua,w,'Africa/Cairo');await p.click('[data-act="curToEGP"]');await sleep(800);const s2=await st(p);await p.click('#tabs [data-tab="wallets"]');await sleep(600);const t=await txt(p);
  ok(nm+': two months: only the open month becomes $, no double salary',s2.periods.find(x=>x.id==='pn').salary.cur==='EGP'&&s2.periods.find(x=>x.id!=='pn').salary.cur==='USD'&&!t.includes('2,812'),JSON.stringify(s2.periods.map(x=>x.salary.cur)));ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 {const {c,p}=await mk(b,data('USD'),ua,w,'Africa/Cairo');await p.click('#tabs [data-tab="settings"]');await sleep(700);await p.getByText('العملة والدخل').first().click();await sleep(700);await p.click('#overlay [data-sec="cur"]');await sleep(700);await p.selectOption('#curSel','EGP');await sleep(700);const s3=await st(p);
  ok(nm+': changing currency in Settings also keeps the salary in $',s3.cur==='EGP'&&s3.periods[0].salary.cur==='USD'&&s3.rateAuto===true,JSON.stringify(s3.periods[0].salary));ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 {const {c,p}=await mk(b,data('EGP'),ua,w,'Africa/Cairo');ok(nm+': pounds user not asked',!(await txt(p)).includes('بتصرف بإيه يوميًا'));await c.close()}
 {const {c,p}=await mk(b,data('USD'),ua,w,'America/New_York');ok(nm+': dollar user outside Egypt not asked',!(await txt(p)).includes('بتصرف بإيه يوميًا'));await c.close()}}
await b.close();console.log(bad?'T94Q FAIL':'T94Q OK');process.exit(bad?1:0)})();
