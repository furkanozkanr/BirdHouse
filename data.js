// Oyun verileri: renkler, mağaza ürünleri ve varsayılan kayıt. Yeni ürün eklemek için ITEMS'a satır ekle.
export const BIRD_YAW = 0;      // Kuş yan/ters bakıyorsa bunu değiştir: 1.57, 3.14 veya -1.57
export const BIRD_SIZE = 1.4;   // Kuş boyutu
export const COLORS = [
  { id: 'blue', name: 'Mavi', hex: '#4aa3ff' }, { id: 'yellow', name: 'Sarı', hex: '#ffd23f' },
  { id: 'green', name: 'Yeşil', hex: '#4cd964' }, { id: 'red', name: 'Kırmızı', hex: '#ff4d5a' },
  { id: 'white', name: 'Beyaz', hex: '#ffffff' }, { id: 'black', name: 'Siyah', hex: '#2b2b33' },
];
// Tüketilen ürünler: key = kayıttaki stok adı
export const CONSUMABLES = [
  { id: 'food', key: 'stock', name: 'Kuş Yemi', e: '🥣', price: 10, amount: 5, desc: '5 porsiyon yem.' },
  { id: 'water', key: 'waterStock', name: 'Su', e: '💧', price: 5, amount: 3, desc: '3 kez suluk doldurma.' },
];
// cat: bg=arka plan, floor=zemin, perch=tünek, deco=dekor, toy=oyuncak. shop:true olanlar mağazada satılır.
export const ITEMS = [
  { id: 'bg_pink', cat: 'bg', name: 'Pembe Gün', e: '🌸', price: 0, c: ['#ffd6e0', '#fff1e6'] },
  { id: 'bg_sky', cat: 'bg', name: 'Mavi Gökyüzü', e: '☁️', price: 40, c: ['#8fd3ff', '#e6f7ff'] },
  { id: 'bg_forest', cat: 'bg', name: 'Orman', e: '🌳', price: 60, c: ['#9be3a6', '#f0ffe6'] },
  { id: 'bg_night', cat: 'bg', name: 'Gece', e: '🌙', price: 80, c: ['#2a2a5e', '#6b5b95'] },
  { id: 'fl_sand', cat: 'floor', name: 'Kum', e: '🏖️', price: 0, c: '#f2d9a0' },
  { id: 'fl_grass', cat: 'floor', name: 'Çimen', e: '🌱', price: 25, c: '#7ed67e' },
  { id: 'fl_wood', cat: 'floor', name: 'Ahşap', e: '🪵', price: 25, c: '#c58a52' },
  { id: 'pr_basic', cat: 'perch', name: 'Basit Tünek', e: '🥢', price: 0, c: '#d9c2a0' },
  { id: 'pr_wood', cat: 'perch', name: 'Ahşap Tünek', e: '🪵', price: 30, c: '#a8693a', shop: true, desc: 'Kuşun için sağlam bir tünek.' },
  { id: 'pr_color', cat: 'perch', name: 'Renkli Tünek', e: '🌈', price: 45, c: '#ff8fb8' },
  { id: 'pr_gold', cat: 'perch', name: 'Altın Tünek', e: '✨', price: 90, c: '#ffc933' },
  { id: 'd_plant', cat: 'deco', name: 'Küçük Bitki', e: '🌿', price: 30, shop: true, desc: 'Kafese yeşillik katar.' },
  { id: 'd_flower', cat: 'deco', name: 'Papatya', e: '🌼', price: 20, desc: 'Küçük ve sevimli.' },
  { id: 't_bell', cat: 'toy', name: 'Zil', e: '🔔', price: 30, desc: 'Tavandan sallanır.' },
  { id: 't_mirror', cat: 'toy', name: 'Ayna', e: '🪞', price: 40, desc: 'Kuşun en sevdiği oyuncak.' },
  { id: 't_ball', cat: 'toy', name: 'Kuş Oyuncağı', e: '🧸', price: 25, shop: true, desc: 'Kafeste oynaması için.' },
];
export const CAT_NAMES = { bg: 'ARKA PLAN', floor: 'ZEMİN', perch: 'TÜNEKLER', deco: 'DEKORASYONLAR', toy: 'OYUNCAKLAR' };
export const DEFAULTS = {
  name: '', color: 'yellow', coins: 20, stock: 3, waterStock: 3, bowl: 0, water: 100, sound: true,
  owned: ['bg_pink', 'fl_sand', 'pr_basic'], sel: { bg: 'bg_pink', floor: 'fl_sand', perch: 'pr_basic' }, placed: [],
};
