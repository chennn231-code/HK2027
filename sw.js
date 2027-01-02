const CACHE="hk27-202701020834";
const FILES=["./","./index.html","./manifest.webmanifest","./apple-touch-icon.png","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&!k.startsWith("hk27-rem")).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function timeout(ms){return new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),ms))}
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET")return;
  const url=new URL(req.url);
  if(url.origin!==location.origin)return;
  const isPage=req.mode==="navigate"||url.pathname.endsWith("/")||url.pathname.endsWith("index.html");
  if(isPage){
    e.respondWith((async()=>{
      try{
        const res=await Promise.race([fetch(req),timeout(4000)]);
        if(res&&res.ok){const c=await caches.open(CACHE);c.put("./index.html",res.clone())}
        return res;
      }catch(_){
        const c=await caches.open(CACHE);
        return (await c.match("./index.html"))||(await c.match("./"))||Response.error();
      }
    })());
    return;
  }
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{if(res.ok){const cl=res.clone();caches.open(CACHE).then(c=>c.put(req,cl))}return res})));
});
