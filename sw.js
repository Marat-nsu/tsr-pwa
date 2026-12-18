const key='tsr-v2',assets=['./index.html','./app.js','./course.js','./manifest.webmanifest','./192.png','./180.png','./512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('tsr-')&&k!==key)await caches.delete(k);await self.clients.claim()})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return
 const url=e.request.mode==='navigate'?'./index.html':e.request
 e.respondWith(caches.open(key).then(async c=>(await c.match(url))||fetch(e.request)))
})
