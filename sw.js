/* Offline support. Change VERSION whenever any file changes, so phones pick up the update. */
const VERSION='food-ranks-1',FONTS='food-ranks-fonts';
const CORE=['./','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
const CSS='https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700&family=Titan+One&display=swap';
async function fonts(){
  const c=await caches.open(FONTS),r=await fetch(CSS,{mode:'cors'});if(!r.ok)return;
  const urls=[...(await r.clone().text()).matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m=>m[1]);
  await Promise.all(urls.map(async u=>{if(!await c.match(u)){const f=await fetch(u,{mode:'cors'});if(f.ok)await c.put(u,f)}}));
  await c.put(CSS,r);
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(VERSION);
  await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));
  await fonts().catch(()=>{}); /* without them the phone's own font is used */
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('food-ranks-')&&k!==VERSION&&k!==FONTS)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url),mine=u.origin===location.origin,font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!mine&&!font)return;
  e.respondWith((async()=>{
    if(font)return await (await caches.open(FONTS)).match(e.request.url)||fetch(e.request);
    const c=await caches.open(VERSION);
    return await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})||fetch(e.request);
  })());
});
