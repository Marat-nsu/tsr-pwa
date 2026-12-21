const key='tsr-v10',assets=['./reader.js','./vendor/pdfjs/build/pdf.min.mjs','./vendor/pdfjs/build/pdf.worker.min.mjs','./oral.js','./tickets.js','./vendor/katex.min.js','./index.html','./app.js','./course.js','./manifest.webmanifest','./192.png','./180.png','./512.png']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 // Fetch a fresh release even if the previous files are still in the HTTP cache.
 const cache=await caches.open(key)
 await cache.addAll(assets.map(path=>new Request(new URL(path,self.location.href),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('tsr-')&&k!==key)await caches.delete(k);await self.clients.claim()})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return
 const url=e.request.mode==='navigate'?'./index.html':e.request
 e.respondWith(caches.open(key).then(async c=>(await c.match(url))||fetch(e.request)))
})
