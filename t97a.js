// v97: handing out an allowance today never shows «صرفت اليوم أكثر من حدّك» on the owner's phone; it comes off the month instead
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');const B='http://localhost:'+(process.env.PORT||8765)+'/';
let BAD=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)BAD++};
(async()=>{const b=await chromium.launch();const T=new Date();const TD=T.getFullYear()+'-'+String(T.getMonth()+1).padStart(2,'0')+'-'+String(T.getDate()).padStart(2,'0');
for(const skin of ['beit','classic'])for(const [nm,extra] of [['allowance 9000 today',[{cat:'مصروف الأشخاص',amount:9000,note:'عهدة منى'}]],['own spending 9000 today',[{cat:'أكل',amount:9000,note:'x'}]]]){
 const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);a.skin=skin;const p=a.periods[a.periods.length-1];p.start=TD.slice(0,8)+'01';p.end=null;p.key=TD.slice(0,7);p.daily=(p.daily||[]).filter(d=>d.date!==TD);
 extra.forEach((e,i)=>p.daily.push({id:'t97'+i,date:TD,...e}));if(!a.cats.includes('مصروف الأشخاص'))a.cats.push('مصروف الأشخاص');
 const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a)};delete s.masrofat_gd;delete s.masrofat_gd_tok;
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);
 const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.goto(B);await pg.waitForTimeout(1200);
 const t=await pg.evaluate(()=>document.querySelector('#view').innerText);
 const over=/صرفت اليوم أكثر من حدّك/.test(t);
 if(skin==='beit'&&nm.startsWith('allowance'))ok(`${skin}/${nm}: the card says the allowance given today`,/أعطيت عهدة 9,000 اليوم/.test(t),'');
 if(skin==='beit')ok(`${skin}/${nm}: «أكثر من حدّك» ${nm.startsWith('allowance')?'not shown':'shown'}`,nm.startsWith('allowance')?!over:over,t.slice(0,160).replace(/\n+/g,' / '));
 ok(`${skin}/${nm}: no errors`,!errs.length,errs.join(';'));await c.close()}
await b.close();console.log(BAD?'T97A FAIL':'T97A OK')})();
