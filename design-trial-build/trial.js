const {chromium}=require('playwright');const O=process.argv[2];(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route(/google|githubusercontent|abacus|cibeg/,r=>r.abort());
await pg.goto('http://localhost:8766/index.html');await pg.waitForTimeout(2500);await pg.screenshot({path:O+'/t-new.png'});
await pg.click('[data-trial="0"]');await pg.waitForTimeout(2500);await pg.screenshot({path:O+'/t-old.png'});
await pg.click('[data-trial="1"]');await pg.waitForTimeout(2500);
await pg.click('#fab');await pg.waitForTimeout(700);await pg.keyboard.type('300');await pg.waitForTimeout(300);console.log(await pg.textContent('#fLeft'));
await pg.click('[data-act="saveDaily"]');await pg.waitForTimeout(800);console.log((await pg.textContent('.bh')).replace(/\s+/g,' ').slice(0,80));
await pg.click('[data-trial="r"]');await pg.waitForTimeout(2500);console.log((await pg.textContent('.bh')).replace(/\s+/g,' ').slice(0,80));
console.log(pg.url(),errs);await b.close()})();
