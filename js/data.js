// ============================================================
// BirdHouse verileri. FİYATLARI DEĞİŞTİRMEK İÇİN: aşağıdaki
// satırlarda "price: 100" gibi sayıları değiştir (0 = ücretsiz).
// ============================================================
export const BIRD_YAW = 0;      // Kuş yan/ters bakıyorsa: 1.57, 3.14 veya -1.57 dene
export const BIRD_SIZE = 1.4;   // Kuş boyutu
export const COLORS = [
  { id: 'blue',   name: 'Mavi',    e: 'kus', hex: '#4aa3ff', price: 0 },
  { id: 'yellow', name: 'Sarı',    e: 'kus', hex: '#ffd23f', price: 0 },
  { id: 'green',  name: 'Yeşil',   e: 'kus', hex: '#4cd964', price: 0 },
  { id: 'red',    name: 'Kırmızı', e: 'kus', hex: '#ff4d5a', price: 0 },
  { id: 'white',  name: 'Beyaz',   e: 'kus', hex: '#ffffff', price: 0 },
  { id: 'purple', name: 'Mor',     e: 'kus', hex: '#a56bff', price: 0 },
  // İLERİDE: özel renk eklemek için bir satır ekle ve price: 150 gibi bir fiyat yaz.
  // Fiyatı 0'dan büyük renkler "SATIN AL" butonuyla otomatik satılır.
];
// İLERİDE: kuş desenleri (benekli, çizgili...) buraya eklenecek.
export const PATTERNS = [];

// Kuş adı en fazla kaç harf olabilir
export const NAME_MAX = 14;

// Mutluluk seviyeleri (büyükten küçüğe)
export const MOOD_LEVELS = [
  { min: 80, key: 'great', label: 'Çok Mutlu', e: 'suratCokMutlu' },
  { min: 50, key: 'good',  label: 'Mutlu', e: 'suratMutlu' },
  { min: 25, key: 'meh',   label: 'Biraz Hüzünlü', e: 'suratDuz' },
  { min: 0,  key: 'sad',   label: 'Üzgün', e: 'suratUzgun' },
];
export const moodLevel = h => MOOD_LEVELS.find(l => h >= l.min) || MOOD_LEVELS[MOOD_LEVELS.length - 1];

// ============================================================
// DENGE AYARLARI: oyunu kolaylaştırmak/zorlaştırmak için sayıları değiştir.
// Düşüş değerleri "6 saniyede bir" (tickSec) uygulanır.
// ============================================================
export const TUNING = {
  petHappy: 5,      // Kuşu sevince + mutluluk
  feedHappy: 3,     // Yem verince + mutluluk
  waterHappy: 3,    // Su verince + mutluluk
  tickSec: 6,       // Kaç saniyede bir değerler azalsın
  satDrop: 0.3,     // Tokluk düşüşü (dakikada 3 puan)
  waterDrop: 0.4,   // Su düşüşü (dakikada 4 puan)
  happyDrop: 0.15,  // Mutluluk düşüşü (sadece ilgisiz kalınca, dakikada 1.5 puan)
  idleSec: 120,     // Kaç saniye ilgilenilmezse mutluluk düşmeye başlasın
  happyFloor: 10,   // Mutluluk zamanla bunun altına inmez
  offline: {        // Oyun kapalıyken (çok yavaş ve yumuşak azalma)
    sat: 0.8, water: 0.8, happy: 0.4,      // dakikada puan
    satFloor: 30, waterFloor: 30, happyFloor: 35, // bunun altına inmez
    maxMin: 360,                           // en fazla 6 saatlik süre hesaplanır
  },
};

