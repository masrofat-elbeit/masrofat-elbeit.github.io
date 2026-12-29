// v95: transfer between wallets asks «تحويشة ولا مصروف؟»; Saudi app (riyal) sends to Al Ahly (pounds): rate typed «1 ر.س = كام جنيه»; مصروف = expense in riyals, Ahly unchanged; تحويشة = Ahly gets pounds; no choice = nothing saved; wallet → cash is not asked
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');
const B='http://localhost:'+(process.env.PORT||8765)+'/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)bad++};
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
function data(cur){const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);a.cur=cur;a.rateAuto=cur==='EGP';a.people=[];a.wallets=[{id:'ahly',name:'البنك الأهلي',start:0,startDate:'2026-12-01',moves:[],...(cur==='EGP'?{}:{cur:'EGP'})}];const d=a.periods[0];d.salary={amount:10000,cur:'EGP'};d.transfers=[];d.fixed=[];d.daily=[];a.periods=[d];return a}
async function mk(b,a,ua,w,tz){const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a),masrofat_look48:'1',masrofat_skin:'beit',masrofat_store:'local'};delete s.masrofat_gd;delete s.masrofat_gd_tok;
 const c=await b.newContext({viewport:{width:w,height:800},isMobile:true,hasTouch:true,timezoneId:tz,...(ua?{userAgent:ua}:{})});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.clock.setSystemTime(new Date('2026-12-29T10:00:00+02:00'));await p.goto(B);await sleep(1500);return {c,p}}
