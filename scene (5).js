import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ITEMS, DEFAULTS, BIRD_YAW, BIRD_SIZE } from './data.js';

// 3D sahne: masa, kafes, tünekler, yemlik/suluk, oyuncaklar, kuş. Oyun mantığı main.js içindedir.
const box = document.getElementById('scene');
export const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));   // mobilde pil ve akıcılık için
renderer.shadowMap.enabled = true;
box.appendChild(renderer.domElement);
// Telefon arka plana gidip gelince WebGL bağlamı kaybolabilir; geri gelince three.js sahneyi kendisi yeniler
renderer.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60);
scene.add(new THREE.HemisphereLight(0xffffff, 0xffd6e0, 1.15));
const sun = new THREE.DirectionalLight(0xfff4e0, 1.4);
sun.position.set(3, 7, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 7, bottom: -3 });
scene.add(sun);
// Ön dolgu ışığı: kuşun yüzü ve göğsü her zaman aydınlık görünsün (gölge üretmez)
const fill = new THREE.DirectionalLight(0xffffff, .6);
fill.position.set(0, 3.5, 9); scene.add(fill);

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };

// Masa ve ayak (kafesin durduğu yer)
const wood = M(0xb9814f);
const table = mesh(new THREE.CylinderGeometry(3.3, 3.3, .35, 48), wood, 0, -.55, 0); scene.add(table);
const tableRim = mesh(new THREE.TorusGeometry(3.3, .1, 8, 48), M(0x9a6a3c), 0, -.38, 0); tableRim.rotation.x = Math.PI / 2; scene.add(tableRim);
scene.add(mesh(new THREE.CylinderGeometry(.5, .8, 4, 20), M(0x9a6a3c), 0, -2.7, 0));

// ---------- Kafes (seçilen kafese göre yeniden kurulur) ----------
const cage = new THREE.Group(); scene.add(cage);
const shell = new THREE.Group(); cage.add(shell);
const floorMat = M(0xf2d9a0);
let kurulanKafes = '', birdHex = '#ffd23f', bowlRainbow = false, wRainbow = false;
function kafesKur(v) {
  shell.children.slice().forEach(o => { shell.remove(o); if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });   // eski kafesin GPU belleği boşaltılır
  const bar = M(v.bar, { metalness: v.metal, roughness: .4 });
  shell.add(mesh(new THREE.CylinderGeometry(2.3, 2.4, .35, 40), M(v.base), 0, -.18, 0));
  floorMat.color.set(v.floor);
  shell.add(mesh(new THREE.CylinderGeometry(2.1, 2.1, .1, 40), floorMat, 0, .03, 0));
  for (let i = 0; i < v.n; i++) {
    const a = i / v.n * Math.PI * 2;
    const m = v.rainbow ? M(new THREE.Color().setHSL(i / v.n, .75, .65)) : bar;
    shell.add(mesh(new THREE.CylinderGeometry(v.r, v.r, 3.4, 6), m, Math.cos(a) * 2.1, 1.75, Math.sin(a) * 2.1));
  }
  [.1, 1.8, 3.45].forEach(y => { const t = mesh(new THREE.TorusGeometry(2.1, .06, 8, 40), bar, 0, y, 0); t.rotation.x = Math.PI / 2; shell.add(t); });
  if (v.roof === 'flat') {
    shell.add(mesh(new THREE.CylinderGeometry(2.25, 2.25, .18, 40), M(v.base), 0, 3.55, 0));
    const h = mesh(new THREE.TorusGeometry(.35, .06, 8, 16), bar, 0, 3.95, 0); shell.add(h);
  } else {
    const d = new THREE.Mesh(new THREE.SphereGeometry(2.1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: v.bar, wireframe: true }));
    d.position.y = 3.45; shell.add(d);
    shell.add(mesh(new THREE.TorusGeometry(.28, .05, 8, 16), bar, 0, 5.65, 0));
  }
}

