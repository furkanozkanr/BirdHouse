import * as THREE from 'three';
import { loadGame, saveGame, resetGame } from './save.js';
import { SES } from './sound.js';
import { COLORS, ITEMS, CATEGORIES, CONSUMABLES } from './data.js';
import { renderer, scene, camera, bird, pivot, foodPile, waterTop, setLook, setBirdColor, animateScene, resizeScene, screenOf, hitsBird } from './scene.js';
import { renderShop, renderHouse } from './panels.js';

let S = loadGame();
const $ = id => document.getElementById(id);
const item = id => ITEMS.find(i => i.id === id);
const play = k => { if (S.sound) SES[k](); };
const save = () => saveGame(S);


function mood() {
  if (happyT > 0) return ['happy', '😍 Mutlu'];
  if (S.bowl <= 0) return ['hungry', '🍽️ Acıkmış'];
  if (S.water < 25) return ['thirsty', '🥵 Susamış'];
  return ['normal', '🙂 Normal'];
}
const suDurumu = () => S.water >= 70 ? 'Dolu' : S.water >= 25 ? 'Yarım' : S.water > 0 ? 'Az' : 'Boş';
function ui() {
  $('birdName').textContent = S.name || 'Kuşum';
  $('coins').textContent = S.coins; $('foodTxt').textContent = S.stock; $('waterTxt').textContent = suDurumu();
  $('foodBd').textContent = S.stock; $('waterBd').textContent = S.waterStock;
  $('mood').textContent = mood()[1];
}
const renkHex = id => (COLORS.find(c => c.id === id) || COLORS[1]).hex;
function refresh() { setLook(S); setBirdColor(renkHex(S.color)); ui(); save(); }
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 1700); }
function floatText(t, x, y, cls = '') { const e = document.createElement('div'); e.className = 'float ' + cls; e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; $('app').appendChild(e); setTimeout(() => e.remove(), 1100); }
const birdScreen = () => screenOf(bird, .8);
let lastMood = null;

// ---------- Etkileşim ----------
let happyT = 0, lastPet = 0, hop = 0, hopAmp = .6, squash = 0, eatT = 0, drinkT = 0, lookT = 0, lookTarget = 0, autoHopT = 6;
function pet() {
  const now = performance.now(); if (now - lastPet < 450) return; lastPet = now;
  const gain = Math.random() < .3 ? 2 : 1;
  S.coins += gain; happyT = 8; hop = 1; hopAmp = .6; squash = 1; play('sev'); play('coin');
  const [x, y] = birdScreen();
  floatText('+' + gain + ' 🪙', x, y);
  floatText('❤️', x - 30 + Math.random() * 20, y + 10, 'h'); floatText('💗', x + 25 + Math.random() * 20, y + 20, 'h');
  refresh();
}
renderer.domElement.addEventListener('pointerdown', e => { if (hitsBird(e.clientX, e.clientY)) pet(); });
function feed() {
  if (S.bowl >= 5) return toast('Yem kabı dolu!');
  if (S.stock <= 0) return toast('Yemin kalmadı.');
  const acikti = S.bowl <= 0;
  S.stock--; S.bowl++; eatT = 2.5; play('yem'); toast('Afiyet olsun! 🐦');
  const [x, y] = screenOf(foodPile, .7); floatText('🌾', x, y, 'h');
  if (acikti) { S.coins++; floatText('+1 🪙', x, y - 30); play('coin'); }
  refresh();
}
function water() {
  if (S.water >= 95) return toast('Suluk zaten dolu!');
  if (S.waterStock <= 0) return toast('Suyun kalmadı. Mağazadan su al 🛒');
  const susamisti = S.water < 50;
  S.waterStock--; S.water = 100; drinkT = 2.5; play('yem'); toast('Mis gibi su! 💧');
  const [x, y] = screenOf(waterTop, .7); floatText('💧', x, y, 'h');
  if (susamisti) { S.coins++; floatText('+1 🪙', x, y - 30); play('coin'); }
  refresh();
}
const ACTS = { pet, feed, water };

