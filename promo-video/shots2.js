const {chromium}=require('playwright');
const out=__dirname+'/shots2/';require('fs').mkdirSync(out,{recursive:true});
const CSS='.install,.card.store,.toast{display:none!important}';
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'ar-EG',serviceWorkers:'block'});
  await ctx.route(/google|gstatic|githubusercontent/,r=>{const u=r.request().url();if(/fonts\.(googleapis|gstatic)/.test(u))return r.continue();return r.abort()});
  const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(800);
  const seed=async(skin,cur='EGP',income='salary')=>{await p.evaluate(([skin,cur,income])=>{T.S=T.sample();const S=T.S;T.fill();S.profile={name:'أحمد',home:'بيت العيلة',email:'',phone:'',photo:''};S.cur=cur;S.income=income;S.rateAuto=false;
    S.periods.forEach(x=>{x.salary={amount:52000,cur:cur};x.transfers=[]});
    S.wallets=[{id:'w1',name:cur==='EGP'?'فودافون كاش':'المحفظة الإلكترونية',start:3200,startDate:'2026-11-01',moves:[]},{id:'w2',name:'محفظة البيت',start:1500,startDate:'2026-11-01',moves:[]}];
    S.skin=skin;T.cur=S.periods[S.periods.length-1].id;T.save();localStorage.setItem('masrofat_skin',skin)},[skin,cur,income]);
    await p.reload();await p.addStyleTag({content:CSS});await p.waitForTimeout(1000);await p.evaluate(()=>T.go('home'));await p.addStyleTag({content:CSS})};
  const shot=async n=>{await p.waitForTimeout(700);await p.screenshot({path:out+n+'.png'})};
  await seed('mizan');await shot('home');
  await p.evaluate(()=>scrollTo(0,520));await shot('home2');
  await p.evaluate(()=>T.go('home'));await p.evaluate(()=>T.openSheet('daily'));await p.waitForTimeout(500);
  try{await p.fill('#sheet input[inputmode=decimal]','250',{timeout:1500})}catch(e){}
  await shot('daily');
  await p.evaluate(()=>T.closeSheet());await p.waitForTimeout(400);await p.evaluate(()=>T.openSheet('voice'));await p.waitForTimeout(600);
  await p.evaluate(()=>{const t=document.querySelector('#vText');if(t)t.value='صرفت 200 جنيه بنزين'});await shot('voice');
  await p.evaluate(()=>T.VOICE.run(document.querySelector('#vText').value));await shot('voice2');
  await p.evaluate(()=>T.closeSheet());await p.evaluate(()=>T.go('wallets'));await shot('wallets');
  await p.evaluate(()=>T.go('fixed'));await shot('fixed');
  await p.evaluate(()=>T.go('settings'));await p.waitForTimeout(600);
  await p.evaluate(()=>{const h=[...document.querySelectorAll('h2,h3,b')].find(e=>e.textContent.trim()==='طبيعة الدخل');if(h){h.scrollIntoView();scrollBy(0,-140)}});await shot('income');
  await p.evaluate(()=>{const h=[...document.querySelectorAll('h2')].find(e=>e.textContent.trim()==='العملة');if(h){h.scrollIntoView();scrollBy(0,-140)}});await shot('currency');
  for(const [s,c,inc] of [['raseed','SAR','salary'],['hassala','AED','allowance'],['daftar','KWD','pension'],['lamsa','QAR','project'],['mizan','EGP','salary']]){await seed(s,c,inc);await shot('skin_'+s+'_'+c)}
  await seed('mizan','SAR','project');await shot('home_sar');
  await b.close();
})();
