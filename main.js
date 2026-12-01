import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { loadGame, saveGame, resetGame } from './save.js';
import { SES } from './sound.js';
import { COLORS, ITEMS, CAT_NAMES, FOOD_PRICE, FOOD_PER_PACK, BIRD_YAW, BIRD_SIZE } from './data.js';

let S = loadGame();
const $ = id => document.getElementById(id);
const item = id => ITEMS.find(i => i.id === id);
const play = k => { if (S.sound) SES[k](); };
const save = () => saveGame(S);

// ---------- Sahne ----------
const box = $('scene');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
box.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
camera.position.set(0, 2.3, 8.2); camera.lookAt(0, 1.8, 0);
scene.add(new THREE.HemisphereLight(0xffffff, 0xffd6e0, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.4);
sun.position.set(3, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 5, bottom: -2 });
scene.add(sun);

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };

// Kafes
const cage = new THREE.Group(); scene.add(cage);
const gold = M(0xe8b84a, { metalness: .6, roughness: .35 });
cage.add(mesh(new THREE.CylinderGeometry(2.3, 2.4, .35, 40), M(0xffffff), 0, -.18, 0));
const floorMat = M(0xf2d9a0);
const floor = mesh(new THREE.CylinderGeometry(2.1, 2.1, .1, 40), floorMat, 0, .03, 0); cage.add(floor);
for (let i = 0; i < 20; i++) {
  const a = i / 20 * Math.PI * 2;
  cage.add(mesh(new THREE.CylinderGeometry(.04, .04, 3.4, 6), gold, Math.cos(a) * 2.1, 1.75, Math.sin(a) * 2.1));
}
const ring = (y, r) => { const t = mesh(new THREE.TorusGeometry(r, .06, 8, 40), gold, 0, y, 0); t.rotation.x = Math.PI / 2; cage.add(t); };
ring(.1, 2.1); ring(3.45, 2.1);
const dome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe8b84a, wireframe: true }));
dome.position.y = 3.45; cage.add(dome);
cage.add(mesh(new THREE.TorusGeometry(.25, .05, 8, 16), gold, 0, 5.65, 0));

// Tünek
const perchMat = M(0xa8693a);
const perch = mesh(new THREE.CylinderGeometry(.09, .09, 4, 10), perchMat, 0, 1.3, 0); perch.rotation.z = Math.PI / 2; cage.add(perch);

// Yem kabı ve su kabı
cage.add(mesh(new THREE.CylinderGeometry(.5, .38, .3, 20), M(0xff8fa3), -1.15, .25, 1.0));
const foodPile = mesh(new THREE.CylinderGeometry(.38, .38, .25, 16), M(0xd9a441), -1.15, .4, 1.0); cage.add(foodPile);
cage.add(mesh(new THREE.CylinderGeometry(.5, .38, .3, 20), M(0x6ec1ff), 1.15, .25, 1.0));
const waterTop = mesh(new THREE.CylinderGeometry(.4, .4, .06, 20), M(0x2f9bff, { transparent: true, opacity: .85 }), 1.15, .4, 1.0); cage.add(waterTop);

// Dekor ve oyuncaklar
const props = {};
const plant = new THREE.Group();
plant.add(mesh(new THREE.CylinderGeometry(.3, .22, .35, 12), M(0xc9683a), 0, .2, 0));
for (let i = 0; i < 5; i++) plant.add(mesh(new THREE.SphereGeometry(.22, 8, 8), M(0x3fbf5f), (i - 2) * .12, .55 + (i % 2) * .2, (i % 3) * .08));
plant.position.set(-1.5, .05, -.9); props.d_plant = plant;
const flower = new THREE.Group();
flower.add(mesh(new THREE.CylinderGeometry(.03, .03, .6, 6), M(0x3fbf5f), 0, .3, 0));
for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; flower.add(mesh(new THREE.SphereGeometry(.1, 8, 8), M(0xffffff), Math.cos(a) * .14, .65, Math.sin(a) * .14)); }
flower.add(mesh(new THREE.SphereGeometry(.1, 8, 8), M(0xffc400), 0, .65, 0));
flower.position.set(1.4, .05, -1.1); props.d_flower = flower;
const bell = new THREE.Group();
bell.add(mesh(new THREE.CylinderGeometry(.01, .01, 1, 4), M(0x999999), 0, .5, 0));
bell.add(mesh(new THREE.SphereGeometry(.2, 12, 12), M(0xffc400, { metalness: .7, roughness: .3 }), 0, 0, 0));
bell.position.set(1.1, 3.0, .3); props.t_bell = bell;
const mirror = new THREE.Group();
mirror.add(mesh(new THREE.CylinderGeometry(.01, .01, .8, 4), M(0x999999), 0, .4, 0));
const mf = mesh(new THREE.CylinderGeometry(.35, .35, .06, 20), M(0xffc400, { metalness: .6 }), 0, 0, 0); mf.rotation.x = Math.PI / 2; mirror.add(mf);
const mg = mesh(new THREE.CylinderGeometry(.28, .28, .08, 20), M(0xcfeaff, { metalness: 1, roughness: .05 }), 0, 0, 0); mg.rotation.x = Math.PI / 2; mirror.add(mg);
mirror.position.set(-1.3, 2.5, .2); props.t_mirror = mirror;
const ball = mesh(new THREE.SphereGeometry(.28, 16, 16), M(0xff4d5a), .3, .3, 1.3); props.t_ball = ball;
for (const k in props) { props[k].visible = false; cage.add(props[k]); }