// ---------- Paneller (Ev ve Mağaza) ----------
let tab = 'home', view = null;
const sheet = $('sheet');
function setTab(t) {
  tab = (tab === t) ? 'home' : t; view = null; play('tik');
  document.querySelectorAll('#nav [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  if (tab === 'home') return sheet.classList.add('hidden');
  sheet.classList.remove('hidden'); sheet.scrollTop = 0; render();
}
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => b.dataset.act ? ACTS[b.dataset.act]() : setTab(b.dataset.tab));
function render() {
  const st = sheet.scrollTop;
  sheet.innerHTML = '<button class="x" data-close>✕</button>' + (tab === 'shop' ? renderShop(S) : renderHouse(S, view, mood()[1]));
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
  } else if (d.color) { S.color = d.color; play('tik'); }
  else if ('rename' in d) { const n = $('newName').value.trim(); if (!n) return toast('Bir isim yaz!'); S.name = n; toast('İsim kaydedildi ✅'); }
  else if ('sound' in d) S.sound = !S.sound;
  else if ('reset' in d) { if (confirm('Tüm ilerleme silinsin mi?')) { resetGame(); location.reload(); } return; }
  refresh(); render();
});

// ---------- İsim ekranı ----------
function askName() {
  $('modal').classList.remove('hidden');
  $('nameOk').onclick = () => {
    const n = $('nameInput').value.trim(); if (!n) return toast('Kuşuna bir isim vermelisin!');
    S.name = n; $('modal').classList.add('hidden'); refresh(); toast(n + ' ile tanış! Sev butonuna bas ❤️');
  };
}

addEventListener('resize', resizeScene); resizeScene();

// ---------- Döngü ----------
const clock = new THREE.Clock(); let acc = 0, eatClock = 0;
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), .1), t = clock.elapsedTime;
  acc += dt; eatClock += dt; happyT = Math.max(0, happyT - dt); eatT = Math.max(0, eatT - dt); drinkT = Math.max(0, drinkT - dt);
  hop = Math.max(0, hop - dt * 2.2); squash = Math.max(0, squash - dt * 2.5); autoHopT -= dt;
  if (acc >= 6) { acc = 0; if (S.water > 0) S.water = Math.max(0, S.water - 1); ui(); setLook(S); save(); }
  if (eatClock >= 45) { eatClock = 0; if (S.bowl > 0) { S.bowl--; eatT = 2; refresh(); } }
  if (autoHopT <= 0) { autoHopT = 6 + Math.random() * 6; if (hop <= 0) { hop = 1; hopAmp = .3; } }
  const m = mood()[0];
  if (lastMood === null) lastMood = m;
  if (m !== lastMood) {
    lastMood = m;
    const msg = { happy: 'Kuşun çok mutlu! ❤️', hungry: 'Kuşun acıktı! 🥣 Yem ver.', thirsty: 'Kuşunun suyunu yenile. 💧' }[m];
    if (msg && $('modal').classList.contains('hidden')) toast(msg);
  }
  const speed = m === 'happy' ? 6 : m === 'normal' ? 2.5 : 1.5;
  bird.position.y = 1.4 + Math.abs(Math.sin(t * speed)) * (m === 'happy' ? .06 : .025) + Math.sin(hop * Math.PI) * hopAmp;
  bird.position.x = Math.sin(t * .35) * .6;
  const sq = Math.sin(squash * Math.PI) * .12; bird.scale.set(1 + sq * .5, 1 - sq, 1 + sq * .5);
  lookT -= dt; if (lookT <= 0) { lookT = 1.5 + Math.random() * 2.5; lookTarget = (Math.random() - .5) * 1.2; }
  pivot.rotation.y += ((m === 'happy' ? Math.sin(t * 5) * .4 : lookTarget) - pivot.rotation.y) * dt * 3;
  const dip = eatT > 0 ? Math.sin(t * 14) * .25 + .3 : drinkT > 0 ? .4 : m === 'hungry' || m === 'thirsty' ? .12 : 0;
  pivot.rotation.z += (-dip - pivot.rotation.z) * dt * 8;
  animateScene(t);
  renderer.render(scene, camera);
}
refresh(); loop(); if (!S.name) askName();
