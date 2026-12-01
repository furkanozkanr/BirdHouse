// Çevrimdışı destek. Dosyaları değiştirince SURUM numarasını artır.
const SURUM = 'birdhouse-v6';
const DOSYALAR = ['./', 'index.html', 'css/style.css', 'js/main.js', 'js/data.js', 'js/save.js', 'js/sound.js', 'js/scene.js', 'js/panels.js', 'manifest.json',
  'assets/bird.glb', 'varlıklar/bird.glb', 'varlıklar/kuş.glb'];
self.addEventListener('install', e => {
  // Bir dosya bulunamazsa kurulum bozulmasın diye tek tek eklenir
  e.waitUntil(caches.open(SURUM).then(c => Promise.allSettled(DOSYALAR.map(d => c.add(encodeURI(d))))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Ses dosyalarına karışma (Safari aralıklı ses isteğini önbellekten çalamaz)
  if (/\.(mp3|ogg|wav)$/i.test(new URL(e.request.url).pathname)) return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    if (res.ok) { const kopya = res.clone(); caches.open(SURUM).then(c => c.put(e.request, kopya)).catch(() => {}); }
    return res;
  }).catch(() => new Response('', { status: 504 }))));
});
