const CACHE='mmr931-v1';
const root=new URL('./',self.registration.scope);
const shell=new URL('__offline_shell__',root).href;
const assets=['manifest.json','icon.png'].map(a=>new URL(a,root).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const r=await fetch(root.href,{cache:'reload'});
 if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))throw Error('App shell unavailable');
 const html=await r.text();
 if(!html.includes('V9.3.1 •'))throw Error('App version not ready');
 const c=await caches.open(CACHE);
 await c.put(shell,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
 await c.addAll(assets);
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('mmr')&&k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==root.origin)return;
 if(e.request.mode==='navigate'&&(u.pathname===root.pathname||u.pathname===new URL('index.html',root).pathname)){
 e.respondWith((async()=>{const c=await caches.open(CACHE);try{const net=await fetch(e.request,{cache:'no-store'});if(net.ok&&net.headers.get('content-type')?.includes('text/html'))return net;}catch{}const r=await c.match(shell);return r?new Response(await r.text(),{headers:{'Content-Type':'text/html; charset=utf-8'}}):fetch(e.request);})());return;
 }
 if(assets.includes(u.href))e.respondWith((async()=>await (await caches.open(CACHE)).match(u.href)||fetch(e.request))());
});
