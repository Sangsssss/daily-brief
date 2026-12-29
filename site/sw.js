// 저장해 둔 앱을 바로 열고, 새 버전은 뒤에서 받아 다음 실행부터 쓴다. 버전은 배포할 때 바뀐다.
const V='brief-7',FONT='tick-font',SHELL=['./','app.css','manifest.webmanifest','icons/t180.png','js/app.js','js/art.js','js/viz.js','js/list.js','js/splash.js','js/demo.js','js/store.js','lib/preact.js','data/home.json','data/learn.json','data/games.json','data/terms.json','data/now.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==FONT).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  const put=(r,n)=>{if(r.ok){const c=r.clone();caches.open(n).then(x=>x.put(q,c))}return r};
  if(u.origin===location.origin){const hit=()=>caches.match(q,{ignoreSearch:true});
    if(u.pathname.endsWith('/home.json'))e.respondWith((async()=>{const h=await hit(),n=fetch(q,{cache:'no-cache'}).then(r=>put(r,V));if(!h)return n;return Promise.race([n.catch(()=>h),new Promise(r=>setTimeout(()=>r(h),1200))])})());
    else e.respondWith(hit().then(h=>h||fetch(q).then(r=>/\/days\//.test(u.pathname)?put(r,V):r)))}
  else if(/jsdelivr|fonts\.g/.test(u.host))e.respondWith(caches.match(q).then(h=>h||fetch(q).then(r=>put(r,FONT))));
});
