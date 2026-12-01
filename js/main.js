import * as THREE from 'three';
import { loadGame, saveGame, resetGame } from './save.js';
import { SES, sesYukle } from './sound.js';
import { COLORS, ITEMS, CATEGORIES, CONSUMABLES, NAME_MAX, TUNING, moodLevel } from './data.js';
import { renderer, scene, camera, bird, pivot, foodPile, waterTop, setLook, setBirdColor, setBlink, setWings, setFocus, updateCamera, animateScene, resizeScene, screenOf, hitsBird, pulseFood, pulseWater, setSwingRide, swingPose } from './scene.js';
import { renderShop, renderHouse, renderBird } from './panels.js';
import { ikon } from './icons.js';

let S = loadGame();
const $ = id => document.getElementById(id);
const item = id => ITEMS.find(i => i.id === id);
const play = k => { if (S.sound && SES[k]) SES[k](); };
const save = () => { S.lastSeen = Date.now(); saveGame(S); };
const yuzde = v => Math.min(100, Math.max(0, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const cleanName = raw => String(raw || '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim();
const kusAdi = () => S.name || 'Kuşum';
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const kusHex = () => (COLORS.find(c => c.id === S.color) || COLORS[1]).hex;
// Sayfadaki data-ik="ad" olan yerlere çizilmiş ikon koyar (data-ikc = isteğe bağlı renk)
document.querySelectorAll('[data-ik]').forEach(e => { e.innerHTML = ikon(e.dataset.ik, e.dataset.ikc); });
sesYukle();

// ---------- Kuşun durumu ----------
const lvl = () => moodLevel(S.happy);
// [animasyon durumu, yazı]. Yazı mutluluk seviyesinden gelir.
function mood() {
  const yazi = lvl().label;
  if (happyT > 0) return ['happy', yazi];
  if (S.satiety < 25) return ['hungry', yazi];
  if (S.water < 25) return ['thirsty', yazi];
  if (S.happy < 25) return ['sad', yazi];
  return ['normal', yazi];
}
function updateBirdPanel() {
  const yaz = (id, v, t) => { const b = $(id + 'B'), x = $(id + 'T'); if (b) b.style.width = Math.round(v) + '%'; if (x) x.textContent = t; };
  yaz('bHappy', S.happy, `${lvl().label} · %${Math.round(S.happy)}`);
  yaz('bSat', S.satiety, '%' + Math.round(S.satiety));
  yaz('bWat', S.water, '%' + Math.round(S.water));
  const n = $('bNameT'); if (n) n.textContent = kusAdi();
  const r = COLORS.find(c => c.id === S.color) || COLORS[1], c = $('bColorT'); if (c) c.innerHTML = ikon('kus', r.hex) + ' ' + r.name;
}
let lastCoins = S.coins, sonShop = '';
function animEkle(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
const yaz = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; };   // sadece değişince DOM'a yaz
const yazH = (id, h) => { const e = $(id); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };   // ikonlu (HTML) yazı, sadece değişince
const olcek = (id, v) => { const e = $(id); if (e) e.style.transform = `scaleX(${Math.max(.02, v / 100)})`; };
function ui() {
  yazH('birdName', ikon('kus', kusHex()) + ' ' + esc(kusAdi()));
  yaz('coins', S.coins.toLocaleString('tr-TR'));
  const cp = $('coinPill');
  if (S.coins > lastCoins) animEkle(cp, 'bump');          // altın artınca sayaç küçük bir zıplama yapar
  else if (S.coins < lastCoins) animEkle(cp, 'spend');    // harcayınca küçülüp geri döner
  lastCoins = S.coins;
  [['hap', S.happy], ['sat', S.satiety], ['wat', S.water]].forEach(([k, v]) => {
    yaz(k + 'Txt', String(Math.round(v))); olcek(k + 'Bar', v); $(k + 'M').classList.toggle('low', v < 25);
  });
  yaz('foodBd', String(S.stock)); yaz('waterBd', String(S.waterStock));
  yazH('mood', ikon(lvl().e) + ' ' + lvl().label);
  if (tab === 'bird') updateBirdPanel();
  else if (tab === 'shop' && sonShop !== `${S.coins}|${S.stock}|${S.waterStock}`) render();   // mağaza açıkken yem/su/altın değişirse kartlar yenilenir
}
const renkHex = id => (COLORS.find(c => c.id === id) || COLORS[1]).hex;
function refresh() { setLook(S); setBirdColor(renkHex(S.color)); ui(); save(); }
function toast(t, ik) { const e = $('toast'); if (ik) e.innerHTML = esc(t) + ' ' + ikon(ik); else e.textContent = t; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 1700); }
function yetersiz() { play('yetersiz'); toast('Yeterli altının yok.'); animEkle($('coinPill'), 'shake'); }

// Yukarı süzülen yazı/kalp efektleri. Aynı anda en fazla 10 öğe (telefon performansı için).
let yuzenSayi = 0, kalpSayi = 0;
function yuzdur(t, x, y, cls = '', dx = 0, gecikme = 0) {
  if (yuzenSayi >= 10) return;
  const e = document.createElement('div'); e.className = 'float ' + cls; if (t.charAt(0) === '<') e.innerHTML = t; else e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px';
  if (dx) e.style.setProperty('--dx', dx + 'px');
  if (gecikme) e.style.animationDelay = gecikme + 's';
  yuzenSayi++; let bitti = false;
  const kaldir = () => { if (bitti) return; bitti = true; e.remove(); yuzenSayi--; if (cls.includes('heart')) kalpSayi--; };
  e.addEventListener('animationend', kaldir); setTimeout(kaldir, 1900);
  $('app').appendChild(e);
}
const floatText = (t, x, y, cls = '') => yuzdur(t, x, y, cls);
function kalpler(x, y) {   // en fazla 6 kalp aynı anda
  [ikon('kalp', '#ff4d7d'), ikon('kalp', '#ff8fb8'), ikon('kalp', '#ff6f9c')].forEach((k, i) => { if (kalpSayi >= 6 || yuzenSayi >= 10) return; kalpSayi++; yuzdur(k, x + rnd(-14, 14), y + rnd(0, 18), 'heart', rnd(-38, 38), i * .12); });
}
const birdScreen = () => screenOf(bird, .8);

// Kuşun başının üstünde kısa konuşma balonu; kuş hareket ederse balon da onu takip eder
let bubbleT = 0;
function balonKonumla() {
  const b = $('bubble'), [x, y] = screenOf(bird, 1.0);
  b.style.transform = `translate(${Math.min(Math.max(x, 70), innerWidth - 70)}px,${Math.max(y, 100)}px) translate(-50%,-100%)`;
}
function say(t, ik) { const b = $('bubble'); if (ik) b.innerHTML = esc(t) + ' ' + ikon(ik); else b.textContent = t; bubbleT = 2.2; balonKonumla(); b.classList.add('show'); }
let lastMood = null;

// Oyun kapalıyken geçen süreye göre değerler yumuşakça azalır (belli bir seviyenin altına inmez)
function catchUp() {
  const dk = (Date.now() - (S.lastSeen || Date.now())) / 60000;
  if (dk < .5) return;
  const o = TUNING.offline, m = Math.min(dk, o.maxMin);
  const azalt = (v, dakika, alt) => v > alt ? Math.max(alt, v - dakika * m) : v;
  S.satiety = azalt(S.satiety, o.sat, o.satFloor);
  S.water = azalt(S.water, o.water, o.waterFloor);
  S.happy = azalt(S.happy, o.happy, o.happyFloor);
}

// ---------- Hareket durumu ----------
let happyT = 0, lastPet = 0, hop = 0, hopAmp = .6, squash = 0;
let flapT = 0, flapping = false, blinkT = 3, blinkP = -1, lastAct = performance.now(), boost = 0;
const FLAP_SURE = .9;
const dokundu = () => { lastAct = performance.now(); };
const hizlan = (ms = 900) => { boost = performance.now() + ms; };

// Eylemler: kuş yeme/suluğa/salıncağa gider, işini yapar, geri döner
const EYLEM = {
  eat:   { tx: -.7, ty: .25, tz: .55, dur: 3.2, gaga: true, kx: -1.15, kz: 1 },
  drink: { tx: .7,  ty: .25, tz: .55, dur: 3.2, gaga: true, kx: 1.15,  kz: 1 },
  swing: { tx: .3,  ty: 1.7, tz: -1,  dur: 6.5, gaga: false },
};
let act = null, seq = null, idleT = 4, lastIdle = '';
function eylemBasla(tip) {
  act = { tip, t: 0, ayrildi: false, ...EYLEM[tip] }; seq = null; flapT = FLAP_SURE * .8; hizlan(4000);
}
const eylemK = a => { const m = .7, k = Math.max(0, Math.min(1, a.t / m, (a.dur - a.t) / m)); return k * k * (3 - 2 * k); };

// Boşta davranışlar: aynı anda tek bir tane, rastgele ve doğal aralıklarla
function dizi(adimlar) { seq = { adimlar, i: 0, t: 0 }; }
function bosta() {
  const h = S.happy / 100, uzgun = S.happy < 25;
  const secenekler = [
    ['bak', 3], ['etraf', 2],
    ['zipla', uzgun ? 0 : .8 + h * 3], ['kanat', uzgun ? 0 : h * 2.5],
    ['salincak', !uzgun && S.placed.includes('t_swing') ? 1.5 : 0],
  ].filter(x => x[1] > 0 && x[0] !== lastIdle);
  let r = Math.random() * secenekler.reduce((a, x) => a + x[1], 0), tip = secenekler[0][0];
  for (const x of secenekler) { r -= x[1]; if (r <= 0) { tip = x[0]; break; } }
  lastIdle = tip;
  const yon = Math.random() < .5 ? -1 : 1, bas = uzgun ? .22 : 0;
  let sure = 0;
  if (tip === 'bak') dizi([{ yaw: yon * rnd(.5, .9), pitch: bas, dur: rnd(1.2, 2.4) }, { yaw: 0, pitch: bas, dur: .3 }]);
  else if (tip === 'etraf') dizi([{ yaw: -yon * .8, pitch: bas, dur: .9 }, { yaw: yon * .8, pitch: bas, dur: 1.1 }, { yaw: -yon * .35, pitch: bas, dur: .6 }, { yaw: 0, pitch: bas, dur: .3 }]);
  else if (tip === 'zipla') { hop = 1; hopAmp = .18 + h * .3; sure = .6; }
  else if (tip === 'kanat') { flapT = FLAP_SURE; if (hop <= 0) { hop = 1; hopAmp = .15; } sure = 1; }
  else if (tip === 'salincak') eylemBasla('swing');
  // Mutluysa aralar kısa, üzgünse uzun (yaklaşık 2.5 - 9 saniye)
  idleT = (2.5 + (1 - h) * 6) * rnd(.75, 1.4) + sure;
}

// ---------- Etkileşim ----------
const MESAJLAR = ['Ne güzel!', 'Çok sevdi!'];
function pet() {
  const now = performance.now(); if (now - lastPet < 450) return; lastPet = now;   // art arda hızlı dokunmada animasyonlar üst üste binmez
  const gain = Math.random() < .3 ? 2 : 1;
  S.coins += gain; S.happy = yuzde(S.happy + TUNING.petHappy); dokundu();
  happyT = 8; hop = 1; hopAmp = .6; squash = 1; flapT = FLAP_SURE; seq = null; hizlan(2500); play('sev'); play('altin');
  const [x, y] = birdScreen();
  yuzdur('+' + gain + ' Altın', x, y - 10, 'gold');
  kalpler(x, y + 10);
  say(MESAJLAR[Math.random() < .5 ? 0 : 1], 'kalp');
  refresh();
}
// Kuşa dokunma alanı geniş: kuşun şekline değil, çevresine de dokunulabilir
function kusaYakin(cx, cy) {
  const [bx, by] = screenOf(bird, .6), boy = Math.abs(screenOf(bird, 1.2)[1] - screenOf(bird, 0)[1]);
  return Math.hypot(cx - bx, cy - by) < Math.max(64, boy * .7);
}
renderer.domElement.addEventListener('pointerdown', e => {
  if (hitsBird(e.clientX, e.clientY) || kusaYakin(e.clientX, e.clientY)) { if (performance.now() - lastPet >= 450) play('dokun'); pet(); }
});
function feed() {
  if (S.satiety >= 95) return toast(kusAdi() + ' şu an tok!', 'yem');
  if (S.bowl >= 5) return toast('Yem kabı dolu!');
  if (S.stock <= 0) { play('yetersiz'); return toast('Yemin kalmadı. Mağazadan yem al', 'sepet'); }
  const acikti = S.satiety < 50;
  S.stock--; S.bowl++; S.satiety = 100; S.happy = yuzde(S.happy + TUNING.feedHappy); dokundu();
  eylemBasla('eat'); pulseFood(); play('yem'); say('Afiyet olsun!', 'yem');
  const [x, y] = screenOf(foodPile, .7); floatText(ikon('bugday'), x, y, 'h');
  if (acikti) { S.coins++; yuzdur('+1 Altın', x, y - 30, 'gold'); play('altin'); }
  refresh();
}
function water() {
  if (S.water >= 95) return toast('Suluk zaten dolu!');
  if (S.waterStock <= 0) { play('yetersiz'); return toast('Suyun kalmadı. Mağazadan su al', 'sepet'); }
  const susamisti = S.water < 50;
  S.waterStock--; S.water = 100; S.happy = yuzde(S.happy + TUNING.waterHappy); dokundu();
  eylemBasla('drink'); pulseWater(); play('su'); say('Mis gibi su!', 'su');
  const [x, y] = screenOf(waterTop, .7); floatText(ikon('su'), x, y, 'h');
  if (susamisti) { S.coins++; yuzdur('+1 Altın', x, y - 30, 'gold'); play('altin'); }
  refresh();
}
const ACTS = { pet, feed, water };

// ---------- Paneller (Kuşum, Ev ve Mağaza) ----------
let tab = 'home', view = null;
const sheet = $('sheet');
// Kuşum ekranı açıkken kamera kuşa yaklaşır ve kuş panelin üstünde büyük görünür
const updateFocus = () => { setFocus(tab === 'bird' ? sheet.offsetTop : null); hizlan(900); };
function setTab(t) {
  tab = (tab === t) ? 'home' : t; view = null;
  document.querySelectorAll('#nav [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  document.body.classList.toggle('bird-open', tab === 'bird');
  sheet.classList.toggle('bird', tab === 'bird');
  if (tab === 'home') { sheet.classList.add('hidden'); return updateFocus(); }
  sheet.classList.remove('hidden'); sheet.scrollTop = 0; render(); updateFocus();
}
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => b.dataset.act ? ACTS[b.dataset.act]() : setTab(b.dataset.tab));
// Buton sesi tek yerden (eylem ve satın alma butonlarının kendi sesi var)
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b && !b.matches('[data-act],[data-buy],[data-cons],[data-reset],#nameOk')) play('tik');
}, true);
function render() {
  const st = sheet.scrollTop, yazilan = $('newName') ? $('newName').value : null; // yazdığın isim kaybolmasın
  sheet.innerHTML = '<button class="x" data-close aria-label="Kapat">' + ikon('kapat') + '</button>' + (tab === 'shop' ? renderShop(S) : tab === 'bird' ? renderBird(S) : renderHouse(S, view));
  if (yazilan !== null && $('newName')) $('newName').value = yazilan;
  sheet.scrollTop = st; sonShop = `${S.coins}|${S.stock}|${S.waterStock}`;
}
let sonSatin = 0;
const coklu = i => !!CATEGORIES.find(c => c.id === i.cat).multi;
function ac(i) { if (coklu(i)) { if (!S.placed.includes(i.id)) S.placed.push(i.id); } else S.sel[i.cat] = i.id; }
sheet.addEventListener('click', e => {
  const t = e.target.closest('[data-close],[data-cat],[data-cons],[data-buy],[data-use],[data-color],[data-rename],[data-sound],[data-reset]'); if (!t) return;
  const d = t.dataset;
  if ('close' in d) return setTab(tab);
  if ('cat' in d) { view = d.cat || null; sheet.scrollTop = 0; return render(); }
  if (d.cons) {
    const c = CONSUMABLES.find(x => x.id === d.cons); if (!c) return;
    if (S.coins < c.price) return yetersiz();
    S.coins -= c.price; S[c.key] += c.amount; sonSatin = performance.now(); play('satin'); toast('Satın alındı!', 'parilti');   // yem/su: stok artar
  }
  else if (d.buy) {
    const i = item(d.buy); if (!i) return;
    if (S.owned.includes(i.id)) return toast('Bu ürüne zaten sahipsin', 'tik');   // aynı ürün ikinci kez alınmaz
    if (S.coins < i.price) return yetersiz();
    S.coins -= i.price; S.owned.push(i.id); ac(i); sonSatin = performance.now(); play('satin'); toast('Satın alındı!', 'parilti');
  } else if (d.use) {
    if (performance.now() - sonSatin < 450) return;   // satın alırken çift dokunuş, yeni ürünü hemen kaldırmasın
    const i = item(d.use); if (!i) return;
    if (coklu(i)) S.placed = S.placed.includes(i.id) ? S.placed.filter(x => x !== i.id) : [...S.placed, i.id]; else S.sel[i.cat] = i.id;
  } else if (d.color) {
    const c = COLORS.find(x => x.id === d.color); if (!c) return;
    if (!S.ownedColors.includes(c.id)) {   // ücretli renkler için hazır (şimdilik hepsi ücretsiz)
      if (S.coins < c.price) return yetersiz();
      S.coins -= c.price; S.ownedColors.push(c.id); sonSatin = performance.now(); play('satin'); toast('Satın alındı!', 'parilti');
    }
    S.color = c.id; hop = 1; hopAmp = .3; hizlan(); dokundu();
  }
  else if ('rename' in d) {
    const n = cleanName($('newName').value); if (!n) { play('yetersiz'); return toast('Bir isim yaz!'); }
    S.name = n; $('newName').value = n; play('basari'); toast('İsim kaydedildi', 'tik'); dokundu();
  }
  else if ('sound' in d) { S.sound = !S.sound; if (S.sound) SES.tik(); }
  else if ('reset' in d) { if (confirm('Tüm ilerleme silinsin mi?')) { resetGame(); location.reload(); } return; }
  refresh(); render();
});
// İsim kutusunda Enter'a basınca kaydet
sheet.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'newName') { e.preventDefault(); const b = sheet.querySelector('[data-rename]'); if (b) b.click(); } });

