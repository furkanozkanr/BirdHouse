import * as THREE from 'three';
import { loadGame, saveGame, resetGame } from './save.js';
import { SES } from './sound.js';
import { COLORS, ITEMS, CATEGORIES, CONSUMABLES, NAME_MAX, TUNING, moodLevel } from './data.js';
import { renderer, scene, camera, bird, pivot, foodPile, waterTop, setLook, setBirdColor, setBlink, setWings, setFocus, updateCamera, animateScene, resizeScene, screenOf, hitsBird } from './scene.js';
import { renderShop, renderHouse, renderBird } from './panels.js';

let S = loadGame();
const $ = id => document.getElementById(id);
const item = id => ITEMS.find(i => i.id === id);
const play = k => { if (S.sound) SES[k](); };
const save = () => { S.lastSeen = Date.now(); saveGame(S); };
const yuzde = v => Math.min(100, Math.max(0, v));
const cleanName = raw => String(raw || '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim();
const kusAdi = () => S.name || 'Kuşum';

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
  const r = COLORS.find(c => c.id === S.color) || COLORS[1], c = $('bColorT'); if (c) c.textContent = r.e + ' ' + r.name;
}
function ui() {
  $('birdName').textContent = '🐦 ' + kusAdi();
  $('coins').textContent = S.coins;
  $('satTxt').textContent = Math.round(S.satiety); $('waterTxt').textContent = Math.round(S.water);
  $('foodBd').textContent = S.stock; $('waterBd').textContent = S.waterStock;
  $('mood').textContent = lvl().label;
  if (tab === 'bird') updateBirdPanel();
}
const renkHex = id => (COLORS.find(c => c.id === id) || COLORS[1]).hex;
function refresh() { setLook(S); setBirdColor(renkHex(S.color)); ui(); save(); }
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 1700); }
function floatText(t, x, y, cls = '') { const e = document.createElement('div'); e.className = 'float ' + cls; e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; $('app').appendChild(e); setTimeout(() => e.remove(), 1100); }
const birdScreen = () => screenOf(bird, .8);
// Kuşun başının üstünde kısa konuşma balonu (birkaç saniye sonra kaybolur)
function say(t) {
  const b = $('bubble'), [x, y] = screenOf(bird, 1.0);
  b.textContent = t; b.style.left = Math.min(Math.max(x, 70), innerWidth - 70) + 'px'; b.style.top = Math.max(y, 100) + 'px';
  b.classList.add('show'); clearTimeout(say.t); say.t = setTimeout(() => b.classList.remove('show'), 2200);
}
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

// ---------- Etkileşim ----------
let happyT = 0, lastPet = 0, hop = 0, hopAmp = .6, squash = 0, eatT = 0, drinkT = 0, lookT = 0, lookTarget = 0, autoHopT = 6;
let flapT = 0, flapping = false, autoFlapT = 8, blinkT = 3, blinkP = -1, lastAct = performance.now();
const FLAP_SURE = .9;
const dokundu = () => { lastAct = performance.now(); };
function pet() {
  const now = performance.now(); if (now - lastPet < 450) return; lastPet = now;
  const gain = Math.random() < .3 ? 2 : 1;
  S.coins += gain; S.happy = yuzde(S.happy + TUNING.petHappy); dokundu();
  happyT = 8; hop = 1; hopAmp = .6; squash = 1; flapT = FLAP_SURE; play('sev'); play('coin');
  const [x, y] = birdScreen();
  floatText('+' + gain + ' 🪙', x, y);
  floatText('❤️', x - 30 + Math.random() * 20, y + 10, 'h'); floatText('💗', x + 25 + Math.random() * 20, y + 20, 'h');
  say('Ne güzel! ❤️');
  refresh();
}
renderer.domElement.addEventListener('pointerdown', e => { if (hitsBird(e.clientX, e.clientY)) pet(); });
function feed() {
  if (S.satiety >= 95) return toast(kusAdi() + ' şu an tok! 🍗');
  if (S.bowl >= 5) return toast('Yem kabı dolu!');
  if (S.stock <= 0) return toast('Yemin kalmadı. Mağazadan yem al 🛒');
  const acikti = S.satiety < 50;
  S.stock--; S.bowl++; S.satiety = 100; S.happy = yuzde(S.happy + TUNING.feedHappy); dokundu();
  eatT = 2.5; play('yem'); say('Afiyet olsun! 🥣');
  const [x, y] = screenOf(foodPile, .7); floatText('🌾', x, y, 'h');
  if (acikti) { S.coins++; floatText('+1 🪙', x, y - 30); play('coin'); }
  refresh();
}
function water() {
  if (S.water >= 95) return toast('Suluk zaten dolu!');
  if (S.waterStock <= 0) return toast('Suyun kalmadı. Mağazadan su al 🛒');
  const susamisti = S.water < 50;
  S.waterStock--; S.water = 100; S.happy = yuzde(S.happy + TUNING.waterHappy); dokundu();
  drinkT = 2.5; play('yem'); say('Teşekkürler! 💧');
  const [x, y] = screenOf(waterTop, .7); floatText('💧', x, y, 'h');
  if (susamisti) { S.coins++; floatText('+1 🪙', x, y - 30); play('coin'); }
  refresh();
}
const ACTS = { pet, feed, water };