// ---------- Kuş ----------
const bird = new THREE.Group();            // konum ve zıplama
const pivot = new THREE.Group(); bird.add(pivot); // bakınma
const birdMats = [];
cage.add(bird); bird.position.set(0, 1.4, 0);

function fallbackBird() {
  const m = M(0xffffff); birdMats.push(m);
  const g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(.55, 20, 16), m, 0, .55, 0));
  g.add(mesh(new THREE.SphereGeometry(.38, 20, 16), m, .3, 1.1, 0));
  const beak = mesh(new THREE.ConeGeometry(.1, .25, 8), M(0xff9a3c), .72, 1.08, 0); beak.rotation.z = -Math.PI / 2; g.add(beak);
  g.add(mesh(new THREE.SphereGeometry(.06, 8, 8), M(0x222222), .55, 1.2, .2));
  g.add(mesh(new THREE.SphereGeometry(.06, 8, 8), M(0x222222), .55, 1.2, -.2));
  const tail = mesh(new THREE.BoxGeometry(.7, .12, .3), m, -.7, .45, 0); tail.rotation.z = .4; g.add(tail);
  g.rotation.y = 0; return g;
}
function addModel(obj) {
  const wrap = new THREE.Group();
  obj.traverse(o => { if (o.isMesh) { o.material = M(0xffffff, { roughness: .7 }); o.castShadow = true; birdMats.push(o.material); } });
  const b = new THREE.Box3().setFromObject(obj), size = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  const s = BIRD_SIZE / Math.max(size.x, size.y, size.z);
  obj.position.set(-c.x, -b.min.y, -c.z); wrap.add(obj); wrap.scale.setScalar(s); wrap.rotation.y = BIRD_YAW;
  pivot.add(wrap);
}
new GLTFLoader().load('assets/bird.glb', g => { addModel(g.scene); applyColor(); }, undefined, () => { pivot.add(fallbackBird()); applyColor(); });
function applyColor() { const c = COLORS.find(x => x.id === S.color) || COLORS[1]; birdMats.forEach(m => m.color.set(c.hex)); }

// ---------- Görünüm uygula ----------
function applyLook() {
  const bg = item(S.sel.bg).c; $('scene').style.background = `linear-gradient(${bg[0]},${bg[1]})`;
  document.querySelector('meta[name=theme-color]').content = bg[0];
  floorMat.color.set(item(S.sel.floor).c); perchMat.color.set(item(S.sel.perch).c);
  for (const k in props) props[k].visible = S.placed.includes(k);
  foodPile.visible = S.bowl > 0; foodPile.scale.y = Math.max(S.bowl / 5, .1); foodPile.position.y = .3 + .1 * (S.bowl / 5);
  waterTop.scale.set(1, 1, 1); waterTop.position.y = .3 + .12 * (S.water / 100); waterTop.visible = S.water > 0;
  applyColor();
}
function mood() {
  if (happyT > 0) return ['happy', '😍 Mutlu'];
  if (S.bowl <= 0) return ['hungry', '🍽️ Aç'];
  if (S.water < 25) return ['thirsty', '🥵 Susamış'];
  return ['normal', '🙂 Normal'];
}
function ui() {
  $('birdName').textContent = '🐦 ' + (S.name || 'BirdHouse');
  $('coins').textContent = S.coins; $('foodTxt').textContent = S.bowl; $('waterTxt').textContent = Math.round(S.water);
  $('mood').textContent = mood()[1];
}
function refresh() { applyLook(); ui(); save(); }

