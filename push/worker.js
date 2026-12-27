// «مصروفاتي» notifications. This small server never sees any numbers, names or entries.
// It keeps only: a random code for each owner, and the address Chrome/Samsung gave his phone for notifications.
// When a person records a custody expense, their app sends only that random code here,
// and this server wakes the owner's phone with an EMPTY notification; his app shows «وصل مصروف جديد من العهدة».
// Secrets (VAPID_PRIV) live in Cloudflare, never in this repository.
const OK_ORIGINS=[/^https:\/\/masrofat-elbeit\.github\.io$/,/^http:\/\/localhost(:\d+)?$/];
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4)),c=>c.charCodeAt(0));
let KEY=null;
async function signKey(env){if(KEY)return KEY;const pub=ub64(env.VAPID_PUB);
  KEY=await crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:b64u(pub.slice(1,33)),y:b64u(pub.slice(33,65)),d:env.VAPID_PRIV,ext:true},{name:'ECDSA',namedCurve:'P-256'},false,['sign']);return KEY}
async function vapid(env,endpoint){const aud=new URL(endpoint).origin,enc=o=>b64u(new TextEncoder().encode(JSON.stringify(o)));
  const h=enc({typ:'JWT',alg:'ES256'}),p=enc({aud,exp:Math.floor(Date.now()/1000)+12*3600,sub:'https://masrofat-elbeit.github.io/privacy.html'});
  const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},await signKey(env),new TextEncoder().encode(h+'.'+p));
  return `vapid t=${h}.${p}.${b64u(sig)}, k=${env.VAPID_PUB}`}
const goodT=t=>typeof t==='string'&&/^[A-Za-z0-9_-]{20,40}$/.test(t);
const goodSub=s=>s&&typeof s.endpoint==='string'&&/^https:\/\/[a-z0-9.-]+\//i.test(s.endpoint)&&s.endpoint.length<800;
export default{async fetch(req,env,ctx){
  const o=req.headers.get('Origin')||'',allow=OK_ORIGINS.some(r=>r.test(o));
  const H={'Access-Control-Allow-Origin':allow?o:'https://masrofat-elbeit.github.io','Access-Control-Allow-Methods':'GET,POST','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin','Content-Type':'application/json'};
  const J=(x,s=200)=>new Response(JSON.stringify(x),{status:s,headers:H});
  if(req.method==='OPTIONS')return new Response(null,{headers:H});
  const p=new URL(req.url).pathname;
  if(p==='/key')return J({key:env.VAPID_PUB});
  if(req.method!=='POST'||!allow)return J({error:'no'},403);
  let b;try{b=await req.json()}catch(e){return J({error:'bad'},400)}
  if(!goodT(b.t))return J({error:'bad'},400);
  if(p==='/sub'){if(!goodSub(b.sub))return J({error:'bad'},400);
    const l=JSON.parse(await env.PUSH.get('s:'+b.t)||'[]').filter(s=>s.endpoint!==b.sub.endpoint&&s.endpoint!==b.old);
    l.push({endpoint:b.sub.endpoint});await env.PUSH.put('s:'+b.t,JSON.stringify(l.slice(-5)));return J({ok:1})}
  if(p==='/unsub'){const l=JSON.parse(await env.PUSH.get('s:'+b.t)||'[]').filter(s=>s.endpoint!==b.endpoint);
    if(l.length)await env.PUSH.put('s:'+b.t,JSON.stringify(l));else await env.PUSH.delete('s:'+b.t);return J({ok:1})}
  if(p==='/ping'){
    // at most one notification every 15 seconds for each owner (kept in the edge cache, no storage writes)
    const ck=new Request('https://rl.invalid/'+b.t),cache=caches.default;if(await cache.match(ck))return J({ok:1,later:1});
    ctx.waitUntil(cache.put(ck,new Response('1',{headers:{'Cache-Control':'max-age=15'}})));
    const l=JSON.parse(await env.PUSH.get('s:'+b.t)||'[]');let gone=[];
    await Promise.all(l.map(async s=>{try{const r=await fetch(s.endpoint,{method:'POST',headers:{TTL:'86400',Urgency:'high',Topic:'ohda',Authorization:await vapid(env,s.endpoint),'Content-Length':'0'}});if(r.status===404||r.status===410)gone.push(s.endpoint)}catch(e){}}));
    if(gone.length){const k=l.filter(s=>!gone.includes(s.endpoint));ctx.waitUntil(k.length?env.PUSH.put('s:'+b.t,JSON.stringify(k)):env.PUSH.delete('s:'+b.t))}
    return J({ok:1,sent:l.length-gone.length})}
  return J({error:'no'},404)}};
