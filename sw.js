// Çevrimdışı önbellek
const C='alupro-v7';const F=['./',"OrbitControls.js","README.md","app.css","app.js","apple-touch-icon.png","buray-amblem.png","cephe.js","core.js","data.js","dograma.js","html2canvas.min.js","icon-192.png","icon-512-maskable.png","icon-512.png","index.html","jspdf.umd.min.js","manifest.webmanifest","three.min.js","view3d.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&new URL(e.request.url).origin===location.origin){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));}return res;}).catch(()=>caches.match('./index.html'))));});
