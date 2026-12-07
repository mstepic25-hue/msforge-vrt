/* MS Forge Vrt – rad bez interneta */
const C='msvrt-v1.11.1';
const FILES=['./','index.html','app.js','plan.js','light.js','water.js','view3d.js','sheet.js','data.js','climate.js','loc.js','majstor.js','majstor-data.js','majstor-data-2.js','lib/leaflet.js','lib/leaflet.css','lib/images/marker-icon.png','lib/images/marker-icon-2x.png','lib/images/marker-shadow.png','three.min.js','mjeri.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','majstor-dl3d.js','img/dl/g01_p1_dobro.webp','img/dl/g01_p1_lose.webp','img/dl/g01_p2_dobro.webp','img/dl/g01_p2_lose.webp','img/dl/g01_p3_dobro.webp','img/dl/g01_p3_lose.webp','img/dl/g04_p1_dobro.webp','img/dl/g04_p1_lose.webp','img/dl/g04_p2_dobro.webp','img/dl/g04_p2_lose.webp','img/dl/g04_p3_dobro.webp','img/dl/g04_p3_lose.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
