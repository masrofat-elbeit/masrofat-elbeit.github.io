// Fake Google for tests: sign-in, Picker, and an in-memory Drive with drive.file rules
const GSI=`(function(){window.google=window.google||{};google.accounts={oauth2:{initTokenClient(c){return{requestAccessToken(o){window.__reqs=(window.__reqs||0)+1;window.__lastPrompt=o&&o.prompt;setTimeout(()=>c.callback({access_token:'tok:'+localStorage.getItem('__acct'),expires_in:3600}),40)}}},hasGrantedAllScopes:()=>true,revoke(){}}}})();`;
const API=`(function(){const P={ViewId:{DOCS:'docs'},DocsViewMode:{LIST:'list'},Action:{LOADED:'loaded',PICKED:'picked',CANCEL:'cancel'},Feature:{MULTISELECT_ENABLED:'m'},
 DocsView:function(){this.ids='';this.setMimeTypes=()=>this;this.setFileIds=i=>{this.ids=i;return this};this.setOwnedByMe=()=>this;this.setMode=()=>this},
 PickerBuilder:function(){const b=this;let v,cb,tok;['setLocale','setDeveloperKey','setAppId','setTitle','enableFeature','setOrigin'].forEach(k=>b[k]=()=>b);b.addView=x=>{v=x;return b};b.setOAuthToken=t=>{tok=t;return b};b.setCallback=c=>{cb=c;return b};
  b.build=()=>({setVisible(){window.__pickers=(window.__pickers||0)+1;setTimeout(()=>{cb({action:'loaded'});fetch('https://www.googleapis.com/__pick?id='+encodeURIComponent(v.ids),{headers:{Authorization:'Bearer '+tok}}).then(()=>setTimeout(()=>cb({action:'picked',docs:[{id:v.ids}]}),60))},60)},dispose(){}});return b}};
 window.gapi={load(n,o){const cb=typeof o==='function'?o:o.callback;window.google=window.google||{};google.picker=P;setTimeout(cb,10)}}})();`;
const files={};let seq=1;const log=[];
function acct(req){const a=(req.headers()['authorization']||'').replace('Bearer tok:','');return a}
function can(f,a){return f.owner===a||(f.perms.includes(a)&&f.picked.includes(a))}
function parseMultipart(body){const parts=body.split(/--masrofat[a-z0-9]+/).map(p=>p.trim()).filter(p=>p&&p!=='--');const js=parts.map(p=>p.slice(p.indexOf('\r\n\r\n')+4).trim());return {meta:JSON.parse(js[0]),content:js[1]}}
async function handle(route){const req=route.request(),u=new URL(req.url()),a=acct(req),m=req.method(),p=u.pathname;const J=(o,s=200)=>route.fulfill({status:s,contentType:'application/json',body:JSON.stringify(o)});
 if(!a)return J({error:'auth'},401);
 if(a.startsWith('EXPIRED'))return J({error:'auth'},401);
 log.push(a+' '+m+' '+p+u.search.slice(0,40));
 if(p==='/__pick'){const f=files[u.searchParams.get('id')];if(f&&!f.picked.includes(a))f.picked.push(a);return J({})}
 if(p.endsWith('/about'))return J({user:{emailAddress:a}});
 let mm;
 if(p==='/upload/drive/v3/files'&&m==='POST'){const {meta,content}=parseMultipart(req.postData());const id='F'+(seq++);files[id]={id,name:meta.name,owner:a,perms:[],picked:[],content,appProperties:meta.appProperties||{},v:1};return J({id})}
 if((mm=p.match(/^\/upload\/drive\/v3\/files\/([^/]+)$/))&&m==='PATCH'){const f=files[mm[1]];if(!f||!can(f,a))return J({},404);
   if(u.searchParams.get('uploadType')==='multipart'){const {meta,content}=parseMultipart(req.postData());f.content=content;if(meta.appProperties)f.appProperties=meta.appProperties}else f.content=req.postData();f.v++;return J({id:f.id})}
 if((mm=p.match(/^\/drive\/v3\/files\/([^/]+)\/permissions$/))&&m==='POST'){const f=files[mm[1]];if(!f||!can(f,a))return J({},404);const b=JSON.parse(req.postData());f.perms.push(b.emailAddress.toLowerCase());return J({id:'perm'})}
 if((mm=p.match(/^\/drive\/v3\/files\/([^/]+)\/permissions$/))&&m==='GET')return J({permissions:[]});
 if((mm=p.match(/^\/drive\/v3\/files\/([^/]+)$/))&&m==='GET'){const f=files[mm[1]];if(!f||!can(f,a))return J({error:'notFound'},404);
   if(u.searchParams.get('alt')==='media')return route.fulfill({status:200,contentType:'application/json',body:f.content});
   return J({id:f.id,trashed:false,appProperties:f.appProperties,owners:[{emailAddress:f.owner}]})}
 if((mm=p.match(/^\/drive\/v3\/files\/([^/]+)$/))&&m==='DELETE'){const f=files[mm[1]];if(!f)return J({},404);if(f.owner!==a)return J({},403);delete files[mm[1]];log.push(['delete',mm[1],a]);return J({})}
 if(p==='/drive/v3/files'&&m==='GET'){const q=u.searchParams.get('q')||'';const n=(q.match(/name='([^']+)'/)||[])[1];const mine=/'me' in owners/.test(q);
   const l=Object.values(files).filter(f=>(!n||f.name===n)&&(mine?f.owner===a:can(f,a)||(f.perms.includes(a))));return J({files:l.map(f=>({id:f.id,appProperties:f.appProperties}))})}
 return J({})}
module.exports={GSI,API,files,log,handle};
