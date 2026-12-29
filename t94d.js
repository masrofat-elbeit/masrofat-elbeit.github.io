// v94: Bayt Home shows by default only what has no page of its own; plans, debts, comparison, budgets, the allowances list and income sources start hidden and come back from «تخصيص الشكل والرئيسية»; allowance alerts stay
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');
const B='http://localhost:'+(process.env.PORT||8765)+'/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)bad++};
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
(async()=>{const b=await chromium.launch();
for(const [nm,ua,w] of [['chrome',null,390],['samsung',SAMS,360]]){
 const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);a.budgets={[a.cats[2]]:2000};a.plans=[{id:'pl1',type:'قسط',name:'تلاجة',monthly:1500,count:10,start:'2026-10',paid:{}}];a.debts=[{id:'db1',name:'محمد',dir:'عليا',total:5000,note:'',payments:[]}];
 a.periods.unshift({id:'pnov',key:'2026-11',start:'2026-11-01',end:'2026-11-30',salary:{amount:18000,cur:'EGP'},transfers:[],fixed:[],daily:[{id:'dn',date:'2026-11-03',cat:a.cats[0],amount:4000,note:''}]});
 if(a.cards)delete a.cards;const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a),masrofat_look48:'1',masrofat_skin:'beit'};delete s.masrofat_gd;delete s.masrofat_gd_tok;
 const c=await b.newContext({viewport:{width:w,height:800},isMobile:true,hasTouch:true,...(ua?{userAgent:ua}:{})});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.clock.setSystemTime(new Date('2026-12-29T10:00:00+02:00'));await p.goto(B);await sleep(1500);
 const txt=()=>p.evaluate(()=>document.querySelector('#view').innerText);let t=await txt();
 for(const [lb,re] of [['«الأقساط والجمعيات»',/الأقساط والجمعيات/],['«عليك للآخرين»',/عليك للآخرين/],['«مقارنة بالشهر الماضي»',/مقارنة بالشهر الماضي/],['«الميزانية» tile',/أقرب نوع لحده|فوق حده/]])ok(nm+': '+lb+' not on Home by default',!re.test(t));
 ok(nm+': month summary and quick add still there',/ملخص الشهر/.test(t)&&/دخل الشهر/.test(t));
 ok(nm+': no allowances LIST on Home by default',!(await p.$('#view [data-act="pOpen"]')));
 await p.evaluate(()=>{const b=document.createElement('button');b.dataset.open='look';document.body.appendChild(b);b.click();b.remove()});await sleep(700);
 await p.click('[data-act="lookDone"]');await sleep(700);for(const k of ['plans','debts','people']){const has=await p.evaluate(k=>{const e=document.getElementById('hc-'+k);if(!e)return false;e.click();return !e.closest('[hidden]')},k);ok(nm+': switch for '+k+' shown in «تخصيص الشكل والرئيسية»',has);await sleep(250)}await sleep(300);
 await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='closeSheet';document.body.appendChild(b);b.click();b.remove()});await sleep(700);t=await txt();
 ok(nm+': turned on → «الأقساط والجمعيات» and «عليك للآخرين» back',/الأقساط والجمعيات/.test(t)&&/عليك للآخرين/.test(t),JSON.stringify(await p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')).cards.filter(x=>['plans','debts','people'].includes(x.k))))+' | '+(t.match(/ملخص الشهر[\s\S]{0,200}/)||[''])[0].replace(/\s+/g,' '));
 ok(nm+': turned on → allowances list back',!!(await p.$('#view [data-act="pOpen"]')));
 ok('no errors',!errs.length,errs.join(';'));await c.close()}
await b.close();console.log(bad?'T94D FAIL':'T94D OK');process.exit(bad?1:0)})();
