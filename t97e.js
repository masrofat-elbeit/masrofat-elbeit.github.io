// The old address's «moved» card opens /#move=<data>. On a phone that never opened the new app, the numbers must arrive (v67's features-page redirect used to swallow the link).
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');const B='http://localhost:'+(process.env.PORT||8765)+'/';
let BAD=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)BAD++};
const UAS={chrome:'Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',samsung:'Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36'};
const enc=o=>Buffer.from(JSON.stringify(o),'utf8').toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); // same as the old site's link
(async()=>{const b=await chromium.launch();const data=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);const n=data.periods.length;
for(const ua of ['chrome','samsung']){
 // a) brand-new phone
 let c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:UAS[ua]});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 let p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));await p.goto(B+'#move='+enc(data));await p.waitForTimeout(1600);
 let r=await p.evaluate(()=>({url:location.pathname+location.hash,s:localStorage.getItem('masrofat_elbeit_app_v1'),t:document.body.innerText}));
 const got=r.s?JSON.parse(r.s):null;
 ok(`${ua}: new phone — numbers arrive, app opens (not the features page)`,got&&got.periods&&got.periods.length===n&&!/features/.test(r.url)&&/تم نقل بياناتك/.test(r.t),r.url+' periods '+(got&&got.periods?got.periods.length:0));
 ok(`${ua}: the #move= data is removed from the address after import`,!/#move=/.test(r.url),r.url);
 ok(`${ua}: no errors`,!e.length,e.join(';'));
 // b) the features page still shows for a plain first visit
 const p2=await c.newPage();await c.clearCookies();await p2.evaluate?.call;await c.close();
 c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:UAS[ua]});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());p=await c.newPage();await p.goto(B);await p.waitForTimeout(900);
 ok(`${ua}: a plain first visit still sees the features page`,/features/.test(p.url()),p.url());await c.close()}
await b.close();console.log(BAD?'T97E FAIL':'T97E OK')})();
