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
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message+' @'+(e.stack||'').split('\n').slice(1,3).join(' ')));return {c,p}}
const keys=p=>p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('masrofat')));
const tap=async(p,s)=>{await p.click(s,{timeout:4000})};
(async()=>{const b=await chromium.launch();
for(const [nm,ua] of [['chrome',null],['samsung',SAMS]]){console.log('--',nm);
 for(const role of ['karim','mona']){const {c,p}=await mk(b,role,ua);await p.goto(B);await sleep(2500);
  await tap(p,'[data-tab="settings"]');await sleep(500);await tap(p,'[data-open="sg_danger"]');await sleep(700);
  await tap(p,'[data-act="deleteAll"]');await sleep(900);
  ok(role+': «احذف كل بياناتي» opens the app own confirmation (no browser box)',await p.isVisible('[data-act="delGo"]')&&!(+await p.evaluate(()=>localStorage.getItem('__c')||0)));
  ok(role+': first tap only asks, nothing deleted',(await keys(p)).includes('masrofat_pm_v1')&&!(+await p.evaluate(()=>localStorage.getItem('__c')||0)));
  await tap(p,'[data-act="delGo"]');await sleep(500);const SHOWN=(await p.evaluate(()=>document.body.innerText)).includes('تم حذف كل بياناتك');await sleep(2500);const k=await keys(p);
  ok(role+': «تم حذف كل بياناتك» shown in the app',SHOWN);
  ok(role+': confirming deletes everything on the phone (allowance too)',!k.length,k.join(','));ok(role+': no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 for(const role of ['karim','mona'])for(const act of ['fresh','reset']){const {c,p}=await mk(b,role,ua);await p.goto(B);await sleep(2500);
  const S0=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')||'{}'));const before=JSON.stringify((await S0()).periods||[]);
  await tap(p,'[data-tab="settings"]');await sleep(500);await tap(p,'[data-open="sg_danger"]');await sleep(700);
  await tap(p,'[data-act="'+act+'"]');await sleep(1800);ok(role+' «'+(act==='fresh'?'البدء من اليوم':'جرّب ببيانات تجريبية')+'»: first tap only asks',JSON.stringify((await S0()).periods||[])===before);
  await tap(p,'[data-act="'+act+'"]');await sleep(1500);const ps=(await S0()).periods||[];
  ok(role+' «'+act+'»: second tap works',act==='fresh'?ps.length===0&&!!(await p.$('#overlay .sheet, #overlay [class*="sheet"]')):ps.length>0&&JSON.stringify(ps)!==before,act+' periods '+ps.length);
  ok(role+' «'+act+'»: no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 {const {c,p}=await mk(b,'karim',ua);await p.goto(B);await sleep(2500);await tap(p,'[data-tab="settings"]');await sleep(500);
  await tap(p,'[data-act="pmLeave"][data-k="all"]');await sleep(1800);ok('karim: «أزل العهدة» first tap only asks',(await keys(p)).includes('masrofat_pm_v1'));
  await tap(p,'[data-act="pmLeave"][data-k="all"]');await sleep(1200);const st=await p.evaluate(()=>localStorage.getItem('masrofat_pm_v1'));const t=await p.evaluate(()=>document.body.innerText);
  ok('karim: second tap removes the allowance, own money stays',(!st||st==='null')&&!t.includes('العهدة | مصروفاتي')&&!!JSON.parse(localStorage_=await p.evaluate(()=>localStorage.getItem('masrofat_elbeit_app_v1'))).periods.length);await c.close()}
 // one tap, wait 6 s, one more tap: it only asks again, nothing deleted (owner too)
 for(const role of ['owner','mona']){const {c,p}=await mk(b,role,ua);await p.goto(B);await sleep(2500);
  await tap(p,'[data-tab="settings"]');await sleep(500);await tap(p,'[data-open="sg_danger"]');await sleep(700);
  await tap(p,'[data-act="fresh"]');await sleep(6500);const txt=await p.evaluate(()=>(document.querySelector('[data-act="fresh"]')||{}).textContent||'');
  ok(role+': after 6 s the button is back to normal',!txt.includes('متأكد'),txt.slice(0,40));
  const n0=await p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')||'{}').periods?.length||0);await tap(p,'[data-act="fresh"]');await sleep(2000);ok(role+': a single tap after 6 s deletes nothing',(await p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')||'{}').periods?.length||0))===n0);
  await c.close()}
 // owner saving to Google Drive, sign-in expired: deleting asks to sign in, then deletes the Drive file too (so nothing comes back)
 {const {c,p}=await mk(b,'owner',ua);await c.addInitScript(()=>{if(!localStorage.getItem('__exp')){localStorage.setItem('__exp','1');localStorage.removeItem('masrofat_gd_tok')}});
  F.files.F1={id:'F1',name:'masrofati.json',owner:'owner@gmail.com',perms:[],picked:[],content:SEED.owner.masrofat_elbeit_app_v1,appProperties:{},v:1};
  await p.goto(B);await sleep(2500);await tap(p,'[data-tab="settings"]');await sleep(500);await tap(p,'[data-open="sg_danger"]');await sleep(700);await tap(p,'[data-act="deleteAll"]');await sleep(900);
  const bt=await p.evaluate(()=>(document.querySelector('[data-act="delGo"]')||{}).textContent||'');ok('owner, sign-in expired: button says «ادخل بحساب Google واحذف»',bt.includes('ادخل بحساب Google'),bt);
  await tap(p,'[data-act="delGo"]');await sleep(4000);ok('owner: Drive file deleted too',!F.files.F1);ok('owner: phone cleared',!(await keys(p)).length,(await keys(p)).join(','));ok('owner no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 // «احذف العهدة دي بس»: the «العهدة» place stays and waits for a new allowance
 for(const role of ['karim','mona']){const {c,p}=await mk(b,role,ua);await p.goto(B);await sleep(2500);await tap(p,'[data-tab="settings"]');await sleep(500);
  await tap(p,'[data-act="pmLeave"][data-k="one"]');await sleep(1500);await tap(p,'[data-act="pmLeave"][data-k="one"]');await sleep(1200);
  const st=await p.evaluate(()=>localStorage.getItem('masrofat_pm_v1'));ok(role+' «دي بس»: allowance removed',!st||st==='null');
  await tap(p,'[data-tab="home"]');await sleep(600);let t=await p.evaluate(()=>document.body.innerText);
  ok(role+' «دي بس»: «العهدة | مصروفاتي» stays, «مفيش عهدة دلوقتي»',!!(await p.$('.pmseg'))&&t.includes('لا توجد عهدة الآن'));
  await p.reload();await sleep(2000);ok(role+' «دي بس»: still there after refresh',!!(await p.$('.pmseg')));
  await tap(p,'[data-act="pmV"][data-v="m"]');await sleep(500);t=await p.evaluate(()=>document.body.innerText);ok(role+' «مصروفاتي» still opens',!t.includes('لا توجد عهدة الآن'));
  await tap(p,'[data-act="pmV"][data-v="o"]');await sleep(400);if(await p.isVisible('#fab')){await tap(p,'#fab');await sleep(400);t=await p.evaluate(()=>document.body.innerText);ok(role+' «+» on empty «العهدة» explains',t.includes('لا توجد عهدة الآن. اختر'))}
  if(role==='karim'){await tap(p,'[data-tab="reports"]');await sleep(500);await tap(p,'#fab');await sleep(500);ok('karim: «+» on another page records own money',await p.isVisible('#fAmt'));await p.keyboard.press('Escape');await sleep(300)}
  await tap(p,'[data-tab="settings"]');await sleep(500);await tap(p,'[data-act="pmLeave"][data-k="slot"]');await sleep(800);await tap(p,'[data-tab="home"]');await sleep(500);
  ok(role+' «شيل خانة العهدة» → «مصروفاتي» only',!(await p.$('.pmseg')));ok(role+' no errors',!p.errs.length,p.errs.join(';'));await c.close()}}
await b.close();console.log(bad?'T89D FAIL':'T89D OK');process.exit(bad?1:0)})();
