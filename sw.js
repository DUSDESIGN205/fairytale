/* 한 번 받은 놀이터는 기기에 담아 두고, 새 판이 올라왔을 때만 다시 받는다 */
const C='fairy-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function latest(){
  try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),2500);
    const r=await fetch('version.txt?'+Date.now(),{cache:'no-store',signal:ctl.signal});clearTimeout(t);
    return r.ok?(await r.text()).trim():null;}catch(e){return null;}
}
async function page(req){
  const c=await caches.open(C),hit=await c.match('index'),ver=await c.match('ver');
  const cur=await latest();
  if(hit){const old=ver?(await ver.text()).trim():'';if(cur===null||cur===old)return hit;}
  try{
    const r=await fetch(req.url,{cache:'no-store'});
    if(r.ok&&cur!==null){await c.put('index',r.clone());await c.put('ver',new Response(cur));}
    return r;
  }catch(e){if(hit)return hit;throw e;}
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin===location.origin&&/\/voice_\w+\.bin$/.test(u.pathname)){e.respondWith((async()=>{
    const c=await caches.open(C),hit=await c.match(e.request.url);if(hit)return hit;
    const r=await fetch(e.request);
    if(r.ok){for(const k of await c.keys())if(new URL(k.url).pathname===u.pathname)await c.delete(k);await c.put(e.request.url,r.clone());}
    return r;})());return;}
  if(e.request.mode==='navigate'&&u.origin===location.origin)e.respondWith(page(e.request));
});