// ---------- Tünekler (hepsi hazır, seçilen görünür) ----------
const perches = {};
function tunekKur(it) {
  const v = it.v, g = new THREE.Group();
  const boru = (len, r, col, x = 0, metal = 0) => { const m = mesh(new THREE.CylinderGeometry(r, r, len, 10), M(col, { metalness: metal }), x, 0, 0); m.rotation.z = Math.PI / 2; return m; };
  if (v.kind === 'stripe') ['#ff6b9a', '#ffd23f', '#4cd964', '#4aa3ff'].forEach((c, i) => g.add(boru(1, .1, c, -1.5 + i)));
  else if (v.kind === 'branch') {
    g.add(boru(4, .09, v.color));
    for (let i = 0; i < 4; i++) { const l = mesh(new THREE.SphereGeometry(.16, 8, 6), M('#4fbf5f'), -1.4 + i * .95, .14, i % 2 ? .1 : -.1); l.scale.set(1, .45, 1.6); g.add(l); }
  } else g.add(boru(4, v.r, v.color, 0, v.metal || 0));
  g.position.y = 1.3; g.visible = false; cage.add(g); perches[it.id] = g;
}
ITEMS.filter(i => i.cat === 'perch').forEach(tunekKur);

// ---------- Yemlik ve suluk ----------
const bowlMat = M(0xff8fa3), wBowlMat = M(0x6ec1ff);
cage.add(mesh(new THREE.CylinderGeometry(.5, .38, .3, 20), bowlMat, -1.15, .25, 1.0));
export const foodPile = mesh(new THREE.CylinderGeometry(.38, .38, .25, 16), M(0xd9a441), -1.15, .4, 1.0); cage.add(foodPile);
cage.add(mesh(new THREE.CylinderGeometry(.5, .38, .3, 20), wBowlMat, 1.15, .25, 1.0));
export const waterTop = mesh(new THREE.CylinderGeometry(.4, .4, .06, 20), M(0x2f9bff, { transparent: true, opacity: .85 }), 1.15, .4, 1.0); cage.add(waterTop);

// ---------- Dekorasyon ve oyuncaklar (id = ürün kimliği) ----------
const props = {};
const grp = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
const boruY = (r, h, col, x = 0, y = 0, z = 0, o = {}) => mesh(new THREE.CylinderGeometry(r, r, h, 10), M(col, o), x, y, z);
const disk = (r, h, col, o = {}) => { const m = mesh(new THREE.CylinderGeometry(r, r, h, 20), M(col, o)); m.rotation.x = Math.PI / 2; return m; };

const plant = grp(-1.5, .05, -.9);
plant.add(mesh(new THREE.CylinderGeometry(.3, .22, .35, 12), M(0xc9683a), 0, .2, 0));
for (let i = 0; i < 5; i++) plant.add(mesh(new THREE.SphereGeometry(.22, 8, 8), M(0x3fbf5f), (i - 2) * .12, .55 + (i % 2) * .2, (i % 3) * .08));
props.d_plant = plant;
const flower = grp(1.4, .05, -1.1);
flower.add(boruY(.03, .6, 0x3fbf5f, 0, .3, 0));
for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; flower.add(mesh(new THREE.SphereGeometry(.1, 8, 8), M(0xff9ec7), Math.cos(a) * .14, .65, Math.sin(a) * .14)); }
flower.add(mesh(new THREE.SphereGeometry(.1, 8, 8), M(0xffc400), 0, .65, 0));
props.d_flower = flower;
const stone = mesh(new THREE.IcosahedronGeometry(.32, 0), M(0x9aa0a8, { flatShading: true }), .3, .2, .3); stone.scale.set(1, .7, .85);
props.d_stone = stone;
const log = grp(-.6, .22, -.7); log.rotation.y = .5;
const lg = boruY(.22, 1.1, 0x9a6a3c); lg.rotation.z = Math.PI / 2; log.add(lg);
const lc = boruY(.2, .03, 0xe0b98a, .56, 0, 0); lc.rotation.z = Math.PI / 2; log.add(lc);
props.d_log = log;
const starShape = new THREE.Shape();
for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? .13 : .3; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) starShape.lineTo(x, y); else starShape.moveTo(x, y); }
const star = grp(-.5, 3.4, .8);
star.add(boruY(.01, .6, 0x999999, 0, -.3, 0));
star.add(mesh(new THREE.ExtrudeGeometry(starShape, { depth: .06, bevelEnabled: false }), M(0xffd23f, { emissive: 0xffa500, emissiveIntensity: .3 }), 0, -.75, 0));
props.d_star = star;

