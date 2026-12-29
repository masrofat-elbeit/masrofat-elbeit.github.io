// v91: dollars of the salary that were never converted move to the next month and are added to the new salary
const {chromium}=require('playwright');const F=require(__dirname+'/e2e/fake.js');const SEED=require(__dirname+'/seed89.json');
const B='http://localhost:'+(process.env.PORT||8765)+'/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)bad++};
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
function seed(open){const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);a.rate=54;a.rates={USD:54};a.rateAuto=false;
  const nov={id:'pnov',key:'2026-11',start:'2026-11-01',end:'2026-11-30',salary:{amount:1000,cur:'USD'},transfers:[{id:'t1',date:'2026-11-01',usd:500,rate:50}],fixed:[],daily:[]};
  const dec=a.periods[0];dec.salary={amount:1406,cur:'USD'};dec.transfers=[];dec.start='2026-12-01';
  a.periods=open?[nov,dec]:[nov];if(!open){nov.end=null}delete a.usdMig;
  const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a)};delete s.masrofat_gd;delete s.masrofat_gd_tok;delete s.masrofat_gd_base;s.masrofat_store='local';return s}
async function mk(b,s,ua){const c=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true,timezoneId:'Africa/Cairo',...(ua?{userAgent:ua}:{})});
 await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(location.protocol!=='http:'||localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.clock.setSystemTime(new Date('2026-12-29T10:00:00+02:00'));return {c,p}}
