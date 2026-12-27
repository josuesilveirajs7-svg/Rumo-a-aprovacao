const C='guia-concursos-v113';
const ARQ=['./','index.html','conteudo.js','app.js','pdf.min.js','pdf.worker.min.js','manifest.json','icon-192.png','icon-512.png'];
/* abre pelo que já está salvo no celular; versão nova é baixada por trás e vale na abertura seguinte */
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ARQ.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('guia-concursos-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
