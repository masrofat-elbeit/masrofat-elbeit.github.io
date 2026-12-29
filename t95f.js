const {chromium}=require('playwright');const SEED=require('/tmp/claude-0/s/907882232950/scratchpad/kit/seed89.json');
const B='http://localhost:'+(process.env.PORT||process.env.P||8765)+'/';let BAD=0;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
(async()=>{const b=await chromium.launch();
for(const skin of ['classic','beit','mizan','raseed','daftar','hassala','lamsa'])for(const [cn,f] of [['def',a=>{}],['1',a=>{a.bar=['daily']}],['2',a=>{a.bar=['daily','wallets']}],['3',a=>{a.bar=['daily','wallets','settings']}],['4',a=>{a.bar=['daily','fixed','wallets','settings']}],['5',a=>{a.bar=['daily','fixed','reports','wallets','settings']}],['0',a=>{a.bar=[]}],['full',a=>{a.nav='full'}]]){
 const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);delete a.nav;delete a.bar;a.skin=skin;f(a);const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a),masrofat_skin:skin};delete s.masrofat_gd;delete s.masrofat_gd_tok;
 const c=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true,userAgent:SAMS});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);const p=await c.newPage();await p.goto(B);await sleep(900);
 const r=await p.evaluate(()=>{const f=document.querySelector('#fab').getBoundingClientRect();const fs=getComputedStyle(document.querySelector('#fab'));
  const t=[...document.querySelectorAll('#tabs > button')].filter(e=>e.offsetParent);const tb=document.querySelector('#tabs').getBoundingClientRect();
  const fabInBar=f.bottom>tb.top+5&&fs.display!=='none';
  const hit=fabInBar?t.filter(e=>{const r=e.getBoundingClientRect();const w=Math.min(r.right,f.right)-Math.max(r.left,f.left);return w>8}).map(e=>e.dataset.tab||e.dataset.open):[];
  return {keys:[...document.querySelectorAll('#tabs > *')].map(e=>e.dataset.tab||(e.dataset.open?'more':'+')).join(','),fabInBar,hit}});
 if(r.hit.length)BAD++;console.log((r.hit.length?'✗ ':'  ')+skin+'/'+cn+' '+r.keys+' fabInBar='+r.fabInBar+(r.hit.length?' FAB covers '+r.hit:''));await c.close()}
await b.close();console.log(BAD?'T95F FAIL':'T95F OK')})();
