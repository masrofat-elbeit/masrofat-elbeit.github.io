const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const st={skin:'beit',bar:['wallets','people','settings'],lang:'ar',theme:'light',dist:'people',periods:[{id:'p1',key:'2026-12',start:'2026-11-29',end:null,salary:{amount:30000,cur:'EGP'},transfers:[],fixed:[],daily:[],extra:[]}],wallets:[],debts:[],plans:[],
 people:[{id:'a1',name:'منى',role:'السكرتيرة',g:'f',amount:3000,mode:'self',given:[{id:'g',date:'2026-11-29',amount:3000}],entries:[]}]};
(async()=>{const b=await chromium.launch();
 for(const [ua,real] of [['chrome',1],['samsung',1],['chrome',0]]){const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,userAgent:ua==='samsung'?'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36':undefined});
 await c.route(/^https:\/\/(?!localhost)/,r=>r.abort());const s0=JSON.parse(JSON.stringify(st));if(!real)delete s0.people;
 await c.addInitScript(s=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('masrofat_elbeit_app_v1',s);sessionStorage.setItem('seeded',1)}},JSON.stringify(s0));
 const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));await p.goto('http://localhost:8765/index.html');await sleep(1200);
 await p.evaluate(()=>{const o=document.querySelector('#overlay [data-act="close"]');o&&o.click()});
 if(!real){await p.evaluate(()=>(document.querySelector('[data-act="pExample"]')||(document.querySelector('[data-tab="people"]').click(),document.querySelector('[data-act="pExample"]'))).click());await sleep(400)}else{await p.evaluate(()=>document.querySelector('[data-tab="people"]').click());await sleep(400)}
 const h0=await p.evaluate(()=>document.querySelector('h1,h2')?.innerText);
 await p.reload();await sleep(1500);
 const t=await p.evaluate(()=>document.body.innerText.slice(0,60).replace(/\n+/g,' / '));
 console.log(ua,real?'real people':'example','before:',h0,'| top after refresh:',t,e)}
 await b.close()})();
