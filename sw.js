// 오프라인에서도 열리게: 화면 파일을 저장해 두고, 인터넷이 되면 항상 새 파일을 먼저 받는다(network-first).
const CACHE='harujjak-v3';
const FILES=['./','index.html','style.css','companion.js','planner.js','snacks.js','chat.js','demo.js','wrong.js','app.js','install.js','study.webp','rest.webp','away.webp','back.webp','icon-192.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  e.respondWith(fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res}).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
