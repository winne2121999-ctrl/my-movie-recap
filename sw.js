const CACHE='mmr913-v1';
const ASSETS=['./','./index.html','./manifest.json','./icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mmr')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 const root=new URL('./',self.registration.scope); const index=new URL('index.html',root);
 if(e.request.mode==='navigate'&&(u.pathname===root.pathname||u.pathname===index.pathname)){
 e.respondWith(caches.open(CACHE).then(async c=>await c.match(index.href)||fetch(e.request)));return;}
 if(ASSETS.some(a=>new URL(a,root).href===u.href))e.respondWith(caches.open(CACHE).then(async c=>await c.match(e.request)||fetch(e.request)));
});
