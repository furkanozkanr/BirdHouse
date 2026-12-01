// Kayıt sistemi: tüm ilerleme TEK bir localStorage anahtarında saklanır.
// Kayıt bozuksa, eksikse veya eski sürümden kalmışsa oyun çökmez; güvenli varsayılanlarla devam eder.
import { DEFAULTS, COLORS, ITEMS, CATEGORIES, NAME_MAX } from './data.js';
const KEY = 'birdhouse_save_v1';
const kopya = o => JSON.parse(JSON.stringify(o));
const sayi = (v, varsayilan, alt = 0, ust = Infinity) => { v = Number(v); return Number.isFinite(v) ? Math.min(ust, Math.max(alt, v)) : varsayilan; };
const tamsayi = (v, varsayilan, alt, ust) => Math.floor(sayi(v, varsayilan, alt, ust));
const liste = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string') : []);

export function loadGame() {
  const s = kopya(DEFAULTS);
  try {
    const ham = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (ham && typeof ham === 'object' && !Array.isArray(ham)) {
      Object.keys(DEFAULTS).forEach(k => { if (k in ham) s[k] = ham[k]; });   // sadece bilinen alanlar alınır
    }
  } catch (e) { /* bozuk kayıt: varsayılanlarla devam */ }
  try {
    const bilinen = new Set(ITEMS.map(i => i.id));
    s.name = typeof s.name === 'string' ? s.name.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim() : '';
    s.coins = tamsayi(s.coins, DEFAULTS.coins, 0, 999999999);
    s.stock = tamsayi(s.stock, DEFAULTS.stock, 0, 99999);
    s.waterStock = tamsayi(s.waterStock, DEFAULTS.waterStock, 0, 99999);
    s.bowl = tamsayi(s.bowl, 0, 0, 5);
    s.sound = typeof s.sound === 'boolean' ? s.sound : true;
    s.satiety = sayi(s.satiety, DEFAULTS.satiety, 0, 100);
    s.happy = sayi(s.happy, DEFAULTS.happy, 0, 100);
    s.water = sayi(s.water, DEFAULTS.water, 0, 100);
    s.lastSeen = Math.min(sayi(s.lastSeen, 0), Date.now());
    // Sahip olunan ürünler (varsayılanlar her zaman sahip)
    s.owned = [...new Set([...DEFAULTS.owned, ...liste(s.owned).filter(id => bilinen.has(id))])];
    // Seçili kafes/arka plan/tünek/yemlik/suluk: geçersizse varsayılana dön
    const secim = s.sel && typeof s.sel === 'object' ? s.sel : {};
    s.sel = {};
    CATEGORIES.filter(c => !c.multi).forEach(c => {
      const id = secim[c.id], gecerli = ITEMS.some(i => i.id === id && i.cat === c.id);
      s.sel[c.id] = gecerli ? id : DEFAULTS.sel[c.id];
    });
    // Yerleştirilmiş oyuncak ve dekorasyonlar
    const cokluKat = new Set(CATEGORIES.filter(c => c.multi).map(c => c.id));
    s.placed = [...new Set(liste(s.placed).filter(id => ITEMS.some(i => i.id === id && cokluKat.has(i.cat))))];
    // Kuş rengi (eski kayıtta silinmiş bir renk varsa sarıya dön)
    s.ownedColors = [...new Set([...DEFAULTS.ownedColors, ...liste(s.ownedColors)])].filter(id => COLORS.some(c => c.id === id));
    if (!COLORS.some(c => c.id === s.color)) s.color = DEFAULTS.color;
    if (!s.ownedColors.includes(s.color)) s.ownedColors.push(s.color);
    return s;
  } catch (e) { return kopya(DEFAULTS); }
}
export function saveGame(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* depolama dolu/kapalı: oyun yine de çalışır */ } }
export function resetGame() { try { localStorage.removeItem(KEY); } catch (e) {} }
