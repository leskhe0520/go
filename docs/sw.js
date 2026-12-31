// 인터넷 없이도 열리게 한다. 새것을 먼저 찾고, 안 되면 담아 둔 것을 쓴다
const C='baduk-dca7142f85';
self.addEventListener('install',e=>e.waitUntil((async()=>{await(await caches.open(C)).addAll(['./','manifest.json','manifest-en.json','manifest-ja.json','manifest-zh.json','icon-192.png','icon-512.png']);self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!=C&&k.startsWith('baduk-'))await caches.delete(k);await clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET')return;if(u.origin==location.origin||/fonts\.g/.test(u.host))e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./'))))});
