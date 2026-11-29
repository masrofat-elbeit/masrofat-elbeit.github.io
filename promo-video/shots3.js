const {chromium}=require('playwright');
const out=__dirname+'/shots3/';require('fs').mkdirSync(out,{recursive:true});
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
  for(const inc of ['salary','pension','allowance','project']){await seed('mizan','EGP',inc);await shot('inc_'+inc)}
  for(const c of ['EUR','EGP','SAR']){await seed('mizan',c,'salary');await shot('cur_'+c)}
  await b.close();
})();