function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 1600); }
function floatText(t, x, y) { const e = document.createElement('div'); e.className = 'float'; e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; $('app').appendChild(e); setTimeout(() => e.remove(), 1000); }

// ---------- Etkileşim ----------
let happyT = 0, lastPet = 0, hop = 0, eatT = 0, drinkT = 0, lookT = 0, lookTarget = 0;
function pet(x, y) {
  const now = performance.now(); if (now - lastPet < 500) return; lastPet = now;
  S.coins += 1; happyT = 8; hop = 1; play('sev'); play('coin');
  floatText('+1 🪙', x - 20, y - 30); floatText('💗', x + 10 + Math.random() * 30, y - 60);
  refresh();
}
renderer.domElement.addEventListener('pointerdown', e => {
  const r = renderer.domElement.getBoundingClientRect();
  const ndc = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, camera);
  if (rc.intersectObject(bird, true).length) pet(e.clientX, e.clientY);
});
function feed() {
  if (S.bowl >= 5) return toast('Yem kabı dolu!');
  if (S.stock <= 0) return toast('Yemin bitti! Mağazadan al.');
  S.stock--; S.bowl++; eatT = 2.5; play('yem'); toast('Kuşun yemini yiyor 🌾'); refresh();
}
function water() {
  if (S.water >= 95) return toast('Su kabı zaten dolu!');
  S.water = 100; drinkT = 2.5; play('yem'); toast('Su tazelendi 💧'); refresh();
}
document.querySelectorAll('[data-act]').forEach(b => b.onclick = () => ({ pet: () => pet(innerWidth / 2, innerHeight / 2), feed, water })[b.dataset.act]());

// ---------- Paneller ----------
let tab = 'home';
const sheet = $('sheet');
function setTab(t) {
  tab = t; play('tik');
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  $('actions').classList.toggle('hidden', t !== 'home');
  if (t === 'home') return sheet.classList.add('hidden');
  sheet.classList.remove('hidden'); render();
}
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => setTab(b.dataset.tab));

