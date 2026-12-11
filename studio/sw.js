// الاستوديو يعمل دون اتصال بعد أول فتح: ملفاته ومكتبة التعرّف تُحفظ هنا، والنموذج تحفظه المكتبة نفسها في المتصفح
const C = 'q10-studio-v1';
const F = ['./', 'index.html', 'studio.css', 'studio.js', 'studio-dsp.js', 'studio-edit.js', 'studio-ai.js', 'rec-worklet.js', 'meta.json', '../data/m/base.json'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('q10-studio-') && k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.hostname === 'cdn.jsdelivr.net') { // نسخة ثابتة: من الذاكرة أولًا
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((n) => { if (n.ok) { const k = n.clone(); caches.open(C).then((c) => c.put(e.request, k)); } return n; })));
    return;
  }
  if (u.origin !== location.origin || u.hostname.includes('supabase')) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const k = r.clone(); caches.open(C).then((c) => c.put(e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