const bell = grp(1.3, 3.4, .3);
bell.add(boruY(.01, .5, 0x999999, 0, -.25, 0));
bell.add(mesh(new THREE.SphereGeometry(.2, 12, 12), M(0xffc400, { metalness: .7, roughness: .3 }), 0, -.65, 0));
props.t_bell = bell;
const mirror = grp(-1.4, 3.4, .2);
mirror.add(boruY(.01, .8, 0x999999, 0, -.4, 0));
const mf = disk(.35, .06, 0xffc400, { metalness: .6 }); mf.position.y = -.95; mirror.add(mf);
const mg = disk(.28, .08, 0xcfeaff, { metalness: 1, roughness: .05 }); mg.position.y = -.95; mirror.add(mg);
const aynaCam = mg.material; aynaCam.emissive.set(0xbfe6ff); aynaCam.emissiveIntensity = 0;
props.t_mirror = mirror;
const rope = grp(-.8, 3.4, .4);
rope.add(boruY(.025, 1.2, 0xd9b27c, 0, -.6, 0));
rope.add(mesh(new THREE.SphereGeometry(.12, 10, 10), M(0x4aa3ff), 0, -1.0, 0));
rope.add(mesh(new THREE.SphereGeometry(.18, 10, 10), M(0xff6b9a), 0, -1.3, 0));
props.t_rope = rope;
const swing = grp(.3, 3.4, -1.0);
swing.add(boruY(.02, 1.8, 0x8b5a2b, -.4, -.9, 0)); swing.add(boruY(.02, 1.8, 0x8b5a2b, .4, -.9, 0));
swing.add(mesh(new THREE.BoxGeometry(1, .08, .3), M(0xc58a52), 0, -1.8, 0));
props.t_swing = swing;
const ball = mesh(new THREE.SphereGeometry(.28, 16, 16), M(0xff4d5a), .3, .3, 1.5);
props.t_ball = ball;
for (const k in props) { props[k].visible = false; cage.add(props[k]); }

// ---------- Kuş ----------
export const bird = new THREE.Group();
export const pivot = new THREE.Group(); pivot.rotation.order = 'YXZ'; bird.add(pivot);
const birdMats = [];
// Kuş materyali: renk + aynı renkte hafif kendi ışığı (emissive). Işık az olsa bile kuş asla siyah kalmaz.
const kusMat = () => new THREE.MeshStandardMaterial({ color: birdHex, roughness: .55, metalness: 0, emissive: birdHex, emissiveIntensity: .2 });
const eyes = [], wings = [];   // göz kırpma ve kanat çırpma için
const eyeMat = M(0x16121a, { roughness: .25 });
function gozEkle(parent, noktalar, r) {
  noktalar.forEach(p => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), eyeMat); e.position.set(...p);
    const parlak = new THREE.Mesh(new THREE.SphereGeometry(r * .32, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    parlak.position.set(r * .3, r * .4, r * .78); e.add(parlak);   // gözdeki küçük ışık noktası: sevimli bakış
    parent.add(e); eyes.push(e);
  });
}
// Kanatlar normalde gizlidir; kuş kanat çırparken açılır
function kanatEkle(parent, x, y, z, boy, kalin, en) {
  [-1, 1].forEach(yon => {
    const mat = kusMat(); birdMats.push(mat);
    const hinge = new THREE.Group(); hinge.position.set(yon * x, y, z); hinge.visible = false;
    const w = mesh(new THREE.SphereGeometry(1, 12, 8), mat, yon * boy, 0, 0); w.scale.set(boy, kalin, en);
    hinge.add(w); parent.add(hinge); wings.push({ hinge, yon });
  });
}
cage.add(bird); bird.position.set(0, 1.4, 0);

