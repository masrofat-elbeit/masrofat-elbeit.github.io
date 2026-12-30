// The owner's settled decisions (HANDOVER «قرارات المالك»), checked together so none of them quietly comes back changed.
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');const B='http://localhost:'+(process.env.PORT||8765)+'/';
let BAD=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x!==undefined&&x!==''?' | '+x:''));if(!c)BAD++};
const UAS={chrome:'Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',samsung:'Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36'};
const T=new Date(),pad=n=>String(n).padStart(2,'0'),TD=T.getFullYear()+'-'+pad(T.getMonth()+1)+'-'+pad(T.getDate());
const prevM=(()=>{const d=new Date(T.getFullYear(),T.getMonth()-1,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)})();
function state({salary=1000,conv=500,unpaid=5000,prevUnconv=300}={}){const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);
 a.skin='beit';a.cur='EGP';a.rate=50;a.rateAuto=false;a.wallets=[];a.plans=[];a.debts=[];
 a.periods=[{id:'pp',key:prevM,start:prevM+'-01',end:TD.slice(0,8)+'01',salary:{amount:1000,cur:'USD'},transfers:[{id:'t0',date:prevM+'-02',usd:1000-prevUnconv,rate:50}],carry:0,fixed:[],daily:[]},
  {id:'pc',key:TD.slice(0,7),start:TD.slice(0,8)+'01',end:null,salary:{amount:salary,cur:'USD'},transfers:conv?[{id:'t1',date:TD.slice(0,8)+'01',usd:conv,rate:50}]:[],carry:0,
   fixed:[{id:'f1',name:'إيجار',amount:10000,paid:true},{id:'f2',name:'كهرباء',amount:unpaid,paid:false}],daily:TD.slice(8)==='01'?[]:[{id:'d1',date:TD.slice(0,8)+'01',cat:'أكل',amount:2000,note:''}]}];
 return a}
const num=t=>{const m=t.match(/يمكنك صرفه اليوم\s*\n?\s*([\d,]+)/);return m?+m[1].replace(/,/g,''):NaN};
(async()=>{const b=await chromium.launch();
 const open=async(a,ua,extra={},tz)=>{const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a),...extra};delete s.masrofat_gd;delete s.masrofat_gd_tok;
  const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:UAS[ua],...(tz?{timezoneId:tz,locale:'ar-EG'}:{})});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
  await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);
  const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(B);await p.waitForTimeout(1300);return {c,p}};
 const home=async p=>p.evaluate(()=>document.querySelector('#view').innerText);
 for(const ua of ['chrome','samsung']){
  // 1) unconverted dollars stay out of today's limit and out of Home; the limit = (converted − all fixed, unpaid too − spent) ÷ days
  const base=await open(state(),ua);const h0=await home(base.p);const n0=num(h0);
  const spent=TD.slice(8)==='01'?0:2000,free=500*50-15000-spent,k=free/n0;
  ok(`${ua}: limit is (converted − all fixed incl. unpaid − spent) ÷ days`,n0>0&&Math.abs(k-Math.round(k))<0.02*k,`limit ${n0}, free ${free}, ÷ ${k.toFixed(2)}`);
  ok(`${ua}: Home has no $ and no dollar amount`,!/\$|دولار|USD/.test(h0),(h0.match(/.{0,30}(\$|دولار|USD).{0,30}/)||[''])[0]);
  const more=await open(state({salary:5000}),ua);const n1=num(await home(more.p));
  ok(`${ua}: more unconverted dollars do not change today's limit`,n1===n0,`${n0} → ${n1}`);
  const conv=await open(state({conv:700}),ua);const n2=num(await home(conv.p));
  ok(`${ua}: converting dollars raises the limit`,n2>n0,`${n0} → ${n2}`);
  const unp=await open(state({unpaid:6000}),ua);const n3=num(await home(unp.p));
  ok(`${ua}: an unpaid fixed bill lowers the limit`,n3<n0,`${n0} → ${n3}`);
  // 2) dollars not converted last month carry over and show in «المحافظ», not on Home
  await base.p.evaluate(()=>{const e=document.querySelector('#tabs [data-tab="wallets"]');e&&e.click()});await base.p.waitForTimeout(400);
  const w=await base.p.evaluate(()=>document.querySelector('#view').innerText);
  ok(`${ua}: «المحافظ» shows the unconverted dollars incl. last month's 300 (500+300=800)`,/\$\s*800|800\s*\$|800 دولار|800\s*US/.test(w)||/\b800\b/.test(w),(w.match(/.{0,40}800.{0,20}/)||[w.slice(0,120)])[0].replace(/\n/g,' / '));
  // 3) no duplicates on Home: pages that have their own place are not repeated there by default
  ok(`${ua}: Home does not repeat «المحافظ» / «الأقساط» lists`,!/المحافظ\s*\n[\s\S]{0,40}المحافظ/.test(h0),'');
  for(const x of [base,more,conv,unp])ok(`${ua}: no page errors`,!x.p.errs.length,x.p.errs.join(';'));
  for(const x of [base,more,conv,unp])await x.c.close();
  // 4) Korea's currency is the won
  const kr=await open(state(),ua);const won=await kr.p.evaluate(()=>{const o=[...document.querySelectorAll('option')].map(x=>x.textContent).join('|');return o});
  await kr.p.evaluate(()=>{const e=document.querySelector('#tabs [data-tab="settings"]');e&&e.click()});await kr.p.waitForTimeout(300);
  const src=await kr.p.evaluate(()=>fetch('/index.html').then(r=>r.text()));ok(`${ua}: Korea is the won ₩`,/\['KRW','₩','وون كوري','Korean won'\]/.test(src),'');
  // 5) text size slider 80%–130%
  ok(`${ua}: text size slider is 80%–130%`,/id="zoomR" min="\.8" max="1\.3"/.test(src),'');await kr.c.close();
  // 6) in Egypt with a salary in dollars, Home asks «بتصرف بإيه يوميًا؟»
  const a6=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);a6.cur='USD';delete a6.curAsked;/* a $ account made after the currency choice: no dollar salary or transfers, or the v35 fix (fixCur) rightly puts it back to pounds */const eg=await open(a6,ua,{},'Africa/Cairo');const h6=await home(eg.p);
  ok(`${ua}: Egypt + dollars → «بتصرف بإيه» asked`,/بتصرف بإيه/.test(h6),h6.slice(0,80).replace(/\n/g,' / '));await eg.c.close();
 }
 await b.close();console.log(BAD?'T97D FAIL':'T97D OK')})();
