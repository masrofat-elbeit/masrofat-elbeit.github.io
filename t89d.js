// custody phones: «احذف كل بياناتي» and «أزل العهدة من هاتفي» need two taps and then really work (the screen redraws while it syncs)
const {chromium}=require('playwright');const F=require(__dirname+'/e2e/fake.js');const SEED=require(__dirname+'/seed89.json');
const B='http://localhost:'+(process.env.PORT||8765)+'/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' '+x:''));if(!c)bad++};
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
async function mk(b,role,ua){const c=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true,timezoneId:'Africa/Cairo',...(ua?{userAgent:ua}:{})});
 await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.route('https://accounts.google.com/gsi/client',r=>r.fulfill({contentType:'text/javascript',body:F.GSI}));
 await c.route('https://apis.google.com/js/api.js',r=>r.fulfill({contentType:'text/javascript',body:F.API}));
 await c.route(/^https:\/\/www\.googleapis\.com\//,F.handle);
 await c.addInitScript(()=>{window.confirm=()=>{localStorage.setItem('__c',String(+(localStorage.getItem('__c')||0)+1));return true};window.alert=()=>{}});
 await c.addInitScript(([s,acct])=>{if(location.protocol!=='http:'||localStorage.getItem('__seeded'))return;localStorage.setItem('__seeded','1');localStorage.setItem('__acct',acct);for(const k in s)localStorage.setItem(k,s[k]);
   for(const k of ['masrofat_gd_tok','masrofat_pm_tok']){const v=localStorage.getItem(k);if(v){const o=JSON.parse(v);o.exp=Date.now()+3.4e6;localStorage.setItem(k,JSON.stringify(o))}}},[SEED[role],role+'@gmail.com']);
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));return {c,p}}
const keys=p=>p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('masrofat')));
const tap=async(p,s)=>{await p.click(s,{timeout:4000})};
(async()=>{const b=await chromium.launch();
for(const [nm,ua] of [['chrome',null],['samsung',SAMS]]){console.log('--',nm);
 for(const role of ['karim','mona']){const {c,p}=await mk(b,role,ua);await p.goto(B);await sleep(2500);
  await tap(p,'[data-tab="settings"]');await sleep(500);await tap(p,'[data-open="sg_danger"]');await sleep(700);
  await tap(p,'[data-act="deleteAll"]');await sleep(1800);
  ok(role+': first tap only asks «متأكد؟», nothing deleted',(await keys(p)).includes('masrofat_pm_v1')&&!(+await p.evaluate(()=>localStorage.getItem('__c')||0)));
  await tap(p,'[data-act="deleteAll"]');await sleep(2500);const k=await keys(p);
  ok(role+': second tap deletes everything on the phone (allowance too)',!k.length,k.join(','));ok(role+': no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 {const {c,p}=await mk(b,'karim',ua);await p.goto(B);await sleep(2500);await tap(p,'[data-tab="settings"]');await sleep(500);
  await tap(p,'[data-act="pmLeave"]');await sleep(1800);ok('karim: «أزل العهدة» first tap only asks',(await keys(p)).includes('masrofat_pm_v1'));
  await tap(p,'[data-act="pmLeave"]');await sleep(1200);const st=await p.evaluate(()=>localStorage.getItem('masrofat_pm_v1'));const t=await p.evaluate(()=>document.body.innerText);
  ok('karim: second tap removes the allowance, own money stays',(!st||st==='null')&&!t.includes('العهدة | مصروفاتي')&&!!JSON.parse(localStorage_=await p.evaluate(()=>localStorage.getItem('masrofat_elbeit_app_v1'))).periods.length);await c.close()}}
await b.close();console.log(bad?'T89D FAIL':'T89D OK');process.exit(bad?1:0)})();
