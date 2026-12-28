// Offline support. The app opens straight from the phone's copy, with or without internet,
// and quietly fetches the newest version in the background for the next time it opens.
const CACHE='masrofat-v114';
const FONTS='masrofat-fonts'; // Google Fonts, kept across versions so the app looks the same offline
const REM='masrofat-remind'; // reminder names and dates, written by the app on this phone (never sent anywhere)
const FILES=['./','./index.html','./manifest.webmanifest','./mic-192.png','./mic-512.png','./mic-180.png','./qr.png','./mic-maskable-512.png','./logo.png','./privacy.html','./features.html','./picker-key.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>r.ok&&c.put(f,r)).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==FONTS&&k!==REM).map(k=>caches.delete(k)))));self.clients.claim()});
const timeout=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),ms))]);
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){ // fonts: phone's copy first
    e.respondWith(caches.open(FONTS).then(c=>c.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok||r.type==='opaque')c.put(req,r.clone());return r}))));return}
  if(u.origin!==location.origin)return; // Google Drive, Google sign-in and the dollar rate go straight to the network
  const nav=req.mode==='navigate';
  const app=nav&&/\/(index\.html)?$/.test(u.pathname); // only the app itself is kept as index.html; other pages (privacy, features, stats) keep their own copy
  const key=app?'./index.html':nav?u.origin+u.pathname:req; // the page is the same with or without ?install=1
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(key,{ignoreSearch:nav});
    const fresh=fetch(req,{cache:'no-cache'}).then(r=>{if(r.ok&&r.type==='basic'&&(nav||!u.search))c.put(key,r.clone());return r});
    if(hit){e.waitUntil(fresh.catch(()=>{}));return hit} // open instantly from the phone; update in the background
    try{return await timeout(fresh,8000)}catch(err){return (await c.match(key,{ignoreSearch:true}))||(app?null:await c.match('./'+u.pathname.split('/').pop()+(/\.html$/.test(u.pathname)?'':'.html')))||(await c.match('./index.html'))||Response.error()}
  }));
});

// Reminders while the app is closed: Android wakes the installed app once or twice a day (periodic sync);
// it reads the names and dates the app kept on the phone and shows a notification the day before and on the day.
const dstr=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
async function remind(){
  const c=await caches.open(REM),url=new URL('__remind',self.registration.scope).href,r=await c.match(url);if(!r)return;
  let j;try{j=await r.json()}catch(e){return}
  const now=new Date(),t=dstr(now),tm=dstr(new Date(now.getTime()+864e5)),ar=j.lang!=='en',sent=new Set(j.sent||[]);
  for(const x of j.items||[]){const when=x.date===t?'d':x.date===tm?'t':null;if(!when)continue;const key=x.id+'|'+x.date+'|'+when;if(sent.has(key))continue;
    await self.registration.showNotification(ar?(when==='d'?'اليوم موعد: ':'غدًا موعد: ')+x.name:(when==='d'?'Due today: ':'Due tomorrow: ')+x.name,
      {body:ar?'افتح «مصروفاتي» لتسجّله مدفوعًا.':'Open Masrofati to mark it paid.',icon:'mic-192.png',tag:key,lang:ar?'ar':'en',dir:ar?'rtl':'ltr',data:{url:'./index.html'}});
    sent.add(key)}
  // evening reminder to record the day, only if nothing was recorded today (the app keeps the date of the last expense here)
  if(j.daily&&now.getHours()>=20&&j.daily.last!==t&&!sent.has('daily|'+t)){
    await self.registration.showNotification(ar?'سجّلت مصروفات اليوم؟':'Recorded today\'s spending?',{body:ar?'لم تسجّل شيئًا اليوم. اضغط هنا لتضيف ما صرفته.':'Nothing recorded today. Tap to add what you spent.',icon:'mic-192.png',tag:'daily|'+t,lang:ar?'ar':'en',dir:ar?'rtl':'ltr',data:{url:'./index.html'}});
    sent.add('daily|'+t)}
  j.sent=[...sent].slice(-200);await c.put(url,new Response(JSON.stringify(j),{headers:{'Content-Type':'application/json'}}))}
self.addEventListener('periodicsync',e=>{if(e.tag==='masrofat-due')e.waitUntil(remind())});
self.addEventListener('message',e=>{if(e.data==='remind-now')e.waitUntil(remind())});
// v84: someone recorded a custody expense. The message carries no numbers; the app fetches them from Google Drive when opened.
self.addEventListener('push',e=>{e.waitUntil((async()=>{let ar=true;try{const r=await (await caches.open(REM)).match(new URL('__remind',self.registration.scope).href);if(r)ar=(await r.json()).lang!=='en'}catch(x){}
  await self.registration.showNotification(ar?'مصروفاتي':'Masrofati',{body:ar?'وصل مصروف جديد من العهدة. اضغط لتراه.':'A new allowance expense arrived. Tap to see it.',icon:'mic-192.png',tag:'ohda',renotify:true,lang:ar?'ar':'en',dir:ar?'rtl':'ltr',data:{url:'./index.html'}})})())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws)if('focus' in w)return w.focus();return clients.openWindow('./index.html')}))});
