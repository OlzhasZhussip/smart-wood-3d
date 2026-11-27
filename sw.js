// Smart Wood 3D: офлайн-работа и приём файлов через «Поделиться»
const CACHE='sw3d-v2';
const SHELL=['./','index.html','manifest.webmanifest','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method==='POST'&&url.pathname.endsWith('/share')){
    e.respondWith((async()=>{
      const form=await e.request.formData();const f=form.get('file');
      if(f){const c=await caches.open('sw3d-shared');await c.put('shared-file',new Response(f,{headers:{'x-name':encodeURIComponent(f.name||'model.b3d')}}))}
      return Response.redirect('./?shared=1',303);
    })());
    return;
  }
  if(e.request.method!=='GET')return;
  // сначала сеть (чтобы обновления доходили), без сети — кэш
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
