// v94: «ملخص الشهر» (beit): an odd number of small tiles → the last one takes the whole row, no empty half
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');
const B='http://localhost:'+(process.env.PORT||8765)+'/';const OUT=process.env.OUT||(__dirname+'/out/');const sleep=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)bad++};
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
(async()=>{require('fs').mkdirSync(OUT,{recursive:true});const b=await chromium.launch();
for(const [nm,ua,w] of [['chrome',null,390],['samsung',SAMS,360]]){
 for(const usd of [false,true]){const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);a.rate=54;a.rates={USD:54};a.rateAuto=false;const dec=a.periods[0];
  const nov={id:'pnov',key:'2026-11',start:'2026-11-01',end:'2026-11-30',salary:usd?{amount:1000,cur:'USD'}:{amount:18000,cur:'EGP'},transfers:usd?[{id:'t1',date:'2026-11-01',usd:500,rate:50}]:[],fixed:[],daily:[{id:'d1',date:'2026-11-05',cat:a.cats[0],amount:3000,note:''}]};
  a.periods=[nov,dec];a.usdMig=1;const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a),masrofat_look48:'1',masrofat_skin:'beit'};delete s.masrofat_gd;delete s.masrofat_gd_tok;
  const c=await b.newContext({viewport:{width:w,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1,...(ua?{userAgent:ua}:{})});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
  await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.clock.setSystemTime(new Date('2026-12-29T10:00:00+02:00'));await p.goto(B);await sleep(1500);
  await p.evaluate(()=>{const b=document.createElement('button');b.dataset.period='pnov';document.body.appendChild(b);b.click();b.remove()});await sleep(700);
  const r=await p.evaluate(()=>{const g=document.querySelector('.tiles');if(!g)return null;const W=g.getBoundingClientRect().width;const ts=[...g.children].map(x=>({w:Math.round(x.getBoundingClientRect().width),y:Math.round(x.getBoundingClientRect().top)}));const rows={};ts.forEach(t=>{rows[t.y]=(rows[t.y]||0)+t.w});return {W:Math.round(W),rows:Object.values(rows)}});
  ok(nm+(usd?' $':' EGP')+': every row of «ملخص الشهر» is full (no empty half)',r&&r.rows.every(x=>x>=r.W-20),JSON.stringify(r));ok('no errors',!errs.length,errs.join(';'));
  const el=await p.$('.tiles');if(el){await el.scrollIntoViewIfNeeded();await p.screenshot({path:OUT+'t94_'+nm+(usd?'_usd':'_egp')+'.png'})}await c.close()}}
await b.close();console.log(bad?'T94 FAIL':'T94 OK');process.exit(bad?1:0)})();
