const {chromium}=require('playwright');const F=require('./fake.js');const OUT=__dirname+'/';
const PORT=process.env.PORT||'8768',BASE='http://localhost:'+PORT+'/index.html';
const SAMS='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
const CHR='Mozilla/5.0 (Linux; Android 14; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const TODAY=new Date().toISOString().slice(0,10);
const D={skin:'beit',lang:'ar',rate:54,cur:'EGP',cats:['مصاريف البيت','بنزين','أكل وشرب','أخرى'],fixedCats:['إيجار'],plans:[],debts:[],profile:{name:'أحمد',home:'',email:'',phone:'',photo:''},wallets:[],
 people:[{id:'px1',name:'هاني',role:'السائق',g:'m',amount:3000,mode:'self',given:[],entries:[]}],
 periods:[{id:'p1',key:TODAY.slice(0,7),start:TODAY.slice(0,8)+'01',end:null,salary:{amount:18000,cur:'EGP'},transfers:[],carry:0,fixed:[],daily:[{id:'d0',date:TODAY,cat:'أكل وشرب',amount:100,note:''}]}]};
async function ctx(b,acct,{ua=CHR,owner=false}={}){const c=await b.newContext({viewport:{width:390,height:844},userAgent:ua,isMobile:true,hasTouch:true});
 await c.route('https://accounts.google.com/gsi/client',r=>r.fulfill({contentType:'text/javascript',body:F.GSI}));
 await c.route('https://apis.google.com/js/api.js',r=>r.fulfill({contentType:'text/javascript',body:F.API}));
 await c.route(/^https:\/\/www\.googleapis\.com\//,F.handle);
 await c.route(/abacus|cibeg|raw\.githubusercontent/,r=>r.abort());
 await c.addInitScript(([acct,owner,s])=>{if(localStorage.getItem('__init'))return;localStorage.setItem('__init','1');localStorage.setItem('__acct',acct);localStorage.setItem('masrofat_feat_seen','1');localStorage.setItem('masrofat_theme','light');
   if(owner){localStorage.setItem('masrofat_elbeit_app_v1',s);localStorage.setItem('masrofat_store','drive');localStorage.setItem('masrofat_look48','1');localStorage.setItem('masrofat_skin','beit');localStorage.setItem('masrofat_seen','64');
     localStorage.setItem('masrofat_gd',JSON.stringify({email:acct}));localStorage.setItem('masrofat_gd_tok',JSON.stringify({tok:'tok:'+acct,exp:Date.now()+3.4e6}))}
   window.open=(u)=>{window.__opened=u;return null};},[acct,owner,JSON.stringify(D)]);
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(/Content Security Policy|Refused to (load|connect|frame|execute)/i.test(m.text()))p.errs.push('CSP: '+m.text().slice(0,120))});p.on('dialog',d=>{p.errs.push('dialog: '+d.message().slice(0,80));d.accept()});return {c,p}}
const acts=p=>p.evaluate(()=>[...document.querySelectorAll('[data-act],[data-open]')].map(e=>(e.dataset.act||'open:'+e.dataset.open)+(e.dataset.id?'#'+e.dataset.id:'')).filter((v,i,a)=>a.indexOf(v)===i).join(' '));
const click=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return 'NOEL '+s;e.click();return 'ok'},sel);
const txt=(p,s='#overlay')=>p.evaluate(s=>(document.querySelector(s)||{}).innerText||'',s).then(t=>t.replace(/\s+/g,' '));
const S=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_elbeit_app_v1')));
const PMst=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('masrofat_pm_v1')||'null'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
module.exports={ctx,acts,click,txt,S,PMst,sleep,BASE,SAMS,CHR,F,OUT};
if(require.main===module)(async()=>{const b=await chromium.launch();const {p}=await ctx(b,'owner@gmail.com',{owner:true});
 await p.goto(BASE);await sleep(2500);console.log('home acts:',await acts(p));console.log('drive files',Object.values(F.files).map(f=>f.name+':'+f.owner));console.log(p.errs);await b.close()})();