// ---------- İsim ekranı (ilk giriş) ----------
function askName() {
  const giris = $('nameInput');
  $('modal').classList.remove('hidden');
  const tamam = () => {
    const n = cleanName(giris.value);
    if (!n) { giris.classList.add('err'); play('yetersiz'); return toast('Kuşuna bir isim vermelisin!'); }
    S.name = n; $('modal').classList.add('hidden'); play('basari'); refresh(); toast(n + ' ile tanış! Sev butonuna bas', 'kalp');
  };
  $('nameOk').onclick = tamam;
  giris.onkeydown = e => { if (e.key === 'Enter') tamam(); };
  giris.oninput = () => giris.classList.remove('err');
}

let boyutT = 0;
const yenidenBoyutla = () => { clearTimeout(boyutT); boyutT = setTimeout(() => { resizeScene(); updateFocus(); }, 80); };
addEventListener('resize', yenidenBoyutla); addEventListener('orientationchange', yenidenBoyutla); resizeScene();
// Uygulama arka plana gidince kaydet, geri gelince geçen süreyi yumuşakça hesapla
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else { catchUp(); refresh(); } });
addEventListener('pagehide', save);

// ---------- Zamanla değişim (6 saniyede bir) ----------
function tick() {
  S.satiety = Math.max(0, S.satiety - TUNING.satDrop);
  S.water = Math.max(0, S.water - TUNING.waterDrop);
  if ((performance.now() - lastAct) / 1000 > TUNING.idleSec && S.happy > TUNING.happyFloor) S.happy = Math.max(TUNING.happyFloor, S.happy - TUNING.happyDrop);
  ui(); setLook(S); save();
}

