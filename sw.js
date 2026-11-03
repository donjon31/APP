const CACHE='harpex-quiet-nov2-blue-v1';
const BASE=self.registration.scope;
const ASSETS=["","app.html","app.html?v=nov2-blue","simulator.js?v=4","simulator.css?v=3","manifest.webmanifest","harpex-icon-192.png","harpex-icon.svg","app.css?v=nov2-blue","organization.js?v=2","locale.js?v=1","season.js?v=matchday-1","library-core.js?v=scheduling-1","training-oct17.js?v=1","food-date.js?v=1","app.js?v=scheduling-1","workout-drafts.js?v=2","identity.js?v=1","experience.js?v=libraries-1","history.js?v=libraries-1","library-ui.js?v=2","day-food.js?v=1","vendor/zxing-browser-0.2.1.min.js","scanner.js?v=1","smooth.js?v=matchday-1","matchday.js?v=clarity-1","clarity.js?v=1","scheduling.js?v=1","everyday.js?v=recipes-1","meal-shopping.js?v=1","oct17-ui.js?v=1","navigation.js?v=nov2-blue","foedevarer-skabelon.csv","harpex-icon-512.png"].map(path=>BASE+path);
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
