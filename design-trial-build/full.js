const {chromium}=require('playwright');const O=process.argv[2];(async()=>{const b=await chromium.launch();
for(const dark of [false,true]){const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,colorScheme:dark?'dark':'light'});const pg=await ctx.newPage();
await pg.route(/google|githubusercontent|abacus|cibeg/,r=>r.abort());await pg.goto('http://localhost:8766/index.html');await pg.waitForTimeout(2500);
await pg.evaluate(()=>document.getElementById('trialbar').style.display='none');
await pg.screenshot({path:O+'/full-'+(dark?'dark':'light')+'.png',fullPage:true});
if(!dark){await pg.click('.env[data-qcat="بنزين"]');await pg.waitForTimeout(700);await pg.keyboard.type('250');await pg.waitForTimeout(300);await pg.click('[data-act="saveDaily"]');await pg.waitForTimeout(800);
console.log(await pg.textContent('.env[data-qcat="بنزين"]'));}
await ctx.close()}await b.close()})();
