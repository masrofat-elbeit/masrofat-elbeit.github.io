const {chromium}=require('playwright');const E=require('./e2e.js');const {sleep,click,acts,txt}=E;
const UA=process.env.UA==='sams'?E.SAMS:E.CHR;const R=[];const log=(...a)=>{const s=a.join(' ');R.push(s);console.log(s)};
async function ownerSees(op,amt,max){const t0=Date.now();while(Date.now()-t0<max*1000){const s=await E.S(op);const x=(s.people||[])[0];if(x&&x.entries.some(e=>e.amount===amt))return Math.round((Date.now()-t0)/1000);await sleep(1000)}return null}
const rec=async(pp,a,n)=>{await pp.evaluate(()=>document.querySelector('#overlay [data-act="close"]')?.click());await sleep(300);await pp.evaluate(()=>document.querySelector('#fab').click());await sleep(400);await pp.evaluate(()=>document.querySelector('[data-act="pmPickO"]')?.click());await sleep(500);await pp.fill('#pmAmt',a);await pp.fill('#pmNote',n);await click(pp,'[data-act="pmLog"]')};
(async()=>{const b=await chromium.launch();const O=await E.ctx(b,'owner@gmail.com',{owner:true});const op=O.p;
 await op.goto(E.BASE);await sleep(2500);
 await op.evaluate(()=>{if(!document.querySelector('[data-act="pOpen"][data-id="px1"]')){const t=document.querySelector('#tabs [data-tab="people"]');if(t)t.click();else{document.querySelector('#tabs [data-open="more"]').click();document.querySelector('#overlay [data-act="moreGo"][data-t="people"]').click()}}});await sleep(600);await click(op,'[data-act="pOpen"][data-id="px1"]');await sleep(400);await click(op,'[data-act="pInviteOpen"]');await sleep(400);
 await op.fill('#piMail','hany@gmail.com');await click(op,'[data-act="pPrep"]');await sleep(2000);
 const f=Object.values(E.F.files).find(f=>f.name.startsWith('masrofati-ohda'));log('1 owner made the custody file and shared it:',!!f,f&&f.perms.join(','));
 log('  invite acts:',await acts(op));
 await click(op,'[data-act="pSendWa"]');await sleep(500);const wa=await op.evaluate(()=>window.__opened||'');const link=decodeURIComponent((wa.match(/text=(.*)$/)||[])[1]||'').match(/https:\/\/masrofat-elbeit\.github\.io\/\?(pm|k)=\S+/);
 log('2 WhatsApp link made:',!!link,link&&link[0],'length',link&&link[0].length);
 await op.evaluate(()=>document.querySelector('#overlay [data-act="close"]')?.click());await sleep(300);
 await op.evaluate(()=>{if(!document.querySelector('[data-act="pOpen"][data-id="px1"]')){const t=document.querySelector('#tabs [data-tab="people"]');if(t)t.click();else{document.querySelector('#tabs [data-open="more"]').click();document.querySelector('#overlay [data-act="moreGo"][data-t="people"]').click()}}});await sleep(600);await click(op,'[data-act="pOpen"][data-id="px1"]');await sleep(400);await click(op,'[data-act="pPayOne"]');await sleep(500);
 await op.fill('#pa_px1','3000');log('  pay sheet:',(await txt(op)).slice(0,200));await op.evaluate(()=>{const c=document.querySelector('#pFrom .chip');c&&c.click()});await sleep(200);await click(op,'[data-act="pPayGo"]');await sleep(800);
 const so=await E.S(op);const spentBefore=so.periods[0].daily.reduce((a,d)=>a+d.amount,0);log('3 owner paid 3000; owner daily total now',spentBefore,'(100 before + 3000 custody)');
 // let the owner's sync push «given» into the file
 for(let i=0;i<70&&!(f&&JSON.parse(f.content).given.length);i++)await sleep(1000);log('  file has given:',JSON.parse(f.content).given.map(g=>g.amount).join(','));
 // person
 const P=await E.ctx(b,'hany@gmail.com',{ua:UA});const pp=P.p;await pp.goto(link[0].replace('https://masrofat-elbeit.github.io/',E.BASE));await sleep(2500);
 log('4 person opened the link; sheet:',(await txt(pp)).slice(0,160));
 await click(pp,'[data-act="pmGo"]');await sleep(3000);
 let st=await E.PMst(pp);log('5 person signed in; pickers opened:',await pp.evaluate(()=>window.__pickers||0),'needPick',st.needPick,'given',JSON.stringify(st.given.map(g=>g.amount)));
 log('  person sheet:',(await txt(pp)).slice(0,260));
 await rec(pp,'250','بنزين');const t1=Date.now();
 log('6 person recorded 250; owner sees it after (s):',await ownerSees(op,250,130));
 // person closes and reopens the app later (token gone), records again
 await pp.reload();await sleep(2500);await pp.evaluate(()=>{const b=document.querySelector('[data-act="pmOpen"]');b&&b.click()});await sleep(800);
 if(!(await pp.$('#pmAmt'))){await pp.evaluate(()=>document.querySelector('[data-act="pmOpen"]')?.click());await sleep(600)}
 await rec(pp,'120','موقف');
 log('7 after reopening the app, person recorded 120 (no «حدّث» tap); owner sees it after (s):',await ownerSees(op,120,130));
 // the person's sign-in ran out (more than an hour), records again with one tap on «احفظ»
 await pp.evaluate(()=>localStorage.setItem('masrofat_pm_tok',JSON.stringify({tok:'x',exp:1})));await pp.reload();await sleep(2500);
 if(!(await pp.$('#pmAmt'))){await pp.evaluate(()=>document.querySelector('[data-act="pmOpen"]')?.click());await sleep(600)}
 await rec(pp,'75','مياه');
 log('9 sign-in expired, person tapped «احفظ» 75 once; owner sees it after (s):',await ownerSees(op,75,130),'; Google windows asked:',await pp.evaluate(()=>window.__reqs||0));
 const so2=await E.S(op);const x=so2.people[0];log('8 owner person card: given',x.given.reduce((a,g)=>a+g.amount,0),'entries',x.entries.map(e=>e.amount).join('+'),'; owner daily total',so2.periods[0].daily.reduce((a,d)=>a+d.amount,0),'(must stay',spentBefore,'= no double count)');{const cf=Object.values(E.F.files).find(f=>f.name.startsWith('masrofati-ohda'));const leak=cf&&/"(gs|ec)"\s*:/.test(cf.content||'');log('10 shared file has no phone-only times (gs/ec):',!leak);if(leak)log('errors: gs/ec leaked into the shared file')}
 log('  person entries',(await E.PMst(pp)).entries.map(e=>e.amount+(e.sent?'✓':'✗')).join(' '));
 log('errors owner',JSON.stringify(op.errs),'person',JSON.stringify(pp.errs));
 require('fs').writeFileSync(E.OUT+'res-'+(process.env.TAG||'x')+'.txt',R.join('\n'));await b.close()})();