function fallbackBird() {
  const m = kusMat(); birdMats.push(m);
  const g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(.55, 20, 16), m, 0, .55, 0));
  g.add(mesh(new THREE.SphereGeometry(.38, 20, 16), m, .3, 1.1, 0));
  const beak = mesh(new THREE.ConeGeometry(.1, .25, 8), M(0xff9a3c), .72, 1.08, 0); beak.rotation.z = -Math.PI / 2; g.add(beak);
  gozEkle(g, [[.55, 1.2, .2], [.55, 1.2, -.2]], .06);
  kanatEkle(g, 0, .65, .5, .5, .07, .3);
  const tail = mesh(new THREE.BoxGeometry(.7, .12, .3), m, -.7, .45, 0); tail.rotation.z = .4; g.add(tail);
  return g;
}
function addModel(obj) {
  const wrap = new THREE.Group();
  obj.traverse(o => {
    if (!o.isMesh) return;
    // KÖK NEDEN: bird.glb içinde "normal" verisi yok (sadece konum). Normal olmadan ışık hesaplanamaz ve kuş siyah çıkar.
    // Çözüm: normaller yüklenirken hesaplanır (köşeler ortak olduğu için yumuşak, güzel bir görünüm verir).
    if (o.geometry && !o.geometry.attributes.normal) o.geometry.computeVertexNormals();
    o.material = kusMat(); o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
    birdMats.push(o.material);
  });
  const b = new THREE.Box3().setFromObject(obj), size = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  const s = BIRD_SIZE / Math.max(size.x, size.y, size.z);
  if (!isFinite(s) || s <= 0) throw new Error('Kuş modeli boş veya geçersiz');   // yedek kuş gösterilir
  // Model tek parça olduğu için göz ve kanatlar ayrı küçük parçalar olarak eklenir (model ölçüleri: kuş +z yönüne bakar)
  gozEkle(obj, [[-.22, .66, .87], [.21, .66, .77]], .065);   // gözler kafanın yüzeyine oturur (eskisi kafanın içinde kalıyordu)
  kanatEkle(obj, .3, .1, 0, .5, .07, .3);
  obj.position.set(-c.x, -b.min.y, -c.z); wrap.add(obj); wrap.scale.setScalar(s); wrap.rotation.y = BIRD_YAW;
  pivot.add(wrap);
}
// Model dosyası hangi klasörde olursa olsun bulunsun diye sırayla denenir
const MODEL_YOLLARI = ['assets/bird.glb', 'bird.glb'];
function modelYukle(i) {
  if (i >= MODEL_YOLLARI.length) { console.warn('bird.glb bulunamadı, yedek (renkli) kuş gösteriliyor.'); pivot.add(fallbackBird()); setBirdColor(); return; }
  new GLTFLoader().load(encodeURI(MODEL_YOLLARI[i]), g => {
    try { addModel(g.scene); }
    catch (err) { console.warn('Kuş modeli işlenemedi, yedek kuş gösteriliyor:', err); pivot.add(fallbackBird()); }
    setBirdColor();
  }, undefined, () => modelYukle(i + 1));
}
modelYukle(0);