const S=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')));
(async()=>{const b=await chromium.launch();
for(const [nm,ua] of [['chrome',null],['samsung',SAMS]]){console.log('--',nm);
 // A) an existing phone: November left $500 unconverted; December (open) gets it once
 {const {c,p}=await mk(b,seed(true),ua);await p.goto(B);await sleep(2000);await p.click('[data-tab="wallets"]');await sleep(600);
  const t=await p.evaluate(()=>document.body.innerText);ok('existing data: last month\'s $500 added to this month: $1,906 not converted',t.includes('1,906'),(t.match(/\$[\d,]+/g)||[]).join(' '));
  await p.reload();await sleep(1800);await p.click('[data-tab="wallets"]');await sleep(500);ok('added once only (still $1,906 after refresh)',(await p.evaluate(()=>document.body.innerText)).includes('1,906'));
  const a=await S(p);ok('open month linked once (usdLink), nothing stored as a number',a.periods.find(x=>!x.end).usdLink===1&&!('usdCarry' in a.periods.find(x=>!x.end)));ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 // B) starting a new month: unconverted dollars are shown and added to the new salary
 {const {c,p}=await mk(b,seed(false),ua);await p.goto(B);await sleep(2000);
  await p.evaluate(()=>{const b=document.createElement('button');b.dataset.open='newPeriod';document.body.appendChild(b);b.click();b.remove()});await sleep(700);
  await p.fill('#nAmt','1406');await p.dispatchEvent('#nAmt','input');await sleep(300);const box=await p.evaluate(()=>(document.getElementById('nConvOut')||{}).innerText||'');
  ok('new month sheet: «ومعك من الشهر الماضي $500 … الإجمالي $1,906»',box.includes('500')&&box.includes('1,906'),box.replace(/\s+/g,' ').slice(0,160));
  ok('savings wallet choice hidden while savings is 0',!(await p.isVisible('#nWf'))||!(await p.$('#nWf')));
  await p.click('[data-act="savePeriod"]');await sleep(800);const a=await S(p);const np=a.periods.find(x=>!x.end);
  ok('new month is linked (usdLink)',np&&np.usdLink===1,JSON.stringify(np&&{l:np.usdLink,s:np.salary}));
  await p.click('[data-tab="wallets"]');await sleep(500);ok('wallets: $1,906 not converted',(await p.evaluate(()=>document.body.innerText)).includes('1,906'));
  ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 // C) live: lowering last month's salary or deleting a conversion there changes this month's total at once
 {const {c,p}=await mk(b,seed(true),ua);await p.goto(B);await sleep(1800);
  await p.evaluate(()=>{const a=JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1'));const n=a.periods.find(x=>x.id==='pnov');n.salary.amount=800;localStorage.setItem('masrofat_elbeit_app_v1',JSON.stringify(a))});await p.reload();await sleep(1800);
  await p.click('[data-tab="wallets"]');await sleep(500);ok('last month salary 1000→800: this month $1,706',(await p.evaluate(()=>document.body.innerText)).includes('1,706'));
  await p.evaluate(()=>{const a=JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1'));const n=a.periods.find(x=>x.id==='pnov');n.transfers=[];localStorage.setItem('masrofat_elbeit_app_v1',JSON.stringify(a))});await p.reload();await sleep(1800);
  await p.click('[data-tab="wallets"]');await sleep(500);ok('conversion removed there: this month $2,206',(await p.evaluate(()=>document.body.innerText)).includes('2,206'));await c.close()}
 // D) a closed month whose carried dollars were all converted: no negative «صرفت»
 {const s0=seed(true);const a=JSON.parse(s0.masrofat_elbeit_app_v1);const dec=a.periods.find(x=>!x.end);dec.end='2026-12-27';dec.usdLink=1;dec.transfers=[{id:'t2',date:'2026-12-02',usd:1906,rate:54}];dec.daily=[{id:'d1',date:'2026-12-05',cat:a.cats[0],amount:10000,note:''}];dec.fixed=[];
  a.periods.push({id:'pjan',key:'2027-01',start:'2026-12-28',end:null,usdLink:1,salary:{amount:1000,cur:'USD'},transfers:[],fixed:[],daily:[]});a.usdMig=1;s0.masrofat_elbeit_app_v1=JSON.stringify(a);
  const {c,p}=await mk(b,s0,ua);await p.goto(B);await sleep(1800);await p.evaluate(()=>{const b=document.createElement('button');b.dataset.period=JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')).periods.find(x=>x.key==='2026-12').id;document.body.appendChild(b);b.click();b.remove()});await sleep(800);
  const t=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));ok('closed month: no negative spent',!/صرفت\s*[−-]\s*\d/.test(t)&&!/[−-]12,900/.test(t),(t.match(/صرفت[^·]{0,25}/g)||[]).slice(0,3).join(' | '));
  await p.click('[data-tab="wallets"]');await sleep(500);ok('January: nothing carried (all converted): $1,000',(await p.evaluate(()=>document.body.innerText)).includes('1,000'));ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 // E) a closed month whose dollars moved on: not shown as spent, says they moved; a forgotten conversion is limited to what is still free
 {const s0=seed(true);const a=JSON.parse(s0.masrofat_elbeit_app_v1);const dec=a.periods.find(x=>!x.end);dec.end='2026-12-27';dec.usdLink=1;dec.transfers=[{id:'t2',date:'2026-12-02',usd:1000,rate:54}];dec.fixed=[];dec.daily=[];
  a.periods.push({id:'pjan',key:'2027-01',start:'2026-12-28',end:null,usdLink:1,salary:{amount:1000,cur:'USD'},transfers:[{id:'t3',date:'2026-12-28',usd:1400,rate:54}],fixed:[],daily:[]});a.usdMig=1;s0.masrofat_elbeit_app_v1=JSON.stringify(a);
  const {c,p}=await mk(b,s0,ua);await p.goto(B);await sleep(1800);
  const pick=async k=>{await p.evaluate(k=>{const b=document.createElement('button');b.dataset.period=JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')).periods.find(x=>x.key===k).id;document.body.appendChild(b);b.click();b.remove()},k);await sleep(700)};
  const money=()=>p.evaluate(()=>{for(const a of ['unlock','goMoney']){const b=document.createElement('button');b.dataset.act=a;document.body.appendChild(b);b.click();b.remove()}}).then(()=>sleep(700));const _m=()=>p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='goMoney';document.body.appendChild(b);b.click();b.remove()}).then(()=>sleep(700));
  const txt=()=>p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));
  await pick('2026-12');let t=await txt();ok('closed Dec (moved $906): «صرفت 0», no dollars in the tile',/صرفت 0(?![\d,])/.test(t)&&!/انتقل \$|حُوِّل الراتب كله/.test(t),(t.match(/صرفت[^·]{0,20}/g)||[]).slice(0,2).join(' | '));
  await money();t=await txt();ok('Dec money page: «انتقل $906 … حتى $506» (Jan used $400 of it)',t.includes('انتقل')&&t.includes('906')&&t.includes('506'),(t.match(/انتقل.{0,120}/)||[''])[0]);
  await pick('2026-11');await p.click('[data-tab="home"]');await sleep(600);t=await txt();ok('closed Nov: income at the rate of its own conversion ($500 × 50 = 25,000), not today\'s 54; spent 0',/دخل الشهر 25,000/.test(t)&&/صرفت 0(?![\d,])/.test(t),(t.match(/(دخل الشهر|الدخل|صرفت).{0,60}/g)||[]).slice(0,4).join(' | '));
  await money();t=await txt();ok('Nov: $500 moved, later months used only their own salaries → can record up to $500',t.includes('الشهر التالي $500')&&t.includes('حتى $500'),(t.match(/انتقل.{0,120}/)||[''])[0]);
  ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 // F) Dec converted all $1,906 (Nov's $500 inside it): Nov can't record those $500 again
 {const s0=seed(true);const a=JSON.parse(s0.masrofat_elbeit_app_v1);const dec=a.periods.find(x=>!x.end);dec.end='2026-12-27';dec.usdLink=1;dec.transfers=[{id:'t2',date:'2026-12-02',usd:1906,rate:54}];dec.fixed=[];dec.daily=[];
  a.periods.push({id:'pjan',key:'2027-01',start:'2026-12-28',end:null,usdLink:1,salary:{amount:1000,cur:'USD'},transfers:[],fixed:[],daily:[]});a.usdMig=1;s0.masrofat_elbeit_app_v1=JSON.stringify(a);
  const {c,p}=await mk(b,s0,ua);await p.goto(B);await sleep(1800);
  await p.evaluate(()=>{const b=document.createElement('button');b.dataset.period=JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')).periods.find(x=>x.key==='2026-11').id;document.body.appendChild(b);b.click();b.remove()});await sleep(700);
  await p.evaluate(()=>{for(const a of ['unlock','goMoney']){const b=document.createElement('button');b.dataset.act=a;document.body.appendChild(b);b.click();b.remove()}});await sleep(700);
  const t=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));ok('Nov: its $500 already converted in Dec → nothing more to record',t.includes('الشهر التالي $500')&&!t.includes('يمكنك تسجيل حتى'),(t.match(/انتقل.{0,90}/)||[''])[0]);
  await p.fill('#cvUsd','500').catch(()=>{});await p.fill('#cvRate','54').catch(()=>{});await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='saveTransfer';document.body.appendChild(b);b.click();b.remove()});await sleep(500);
  const n=await p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')).periods.find(x=>x.key==='2026-11').transfers.length);ok('saving $500 there is refused',n===1,'transfers '+n);
  ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 // G) Home is in pounds only: no dollar salary, no «$» on Home in any look; dollars stay in «المحافظ»
 for(const sk of ['beit','classic','mizan','daftar','hassala','raseed']){const s0={...seed(true),masrofat_look48:'1',masrofat_skin:sk};{const a=JSON.parse(s0.masrofat_elbeit_app_v1);a.wallets.push({id:'wusd',name:'بنك دولار',cur:'USD',moves:[{id:'m1',kind:'in',date:'2026-12-01',amount:200}]});s0.masrofat_elbeit_app_v1=JSON.stringify(a)}const {c,p}=await mk(b,s0,ua);await p.goto(B);await sleep(1600);
  const t=await p.evaluate(()=>document.querySelector('#view').innerText);ok('Home ('+sk+'): no dollars',!/\$/.test(t),(t.match(/.{0,30}\$.{0,20}/)||[''])[0].replace(/\s+/g,' '));
  await p.click('[data-tab="wallets"]');await sleep(400);ok('Wallets ('+sk+'): $1,906 still there',(await p.evaluate(()=>document.body.innerText)).includes('1,906'));ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 // H) a dollar month with nothing converted yet and 2,000 spent: no «200000%» and no «من 0» on Home; classic wallets card in pounds
 for(const sk of ['beit','classic','mizan','raseed','lamsa']){const s0={...seed(true),masrofat_look48:'1',masrofat_skin:sk};{const a=JSON.parse(s0.masrofat_elbeit_app_v1);const d=a.periods.find(x=>!x.end);d.usdLink=1;a.usdMig=1;a.periods=a.periods.filter(x=>!x.end);d.daily=[{id:'dd',date:'2026-12-10',cat:a.cats[0],amount:2000,note:''}];a.periods=[d];a.wallets.push({id:'wusd2',name:'بنك دولار',cur:'USD',moves:[{id:'m2',kind:'in',date:'2026-12-01',amount:200}]});s0.masrofat_elbeit_app_v1=JSON.stringify(a)}
  const {c,p}=await mk(b,s0,ua);await p.goto(B);await sleep(1600);const t=await p.evaluate(()=>document.querySelector('#view').innerText.replace(/\s+/g,' '));
  ok('nothing converted ('+sk+'): no huge % and no «من 0»',!/\d{4,}%/.test(t)&&!/من 0(?![\d,])/.test(t)&&!/\$/.test(t)&&!/صرفت لم تحوّل/.test(t),(t.match(/.{0,25}(\d{4,}%|من 0|\$|صرفت لم).{0,15}/)||[''])[0]);ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}}
await b.close();console.log(bad?'T91U FAIL':'T91U OK');process.exit(bad?1:0)})();
