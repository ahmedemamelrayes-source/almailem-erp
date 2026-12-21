/* Service worker - ERP المكتب. غيّر رقم النسخة عند كل تحديث لـ erp.html */
const V='erp-v1.10.0';
const SHELL=['./','erp.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return; /* سوبابيس والخطوط والمكتبات تعدّي مباشرة */
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(x=>{const k=x.clone();caches.open(V).then(c=>c.put('erp.html',k));return x}).catch(()=>caches.match('erp.html')));
    return;
  }
  e.respondWith(caches.match(r).then(h=>{const n=fetch(r).then(x=>{if(x.ok){const k=x.clone();caches.open(V).then(c=>c.put(r,k))}return x}).catch(()=>h);return h||n}));
});
