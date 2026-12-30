// v97 CSP: the page's protection blocks nothing the app uses (3 phones, every bar page, the sheets, fake Google), and does block an unknown host
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');const B='http://localhost:'+(process.env.PORT||8765)+'/';
let BAD=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)BAD++};
(async()=>{const b=await chromium.launch();
for(const who of ['owner','mona','karim'])for(const skin of ['beit','classic','lamsa']){
 const s={...SEED[who]};const a=JSON.parse(s.masrofat_elbeit_app_v1);a.skin=skin;s.masrofat_elbeit_app_v1=JSON.stringify(a);s.masrofat_skin=skin;
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await c.route(/^https:\/\/(?!localhost)/,r=>r.fulfill({status:200,contentType:/\.js|gsi\/client/.test(r.request().url())?'text/javascript':'application/json',body:/\.js|gsi\/client/.test(r.request().url())?'':'{}'}));
 await c.addInitScript(s=>{window.__v=[];document.addEventListener('securitypolicyviolation',e=>window.__v.push(e.violatedDirective+' '+e.blockedURI));if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/Content Security Policy/i.test(m.text()))errs.push(m.text().slice(0,140))});
 await p.goto(B);await p.waitForTimeout(1500);
 const tabs=await p.evaluate(()=>[...document.querySelectorAll('#tabs [data-tab]')].map(e=>e.dataset.tab));
 for(const t of tabs){await p.evaluate(t=>{const e=document.querySelector(`#tabs [data-tab="${t}"]`);e&&e.click()},t);await p.waitForTimeout(250)}
 for(const k of ['look','profile','add']){await p.evaluate(k=>{try{const e=document.querySelector(`[data-open="${k}"]`);if(e)e.click()}catch(x){}},k);await p.waitForTimeout(250);await p.evaluate(()=>{const o=document.querySelector('#overlay [data-act="close"]');o&&o.click()})}
 const v=await p.evaluate(()=>window.__v);
 ok(`${who}/${skin}: nothing the app uses is blocked`,!v.length&&!errs.length,[...v,...errs].join(' ; ').slice(0,300));
 if(who==='owner'&&skin==='beit'){const r=await p.evaluate(()=>fetch('https://example.org/x').then(()=>'sent',()=>'blocked'));await p.waitForTimeout(200);const v2=await p.evaluate(()=>window.__v);
  ok('an unknown host is blocked',r==='blocked'&&v2.some(x=>x.includes('example.org')),r+' '+v2.join(','))}
 await c.close()}
await b.close();console.log(BAD?'T97C FAIL':'T97C OK')})();
