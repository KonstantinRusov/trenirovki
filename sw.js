const CACHE='trenirovki-v4';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./dobavki.html'];

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>/^trenirovki-v[0-9]+$/.test(key) && key!==CACHE)
      .map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET' || !request.url.startsWith(self.registration.scope)) return;
  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      try{const fresh=await fetch(request,{cache:'no-store'}); const c=await caches.open(CACHE); c.put('./index.html',fresh.clone()); return fresh}
      catch(e){
        const cache=await caches.open(CACHE);
        return (await cache.match('./index.html')) || Response.error();
      }
    })());
  }else{
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      if(request.url.includes('dobavki.html')){try{const f=await fetch(request,{cache:'no-store'}); cache.put(request,f.clone()); return f}catch(e){return (await cache.match(request,{ignoreSearch:true}))||Response.error()}}
      return (await cache.match(request)) || fetch(request);
    })());
  }
});