// ---------- Paneller (Kuşum, Ev ve Mağaza) ----------
let tab = 'home', view = null;
const sheet = $('sheet');
// Kuşum ekranı açıkken kamera kuşa yaklaşır ve kuş panelin üstünde büyük görünür
const updateFocus = () => setFocus(tab === 'bird' ? sheet.offsetTop : null);
function setTab(t) {
  tab = (tab === t) ? 'home' : t; view = null; play('tik');
  document.querySelectorAll('#nav [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  document.body.classList.toggle('bird-open', tab === 'bird');
  sheet.classList.toggle('bird', tab === 'bird');
  if (tab === 'home') { sheet.classList.add('hidden'); return updateFocus(); }
  sheet.classList.remove('hidden'); sheet.scrollTop = 0; render(); updateFocus();
}
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => b.dataset.act ? ACTS[b.dataset.act]() : setTab(b.dataset.tab));
function render() {
  const st = sheet.scrollTop, yazilan = $('newName') ? $('newName').value : null; // yazdığın isim kaybolmasın
  sheet.innerHTML = '<button class="x" data-close>✕</button>' + (tab === 'shop' ? renderShop(S) : tab === 'bird' ? renderBird(S) : renderHouse(S, view));
  if (yazilan !== null && $('newName')) $('newName').value = yazilan;
  sheet.scrollTop = st;
}
const coklu = i => !!CATEGORIES.find(c => c.id === i.cat).multi;
function ac(i) { if (coklu(i)) { if (!S.placed.includes(i.id)) S.placed.push(i.id); } else S.sel[i.cat] = i.id; }
sheet.addEventListener('click', e => {
  const t = e.target.closest('[data-close],[data-cat],[data-cons],[data-buy],[data-use],[data-color],[data-rename],[data-sound],[data-reset]'); if (!t) return;
  const d = t.dataset;
  if ('close' in d) return setTab(tab);
  if ('cat' in d) { view = d.cat || null; sheet.scrollTop = 0; play('tik'); return render(); }
  if (d.cons) { const c = CONSUMABLES.find(x => x.id === d.cons); if (S.coins < c.price) return toast('Yeterli altının yok.'); S.coins -= c.price; S[c.key] += c.amount; play('buy'); toast(c.name + ' satın alındı! ' + c.e); }
  else if (d.buy) {
    const i = item(d.buy); if (S.owned.includes(i.id)) return; if (S.coins < i.price) return toast('Yeterli altının yok.');
    S.coins -= i.price; S.owned.push(i.id); ac(i); play('buy'); toast(i.name + ' satın alındı ve kullanılıyor! 🎉');
  } else if (d.use) {
    const i = item(d.use); play('tik');
    if (coklu(i)) S.placed = S.placed.includes(i.id) ? S.placed.filter(x => x !== i.id) : [...S.placed, i.id]; else S.sel[i.cat] = i.id;
  } else if (d.color) {
    const c = COLORS.find(x => x.id === d.color); if (!c) return;
    if (!S.ownedColors.includes(c.id)) {   // ücretli renkler için hazır (şimdilik hepsi ücretsiz)
      if (S.coins < c.price) return toast('Yeterli altının yok.');
      S.coins -= c.price; S.ownedColors.push(c.id); play('buy'); toast(c.name + ' rengi satın alındı! 🎉');
    } else play('tik');
    S.color = c.id; hop = 1; hopAmp = .3; dokundu();
  }
  else if ('rename' in d) {
    const n = cleanName($('newName').value); if (!n) return toast('Bir isim yaz!');
    S.name = n; $('newName').value = n; toast('İsim kaydedildi ✅'); dokundu();
  }
  else if ('sound' in d) S.sound = !S.sound;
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
    if (!n) { giris.classList.add('err'); return toast('Kuşuna bir isim vermelisin!'); }
    S.name = n; $('modal').classList.add('hidden'); refresh(); toast(n + ' ile tanış! Sev butonuna bas ❤️');
  };
  $('nameOk').onclick = tamam;
  giris.onkeydown = e => { if (e.key === 'Enter') tamam(); };
  giris.oninput = () => giris.classList.remove('err');
}

