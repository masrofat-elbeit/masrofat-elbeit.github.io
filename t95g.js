// v95: the bar fits one row inside the screen at text size 1.3 with 8 columns, and the default bars
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');const B='http://localhost:'+(process.env.PORT||8765)+'/';const O=(process.env.OUT||__dirname+'/out')+'/';
let BAD=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)BAD++};
(async()=>{require('fs').mkdirSync(O,{recursive:true});const b=await chromium.launch();
for(const [nm,skin,bar,zm] of [['beit default 1.3','beit',null,'1.3'],['beit 5 pages 1.3','beit',['daily','fixed','people','wallets','settings'],'1.3'],['classic full+people 1.3','classic','full','1.3'],['lamsa 5 pages .9','lamsa',['daily','fixed','reports','wallets','settings'],'.9']]){
 const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);a.skin=skin;delete a.bar;delete a.nav;if(bar==='full')a.nav='full';else if(bar)a.bar=bar;
 const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a),masrofat_zoom:zm};delete s.masrofat_gd;delete s.masrofat_gd_tok;
 const c=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(B);await p.waitForTimeout(1200);
 const r=await p.evaluate(()=>{const bs=[...document.querySelectorAll('#tabs > button')];const W=innerWidth;
  const out=bs.filter(e=>{const q=e.getBoundingClientRect();return q.left<-1||q.right>W+1}).length;
  const lab=bs.map(e=>{const sp=e.querySelector('span:last-child')||e;return sp.scrollWidth>sp.clientWidth+2||e.scrollWidth>e.clientWidth+2}).filter(Boolean).length;
  return {n:bs.length,out,lab,rows:new Set(bs.map(e=>Math.round(e.getBoundingClientRect().top))).size}});
 ok(nm+': bar inside the screen, one row, labels not cut',r.out===0&&r.rows===1&&r.lab===0,JSON.stringify(r));ok(nm+': no errors',!errs.length,errs.join(';'));
 await p.screenshot({path:O+'t95g-'+nm.replace(/[^a-z0-9]+/g,'_')+'.png'});await c.close()}
await b.close();console.log(BAD?'T95G FAIL':'T95G OK')})();
