// v96 (owner: «يا 2 و2 يا 3 و3»): bottom bar has no empty cell when the page count is odd, «+» sits in the middle over the gap, nothing covered
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');const B='http://localhost:'+(process.env.PORT||8765)+'/';
let BAD=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)BAD++};
(async()=>{const b=await chromium.launch();
for(const W of [360,412])for(const lang of ['ar','en'])for(const skin of ['beit','lamsa','mizan'])for(const [cn,bar] of [['default',null],['1',['daily']],['2',['daily','wallets']],['3',['daily','wallets','settings']],['5',['daily','fixed','reports','wallets','settings']],['0',[]]])for(const zm of ['.9','1.3']){
 const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);a.skin=skin;a.lang=lang;delete a.nav;delete a.bar;if(bar)a.bar=bar;
 const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a),masrofat_zoom:zm};delete s.masrofat_gd;delete s.masrofat_gd_tok;
 const c=await b.newContext({viewport:{width:W,height:780},isMobile:true,hasTouch:true});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(B);await p.waitForTimeout(900);
 const r=await p.evaluate(()=>{const kids=[...document.querySelectorAll('#tabs > *')];const bs=kids.filter(e=>e.tagName==='BUTTON');
  const empty=kids.filter(e=>e.tagName!=='BUTTON'&&!e.matches('.gap,[class*="gap"]')&&!e.textContent.trim()).length;
  const f=document.querySelector('#fab').getBoundingClientRect(),W=innerWidth;
  const cover=bs.filter(e=>{const q=e.getBoundingClientRect();return Math.min(q.right,f.right)-Math.max(q.left,f.left)>6}).length;
  const out=bs.filter(e=>{const q=e.getBoundingClientRect();return q.left<-1||q.right>W+1}).length;
  const cut=bs.filter(e=>{const q=e.getBoundingClientRect();const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let x;while((x=w.nextNode())){if(!x.textContent.trim())continue;const r=document.createRange();r.selectNodeContents(x);const t=r.getBoundingClientRect();if(t.left<q.left-1||t.right>q.right+1||t.left<-1||t.right>W+1)return true}return false}).map(e=>e.dataset.tab||'more');
  return {cut,n:bs.length,kids:kids.length,gapAt:kids.findIndex(e=>e.tagName!=='BUTTON'),keys:bs.map(e=>e.dataset.tab||'more').join(','),empty,cover,out,fabMid:Math.round(f.left+f.width/2),W}});
 if(cn==='default'&&skin==='beit')ok('beit default bar is 3 + 3 with «اليومي»: home,daily,wallets | reports,settings,more',r.keys==='home,daily,wallets,reports,settings,more'&&r.gapAt===3,r.keys+' gap@'+r.gapAt);
 ok(`${W}/${lang}/${skin}/${cn}/${zm}: no empty cell, «+» covers nothing, all inside`,r.empty===0&&r.cut.length===0&&r.cover===0&&r.out===0&&Math.abs(r.fabMid-r.W/2)<3&&r.kids===r.n+1,JSON.stringify(r));
 if(errs.length)ok('errors',false,errs.join(';'));await c.close()}
await b.close();console.log(BAD?'T96B FAIL':'T96B OK')})();
