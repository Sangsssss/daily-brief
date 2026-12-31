// 저장해 둔 앱을 바로 열고, 새 버전을 받으면 열려 있는 화면을 바로 새로 연다. 버전은 화면 코드가 바뀐 배포에서만 바뀐다. 자료는 늘 새것을 먼저 찾는다.
const H='',V='brief-'+(H||'dev'),FONT='tick-font',SHELL=['./','app.css','manifest.webmanifest','icons/t180.png','js/app.js','js/art.js','js/viz.js','js/list.js','js/splash.js','js/demo.js','js/store.js','js/chat.js','js/claude.js','js/ask.js','lib/preact.js','data/home.json','data/learn.json','data/games.json','data/terms.json','data/f-app.json','data/f-dev.json','data/f-design.json','data/s-app.json','data/s-money.json','data/now.json'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(SHELL.map(u=>new Request(u,{cache:'no-cache'})));
  // 배포가 퍼지는 중이라 옛 index.html 을 받았으면 저장하지 않고 다음에 다시 받는다
  if(H&&!(await(await c.match('./')).text()).includes(H)){await caches.delete(V);throw Error('배포가 아직 퍼지는 중')}
  await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const old=(await caches.keys()).filter(x=>x!==V&&x!==FONT);await Promise.all(old.map(x=>caches.delete(x)));await self.clients.claim();if(old.length)for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{})})()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  const put=(r,n)=>{if(r.ok){const c=r.clone();caches.open(n).then(x=>x.put(q,c))}return r};
  if(u.origin===location.origin){const hit=()=>caches.open(V).then(c=>c.match(q,{ignoreSearch:true}));
    if(/\/data\//.test(u.pathname))e.respondWith((async()=>{const h=await hit(),n=fetch(q,{cache:'no-cache'}).then(r=>put(r,V));if(!h)return n;return Promise.race([n.catch(()=>h),new Promise(r=>setTimeout(()=>r(h),1200))])})());
    else e.respondWith(hit().then(h=>h||fetch(q)))}
  else if(/jsdelivr|fonts\.g/.test(u.host))e.respondWith(caches.match(q).then(h=>h||fetch(q).then(r=>put(r,FONT))));
});
