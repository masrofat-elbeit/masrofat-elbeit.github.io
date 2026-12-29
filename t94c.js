// v94: picking «dollar» as the spending currency in Egypt warns; a phone already set to dollars can be fixed: currency → pound, then salary currency → dollar, and the salary shows as not converted
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');
const B='http://localhost:'+(process.env.PORT||8765)+'/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)bad++};
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
async function mk(b,s,ua,w){const c=await b.newContext({viewport:{width:w,height:800},isMobile:true,hasTouch:true,timezoneId:'Africa/Cairo',locale:'ar-EG',...(ua?{userAgent:ua}:{})});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.clock.setSystemTime(new Date('2026-12-29T10:00:00+02:00'));return {c,p}}
(async()=>{const b=await chromium.launch();
for(const [nm,ua,w] of [['chrome',null,390],['samsung',SAMS,360]]){
 // A) new phone in Egypt: choosing dollar as the spending currency shows the warning
 {const {c,p}=await mk(b,{masrofat_look48:'1',masrofat_skin:'beit',masrofat_store:'local'},ua,w);await p.goto(B);await sleep(1500);
  let t=await p.evaluate(()=>document.body.innerText);ok(nm+': start screen asks for «العملة التي تصرف بها يوميًا»',t.includes('العملة التي تصرف بها يوميًا'));
  await p.selectOption('#curSel','USD').catch(e=>ok('select USD',false,e.message.slice(0,80)));await sleep(700);t=await p.evaluate(()=>document.body.innerText);
  ok(nm+': picking dollar warns «إذا كان راتبك بالدولار وتصرف بالجنيه…»',t.includes('وتصرف بالجنيه'));ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 // B) the friend's phone: app in dollars, salary 1,406 saved as the app's own currency
 {const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);a.cur='USD';a.rateAuto=false;a.rates={USD:54};a.rate=54;a.people=[];a.wallets=a.wallets.filter(x=>!x.cur);const d=a.periods[0];d.salary={amount:1406,cur:'EGP'};d.transfers=[];d.daily=[];d.fixed=[];a.periods=[d];
  const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a),masrofat_look48:'1',masrofat_skin:'beit'};delete s.masrofat_gd;delete s.masrofat_gd_tok;s.masrofat_store='local';
  const {c,p}=await mk(b,s,ua,w);await p.goto(B);await sleep(1500);
  await p.click('#tabs [data-tab="settings"]');await sleep(800);console.log('   settings rows:',await p.$$eval('[data-sec]',x=>x.map(e=>e.dataset.sec+':'+(e.offsetParent?'v':'h')).join(',')));
  await p.getByText('العملة والدخل').first().click();await sleep(700);await p.click('#overlay [data-sec="cur"]').catch(()=>p.getByText('العملة ونوع الدخل').first().click());await sleep(700);const has=await p.$('#curSel');
  let t=await p.evaluate(()=>document.body.innerText);ok(nm+': on the dollar phone the warning shows where the currency is picked',t.includes('وتصرف بالجنيه'),String(!!has));
  await p.selectOption('#curSel','EGP');await sleep(700);{const tt=await p.evaluate(()=>document.body.innerText),ra=await p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')).rateAuto);ok(nm+': after picking جنيه the warning goes at once and the dollar rate is automatic again',!tt.includes('وتصرف بالجنيه')&&ra===true,String(ra))}await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='closeSheet';document.body.appendChild(b);b.click();b.remove()});await sleep(500);
  await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='goMoney';document.body.appendChild(b);b.click();b.remove()});await sleep(700);
  await p.click('#salCurChips [data-pick="USD"]').catch(e=>ok('salary currency chip',false,e.message.slice(0,80)));await sleep(500);
  const sv=await p.$('[data-act="saveSalary"]');if(sv){await sv.click();await sleep(600)}
  const st=await p.evaluate(()=>{const a=JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1'));return {cur:a.cur,sal:a.periods[0].salary}});
  await p.click('[data-tab="wallets"]');await sleep(600);t=await p.evaluate(()=>document.body.innerText);
  ok(nm+': after the fix: pounds app, salary $1,406 not converted in «المحافظ»',st.cur==='EGP'&&st.sal.cur==='USD'&&t.includes('1,406')&&/\$/.test(t),JSON.stringify(st));ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}}
await b.close();console.log(bad?'T94C FAIL':'T94C OK');process.exit(bad?1:0)})();
