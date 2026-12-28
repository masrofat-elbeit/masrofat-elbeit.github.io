const {chromium}=require('playwright');const OUT=__dirname+'/out/';
const BASE='http://localhost:8765/index.html';
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
const CHR='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const D={skin:'beit',lang:'ar',rate:54,cur:'EGP',cats:['مصاريف البيت','بنزين','أكل وشرب','مواصلات','أخرى'],fixedCats:['إيجار'],plans:[],debts:[],profile:{name:'Ahmed',home:'',email:'',phone:'',photo:''},
 wallets:[{id:'w1',name:'فودافون كاش',start:{EGP:3500},startDate:'2026-12-01',moves:[]}],
 periods:[{id:'p1',key:'2026-12',start:'2026-11-29',end:null,salary:{amount:18000,cur:'EGP'},transfers:[],carry:0,
 fixed:[{id:'f1',name:'الإيجار',cat:'إيجار',amount:5000,paid:true},{id:'f2',name:'الكهرباء',cat:'إيجار',amount:650,paid:false,due:28}],
 daily:[['2026-12-01','بنزين',1000],['2026-12-10','أكل وشرب',275],['2026-12-21','مصاريف البيت',1320],['2026-12-27','مصاريف البيت',390]].map(([date,cat,amount],i)=>({id:'d'+i,date,cat,amount,note:''}))}]};
async function run(b,name,{ua=CHR,scheme='light',data=true,extra={},tabs=['home'],block=false}){
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,colorScheme:scheme,userAgent:ua,isMobile:true,hasTouch:true});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,4).join(' | ')));pg.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text().slice(0,120))});
 await pg.route(/accounts\.google|apis\.google|googleapis\.com\/(drive|upload|oauth)|gstatic\.com\/.*gsi|abacus|cibeg/,r=>r.abort());
 if(block)await pg.route(/google/,r=>r.abort());
 await pg.addInitScript(([s,data,extra])=>{if(data){localStorage.setItem('masrofat_elbeit_app_v1',s);localStorage.setItem('masrofat_store','local');localStorage.setItem('masrofat_look48','1');localStorage.setItem('masrofat_skin','beit');localStorage.setItem('masrofat_seen','64')}
   for(const k in extra)localStorage.setItem(k,extra[k])},[JSON.stringify(D),data,extra]);
 await pg.goto(BASE);await pg.waitForTimeout(2500);
 const res={name,url:pg.url().replace('http://localhost:8765/',''),theme:await pg.evaluate(()=>document.documentElement.getAttribute('data-theme')),skin:await pg.evaluate(()=>document.documentElement.getAttribute('data-skin'))};
 await pg.screenshot({path:OUT+name+'-home.png'});
 res.home=(await pg.evaluate(()=>document.body.innerText)).replace(/\s+/g,' ').slice(0,900);
 for(const t of tabs.slice(1)){try{await pg.evaluate(t=>{const b=document.querySelector(`[data-tab="${t}"]`)||[...document.querySelectorAll('nav button,nav a')].find(x=>x.dataset.t===t||x.dataset.go===t);b&&b.click()},t);await pg.waitForTimeout(900);await pg.screenshot({path:OUT+name+'-'+t+'.png'});res[t]=(await pg.evaluate(()=>document.querySelector('#view')?.innerText||'')).replace(/\s+/g,' ').slice(0,600)}catch(e){res[t]='ERR '+e.message}}
 res.errs=errs;await ctx.close();return res}
(async()=>{const b=await chromium.launch();const R=[];
 R.push(await run(b,'chrome-light',{tabs:['home','wallets','reports','settings']}));
 if(process.env.ONE){require('fs').writeFileSync(OUT+'r1.json',JSON.stringify(await run(b,'one',{}),null,1));await b.close();return}
 R.push(await run(b,'chrome-dark',{scheme:'dark',tabs:['home','wallets','reports','settings']}));
 R.push(await run(b,'samsung-first',{ua:SAMS}));
 R.push(await run(b,'new-visitor',{data:false}));
 R.push(await run(b,'google-blocked',{block:true,tabs:['home','settings']}));
 require('fs').writeFileSync(OUT+'r.json',JSON.stringify(R,null,1));await b.close()})();
