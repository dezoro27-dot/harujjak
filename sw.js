// 오프라인에서도 열리게: 화면 파일을 저장해 두고, 인터넷이 되면 항상 새 파일을 먼저 받는다(network-first).
const CACHE='harujjak-v60';
const FILES=['./','index.html','style.css','companion.js','planner.js','snacks.js','chat.js','demo.js','wrong.js','app.js','install.js','push-config.js','push.js','subjects.js','exam.js','week.js','vault.js','mood.js','focus.js','photo.js','dress.js','cheer.js','guard.js','cookie.js','voice.js','etc.js','flow.js','repeat.js','target.js','play.js','dokkaebi.js','startcheck.js','focusview.js','momopup.js','momoday.js','petname.js','stretch.js','study.webp','rest.webp','away.webp','back.webp','icon-192.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  e.respondWith(fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res}).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});

// 앱을 닫아도 오는 알림
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch{d={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'하루짝 · 모모',{body:d.body||'',tag:d.tag||'harujjak',icon:'icon-192.png',badge:'icon-192.png',lang:'ko',data:{url:d.url&&d.url.startsWith(self.registration.scope)?d.url:self.registration.scope}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    const url=e.notification.data?.url||self.registration.scope,open=list.find(c=>c.url.startsWith(self.registration.scope));
    if(!open)return clients.openWindow(url);
    return (url!==self.registration.scope&&open.navigate?open.navigate(url).catch(()=>open):Promise.resolve(open)).then(c=>(c||open).focus());
  }));
});
