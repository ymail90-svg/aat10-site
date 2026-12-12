// يحفظ الموقع وكل المصاحف على الجهاز عند أول فتح، فيعمل بعدها دون اتصال
const C='q10-v293-bsm-page-start';
const F=['./','index.html','app.js','jaafar-sample.js','app.css','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','favicon-32.png','fonts/UthmanicHafs_V22.woff2','fonts/wardan-low-waw.ttf','fonts/Amiri-Regular.ttf','fonts/AmiriQuran-Regular.ttf','data/riwayat.json','data/farsh-pairs.json','data/m/base.json','data/m/sila.json','data/m/hisham.json','data/m/warsh.json','data/m/shuba.json','data/m/duri.json','data/m/susi.json','data/m/bazzi.json','data/m/qunbul.json','fonts/bazzi.woff2','fonts/qunbul.otf','fonts/UthmanicSousi-v3.woff2','data/m/khalaf.json','data/m/kisai.json','data/m/khalaf10.json','data/m/yaqub.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&!k.startsWith('q10-data-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));}return r})
   .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));});
