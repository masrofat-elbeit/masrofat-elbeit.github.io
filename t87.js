const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const base=()=>({skin:'beit',bar:['wallets','people','settings'],lang:'ar',theme:'light',rate:53.8,dist:'people',periods:[{id:'p1',key:'2026-12',start:'2026-11-29',end:null,salary:{amount:30000,cur:'EGP'},transfers:[],fixed:[],
 daily:[{id:'d1',date:'2026-12-10',cat:'أكل',amount:2000,note:''}],extra:[]}],wallets:[],debts:[],plans:[]});
const legacy=()=>{const s=base();const N=[['سارة','الزوجة',12000],['يوسف','ابن',1500],['ملك','ابنة',1000],['فاطمة','عاملة في البيت',5000]];
 s.people=N.map((n,k)=>({id:'x'+k,name:n[0],role:n[1],g:'f',amount:n[2],mode:'self',given:[{id:'g'+k,date:'2026-11-29',amount:n[2]}],entries:[{id:'e'+k,date:'2026-12-05',note:'x',amount:100}]}));
 N.forEach(n=>s.periods[0].daily.push({id:'dd'+n[0],date:'2026-11-29',cat:'مصروف الأشخاص',amount:n[2],note:'مصروف '+n[0]}));s.cats=['أكل','مصروف الأشخاص'];return s};
(async()=>{const b=await chromium.launch();
 for(const ua of ['chrome','samsung']){
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:ua==='samsung'?'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36':undefined});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('masrofat_elbeit_app_v1',s);sessionStorage.setItem('seeded',1)}},JSON.stringify(base()));
 const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));await p.goto('http://localhost:8765/index.html');await sleep(1500);
 const LS=()=>p.evaluate(()=>localStorage.getItem('masrofat_elbeit_app_v1'));
 await p.evaluate(()=>{const o=document.querySelector('#overlay [data-act="close"]');o&&o.click()});await sleep(300);
 await p.evaluate(()=>(document.querySelector('[data-act="pExample"]')||(document.querySelector('[data-tab="people"]').click(),document.querySelector('[data-act="pExample"]'))).click());await sleep(700);
 const t1=await p.evaluate(()=>document.body.innerText);
 console.log(ua,'A banner',t1.includes('هذا مثال للعرض فقط'),'payAll shown',t1.includes('اصرف للجميع'),'saved has سارة',(await LS()).includes('سارة'));
 await p.screenshot({path:__dirname+'/out/ex1-'+ua+'.png'});
 await p.evaluate(()=>document.querySelector('[data-act="pOpen"]').click());await sleep(500);
 const b2=await p.evaluate(()=>[...document.querySelectorAll('#overlay .sheet button')].map(x=>x.textContent.trim()).filter(Boolean).slice(0,6));
 await p.evaluate(()=>{const x=[...document.querySelectorAll('#overlay .sheet button')].find(x=>!['close'].includes(x.dataset.act)&&x.dataset.act);x&&x.click()});await sleep(400);
 const toastT=await p.evaluate(()=>{const t=document.querySelector('.toast,#toast');return t?t.textContent:''});
 console.log(ua,'B sheet buttons',b2.join('|'),'toast:',toastT.slice(0,60));
 await p.evaluate(()=>document.querySelector('#overlay [data-act="close"]').click());await sleep(400);
 await p.evaluate(()=>document.querySelector('#backBtn').click());await sleep(700);
 const t3=await p.evaluate(()=>document.body.innerText);
 const st=JSON.parse(await LS());
 console.log(ua,'C after back: still example?',t3.includes('سارة'),'saved people',JSON.stringify(st.people),'daily',st.periods[0].daily.length,'errors',e);
 // the same with «اخرج من المثال»
 await p.evaluate(()=>(document.querySelector('[data-act="pExample"]')||(document.querySelector('[data-tab="people"]').click(),document.querySelector('[data-act="pExample"]'))).click());await sleep(500);await p.evaluate(()=>document.querySelector('[data-act="exOut"]').click());await sleep(500);
 console.log(ua,'D exOut: still example?',(await p.evaluate(()=>document.body.innerText)).includes('سارة'),'saved has سارة',(await LS()).includes('سارة'));
 await c.close();
 // legacy
 const c2=await b.newContext({viewport:{width:390,height:844},isMobile:true});await c2.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c2.addInitScript(s=>{localStorage.setItem('masrofat_elbeit_app_v1',s)},JSON.stringify(legacy()));
 const p2=await c2.newPage();const e2=[];p2.on('pageerror',x=>e2.push(x.message));await p2.goto('http://localhost:8765/index.html');await sleep(1500);
 const s2=JSON.parse(await p2.evaluate(()=>localStorage.getItem('masrofat_elbeit_app_v1')));
 console.log(ua,'E legacy cleaned: people',JSON.stringify(s2.people),'dist',s2.dist,'daily',s2.periods[0].daily.map(d=>d.amount).join(','),e2);await c2.close()}
 await b.close()})();
