// Çevrimdışı destek. Oyun dosyalarını değiştirince aşağıdaki SURUM numarasını bir artır.
// Kendi dosyaların (html, js, css) önce internetten kontrol edilir, internet yoksa önbellekten açılır;
// böylece yeni sürüm yayınlandığında eski dosyalar telefonda takılı kalmaz.
const SURUM = 'birdhouse-v10';
const DOSYALAR = ['./', 'index.html', 'css/style.css', 'manifest.json',
  'js/main.js', 'js/data.js', 'js/save.js', 'js/sound.js', 'js/scene.js', 'js/panels.js', 'js/icons.js', 'assets/bird.glb', 'assets/icon-192.png', 'assets/icon-512.png', 'assets/logo-128.png', 'assets/favicon-64.png', 'assets/apple-touch-icon.png'];

self.addEventListener('install', e => {
  // Bir dosya bulunamazsa kurulum bozulmasın diye tek tek eklenir
  e.waitUntil(caches.open(SURUM).then(c => Promise.allSettled(DOSYALAR.map(d => c.add(new Request(d, { cache: 'reload' }))))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x)))));
  self.clients.claim();
});
const onbellegeYaz = (istek, yanit) => { if (yanit && yanit.ok) { const kopya = yanit.clone(); caches.open(SURUM).then(c => c.put(istek, kopya)).catch(() => {}); } };
self.addEventListener('fetch', e => {
  const istek = e.request;
  if (istek.method !== 'GET') return;
  const url = new URL(istek.url);
  // Ses dosyalarına karışma (Safari aralıklı ses isteğini önbellekten sunamaz)
  if (/\.(mp3|ogg|wav)$/i.test(url.pathname)) return;
  const kendi = url.origin === self.location.origin, agir = /\.glb$/i.test(url.pathname);
  if (kendi && !agir) {
    // Önce internet (güncel dosya), olmazsa önbellek
    e.respondWith(fetch(istek, { cache: 'no-cache' }).then(res => { onbellegeYaz(istek, res); return res; })
      .catch(() => caches.match(istek, { ignoreSearch: true }).then(r => r || caches.match('index.html')).then(r => r || new Response('', { status: 504 }))));
    return;
  }
  // Model ve dış kütüphane (sürümü sabit) dosyaları: önce önbellek
  e.respondWith(caches.match(istek).then(r => r || fetch(istek).then(res => { onbellegeYaz(istek, res); return res; }).catch(() => new Response('', { status: 504 }))));
});