// ---------- Dışarıya verilen fonksiyonlar ----------
// Göz kırpma: k = 0 (açık) ... 1 (kapalı)
export function setBlink(k) { const sy = 1 - .9 * k; eyes.forEach(e => e.scale.y = sy); }
// Kanat çırpma: k = açılma (0 = gizli), ang = kanat açısı
export function setWings(k, ang) { wings.forEach(w => { w.hinge.visible = k > .03; w.hinge.scale.setScalar(Math.max(k, .01)); w.hinge.rotation.z = w.yon * ang; }); }
export function setBirdColor(hex) { if (hex) birdHex = hex; birdMats.forEach(m => { m.color.set(birdHex); m.emissive.set(birdHex); }); }
function stilVer(mat, v) {
  mat.color.set(v.color); mat.metalness = v.metal || 0; mat.roughness = v.metal ? .3 : .6;
  mat.transparent = !!v.glass; mat.opacity = v.glass ? .55 : 1; mat.needsUpdate = true;
}
// Kayıttaki seçimleri (S) sahneye yansıtır
let sonArka = '';
export function setLook(S) {
  const sec = cat => ITEMS.find(i => i.id === S.sel[cat]) || ITEMS.find(i => i.id === DEFAULTS.sel[cat]);
  const bg = sec('bg').c, bgKey = bg[0] + bg[1];
  if (bgKey !== sonArka) {   // arka plan sadece değişince güncellenir (gereksiz DOM yazımı yok)
    sonArka = bgKey; box.style.background = `linear-gradient(${bg[0]},${bg[1]})`;
    const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = bg[0];
  }
  const kafes = sec('cage'); if (kafes.id !== kurulanKafes) { kurulanKafes = kafes.id; kafesKur(kafes.v); }
  const tunek = sec('perch'); for (const k in perches) perches[k].visible = k === tunek.id;
  const b = sec('bowl').v, w = sec('water').v;
  stilVer(bowlMat, b); stilVer(wBowlMat, w); bowlRainbow = !!b.rainbow; wRainbow = !!w.rainbow;
  for (const k in props) props[k].visible = S.placed.includes(k);
  foodPile.visible = S.bowl > 0; foodPile.scale.y = Math.max(S.bowl / 5, .1); foodPile.position.y = .3 + .1 * (S.bowl / 5);
  waterTop.position.y = .3 + .12 * (S.water / 100); waterTop.visible = S.water > 0;
  setBirdColor();
}
// ---------- Canlılık: yem/su kabı vurgusu, salıncak, hafif ortam hareketi ----------
let foodPulseAt = -9, waterPulseAt = -9, swingAmp = .04, swingRide = false;
export const swingPose = { dx: 0, dy: 0 };   // salıncak koltuğunun kayması (kuş üstündeyken ona uyar)
export function pulseFood() { foodPulseAt = performance.now() / 1000; }
export function pulseWater() { waterPulseAt = performance.now() / 1000; }
export function setSwingRide(b) { swingRide = !!b; }
const nabiz = (baslangic, simdi) => { const p = (simdi - baslangic) / .55; return p < 1 ? 1 + Math.sin(p * Math.PI) * .22 : 1; };
// Her karede çağrılır (t = geçen süre, dt = kare süresi). Sadece görünen parçalar oynatılır.
export function animateScene(t, dt = .03) {
  const g = k => props[k].visible, simdi = performance.now() / 1000;
  if (g('t_bell')) props.t_bell.rotation.z = Math.sin(t * 2) * .14;
  if (g('t_mirror')) { props.t_mirror.rotation.y = Math.sin(t) * .5; aynaCam.emissiveIntensity = .12 + .14 * Math.sin(t * 2.4); }
  if (g('t_rope')) props.t_rope.rotation.z = Math.sin(t * 1.6 + 1) * .1;
  swingAmp += ((swingRide ? .22 : .04) - swingAmp) * Math.min(1, dt * 2);
  const th = Math.sin(t * 1.3) * swingAmp; swingPose.dx = 1.8 * Math.sin(th); swingPose.dy = 1.8 * (1 - Math.cos(th));
  if (g('t_swing')) props.t_swing.rotation.z = th;
  if (g('t_ball')) props.t_ball.position.x = .3 + Math.sin(t * .7) * .8;
  if (g('d_star')) props.d_star.rotation.y = t;
  if (g('d_plant')) props.d_plant.rotation.z = Math.sin(t * 1.1) * .03;
  if (g('d_flower')) props.d_flower.rotation.z = Math.sin(t * 1.4 + 2) * .07;
  sun.position.x = 3 + Math.sin(t * .15) * 1.2;   // çok hafif ışık hareketi
  foodPile.scale.x = foodPile.scale.z = nabiz(foodPulseAt, simdi);
  waterTop.scale.x = waterTop.scale.z = nabiz(waterPulseAt, simdi);
  if (bowlRainbow) bowlMat.color.setHSL((t * .08) % 1, .7, .72);
  if (wRainbow) wBowlMat.color.setHSL((t * .08 + .5) % 1, .7, .72);
}
export function screenOf(o, dy = 0) {
  const v = new THREE.Vector3(); o.getWorldPosition(v); v.y += dy; v.project(camera);
  const r = renderer.domElement.getBoundingClientRect();
  return [(v.x + 1) / 2 * r.width + r.left, (1 - v.y) / 2 * r.height + r.top];
}
const rc = new THREE.Raycaster();
export function hitsBird(cx, cy) {
  const r = renderer.domElement.getBoundingClientRect();
  rc.setFromCamera(new THREE.Vector2((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), camera);
  return rc.intersectObject(bird, true).length > 0;
}
// Kamera durumu: hedefe doğru yumuşakça kayar. Kuşum ekranı açılınca kuşa yaklaşır ve panelin üstünde görünür.
const cur = { py: 3.8, pz: 10, ly: 2.5, vo: 0 }, hedef = { ...cur };
let odakAlt = null, kameraHazir = false;
function hedefHesapla() {
  const W = box.clientWidth, H = box.clientHeight, yari = Math.tan(camera.fov * Math.PI / 360);
  if (odakAlt == null) {
    const dist = Math.max(10, 6.6 / (2 * yari * (W / H)));
    Object.assign(hedef, { py: 3.2 + dist * .06, pz: dist, ly: 2.5, vo: 0 });
  } else {
    const ust = 56, alt = Math.max(odakAlt - 8, ust + 120), bolge = alt - ust;
    const kusPx = Math.min(bolge * .8, W * .62);               // kuşun ekranda kaplayacağı yükseklik
    Object.assign(hedef, { py: 2.3, pz: 1.35 / (kusPx / H * 2 * yari), ly: 2.0, vo: H / 2 - (ust + alt) / 2 });
  }
}
function kameraUygula() {
  const W = box.clientWidth, H = box.clientHeight;
  camera.position.set(0, cur.py, cur.pz); camera.lookAt(0, cur.ly, 0);
  if (Math.abs(cur.vo) > .5) camera.setViewOffset(W, H, 0, cur.vo, W, H); else camera.clearViewOffset();
}
// bottomPx = açık panelin üst kenarı (piksel). null = normal görünüm
export function setFocus(bottomPx) { odakAlt = bottomPx; hedefHesapla(); }
export function updateCamera(dt) {
  let hareket = false;
  for (const k in cur) {
    const d = hedef[k] - cur[k];
    if (Math.abs(d) > .002) { cur[k] += d * Math.min(1, dt * 7); hareket = true; } else cur[k] = hedef[k];
  }
  if (hareket) kameraUygula();
}
export function resizeScene() {
  const w = box.clientWidth, h = box.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h); camera.aspect = w / h; camera.fov = 45; camera.updateProjectionMatrix();
  hedefHesapla();
  if (!kameraHazir) { Object.assign(cur, hedef); kameraHazir = true; }
  kameraUygula();
}
