// ============================================================
// SES SİSTEMİ
// Varsayılan olarak kodla üretilen basit bip sesleri çalar (dosya gerekmez, 404 hatası oluşmaz).
// Kendi sesini kullanmak istersen:
//   1) Dosyayı GitHub'da şu klasöre yükle:  assets/sesler/   (örnek: assets/sesler/sev.mp3)
//   2) Aşağıdaki VAR_OLAN_SESLER listesine adını yaz, örnek: ['sev', 'yem']
// Kullanılabilir adlar (hepsi .mp3, kısa ve küçük olsun):
//     dokun, sev, yem, su, tik, satin, basari, yetersiz, altin
// Listede olup da dosyası bulunamayan ses, otomatik bip sesine döner; oyun bozulmaz.
// ============================================================
let ctx = null;
export function beep(freq = 600, dur = 0.12, type = 'sine', vol = 0.12) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = vol;
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch (e) {}
}
const gec = (ms, f) => setTimeout(f, ms);

// Yedek bip sesleri
const BIP = {
  dokun:    () => beep(700, .07, 'sine', .08),
  sev:      () => { beep(900, .1); gec(90, () => beep(1200, .12)); },
  yem:      () => { beep(300, .08, 'square', .06); gec(110, () => beep(320, .08, 'square', .05)); },
  su:       () => { beep(900, .08, 'sine', .08); gec(80, () => beep(700, .1, 'sine', .08)); gec(170, () => beep(550, .12, 'sine', .07)); },
  tik:      () => beep(500, .05, 'square', .05),
  satin:    () => { beep(500, .1); gec(100, () => beep(800, .15)); },
  basari:   () => { beep(660, .09, 'triangle'); gec(90, () => beep(880, .09, 'triangle')); gec(180, () => beep(1100, .14, 'triangle')); },
  yetersiz: () => { beep(220, .14, 'sawtooth', .07); gec(130, () => beep(170, .18, 'sawtooth', .07)); },
  altin:    () => beep(1400, .1, 'triangle'),
};
const ADLAR = Object.keys(BIP);
const KLASOR = 'assets/sesler/';
const VAR_OLAN_SESLER = [];   // dosyasını yüklediğin seslerin adlarını buraya yaz
const dosya = {};   // ad -> Audio (var) | false (dosya yok)

// Ses dosyalarını arka planda dene (yoksa sorun olmaz)
export function sesYukle() {
  VAR_OLAN_SESLER.filter(ad => ADLAR.includes(ad)).forEach(ad => {
    try {
      const a = new Audio(); a.preload = 'auto'; a.volume = .7;
      a.addEventListener('error', () => { dosya[ad] = false; }, { once: true });
      a.src = encodeURI(KLASOR + ad + '.mp3'); dosya[ad] = a;
    } catch (e) { dosya[ad] = false; }
  });
}
function cal(ad) {
  const a = dosya[ad];
  if (a) {
    try { a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => BIP[ad]()); } catch (e) { BIP[ad](); }
    return;
  }
  BIP[ad]();
}
export const SES = {};
ADLAR.forEach(ad => { SES[ad] = () => cal(ad); });
// Eski adlar (önceki adımlardan kalan kodlar için)
SES.coin = SES.altin; SES.buy = SES.satin;
