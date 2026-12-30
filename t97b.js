// v97: the custody sign-in screen is three short numbered steps, one Google button, then the privacy line (f and m wording)
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');const B='http://localhost:'+(process.env.PORT||8765)+'/';
let BAD=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)BAD++};
(async()=>{const b=await chromium.launch();
for(const g of ['f','m'])for(const W of [360,412]){const s={...SEED.mona};const m=JSON.parse(s.masrofat_pm_v1);m.last=0;m.okAt=0;m.needPick=0;m.entries=[];m.given=[];m.g=g;m.name=g==='f'?'منى':'هاني';s.masrofat_pm_v1=JSON.stringify(m);delete s.masrofat_pm_tok;
 const c=await b.newContext({viewport:{width:W,height:780},isMobile:true,hasTouch:true});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);
 const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));await p.goto(B);await p.waitForTimeout(1300);
 const r=await p.evaluate(()=>{const x=document.querySelector('.pmbox');if(!x)return null;const go=x.querySelector('[data-act="pmGo"]').getBoundingClientRect();return {t:x.innerText,steps:x.querySelectorAll('ol.pmsteps li').length,go:go.bottom<=innerHeight&&go.width>0,btns:x.querySelectorAll('[data-act="pmGo"]').length}});
 ok(`${g}/${W}: 3 steps, one Google button seen without scrolling, privacy line, no errors`,r&&r.steps===3&&r.btns===1&&r.go&&/لا يراها إلا أنت/.test(r.t)&&(g==='f'?/ادخلي بحساب Google/.test(r.t):/ادخل بحساب Google/.test(r.t))&&!e.length,r&&r.t.replace(/\n+/g,' / ').slice(0,200));
 await c.close()}
await b.close();console.log(BAD?'T97B FAIL':'T97B OK')})();
