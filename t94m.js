const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');
const B='http://localhost:'+(process.env.PORT||8765)+'/';const OUT=__dirname+'/out/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
const ON=(o,order)=>(order||['salary','report','budgets','plans','debts']).map(k=>({k,on:o.includes(k),b:o.includes(k)?1:0}));
function mk(usd,cards,extra){const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);a.rate=54;a.rates={USD:54};a.rateAuto=false;const dec=a.periods[0];
 if(usd)dec.salary={amount:1000,cur:'USD'},dec.transfers=[{id:'t2',date:'2026-12-01',usd:400,rate:50}];
 const nov={id:'pnov',key:'2026-11',start:'2026-11-01',end:'2026-11-30',salary:usd?{amount:1000,cur:'USD'}:{amount:18000,cur:'EGP'},transfers:usd?[{id:'t1',date:'2026-11-01',usd:500,rate:50}]:[],fixed:[],daily:[{id:'d1',date:'2026-11-05',cat:a.cats[2],amount:3000,note:''}]};
 a.periods=[nov,dec];a.usdMig=1;a.budgets={[a.cats[2]]:2000};a.plans=[{id:'pl1',type:'قسط',name:'تلاجة',monthly:1500,count:10,start:'2026-10',paid:{}}];a.debts=[{id:'db1',name:'أحمد',dir:'عليا',total:5000,note:'',payments:[]}];
 if(cards)a.cards=cards;Object.assign(a,extra||{});
 const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a),masrofat_look48:'1',masrofat_skin:'beit'};delete s.masrofat_gd;delete s.masrofat_gd_tok;return s}
async function run(b,nm,ua,w,s,closed,shot,theme){
 const c=await b.newContext({viewport:{width:w,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:1,...(ua?{userAgent:ua}:{})});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 if(theme)s={...s,masrofat_theme:theme};
 await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.clock.setSystemTime(new Date('2026-12-29T10:00:00+02:00'));await p.goto(B);await sleep(1200);
 if(closed){await p.evaluate(()=>{const b=document.createElement('button');b.dataset.period='pnov';document.body.appendChild(b);b.click();b.remove()});await sleep(600)}
 const r=await p.evaluate(()=>{const g=document.querySelector('.tiles');if(!g)return {none:1};const W=Math.round(g.getBoundingClientRect().width);const ts=[...g.children].map(x=>{const q=x.getBoundingClientRect();const e=document.elementFromPoint(q.left+q.width/2,q.top+Math.min(q.height/2,30));return {c:x.className.replace('tl','').trim()||'s',w:Math.round(q.width),h:Math.round(q.height),y:Math.round(q.top),x:Math.round(q.left),hit:!!(e&&x.contains(e))||'?',lbl:(x.querySelector('small')||{}).textContent}});const rows={};ts.forEach(t=>{(rows[t.y]=rows[t.y]||[]).push(t.w)});return {W,ts,rows:Object.values(rows).map(a=>a.reduce((x,y)=>x+y,0)+(a.length-1)*8)}});
 let ok=r.none?true:r.rows.every(x=>Math.abs(x-r.W)<=2);
 console.log((ok?'OK  ':'BAD ')+nm+' '+JSON.stringify(r.none?'no tiles':{W:r.W,rows:r.rows,t:r.ts.map(t=>t.c+':'+t.w+'x'+t.h+'@'+t.x+','+t.y+(t.hit===true?'':' NOHIT'))})+(errs.length?' ERR '+errs:''));
 if(shot){const el=await p.$('.tiles');if(el){await el.evaluate(e=>e.scrollIntoView({block:'center'}));await sleep(200)}await p.screenshot({path:OUT+shot+'.png'})}
 await c.close();return {ok,r}}
module.exports={run,mk,ON,SAMS};
if(require.main===module)(async()=>{const b=await chromium.launch();
 const sets=[['salary'],['salary','report'],['salary','report','budgets'],['salary','report','budgets','plans'],['salary','report','budgets','plans','debts'],['report'],['report','budgets'],['report','budgets','plans'],['report','budgets','plans','debts'],[]];
 for(const [nm,ua,w] of [['chrome',null,390],['samsung',SAMS,360]])for(const usd of [false,true])for(const closed of [false,true])for(const o of sets){
   const tag=`${nm} ${usd?'USD':'EGP'} ${closed?'closed':'open'} [${o.join(',')}]`;await run(b,tag,ua,w,mk(usd,ON(o)),closed,(nm==='chrome'||o.length===5||o.length===3)?('m_'+tag.replace(/[^a-zA-Z0-9]+/g,'_')):null)}
 await b.close()})();
