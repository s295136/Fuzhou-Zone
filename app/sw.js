// 浮洲容積模擬：離線快取。先用手機裡的版本秒開，背景再向伺服器確認有沒有新版。
const CACHE='fuzhou-app-v5';
const CORE=['./','index.html','../fuzhou.json','../osm.json','../huisheng-lite.json','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','cover.jpg','transit.json','https://unpkg.com/deck.gl@8.9.35/dist.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const tag=r=>r&&(r.headers.get('etag')||r.headers.get('last-modified')||r.headers.get('content-length'));
async function notify(){for(const c of await self.clients.matchAll())c.postMessage({type:'fz-updated'})}
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.hostname.includes('open-meteo'))return;           // 即時天氣：一律上網抓
  const same=url.origin===location.origin;
  const cdn=/unpkg\.com|fonts\.(googleapis|gstatic)\.com/.test(url.hostname);
  if(!same&&!cdn)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const key=same&&url.pathname.endsWith('/')?new Request(new URL('./',location).href):req;
    const hit=await c.match(key,{ignoreSearch:same});
    // 網頁本身：先連網拿最新版（最多等 4 秒），離線或太慢才用手機裡的版本
    if(req.mode==='navigate'||(same&&/\.html?$|\/$/.test(url.pathname))){
      const net=fetch(req,{cache:'no-cache'}).then(async r=>{if(r&&r.ok)await c.put(key,r.clone());return r}).catch(()=>null);
      const r=await Promise.race([net,new Promise(ok=>setTimeout(()=>ok(null),4000))]);
      if(r&&r.ok)return r;
      if(hit){e.waitUntil(net);return hit}
      return (await net)||new Response('離線中，且手機裡還沒有這個頁面',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}});
    }
    const net=fetch(req,{cache:same?'no-cache':'default'}).then(async r=>{
      if(r&&(r.ok||r.type==='opaque')){
        if(hit&&same&&tag(hit)&&tag(r)&&tag(hit)!==tag(r))notify();
        await c.put(key,r.clone());
      }
      return r}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    return (await net)||new Response('離線中，且手機裡還沒有這份資料',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}});
  })());
});