const st=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')));
const openX=async p=>{await p.evaluate(()=>{const b=document.createElement('button');b.dataset.open='wconv';document.body.appendChild(b);b.click();b.remove()});await sleep(700);await p.click('#xFrom [data-pick="cash"]');await p.click('#xTo [data-pick="ahly"]');await sleep(300)};
const ov=p=>p.evaluate(()=>document.querySelector('#overlay').innerText);
(async()=>{const b=await chromium.launch();
for(const [nm,ua,w] of [['chrome',null,390],['samsung',SAMS,360]]){
 for(const kind of ['none','exp','save']){const {c,p}=await mk(b,data('SAR'),ua,w,'Asia/Riyadh');await openX(p);let t=await ov(p);
  if(kind==='none'){ok(nm+': riyal → Al Ahly asks «التحويل ده إيه؟» with تحويشة / مصروف',t.includes('التحويل ده إيه')&&t.includes('تحويشة')&&t.includes('مصروف'));
   ok(nm+': rate asked as «1 ر.س = كام جنيه؟»',/كام جنيه/.test(t),t.slice(0,200).replace(/\s+/g,' '))}
  await p.fill('#xAmt','2000');await p.fill('#xRate','13');await sleep(300);t=await ov(p);
  if(kind==='none'){ok(nm+': shows 26,000 ج.م will arrive',/26,000/.test(t));await p.click('[data-act="xSave"]');await sleep(500);const a=await st(p);ok(nm+': without a choice nothing is saved',!a.periods[0].daily.length&&!a.wallets[0].moves.length&&!!(await p.$('#overlay #xKind')))}
  else{await p.click(`#xKind [data-pick="${kind}"]`);await sleep(300);t=await ov(p);await p.click('[data-act="xSave"]');await sleep(800);const a=await st(p),d=a.periods[0].daily,m=a.wallets[0].moves;
   if(kind==='exp')ok(nm+': مصروف → expense 2,000 riyals «تحويلات للأهل», Al Ahly unchanged',d.length===1&&d[0].amount===2000&&d[0].cat==='تحويلات للأهل'&&!m.length&&/26,000/.test(d[0].note),JSON.stringify(d)+JSON.stringify(m));
   else ok(nm+': تحويشة → Al Ahly gets 26,000 ج.م, no expense',!d.length&&m.length===1&&m[0].amount===26000,JSON.stringify(m));
   if(kind==='save'){await p.click('#tabs [data-tab="wallets"]');await sleep(700);const wt=await p.evaluate(()=>document.querySelector('#view').innerText);ok(nm+': تحويشة stays his money: «كل أموالك» 10,000 ر.س',/10,000/.test(wt)&&!/كل أموالك\s*8,000/.test(wt),wt.slice(0,160).replace(/\s+/g,' '))}
   await p.click('#tabs [data-tab="home"]').catch(()=>{});await sleep(600);const h=await p.evaluate(()=>document.querySelector('#view').innerText);
   if(kind==='exp')ok(nm+': Home: spent 2,000 of 10,000',/2,000/.test(h)&&/8,000/.test(h),h.slice(0,220).replace(/\s+/g,' '))}
  ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 {const a=data('SAR');a.xr={EGP:13};a.wallets[0].moves=[{id:'m0',pid:'p1',date:'2026-12-02',kind:'in',amount:26000,rate:1/13}];a.wallets.push({id:'stc',name:'STC Pay',start:0,startDate:'2026-12-01',moves:[]},{id:'usd',name:'دولار',start:100,startDate:'2026-12-01',moves:[],cur:'USD'});a.rate=3.75;
  const {c,p}=await mk(b,a,ua,w,'Asia/Riyadh');await p.evaluate(()=>{const b=document.createElement('button');b.dataset.open='wconv';document.body.appendChild(b);b.click();b.remove()});await sleep(700);
  await p.click('#xFrom [data-pick="ahly"]');await p.click('#xTo [data-pick="stc"]');await sleep(300);await p.fill('#xAmt','13000');await p.fill('#xRate','13');await p.click('#xKind [data-pick="exp"]');await p.click('[data-act="xSave"]');await sleep(800);
  let s1=await st(p);const d=s1.periods[0].daily;ok(nm+': مصروف paid from Al Ahly = one entry «from» Ahly (1,000 ر.س), no separate wallet move',d.length===1&&d[0].from==='ahly'&&d[0].amount===1000&&s1.wallets[0].moves.length===1,JSON.stringify(d));
  ok(nm+': category saved as the Arabic key',d[0].cat==='تحويلات للأهل');
  await p.evaluate(()=>{const b=document.createElement('button');b.dataset.open='wconv';document.body.appendChild(b);b.click();b.remove()});await sleep(700);
  await p.click('#xFrom [data-pick="usd"]');await p.click('#xTo [data-pick="ahly"]');await sleep(300);const lab=await p.evaluate(()=>document.querySelector('label[for="xRate"]').innerText);
  await p.fill('#xAmt','100');await p.fill('#xRate','50');await sleep(300);const ot=await p.evaluate(()=>document.querySelector('#xOut').innerText);
  ok(nm+': dollar wallet → pounds wallet uses the rate: $100 × 50 = 5,000 ج.م',/5,000/.test(ot)&&/كام/.test(lab),lab+' | '+ot);
  await p.click('#overlay [data-act="closeSheet"], #overlay .x').catch(()=>{});await sleep(400);await p.evaluate(()=>{const b=document.createElement('button');b.dataset.open='wconv';document.body.appendChild(b);b.click();b.remove()});await sleep(700);
  await p.click('#xFrom [data-pick="ahly"]');await p.click('#xTo [data-pick="usd"]');await sleep(300);await p.fill('#xAmt','5000');await p.fill('#xRate','0.02');await p.click('#xKind [data-pick="save"]').catch(()=>{});await p.click('[data-act="xSave"]');await sleep(800);
  const s4=await st(p);ok(nm+': pounds wallet → dollar wallet keeps the riyal↔pound rate (13)',(s4.xr||{}).EGP===13&&Math.abs(((s4.rates||{}).EGP||1/13)-1/13)<1e-9,JSON.stringify({xr:s4.xr,rates:s4.rates}));ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}
 {const {c,p}=await mk(b,data('EGP'),ua,w,'Africa/Cairo');await openX(p);let t=await ov(p);ok(nm+': pounds app, cash → Al Ahly also asks',t.includes('التحويل ده إيه'));
  await p.click('#xFrom [data-pick="ahly"]');await p.click('#xTo [data-pick="cash"]');await sleep(300);ok(nm+': wallet → cash is not asked',await p.evaluate(()=>document.querySelector('#xKindF').hidden));ok('no errors',!p.errs.length,p.errs.join(';'));await c.close()}}
await b.close();console.log(bad?'T95X FAIL':'T95X OK');process.exit(bad?1:0)})();