// ---------- Döngü ----------
// Pil tasarrufu: kuş sakinken ~30 kare/sn, hareket varken tam akıcılık. Sekme gizliyken tarayıcı zaten durdurur.
const clock = new THREE.Clock(); let acc = 0, eatClock = 0, sonKare = 0;
let hataSay = 0;
function loop(ts) { requestAnimationFrame(loop); try { kare(ts); } catch (e) { if (hataSay++ < 3) console.warn('Kare hatası:', e); } }
function kare(ts) {
  const aktif = act || seq || hop > 0 || flapT > 0 || squash > 0 || happyT > 0 || bubbleT > 0 || performance.now() < boost;
  if (ts - sonKare < (aktif ? 15 : 32)) return;
  sonKare = ts;
  const dt = Math.min(clock.getDelta(), .1), t = clock.elapsedTime;
  acc += dt; eatClock += dt; happyT = Math.max(0, happyT - dt);
  hop = Math.max(0, hop - dt * 2.2); squash = Math.max(0, squash - dt * 2.5); flapT = Math.max(0, flapT - dt);
  if (acc >= TUNING.tickSec) { acc = 0; tick(); }
  // Kuş ara sıra yem kabından kendiliğinden yer
  if (eatClock >= 45) { eatClock = 0; if (S.bowl > 0 && !act) { S.bowl--; eylemBasla('eat'); pulseFood(); refresh(); } }
  const m = mood()[0], h = S.happy / 100;
  if (lastMood === null) lastMood = m;
  if (m !== lastMood) {
    lastMood = m;
    const msg = { hungry: [kusAdi() + ' acıktı! Yem ver.', 'yem'], thirsty: [kusAdi() + ' susadı. Su ver.', 'su'], sad: [kusAdi() + ' biraz üzgün. Onu sev!', 'suratUzgun'] }[m];
    if (msg && $('modal').classList.contains('hidden')) toast(msg[0], msg[1]);
  }
  // Konuşma balonu kuşu takip eder
  if (bubbleT > 0) { bubbleT -= dt; if (bubbleT <= 0) $('bubble').classList.remove('show'); else balonKonumla(); }
  // Göz kırpma (ara sıra çift kırpma)
  blinkT -= dt;
  if (blinkT <= 0) { blinkT = Math.random() < .2 ? .25 : rnd(2, 5.5); blinkP = 0; }
  if (blinkP >= 0) { blinkP += dt / .18; if (blinkP >= 1) { blinkP = -1; setBlink(0); } else setBlink(Math.sin(blinkP * Math.PI)); }
  // Boşta davranış: meşgul değilse süre dolunca yeni bir tane seç
  if (!act && !seq && happyT <= 0 && flapT <= 0 && hop <= 0) { idleT -= dt; if (idleT <= 0) bosta(); }
  // Kanat çırpma
  let titre = 0;
  if (flapT > 0) { const env = Math.sin((1 - flapT / FLAP_SURE) * Math.PI); setWings(env, .1 + env * (.4 + .5 * Math.sin(t * 28))); flapping = true; titre = env * Math.sin(t * 28) * .02; }
  else if (flapping) { setWings(0, 0); flapping = false; }
  // Konum: mutluluk yüksekse daha hareketli, düşükse daha sakin
  const hareket = .3 + .7 * h;
  let x = Math.sin(t * .35) * .6 * hareket, z = 0;
  let y = 1.4 + Math.sin(t * (m === 'happy' ? 5 : 1.8)) * (m === 'happy' ? .02 : .006 + .008 * h) + Math.sin(hop * Math.PI) * hopAmp + titre;
  let yawHedef = 0, pitchHedef = m === 'sad' ? .28 : m === 'hungry' || m === 'thirsty' ? .12 : S.happy < 50 ? .06 : 0, rollHedef = 0;
  if (m === 'happy') yawHedef = Math.sin(t * 5) * .4;
  if (seq) {
    const a = seq.adimlar[seq.i]; yawHedef = a.yaw; pitchHedef = a.pitch;
    seq.t += dt; if (seq.t >= a.dur) { seq.t = 0; if (++seq.i >= seq.adimlar.length) seq = null; }
  }
  if (act) {
    act.t += dt;
    if (!act.ayrildi && act.t > act.dur - .7) { act.ayrildi = true; flapT = FLAP_SURE * .8; }   // dönerken kanat çırpar
    const k = eylemK(act);
    if (act.t >= act.dur) { if (act.tip === 'swing') setSwingRide(false); act = null; }
    else {
      if (act.tip === 'swing') setSwingRide(k > .5);
      const kx = act.tip === 'swing' ? swingPose.dx * k : 0, ky = act.tip === 'swing' ? swingPose.dy * k : 0;
      x += (act.tx - x) * k + kx; z = act.tz * k; y += (act.ty - y) * k + ky + (act.gaga ? Math.sin(k * Math.PI) * .25 : 0);
      if (act.gaga) {   // yeme/suluğa dön, gagayla küçük hareketler yap
        yawHedef = Math.atan2(act.kx - x, act.kz - z) * k;
        pitchHedef = k * (.5 + Math.sin(t * 13) * .2);
      } else { yawHedef = 0; rollHedef = -swingPose.dx * .3 * k; }
    }
  }
  bird.position.set(x, y, z);
  const sq = Math.sin(squash * Math.PI) * .12, nefes = Math.sin(t * (m === 'sad' ? 1.4 : 2.2)) * .015;
  bird.scale.set(1 + sq * .5 - nefes * .5, 1 - sq + nefes, 1 + sq * .5 - nefes * .5);
  const f = Math.min(1, dt * 6);
  pivot.rotation.y += (yawHedef - pivot.rotation.y) * f;
  pivot.rotation.x += (pitchHedef - pivot.rotation.x) * Math.min(1, dt * 8);
  pivot.rotation.z += ((rollHedef - yawHedef * .1) - pivot.rotation.z) * f;
  updateCamera(dt);
  animateScene(t, dt);
  renderer.render(scene, camera);
}
catchUp(); refresh(); requestAnimationFrame(loop); if (!S.name) askName();
window.__bh = 1; { const y = $('yukleniyor'); if (y) y.remove(); }   // oyun hazır: yükleme ekranını kaldır
