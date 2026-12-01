// Oyun verileri: renkler ve eşyalar. Yeni eşya eklemek için ITEMS listesine satır ekle.
export const BIRD_YAW = 0;      // Kuş yan/ters bakıyorsa bunu değiştir: 1.57, 3.14 veya -1.57
export const BIRD_SIZE = 1.4;   // Kuş boyutu
export const COLORS = [
  { id: 'blue', name: 'Mavi', hex: '#4aa3ff' }, { id: 'yellow', name: 'Sarı', hex: '#ffd23f' },
  { id: 'green', name: 'Yeşil', hex: '#4cd964' }, { id: 'red', name: 'Kırmızı', hex: '#ff4d5a' },
  { id: 'white', name: 'Beyaz', hex: '#ffffff' }, { id: 'black', name: 'Siyah', hex: '#2b2b33' },
];
export const FOOD_PRICE = 10, FOOD_PER_PACK = 5;
// cat: bg=arka plan, floor=zemin, perch=tünek, deco=dekor, toy=oyuncak
export const ITEMS = [
  { id: 'bg_pink', cat: 'bg', name: 'Pembe Gün', e: '🌸', price: 0, c: ['#ffd6e0', '#fff1e6'] },
  { id: 'bg_sky', cat: 'bg', name: 'Mavi Gökyüzü', e: '☁️', price: 40, c: ['#8fd3ff', '#e6f7ff'] },
  { id: 'bg_forest', cat: 'bg', name: 'Orman', e: '🌳', price: 60, c: ['#9be3a6', '#f0ffe6'] },
  { id: 'bg_night', cat: 'bg', name: 'Gece', e: '🌙', price: 80, c: ['#2a2a5e', '#6b5b95'] },
  { id: 'fl_sand', cat: 'floor', name: 'Kum', e: '🏖️', price: 0, c: '#f2d9a0' },
  { id: 'fl_grass', cat: 'floor', name: 'Çimen', e: '🌱', price: 25, c: '#7ed67e' },
  { id: 'fl_wood', cat: 'floor', name: 'Ahşap', e: '🪵', price: 25, c: '#c58a52' },
  { id: 'pr_wood', cat: 'perch', name: 'Ahşap Tünek', e: '🪵', price: 0, c: '#a8693a' },
  { id: 'pr_color', cat: 'perch', name: 'Renkli Tünek', e: '🌈', price: 45, c: '#ff8fb8' },
  { id: 'pr_gold', cat: 'perch', name: 'Altın Tünek', e: '✨', price: 90, c: '#ffc933' },
  { id: 'd_plant', cat: 'deco', name: 'Saksı Çiçeği', e: '🪴', price: 30, desc: 'Kafese yeşillik katar.' },
  { id: 'd_flower', cat: 'deco', name: 'Papatya', e: '🌼', price: 20, desc: 'Küçük ve sevimli.' },
  { id: 't_bell', cat: 'toy', name: 'Zil', e: '🔔', price: 30, desc: 'Tavandan sallanır.' },
  { id: 't_mirror', cat: 'toy', name: 'Ayna', e: '🪞', price: 40, desc: 'Kuşun en sevdiği oyuncak.' },
  { id: 't_ball', cat: 'toy', name: 'Top', e: '🔴', price: 25, desc: 'Zeminde yuvarlanır.' },
];
export const CAT_NAMES = { bg: 'ARKA PLAN', floor: 'ZEMİN', perch: 'TÜNEKLER', deco: 'DEKORASYONLAR', toy: 'OYUNCAKLAR' };
export const DEFAULTS = {
  name: '', color: 'yellow', coins: 20, stock: 2, bowl: 0, water: 100, sound: true,
  owned: ['bg_pink', 'fl_sand', 'pr_wood'], sel: { bg: 'bg_pink', floor: 'fl_sand', perch: 'pr_wood' }, placed: [],
};
