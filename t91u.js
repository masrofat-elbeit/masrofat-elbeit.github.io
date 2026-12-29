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
  const a=await S(p);ok('November keeps its history (moved out $500)',a.periods.find(x=>x.id==='pnov').usdOut===500);ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 // B) starting a new month: unconverted dollars are shown and added to the new salary
 {const {c,p}=await mk(b,seed(false),ua);await p.goto(B);await sleep(2000);
  await p.evaluate(()=>{const b=document.createElement('button');b.dataset.open='newPeriod';document.body.appendChild(b);b.click();b.remove()});await sleep(700);
  await p.fill('#nAmt','1406');await p.dispatchEvent('#nAmt','input');await sleep(300);const box=await p.evaluate(()=>(document.getElementById('nConvOut')||{}).innerText||'');
  ok('new month sheet: «ومعك من الشهر الماضي $500 … الإجمالي $1,906»',box.includes('500')&&box.includes('1,906'),box.replace(/\s+/g,' ').slice(0,160));
  ok('savings wallet choice hidden while savings is 0',!(await p.isVisible('#nWf'))||!(await p.$('#nWf')));
  await p.click('[data-act="savePeriod"]');await sleep(800);const a=await S(p);const np=a.periods.find(x=>!x.end);
  ok('new month carries $500 (usdCarry)',np&&np.usdCarry===500,JSON.stringify(np&&{c:np.usdCarry,s:np.salary}));
  await p.click('[data-tab="wallets"]');await sleep(500);ok('wallets: $1,906 not converted',(await p.evaluate(()=>document.body.innerText)).includes('1,906'));
  ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}}
await b.close();console.log(bad?'T91U FAIL':'T91U OK');process.exit(bad?1:0)})();
