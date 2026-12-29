const {chromium}=require('playwright');const K=__dirname+'/';const F=require(K+'e2e/fake.js');const SEED=require(K+'seed89.json');
const B='http://localhost:'+(process.env.PORT||8765)+'/';const OUT=__dirname+'/out/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)bad++};
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
// GSI fake with cancel support: window.__cancel=1 → error_callback ; window.__err=1 → callback({error})
const GSI=`(function(){window.google=window.google||{};google.accounts={oauth2:{initTokenClient(c){return{requestAccessToken(o){window.__reqs=(window.__reqs||0)+1;
 if(window.__cancel){setTimeout(()=>c.error_callback&&c.error_callback({type:'popup_closed'}),40);return}
 if(window.__err){setTimeout(()=>c.callback({error:'access_denied'}),40);return}
 setTimeout(()=>c.callback({access_token:'tok:'+localStorage.getItem('__acct'),expires_in:3600}),40)}}},hasGrantedAllScopes:()=>true,revoke(){}}}})();`;
async function mk(b,seed,acct,{ua,w=360,expired=false,delFail=null,lang=null}={}){const c=await b.newContext({viewport:{width:w,height:780},isMobile:true,hasTouch:true,timezoneId:'Africa/Cairo',...(ua?{userAgent:ua}:{})});
 await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.route('https://accounts.google.com/gsi/client',r=>r.fulfill({contentType:'text/javascript',body:GSI}));
 await c.route('https://apis.google.com/js/api.js',r=>r.fulfill({contentType:'text/javascript',body:F.API}));
 await c.route(/^https:\/\/www\.googleapis\.com\//,async r=>{if(c.__delFail&&r.request().method()==='DELETE'){if(c.__delFail==='abort')return r.abort();return r.fulfill({status:500,contentType:'application/json',body:'{}'})}return F.handle(r)});
 c.__delFail=delFail;
 await c.addInitScript(()=>{window.confirm=()=>{localStorage.setItem('__c',String(+(localStorage.getItem('__c')||0)+1));return true};window.alert=()=>{localStorage.setItem('__a',String(+(localStorage.getItem('__a')||0)+1))}});
 await c.addInitScript(([s,acct,expired,lang])=>{if(location.protocol!=='http:'||localStorage.getItem('__seeded'))return;localStorage.setItem('__seeded','1');localStorage.setItem('__acct',acct);for(const k in s)localStorage.setItem(k,s[k]);
   for(const k of ['masrofat_gd_tok','masrofat_pm_tok']){const v=localStorage.getItem(k);if(v){const o=JSON.parse(v);o.exp=Date.now()+3.4e6;localStorage.setItem(k,JSON.stringify(o))}}
   if(expired)localStorage.removeItem('masrofat_gd_tok');if(lang){const S=JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1'));S.lang=lang;localStorage.setItem('masrofat_elbeit_app_v1',JSON.stringify(S))}},[seed,acct,expired,lang]);
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>{p.errs.push('DIALOG '+d.message());d.dismiss()});return {c,p}}
const keys=p=>p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('masrofat')));
const tap=(p,s)=>p.click(s,{timeout:4000});
const act=(p,a)=>p.evaluate(a=>{const b=document.createElement('button');b.dataset.act=a;document.body.appendChild(b);b.click();b.remove()},a);
const openDel=async p=>{await tap(p,'[data-tab="settings"]');await sleep(500);await tap(p,'[data-open="sg_danger"]');await sleep(700);await tap(p,'[data-act="deleteAll"]');await sleep(900)};
const seedF1=()=>{for(const k in F.files)delete F.files[k];F.files.F1={id:'F1',name:'masrofat-elbeit-data.json',owner:'owner@gmail.com',perms:[],picked:[],content:SEED.owner.masrofat_elbeit_app_v1,appProperties:{},v:1}};
// next sign-in: clean phone, same account, choose Google Drive
async function nextSignIn(b,acct,ua){const c=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true,...(ua?{userAgent:ua}:{})});
 await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());await c.route('https://accounts.google.com/gsi/client',r=>r.fulfill({contentType:'text/javascript',body:GSI}));await c.route(/^https:\/\/www\.googleapis\.com\//,F.handle);
 await c.addInitScript(a=>localStorage.setItem('__acct',a),acct);const p=await c.newPage();await p.goto(B);await sleep(2000);await act(p,'storeDrive');await sleep(500);await act(p,'storeDrive');await sleep(3000);
 const S=await p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')||'{}'));const gd=await p.evaluate(()=>localStorage.getItem('masrofat_gd'));await c.close();return {n:(S.periods||[]).reduce((a,x)=>a+((x.expenses||x.items||[]).length),0)+(S.periods||[]).length,gd}}
(async()=>{const b=await chromium.launch();const only=process.argv[2];
for(const [nm,ua] of [['chrome',null],['samsung',SAMS]]){console.log('==',nm);
 if(!only||only==='A'){// A: owner, token valid
  seedF1();const {c,p}=await mk(b,SEED.owner,'owner@gmail.com',{ua});await p.goto(B);await sleep(2500);await openDel(p);
  const bt=await p.textContent('[data-act="delGo"]');ok('A valid: button «احذف كل شيء نهائيًا»',bt.includes('نهائيًا'),bt);
  await p.screenshot({path:OUT+nm+'-A-sheet.png'});
  await tap(p,'[data-act="delGo"]');await sleep(500);await p.screenshot({path:OUT+nm+'-A-done.png'});await sleep(2500);
  ok('A: Drive file deleted',!F.files.F1);ok('A: phone cleared',!(await keys(p)).length);ok('A: no errors/dialogs',!p.errs.length,p.errs.join(';'));await c.close();
  const r=await nextSignIn(b,'owner@gmail.com',ua);ok('A: next sign-in with same account → nothing back',r.n===0,JSON.stringify(r).slice(0,150));}
 if(!only||only==='B'){// B: expired token
  seedF1();const {c,p}=await mk(b,SEED.owner,'owner@gmail.com',{ua,expired:true});await p.goto(B);await sleep(2500);await openDel(p);
  const bt=await p.textContent('[data-act="delGo"]');ok('B expired: button says sign in',bt.includes('ادخل بحساب Google'),bt);await p.screenshot({path:OUT+nm+'-B-sheet.png',fullPage:false});
  await tap(p,'[data-act="delGo"]');await sleep(800);await sleep(2500);ok('B: file deleted',!F.files.F1);ok('B: phone cleared',!(await keys(p)).length);ok('B: no errors',!p.errs.length,p.errs.join(';'));await c.close();
  const r=await nextSignIn(b,'owner@gmail.com',ua);ok('B: next sign-in → nothing back',r.n===0,JSON.stringify(r).slice(0,150));}
 if(!only||only==='C'){// C: expired, Google window cancelled, then Cancel; later «احفظ على Drive الآن»
  for(const mode of ['cancel','err']){seedF1();const {c,p}=await mk(b,SEED.owner,'owner@gmail.com',{ua,expired:true});await p.goto(B);await sleep(2500);await openDel(p);
  await p.evaluate(m=>{window[m==='cancel'?'__cancel':'__err']=1},mode);await tap(p,'[data-act="delGo"]');await sleep(800);
  const k1=(await keys(p)).length;ok('C/'+mode+': cancelled Google window → nothing deleted yet',k1>3&&!!F.files.F1);
  const vis=await p.isVisible('[data-act="delGo"]');console.log('    sheet still open after cancel:',vis,' text:',(await p.evaluate(()=>document.body.innerText)).match(/لم يتم[^\n]*/)?.[0]);
  if(vis)await tap(p,'#overlay [data-act="closeSheet"]');await sleep(500);
  await p.evaluate(()=>{window.__cancel=0;window.__err=0});
  // later, unrelated: user taps «احفظ على Drive الآن» in settings
  await tap(p,'[data-tab="settings"]');await sleep(500);const dn=await p.$('[data-act="driveNow"]');if(dn){await dn.scrollIntoViewIfNeeded();await dn.click()}else await act(p,'driveNow');await sleep(3000);
  const k2=await keys(p);ok('C/'+mode+': later unrelated Google sign-in must NOT delete everything',k2.length>3&&!!F.files.F1,'keys left '+k2.length+', F1 '+(!!F.files.F1));await c.close()}}
 if(!only||only==='D'){// D: Drive DELETE fails (500 / network) with valid token; and lib not loaded (offline)
  for(const df of ['500','abort']){seedF1();const {c,p}=await mk(b,SEED.owner,'owner@gmail.com',{ua,delFail:df});await p.goto(B);await sleep(2500);await openDel(p);await tap(p,'[data-act="delGo"]');await sleep(1500);
   const t=await p.evaluate(()=>document.body.innerText);ok('D/'+df+': nothing deleted',(await keys(p)).length>3&&!!F.files.F1);ok('D/'+df+': clear message',t.includes('تعذّر حذف الملف'),'');
   console.log('    sheet still open:',await p.isVisible('[data-act="delGo"]'));await p.screenshot({path:OUT+nm+'-D-'+df+'.png'});
   c.__delFail=null;if(await p.isVisible('[data-act="delGo"]')){await tap(p,'[data-act="delGo"]');await sleep(2500);ok('D/'+df+': retry after error works',!F.files.F1&&!(await keys(p)).length)}await c.close()}
  // offline-ish: expired token and google lib blocked
  seedF1();{const {c,p}=await mk(b,SEED.owner,'owner@gmail.com',{ua,expired:true});await c.unroute('https://accounts.google.com/gsi/client');await c.route('https://accounts.google.com/gsi/client',r=>r.abort());
   await p.goto(B);await sleep(2500);await openDel(p);await tap(p,'[data-act="delGo"]');await sleep(800);const t=await p.evaluate(()=>document.body.innerText);
   ok('D/nolib: nothing deleted',(await keys(p)).length>3&&!!F.files.F1);console.log('    msg:',(t.match(/(لحظة[^\n]*|يلزم[^\n]*)/)||[])[0]);
   await tap(p,'#overlay [data-act="closeSheet"]');await sleep(300);
   // now google loads (back online) and user taps save to drive
   await c.unroute('https://accounts.google.com/gsi/client');await c.route('https://accounts.google.com/gsi/client',r=>r.fulfill({contentType:'text/javascript',body:GSI}));
   await act(p,'driveNow');await sleep(1500);await act(p,'driveNow');await sleep(3000);ok('D/nolib: later normal sign-in must NOT delete everything',(await keys(p)).length>3&&!!F.files.F1,'keys '+(await keys(p)).length+' F1 '+!!F.files.F1);await c.close()}}
 if(!only||only==='E'){// E: partners text ; joined partner phone
  seedF1();const s=JSON.parse(JSON.stringify(SEED.owner));const g=JSON.parse(s.masrofat_gd);g.partners=[{id:'p1',email:'wife@gmail.com'}];s.masrofat_gd=JSON.stringify(g);
  {const {c,p}=await mk(b,s,'owner@gmail.com',{ua,expired:true});await p.goto(B);await sleep(2500);await openDel(p);const t=await p.evaluate(()=>document.querySelector('#overlay').innerText);
   ok('E: partner warning shown',t.includes('مشتركة مع شريكك'));await p.screenshot({path:OUT+nm+'-E-partner.png'});await c.close()}
  seedF1();F.files.F1.perms.push('wife@gmail.com');F.files.F1.picked.push('wife@gmail.com');const j=JSON.parse(JSON.stringify(SEED.owner));j.masrofat_gd=JSON.stringify({email:'wife@gmail.com',fileId:'F1',joined:true,sent:0,rts:0});
  for(const ex of [false,true]){if(!F.files.F1)seedF1(),F.files.F1.perms.push('wife@gmail.com'),F.files.F1.picked.push('wife@gmail.com');
   const {c,p}=await mk(b,j,'wife@gmail.com',{ua,expired:ex});await p.goto(B);await sleep(2500);await openDel(p);const bt=await p.textContent('[data-act="delGo"]');const t=await p.evaluate(()=>document.querySelector('#overlay').innerText);
   ok('E joined('+(ex?'expired':'valid')+'): plain delete button, no Drive wording',bt.includes('نهائيًا')&&!t.includes('Google Drive'),bt);
   await tap(p,'[data-act="delGo"]');await sleep(2500);ok('E joined: owner file kept',!!F.files.F1);ok('E joined: phone cleared',!(await keys(p)).length);ok('E no errors',!p.errs.length,p.errs.join(';'));await c.close()}}
 if(!only||only==='F'){// F: custody phones
  for(const role of ['mona','karim']){const {c,p}=await mk(b,SEED[role],role+'@gmail.com',{ua});await p.goto(B);await sleep(2500);await openDel(p);
   const t=await p.evaluate(()=>document.querySelector('#overlay').innerText);ok('F '+role+': no Drive wording',!t.includes('Drive'),'');await p.screenshot({path:OUT+nm+'-F-'+role+'.png'});
   await tap(p,'#overlay [data-act="closeSheet"]');await sleep(400);ok('F '+role+': «إلغاء» closes, nothing deleted',!(await p.isVisible('[data-act="delGo"]'))&&(await keys(p)).length>3);
   await act(p,'deleteAll');await sleep(700);const x=await p.$('#overlay .x, #overlay [data-act="close"], #overlay .close, #overlay button[aria-label]');if(x){await x.click();await sleep(400)}
   ok('F '+role+': × closes',x&&!(await p.isVisible('[data-act="delGo"]'))&&(await keys(p)).length>3);
   await act(p,'deleteAll');await sleep(700);await tap(p,'[data-act="delGo"]');await sleep(2600);ok('F '+role+': deleted',!(await keys(p)).length);ok('F no errors',!p.errs.length,p.errs.join(';'));await c.close()}}
 if(!only||only==='G'){// G: English + overflow at 360 (owner expired, with partners — the longest)
  seedF1();const s=JSON.parse(JSON.stringify(SEED.owner));const g=JSON.parse(s.masrofat_gd);g.partners=[{id:'p1',email:'w@gmail.com'}];s.masrofat_gd=JSON.stringify(g);
  for(const lang of ['en','ar']){const {c,p}=await mk(b,s,'owner@gmail.com',{ua,expired:true,lang});await p.goto(B);await sleep(2500);await openDel(p);
   const o=await p.evaluate(()=>{const ov=document.querySelector('#overlay');const r=[];ov.querySelectorAll('*').forEach(e=>{if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflowX!=='visible')r.push(e.tagName+'.'+e.className);const b=e.getBoundingClientRect();if(b.width&&(b.right>innerWidth+1||b.left<-1))r.push('off:'+e.tagName+'.'+e.className)});const sh=ov.querySelector('.sheet')||ov.firstElementChild;return {r,txt:ov.innerText,sh:sh&&[sh.scrollHeight,sh.clientHeight]}});
   ok('G '+lang+': nothing cut off',!o.r.length,o.r.join(','));if(lang==='en')ok('G en: English texts',/Delete all your data/.test(o.txt)&&/Sign in with Google and delete/.test(o.txt),o.txt.slice(0,80));
   console.log('    sheet scroll/client:',o.sh);await p.screenshot({path:OUT+nm+'-G-'+lang+'.png'});
   if(lang==='en'){await tap(p,'[data-act="delGo"]');await sleep(300);const d=await p.evaluate(()=>document.querySelector('#overlay').innerText);ok('G en: done text English',/All your data was deleted/.test(d),d.slice(0,60))}await c.close()}}
}
await b.close();console.log(bad?'FAIL '+bad:'ALL OK')})();
