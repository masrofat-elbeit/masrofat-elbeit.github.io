const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const D=__dirname;const rl=n=>JSON.parse(fs.readFileSync(`${D}/rec_${n}/list.json`)).map(([t,f])=>[t,'rec_'+n+'/'+path.basename(f)]);
const RECA=rl('add'),RECB=rl('report'),MKA=JSON.parse(fs.readFileSync(D+'/rec_add/marks.json')),MKB=JSON.parse(fs.readFileSync(D+'/rec_report/marks.json'));
const END=52.3,FPS=30,mode=process.argv[2]||'preview';
(async()=>{
  const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1080,height:1920}})).newPage();
  p.on('pageerror',e=>console.log('ERR',e.message));
  await p.addInitScript(([a,bb,c,d])=>{window.RECA=a;window.RECB=bb;window.MKA=c;window.MKB=d},[RECA,RECB,MKA,MKB]);
  await p.goto('http://localhost:8766/promo7.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
  if(mode==='preview'){for(const t of process.argv.slice(3).map(Number)){await p.evaluate(async t=>await render(t),t);await p.screenshot({path:`${D}/p7_${t}.png`})}}
  else{const dir=D+'/frames7';fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);const N=Math.ceil(END*FPS);
    for(let i=0;i<N;i++){await p.evaluate(async t=>await render(t),i/FPS);await p.screenshot({path:`${dir}/f${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:92})}console.log('frames',N)}
  await b.close();
})();
