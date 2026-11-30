// Pocket App Kit: keeps the start page and the 5 apps on the device, so they open with no internet after the first visit.
const V='pak-1.2-bee3b1ca5e';
const FILES=["./", "grocery-budget/", "grocery-budget/manifest.webmanifest", "grocery-budget/icon-180.png", "grocery-budget/icon-192.png", "grocery-budget/icon-512.png", "what-should-i-cook/", "what-should-i-cook/manifest.webmanifest", "what-should-i-cook/icon-180.png", "what-should-i-cook/icon-192.png", "what-should-i-cook/icon-512.png", "gift-matchmaker/", "gift-matchmaker/manifest.webmanifest", "gift-matchmaker/icon-180.png", "gift-matchmaker/icon-192.png", "gift-matchmaker/icon-512.png", "packing-list/", "packing-list/manifest.webmanifest", "packing-list/icon-180.png", "packing-list/icon-192.png", "packing-list/icon-512.png", "bill-splitter/", "bill-splitter/manifest.webmanifest", "bill-splitter/icon-180.png", "bill-splitter/icon-192.png", "bill-splitter/icon-512.png"];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('pak-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  // "folder/index.html" and "folder" are the same page as "folder/"
  let p=u.pathname.replace(/index\.html$/,'');
  const last=p.split('/').pop();if(last&&last.indexOf('.')<0)p+='/';
  e.respondWith(
    caches.match(p,{ignoreSearch:true}).then(hit=>hit||fetch(r).catch(()=>r.mode==='navigate'?caches.match('./'):Response.error()))
  );
});
