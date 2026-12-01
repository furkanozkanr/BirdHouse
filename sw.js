// Çevrimdışı destek. Dosyaları değiştirince SURUM numarasını artır.
const SURUM = 'birdhouse-v1';
const DOSYALAR = ['./','index.html','css/style.css','js/main.js','js/data.js','js/save.js','js/sound.js','assets/bird.glb','manifest.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    const kopya = res.clone(); caches.open(SURUM).then(c => c.put(e.request, kopya)); return res;
  }).catch(() => r)));
});
