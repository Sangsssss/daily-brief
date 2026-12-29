// 새 자료를 먼저 받고, 안 되면 저장해 둔 것을 보여준다.
const V='brief-6',SHELL=['./','app.css','js/app.js','js/art.js','js/viz.js','js/list.js','js/splash.js','js/demo.js','js/store.js','lib/preact.js','data/learn.json','data/games.json','data/terms.json','data/index.json','data/archive.json','data/now.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  const put=r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r};
  if(u.origin===location.origin)e.respondWith((async()=>{const hit=await caches.match(e.request,{ignoreSearch:true}),net=fetch(e.request,{cache:'no-cache'}).then(put);if(!hit)return net;return Promise.race([net.catch(()=>hit),new Promise(r=>setTimeout(()=>r(hit),3500))])})());
  else if(/jsdelivr|fonts\.g/.test(u.host))e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(put)));
});