// e = ikon adı (js/icons.js içindeki resimler). Emoji yok, hepsi çizilmiş SVG.
// Tüketilen ürünler: key = kayıttaki stok adı
export const CONSUMABLES = [
  { id: 'food', key: 'stock', name: 'Kuş Yemi', e: 'yem', price: 10, amount: 5, desc: '5 porsiyon yem.' },
  { id: 'water', key: 'waterStock', name: 'Su', e: 'su', price: 5, amount: 3, desc: '3 kez suluk doldurma.' },
];
// multi:true olan kategorilerde birden fazla ürün aynı anda kullanılabilir
export const CATEGORIES = [
  { id: 'cage', name: 'Kafes', e: 'kafes' },
  { id: 'bg', name: 'Arka Plan', e: 'palet' },
  { id: 'perch', name: 'Tünekler', e: 'tunek' },
  { id: 'toy', name: 'Oyuncaklar', e: 'ayi', multi: true },
  { id: 'deco', name: 'Dekorasyon', e: 'bitki', multi: true },
  { id: 'bowl', name: 'Yemlik', e: 'yem' },
  { id: 'water', name: 'Suluk', e: 'su' },
];
// shop:true olanlar ayrıca Mağaza'da da satılır. c = arka plan renkleri, v = görünüm ayarları.
export const ITEMS = [
  // --- Kafesler ---
  { id: 'cage_classic', cat: 'cage', name: 'Klasik Kafes', e: 'kafes', price: 0,   v: { bar: '#e8b84a', n: 20, r: .04, metal: .6, base: '#ffffff', roof: 'dome', floor: '#f2d9a0' } },
  { id: 'cage_wood',    cat: 'cage', name: 'Ahşap Kafes',  e: 'kafes', price: 100, v: { bar: '#a8693a', n: 16, r: .07, metal: 0,  base: '#8b5a2b', roof: 'dome', floor: '#d9b27c' } },
  { id: 'cage_modern',  cat: 'cage', name: 'Modern Kafes', e: 'kafes', price: 250, v: { bar: '#3b3f4a', n: 28, r: .03, metal: .8, base: '#2b2e36', roof: 'flat', floor: '#e6e9ef' } },
  { id: 'cage_color',   cat: 'cage', name: 'Renkli Kafes', e: 'gokkusagi', price: 400, v: { bar: '#ff7ab0', n: 24, r: .05, metal: .1, base: '#ffd1e3', roof: 'dome', floor: '#fff2a8', rainbow: true } },
  // --- Arka planlar ---
  { id: 'bg_pink',   cat: 'bg', name: 'Pembe Gün',       e: 'fiyonk', price: 0,   c: ['#ffd6e0', '#fff1e6'] },
  { id: 'bg_forest', cat: 'bg', name: 'Orman',           e: 'agac', price: 80,  c: ['#8fd9a0', '#e9ffe0'] },
  { id: 'bg_garden', cat: 'bg', name: 'Çiçekli Bahçe',   e: 'cicek', price: 120, c: ['#ffc6e5', '#d9ffd0'] },
  { id: 'bg_room',   cat: 'bg', name: 'Güneşli Oda',     e: 'gunes', price: 150, c: ['#ffe29a', '#fff6e0'] },
  { id: 'bg_night',  cat: 'bg', name: 'Gece',            e: 'ay', price: 200, c: ['#2a2a5e', '#6b5b95'] },
  { id: 'bg_sky',    cat: 'bg', name: 'Huzurlu Mavi',    e: 'dalga', price: 100, c: ['#8fd3ff', '#e6f7ff'] },
  // --- Tünekler ---
  { id: 'pr_basic',  cat: 'perch', name: 'Basit Tünek',  e: 'tunek', price: 0,  v: { kind: 'plain', color: '#d9c2a0', r: .07 } },
  { id: 'pr_wood',   cat: 'perch', name: 'Ahşap Tünek',  e: 'tunek', price: 30, v: { kind: 'plain', color: '#a8693a', r: .1 }, shop: true },
  { id: 'pr_branch', cat: 'perch', name: 'Doğal Dal',    e: 'dal', price: 60, v: { kind: 'branch', color: '#7a5230' } },
  { id: 'pr_color',  cat: 'perch', name: 'Renkli Tünek', e: 'gokkusagi', price: 45, v: { kind: 'stripe' } },
  { id: 'pr_gold',   cat: 'perch', name: 'Altın Tünek',  e: 'tunek', price: 90, v: { kind: 'plain', color: '#ffc933', r: .09, metal: .7 } },
  // --- Oyuncaklar ---
  { id: 't_ball',   cat: 'toy', name: 'Kuş Oyuncağı', e: 'ayi', price: 25,  shop: true },
  { id: 't_bell',   cat: 'toy', name: 'Zil',          e: 'zil', price: 30 },
  { id: 't_mirror', cat: 'toy', name: 'Ayna',         e: 'ayna', price: 40 },
  { id: 't_rope',   cat: 'toy', name: 'İp Oyuncak',   e: 'ip', price: 45 },
  { id: 't_swing',  cat: 'toy', name: 'Mini Salıncak', e: 'salincak', price: 150 },
  // --- Dekorasyon ---
  { id: 'd_plant',  cat: 'deco', name: 'Küçük Bitki',     e: 'bitki', price: 30, shop: true },
  { id: 'd_flower', cat: 'deco', name: 'Çiçek',           e: 'cicek', price: 20 },
  { id: 'd_stone',  cat: 'deco', name: 'Dekoratif Taş',   e: 'tas', price: 25 },
  { id: 'd_log',    cat: 'deco', name: 'Küçük Kütük',     e: 'kutuk', price: 35 },
  { id: 'd_star',   cat: 'deco', name: 'Yıldız Süsü',     e: 'yildiz', price: 60 },
  // --- Yemlikler ---
  { id: 'bowl_std',     cat: 'bowl', name: 'Standart Yemlik', e: 'yem', price: 0,   v: { color: '#ff8fa3' } },
  { id: 'bowl_gold',    cat: 'bowl', name: 'Altın Yemlik',    e: 'yem', price: 120, v: { color: '#ffc933', metal: .8 } },
  { id: 'bowl_rainbow', cat: 'bowl', name: 'Renkli Yemlik',   e: 'gokkusagi', price: 90,  v: { color: '#ff8fa3', rainbow: true } },
  // --- Sulukla ---
  { id: 'wat_std',     cat: 'water', name: 'Standart Suluk', e: 'suluk', price: 0,   v: { color: '#6ec1ff' } },
  { id: 'wat_crystal', cat: 'water', name: 'Kristal Suluk',  e: 'suluk', price: 120, v: { color: '#c9f3ff', glass: true } },
  { id: 'wat_rainbow', cat: 'water', name: 'Renkli Suluk',   e: 'gokkusagi', price: 90,  v: { color: '#6ec1ff', rainbow: true } },
];
export const DEFAULTS = {
  name: '', color: 'yellow', coins: 20, stock: 3, waterStock: 3, bowl: 0, water: 100, sound: true,
  satiety: 80, happy: 70, lastSeen: 0, // 5. adım: tokluk, mutluluk, son oynama zamanı
  ownedColors: COLORS.filter(c => !c.price).map(c => c.id),
  owned: ['cage_classic', 'bg_pink', 'pr_basic', 'bowl_std', 'wat_std'],
  sel: { cage: 'cage_classic', bg: 'bg_pink', perch: 'pr_basic', bowl: 'bowl_std', water: 'wat_std' },
  placed: [], // aktif oyuncaklar ve dekorasyonlar
};
