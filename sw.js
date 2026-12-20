// Offline support. The app opens straight from the phone's copy, with or without internet,
// and quietly fetches the newest version in the background for the next time it opens.
const CACHE='masrofat-v76';
const FONTS='masrofat-fonts'; // Google Fonts, kept across versions so the app looks the same offline
const REM='masrofat-remind'; // reminder names and dates, written by the app on this phone (never sent anywhere)
const FILES=['./','./index.html','./manifest.webmanifest','./icon2-192.png','./icon2-512.png','./icon3-180.png','./qr.png','./icon3-maskable-512.png','./logo.png','./privacy.html','./looks/beit-ar.webp','./looks/beit-en.webp','./looks/classic-ar.webp','./looks/classic-en.webp','./looks/mizan-ar.webp','./looks/mizan-en.webp','./looks/raseed-ar.webp','./looks/raseed-en.webp','./looks/daftar-ar.webp','./looks/daftar-en.webp','./looks/hassala-ar.webp','./looks/hassala-en.webp','./looks/lamsa-ar.webp','./looks/lamsa-en.webp'];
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
  const key=nav?'./index.html':req; // the page is the same with or without ?install=1
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(key,{ignoreSearch:nav});
    const fresh=fetch(req,{cache:'no-cache'}).then(r=>{if(r.ok&&!u.search)c.put(nav?'./index.html':req,r.clone());else if(r.ok&&nav)c.put('./index.html',r.clone());return r});
    if(hit){e.waitUntil(fresh.catch(()=>{}));return hit} // open instantly from the phone; update in the background
    try{return await timeout(fresh,8000)}catch(err){return (await c.match('./index.html'))||Response.error()}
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
      {body:ar?'افتح «مصروفات البيت» لتسجّله مدفوعًا.':'Open Home Expenses to mark it paid.',icon:'icon2-192.png',tag:key,lang:ar?'ar':'en',dir:ar?'rtl':'ltr',data:{url:'./index.html'}});
    sent.add(key)}
  // evening reminder to record the day, only if nothing was recorded today (the app keeps the date of the last expense here)
  if(j.daily&&now.getHours()>=20&&j.daily.last!==t&&!sent.has('daily|'+t)){
    await self.registration.showNotification(ar?'سجّلت مصروفات اليوم؟':'Recorded today\'s spending?',{body:ar?'لم تسجّل شيئًا اليوم. اضغط هنا لتضيف ما صرفته.':'Nothing recorded today. Tap to add what you spent.',icon:'icon2-192.png',tag:'daily|'+t,lang:ar?'ar':'en',dir:ar?'rtl':'ltr',data:{url:'./index.html'}});
    sent.add('daily|'+t)}
  j.sent=[...sent].slice(-200);await c.put(url,new Response(JSON.stringify(j),{headers:{'Content-Type':'application/json'}}))}
self.addEventListener('periodicsync',e=>{if(e.tag==='masrofat-due')e.waitUntil(remind())});
self.addEventListener('message',e=>{if(e.data==='remind-now')e.waitUntil(remind())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws)if('focus' in w)return w.focus();return clients.openWindow('./index.html')}))});
