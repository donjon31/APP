const CACHE='harpex-quiet-strength-15';
const BASE=self.registration.scope;
const ASSETS=["", "index.html", "app.html", "app.html?v=strength", "simulator.css?v=harpex-v3", "simulator.js?v=5", "manifest.webmanifest", "harpex-icon.svg", "harpex-icon-192.png", "harpex-icon-512.png", "strength.css", "strength.js", "journal.js", "progression.js", "img/backs.png","img/build-0.png","img/build-1.png","img/build-2.png", "locations.js","library-strength.js","physique.js","activity.js", "personal.js", "controls.js", "fonts/geist-mono-400.woff2", "fonts/geist-mono-500.woff2", "fonts/geist-500.woff2", "fonts/geist-400.woff2", "fonts/geist-600.woff2"].map(path=>BASE+path);
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>(key.startsWith('puls-shell-')||key.startsWith('harpex-quiet-'))&&key!==CACHE).map(key=>caches.delete(key)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(url.origin!==self.location.origin||!url.href.startsWith(BASE)||e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(response=>{
    if(response.ok){const copy=response.clone();e.waitUntil(caches.open(CACHE).then(cache=>cache.put(e.request,copy)))}
    return response;
  }).catch(()=>caches.match(e.request).then(response=>response||(e.request.mode==='navigate'?caches.match(BASE):Response.error()))));
});
