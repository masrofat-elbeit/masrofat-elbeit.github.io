// v94: beit Home has «التقارير» next to «ملخص الشهر» (opens Reports); «هل تعطي مصروفًا لأحد؟» is not on Home, only on «الأشخاص»
const {chromium}=require('playwright');const SEED=require(__dirname+'/seed89.json');
const B='http://localhost:'+(process.env.PORT||8765)+'/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' | '+x:''));if(!c)bad++};
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
(async()=>{const b=await chromium.launch();
for(const [nm,ua,w] of [['chrome',null,390],['samsung',SAMS,360]]){
 const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);a.people=[];a.dist='people';const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a),masrofat_look48:'1',masrofat_skin:'beit'};delete s.masrofat_gd;delete s.masrofat_gd_tok;
 const c=await b.newContext({viewport:{width:w,height:800},isMobile:true,hasTouch:true,...(ua?{userAgent:ua}:{})});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
 await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.clock.setSystemTime(new Date('2026-12-29T10:00:00+02:00'));await p.goto(B);await sleep(1500);
 let t=await p.evaluate(()=>document.querySelector('#view').innerText);ok(nm+': Home has no «هل تعطي مصروفًا لأحد؟»',!t.includes('هل تعطي مصروفًا لأحد'));
 const btn=await p.$('#view [data-act="goReports"]');ok(nm+': «التقارير» button next to «ملخص الشهر»',!!btn&&(await btn.innerText()).includes('التقارير'));
 if(btn){await btn.click();await sleep(700);ok(nm+': it opens Reports',await p.evaluate(()=>document.querySelector('#app').dataset.tab==='reports'))}
 await p.click('#tabs [data-open="more"]').catch(()=>{});await sleep(500);await p.click('#overlay [data-act="moreGo"][data-t="people"]').catch(()=>{});await sleep(800);t=await p.evaluate(()=>document.querySelector('#view').innerText);ok(nm+': «الأشخاص» still has it',t.includes('هل تعطي مصروفًا لأحد'));
 ok('no errors',!errs.length,errs.join(';'));await c.close()
 // no repeat: a user whose bottom bar already has «التقارير» (no people) gets no extra button on Home
 {const a=JSON.parse(SEED.owner.masrofat_elbeit_app_v1);a.people=[];a.dist='me';const s={...SEED.owner,masrofat_elbeit_app_v1:JSON.stringify(a),masrofat_look48:'1',masrofat_skin:'beit'};delete s.masrofat_gd;delete s.masrofat_gd_tok;
  const c=await b.newContext({viewport:{width:w,height:800},isMobile:true,hasTouch:true,...(ua?{userAgent:ua}:{})});await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());
  await c.addInitScript(s=>{if(localStorage.getItem('__s'))return;localStorage.setItem('__s','1');for(const k in s)localStorage.setItem(k,s[k])},s);
  const p=await c.newPage();await p.goto(B);await sleep(1500);const n=await p.$$eval('[data-act="goReports"]',x=>x.filter(e=>e.closest('#view')).length);const tb=await p.$('#tabs [data-tab="reports"]');
  ok(nm+': no people → «التقارير» in the bar, not repeated on Home',!!tb&&n===0,'home buttons '+n);await c.close()}}
await b.close();console.log(bad?'T94H FAIL':'T94H OK');process.exit(bad?1:0)})();