function render() {
  let h = '';
  if (tab === 'shop') {
    h += `<h3>🌾 YEM</h3><div class="grid"><div class="item"><span class="e">🌾</span><b>Yem Paketi</b><small>${FOOD_PER_PACK} porsiyon. Stoğun: ${S.stock}</small><button class="btn ${S.coins < FOOD_PRICE ? 'off' : ''}" data-food>🪙 ${FOOD_PRICE} SATIN AL</button></div></div>`;
    for (const cat in CAT_NAMES) {
      const list = ITEMS.filter(i => i.cat === cat && !S.owned.includes(i.id));
      if (!list.length) continue;
      h += `<h3>${CAT_NAMES[cat]}</h3><div class="grid">` + list.map(i => `<div class="item"><span class="e">${i.e}</span><b>${i.name}</b><small>${i.desc || 'Kafesin görünümünü değiştirir.'}</small><button class="btn ${S.coins < i.price ? 'off' : ''}" data-buy="${i.id}">🪙 ${i.price} SATIN AL</button></div>`).join('') + '</div>';
    }
    if (!ITEMS.some(i => !S.owned.includes(i.id))) h += '<p>Her şeyi aldın! 🎉</p>';
  } else if (tab === 'custom') {
    h += '<h3>🏠 EVİM</h3>';
    for (const cat in CAT_NAMES) {
      const list = ITEMS.filter(i => i.cat === cat && S.owned.includes(i.id));
      h += `<h3>${CAT_NAMES[cat]}</h3>` + (list.length ? '<div class="grid">' + list.map(i => {
        const on = ['deco', 'toy'].includes(cat) ? S.placed.includes(i.id) : S.sel[cat] === i.id;
        return `<div class="item ${on ? 'sel' : ''}" data-use="${i.id}"><span class="e">${i.e}</span><b>${i.name}</b><small>${on ? (['deco', 'toy'].includes(cat) ? 'Yerleştirildi · kaldırmak için dokun' : 'Seçili') : 'Dokun'}</small></div>`;
      }).join('') + '</div>' : '<small>Henüz yok. Mağazadan alabilirsin.</small>');
    }
  } else if (tab === 'bird') {
    h += `<h3>🐤 KUŞUM</h3><p>İsim: <b>${S.name}</b> · Durum: <b>${mood()[1]}</b></p><h3>RENK DEĞİŞTİR</h3><div class="sw">` +
      COLORS.map(c => `<button style="background:${c.hex}" class="${S.color === c.id ? 'sel' : ''}" data-color="${c.id}" aria-label="${c.name}"></button>`).join('') +
      `</div><h3>İSİM DEĞİŞTİR</h3><input id="newName" maxlength="12" value="${S.name}"><button class="btn" data-rename>KAYDET</button>`;
  } else if (tab === 'settings') {
    h += `<h3>⚙️ AYARLAR</h3><button class="btn" data-sound>🔊 SES: ${S.sound ? 'AÇIK' : 'KAPALI'}</button><h3>OYUNU SIFIRLA</h3><small>Tüm ilerlemen silinir!</small><br><br><button class="btn off" data-reset>SIFIRLA</button><p><small>BirdHouse v1 · İlerlemen otomatik kaydedilir.</small></p>`;
  }
  sheet.innerHTML = h;
}
sheet.addEventListener('click', e => {
  const t = e.target.closest('[data-food],[data-buy],[data-use],[data-color],[data-rename],[data-sound],[data-reset]'); if (!t) return;
  const d = t.dataset;
  if ('food' in d) { if (S.coins < FOOD_PRICE) return toast('Yeterli altının yok!'); S.coins -= FOOD_PRICE; S.stock += FOOD_PER_PACK; play('buy'); toast('Yem aldın! 🌾'); }
  else if (d.buy) {
    const i = item(d.buy); if (S.coins < i.price) return toast('Yeterli altının yok!');
    S.coins -= i.price; S.owned.push(i.id); play('buy'); toast(i.name + ' satın alındı! 🎉');
    if (['deco', 'toy'].includes(i.cat)) S.placed.push(i.id); else S.sel[i.cat] = i.id;
  } else if (d.use) {
    const i = item(d.use); play('tik');
    if (['deco', 'toy'].includes(i.cat)) S.placed = S.placed.includes(i.id) ? S.placed.filter(x => x !== i.id) : [...S.placed, i.id]; else S.sel[i.cat] = i.id;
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
    S.name = n; $('modal').classList.add('hidden'); refresh(); toast(n + ' ile tanış! Ona dokunarak sev 💗');
  };
}

// ---------- Döngü ----------
function resize() { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.fov = w / h < .8 ? 58 : 45; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const clock = new THREE.Clock(); let acc = 0, eatClock = 0;
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), .1), t = clock.elapsedTime;
  acc += dt; eatClock += dt; happyT = Math.max(0, happyT - dt); eatT = Math.max(0, eatT - dt); drinkT = Math.max(0, drinkT - dt); hop = Math.max(0, hop - dt * 2.2);
  if (acc >= 6) { acc = 0; if (S.water > 0) S.water = Math.max(0, S.water - 2); ui(); applyLook(); save(); }
  if (eatClock >= 45) { eatClock = 0; if (S.bowl > 0) { S.bowl--; eatT = 2; refresh(); } }
  const m = mood()[0];
  const speed = m === 'happy' ? 6 : m === 'normal' ? 2.5 : 1.5;
  bird.position.y = 1.4 + Math.abs(Math.sin(t * speed)) * (m === 'happy' ? .06 : .025) + Math.sin(hop * Math.PI) * .6;
  lookT -= dt; if (lookT <= 0) { lookT = 1.5 + Math.random() * 2.5; lookTarget = (Math.random() - .5) * 1.2; }
  pivot.rotation.y += (lookTarget - pivot.rotation.y) * dt * 3;
  const dip = eatT > 0 ? Math.sin(t * 14) * .25 + .3 : drinkT > 0 ? .4 : m === 'hungry' || m === 'thirsty' ? .12 : 0;
  pivot.rotation.z += (-dip - pivot.rotation.z) * dt * 8;
  bell.rotation.z = Math.sin(t * 2) * .25; mirror.rotation.y = Math.sin(t) * .5;
  ball.position.x = .3 + Math.sin(t * .7) * .8;
  renderer.render(scene, camera);
}
refresh(); loop(); if (!S.name) askName();
