// Pocket App Kit: keeps the start page, the 6 apps and the legal pages on the device, so they open with no internet after the first visit.
const V='pak-1.10-80e498f6c2';
const FILES=["./", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "grocery-budget/", "grocery-budget/manifest.webmanifest", "grocery-budget/icon-180.png", "grocery-budget/icon-192.png", "grocery-budget/icon-512.png", "what-should-i-cook/", "what-should-i-cook/manifest.webmanifest", "what-should-i-cook/icon-180.png", "what-should-i-cook/icon-192.png", "what-should-i-cook/icon-512.png", "gift-matchmaker/", "gift-matchmaker/manifest.webmanifest", "gift-matchmaker/icon-180.png", "gift-matchmaker/icon-192.png", "gift-matchmaker/icon-512.png", "packing-list/", "packing-list/manifest.webmanifest", "packing-list/icon-180.png", "packing-list/icon-192.png", "packing-list/icon-512.png", "bill-splitter/", "bill-splitter/manifest.webmanifest", "bill-splitter/icon-180.png", "bill-splitter/icon-192.png", "bill-splitter/icon-512.png", "pocket-games/", "pocket-games/manifest.webmanifest", "pocket-games/icon-180.png", "pocket-games/icon-192.png", "pocket-games/icon-512.png", "help/", "terms/", "privacy/", "do-not-sell/"];
const OFFLINE='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pocket App Kit</title><body style="font:17px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;margin:0;padding:40px 20px;background:#f6f7f9;color:#16181d"><h1 style="font-size:24px">No internet right now</h1><p>Pocket App Kit is not saved on this device yet. Connect to the internet, open the app again and wait for &ldquo;Ready &#10003;&rdquo;.</p><p><a href="./" style="color:#2147b0;font-weight:700">Try again</a></p>';
self.addEventListener('install',e=>{
  // all or nothing: the worker only becomes active when EVERY file is saved
  e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('pak-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
// a page asks "is everything saved?" before it shows "Ready"
self.addEventListener('message',e=>{
  if(!e.data||e.data.type!=='pak-check'||!e.ports||!e.ports[0])return;
  const port=e.ports[0];
  e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(u=>c.match(u)))).then(rs=>{const have=rs.filter(r=>r&&r.ok).length;port.postMessage({ok:have===FILES.length,have:have,total:FILES.length,v:V})},()=>port.postMessage({ok:false,have:0,total:FILES.length,v:V})));
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  // "folder/index.html" and "folder" are the same page as "folder/"
  let p=u.pathname.replace(/index\.html$/,'');
  const last=p.split('/').pop();if(last&&last.indexOf('.')<0)p+='/';
  e.respondWith(
    // saved copy first; then the network; with no network a page request gets the start page, and if even that is missing
    // a plain "you are offline" page of our own (never the browser's error page)
    caches.match(p,{ignoreSearch:true}).then(hit=>hit||fetch(r).catch(()=>r.mode==='navigate'?caches.match('./').then(s=>s||new Response(OFFLINE,{headers:{'Content-Type':'text/html; charset=utf-8'}})):Response.error()))
  );
});