addEventListener('resize', () => { resizeScene(); updateFocus(); }); resizeScene();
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
const clock = new THREE.Clock(); let acc = 0, eatClock = 0;
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), .1), t = clock.elapsedTime;
  acc += dt; eatClock += dt; happyT = Math.max(0, happyT - dt); eatT = Math.max(0, eatT - dt); drinkT = Math.max(0, drinkT - dt);
  hop = Math.max(0, hop - dt * 2.2); squash = Math.max(0, squash - dt * 2.5); autoHopT -= dt; flapT = Math.max(0, flapT - dt);
  if (acc >= TUNING.tickSec) { acc = 0; tick(); }
  if (eatClock >= 45) { eatClock = 0; if (S.bowl > 0) { S.bowl--; eatT = 2; refresh(); } }
  if (autoHopT <= 0) { autoHopT = 6 + Math.random() * 6; if (hop <= 0) { hop = 1; hopAmp = .3; } }
  const m = mood()[0];
  if (lastMood === null) lastMood = m;
  if (m !== lastMood) {
    lastMood = m;
    const msg = { hungry: kusAdi() + ' acıktı! 🥣 Yem ver.', thirsty: kusAdi() + ' susadı. 💧 Su ver.', sad: kusAdi() + ' biraz üzgün 😢 Onu sev!' }[m];
    if (msg && $('modal').classList.contains('hidden')) toast(msg);
  }
  // Göz kırpma
  blinkT -= dt;
  if (blinkT <= 0) { blinkT = 2 + Math.random() * 3.5; blinkP = 0; }
  if (blinkP >= 0) { blinkP += dt / .18; if (blinkP >= 1) { blinkP = -1; setBlink(0); } else setBlink(Math.sin(blinkP * Math.PI)); }
  // Kanat çırpma (dokununca ve ara sıra kendiliğinden)
  autoFlapT -= dt;
  if (autoFlapT <= 0) { autoFlapT = 10 + Math.random() * 8; if (m !== 'sad') { flapT = FLAP_SURE; if (hop <= 0) { hop = 1; hopAmp = .2; } } }
  let titre = 0;
  if (flapT > 0) { const env = Math.sin((1 - flapT / FLAP_SURE) * Math.PI); setWings(env, .1 + env * (.4 + .5 * Math.sin(t * 28))); flapping = true; titre = env * Math.sin(t * 28) * .02; }
  else if (flapping) { setWings(0, 0); flapping = false; }
  // Nefes alma, zıplama, bakınma
  const speed = m === 'happy' ? 6 : m === 'normal' ? 2.5 : 1.5;
  bird.position.y = 1.4 + Math.abs(Math.sin(t * speed)) * (m === 'happy' ? .06 : .025) + Math.sin(hop * Math.PI) * hopAmp + titre;
  bird.position.x = Math.sin(t * .35) * .6;
  const sq = Math.sin(squash * Math.PI) * .12, nefes = Math.sin(t * (m === 'sad' ? 1.4 : 2.2)) * .015;
  bird.scale.set(1 + sq * .5 - nefes * .5, 1 - sq + nefes, 1 + sq * .5 - nefes * .5);
  lookT -= dt; if (lookT <= 0) { lookT = 1.5 + Math.random() * 2.5; lookTarget = (Math.random() - .5) * 1.2; }
  pivot.rotation.y += ((m === 'happy' ? Math.sin(t * 5) * .4 : lookTarget) - pivot.rotation.y) * dt * 3;
  const dip = eatT > 0 ? Math.sin(t * 14) * .25 + .3 : drinkT > 0 ? .4 : m === 'hungry' || m === 'thirsty' || m === 'sad' ? .12 : 0;
  pivot.rotation.z += (-dip - pivot.rotation.z) * dt * 8;
  updateCamera(dt);
  animateScene(t);
  renderer.render(scene, camera);
}
catchUp(); refresh(); loop(); if (!S.name) askName();
