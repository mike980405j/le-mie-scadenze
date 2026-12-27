// Con Internet usa sempre la versione più recente; senza, l'ultima salvata.
const C='scadenze-app-2',F=['./','porta.js','app.bin','inter.woff2','grotesk.woff2','app.webmanifest','icona-180.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||!r.url.startsWith(self.registration.scope)||r.url.endsWith('/android.bin'))return;
 e.respondWith(caches.open(C).then(async c=>{try{const n=await fetch(r.url,{cache:'no-cache',signal:AbortSignal.timeout?.(6000)});if(n.ok){await c.put(r.url,n.clone());return n}return await c.match(r.url)||n}catch(x){return await c.match(r.url)||Response.error()}}))});
