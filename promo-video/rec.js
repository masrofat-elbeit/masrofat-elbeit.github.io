const {chromium}=require('playwright');const fs=require('fs');
const D=__dirname;
const CSS='.install,.card.store{display:none!important}#tap{position:fixed;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:rgba(15,92,77,.28);border:3px solid rgba(15,92,77,.55);pointer-events:none;z-index:99999;transform:scale(.3);opacity:0;transition:transform .35s,opacity .45s}';
const TAPJS=`addEventListener('pointerdown',e=>{let d=document.getElementById('tap');if(!d){d=document.createElement('div');d.id='tap';document.body.appendChild(d)}d.style.transition='none';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px';d.style.transform='scale(.3)';d.style.opacity='1';requestAnimationFrame(()=>requestAnimationFrame(()=>{d.style.transition='transform .35s,opacity .45s';d.style.transform='scale(1.2)';d.style.opacity='0'}))},true)`;
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'ar-EG',serviceWorkers:'block',hasTouch:false});
  await ctx.route(/google|gstatic|githubusercontent/,r=>{const u=r.request().url();if(/fonts\.(googleapis|gstatic)/.test(u))return r.continue();return r.abort()});
  const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(800);
  const seed=async()=>{await p.evaluate(()=>{T.S=T.sample();const S=T.S;T.fill();S.profile={name:'أحمد',home:'بيت العيلة',email:'',phone:'',photo:''};S.cur='EGP';S.income='salary';S.rateAuto=false;
    S.periods.forEach(x=>{x.salary={amount:52000,cur:'EGP'};x.transfers=[]});
    const n=S.periods[S.periods.length-1];n.fixed.forEach(f=>{if(f.name==='كهرباء'){f.paid=false;delete f.paidOn}});
    S.wallets=[{id:'w1',name:'فودافون كاش',start:3200,startDate:'2026-11-01',moves:[]},{id:'w2',name:'محفظة البيت',start:1500,startDate:'2026-11-01',moves:[]}];
    S.skin='mizan';T.cur=n.id;T.save();localStorage.setItem('masrofat_skin','mizan')});
    await p.reload();await p.addStyleTag({content:CSS});await p.evaluate(TAPJS);await p.waitForTimeout(1000);await p.evaluate(()=>T.go('home'));await p.addStyleTag({content:CSS})};
  const cdp=await ctx.newCDPSession(p);
  const rec=async(name,fn)=>{const dir=`${D}/rec_${name}`;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);const list=[];let t0=null;global.MK={};global.T0N=null;
    const h=async ev=>{const ts=ev.metadata.timestamp;if(t0===null){t0=ts;global.T0N=Date.now()}const f=`${dir}/${String(list.length).padStart(5,'0')}.jpg`;fs.writeFileSync(f,Buffer.from(ev.data,'base64'));list.push([ts-t0,f]);try{await cdp.send('Page.screencastFrameAck',{sessionId:ev.sessionId})}catch(e){}};
    cdp.on('Page.screencastFrame',h);
    await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:780,maxHeight:1688,everyNthFrame:1});
    await fn();
    await cdp.send('Page.stopScreencast');cdp.off('Page.screencastFrame',h);
    fs.writeFileSync(`${dir}/list.json`,JSON.stringify(list));fs.writeFileSync(`${dir}/marks.json`,JSON.stringify(global.MK));console.log(name,list.length,'frames',list.length?list[list.length-1][0].toFixed(2):0,'s')};
  const W=ms=>p.waitForTimeout(ms);const M=k=>{global.MK[k]=(Date.now()-global.T0N)/1000};
  // keep the page repainting so the screencast sends frames even while idle
  const keep=()=>p.evaluate(()=>{if(window.__k)return;window.__k=1;const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;z-index:99999';document.body.appendChild(d);let i=0;(function f(){d.style.background=(i++%2)?'#000':'#111';requestAnimationFrame(f)})()});
  const smooth=(to,ms)=>p.evaluate(([to,ms])=>new Promise(r=>{const y0=scrollY,t0=performance.now();(function f(n){const k=Math.min(1,(n-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;scrollTo(0,y0+(to-y0)*e);k<1?requestAnimationFrame(f):r()})(t0)}),[to,ms]);
  const yOf=txt=>p.evaluate(t=>{const h=[...document.querySelectorAll('#app *, main *, body *')].find(e=>e.offsetParent!==null&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().startsWith(t)));return h?h.getBoundingClientRect().top+scrollY:0},txt);

  await seed();await keep();
  await rec('add',async()=>{
    await W(1200);
    M('fab');await p.click('#fab');await W(700);
    await p.click('#fAmt');await W(200);await p.keyboard.type('850',{delay:170});await W(300);
    await p.click('#fCats [data-pick="طعام وشراب"]');await W(400);
    await p.click('#fNote');await W(200);await p.keyboard.type('سوبر ماركت',{delay:70});await W(400);
    M('save');await p.click('[data-act="saveDaily"]');await W(1800);
    await p.evaluate(()=>T.go('fixed'));await W(900);
    const pay=async name=>{const id=await p.evaluate(n=>{const f=T.S.periods[T.S.periods.length-1].fixed.find(x=>x.name===n);return f&&f.id},name);
      await p.click(`input[data-paid="${id}"]`);await W(800);await p.click('[data-act="confirmPay"]');await W(1400)};
    M('elec');await pay('كهرباء');M('school');await pay('مصاريف المدرسة');M('home');
    await p.evaluate(()=>T.go('home'));await W(1200);
    const y=await yOf('أين ذهب المال؟');await smooth(Math.max(0,y-150),1400);await W(1800);
  });
  await p.evaluate(()=>scrollTo(0,0));await W(500);
  await rec('report',async()=>{
    await W(600);
    M('pace');const y1=await yOf('معدل الصرف');await smooth(y1-130,1500);await W(2200);
    const y2=await yOf('الصرف يومًا بيوم');await smooth(y2-130,1300);await W(1600);
    M('where');const y3=await yOf('أين ذهب المال؟');await smooth(y3-130,1300);await W(1800);
  });
  await b.close();
})();
