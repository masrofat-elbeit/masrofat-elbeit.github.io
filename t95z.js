// v95: «حجم الخط» slider in «الشكل والرئيسية» (80%–130% of the old size); live while dragging; per phone; survives reload; «رجّع الحجم العادي»; default unchanged
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');
const B='http://localhost:'+(process.env.PORT||8765)+'/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)bad++};
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
(async()=>{const b=await chromium.launch();
for(const [nm,ua,w] of [['chrome',null,390],['samsung',SAMS,360]]){const s={...SEED.owner};delete s.masrofat_gd;delete s.masrofat_gd_tok;
 const c=await b.newContext({viewport:{width:w,height:800},isMobile:true,hasTouch:true,...(ua?{userAgent:ua}:{})});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(B);await sleep(1500);
 const z=()=>p.evaluate(()=>getComputedStyle(document.documentElement).zoom);const before=await p.evaluate(()=>localStorage.getItem('masrofat_elbeit_app_v1'));
 ok(nm+': default size unchanged (90%)',String(await z())==='0.9',String(await z()));
 await p.evaluate(()=>{const b=document.createElement('button');b.dataset.open='look';document.body.appendChild(b);b.click();b.remove()});await sleep(700);
 ok(nm+': «حجم الخط» slider shows 100%',await p.evaluate(()=>/حجم الخط/.test(document.querySelector('#overlay').innerText)&&!!document.querySelector('#overlay input[type=range]#zoomR')&&/100%/.test(document.querySelector('#zoomV').innerText)));
 await p.evaluate(()=>{const r=document.getElementById('zoomR');r.value='1.1';r.dispatchEvent(new Event('input',{bubbles:true}))});await sleep(400);
 ok(nm+': dragging makes the app bigger at once and shows 122%',String(await z())==='1.1'&&/122%/.test(await p.evaluate(()=>document.querySelector('#zoomV').innerText)),String(await z()));
 await p.evaluate(()=>{const r=document.getElementById('zoomR');r.value='1.3';r.dispatchEvent(new Event('input',{bubbles:true}))});await sleep(300);
 await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='closeSheet';document.body.appendChild(b);b.click();b.remove()});await sleep(400);
 await p.evaluate(()=>{const b=document.createElement('button');b.dataset.open='look';document.body.appendChild(b);b.click();b.remove()});await sleep(800);
 const top=await p.evaluate(()=>document.querySelector('.sheet>div').getBoundingClientRect().top);ok(nm+': at the biggest size the sheet title and × stay on screen',top>=0,String(top));
 await p.evaluate(()=>{const r=document.getElementById('zoomR');r.value='1.1';r.dispatchEvent(new Event('input',{bubbles:true}))});await sleep(300);
 await p.reload();await sleep(1200);ok(nm+': kept after reload, data untouched',String(await z())==='1.1'&&before===await p.evaluate(()=>localStorage.getItem('masrofat_elbeit_app_v1')));
 await p.evaluate(()=>{const b=document.createElement('button');b.dataset.open='look';document.body.appendChild(b);b.click();b.remove()});await sleep(700);await p.click('#overlay [data-zoom=".9"]');await sleep(500);
 ok(nm+': «رجّع الحجم العادي» goes back to 90%',String(await z())==='0.9',String(await z()));
 ok('no errors',!errs.length,errs.join(';'));await c.close()}
await b.close();console.log(bad?'T95Z FAIL':'T95Z OK');process.exit(bad?1:0)})();
