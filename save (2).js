// Kayıt sistemi (localStorage). Eski kayıtlar yeni alanlarla otomatik tamamlanır.
import { DEFAULTS, COLORS } from './data.js';
const KEY = 'birdhouse_save_v1';
const yuzde = (v, varsayilan) => { v = Number(v); return Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : varsayilan; };
export function loadGame() {
  try {
    const s = { ...structuredClone(DEFAULTS), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    s.sel = { ...DEFAULTS.sel, ...s.sel };
    s.owned = [...new Set([...DEFAULTS.owned, ...(s.owned || [])])];
    s.ownedColors = [...new Set([...DEFAULTS.ownedColors, ...(s.ownedColors || [])])].filter(id => COLORS.some(c => c.id === id));
    s.placed = Array.isArray(s.placed) ? s.placed : [];
    s.name = typeof s.name === 'string' ? s.name : '';
    // Eski kayıtta silinmiş bir renk varsa (örn. siyah) sarıya dön
    if (!COLORS.some(c => c.id === s.color)) s.color = DEFAULTS.color;
    if (!s.ownedColors.includes(s.color)) s.ownedColors.push(s.color);
    s.satiety = yuzde(s.satiety, DEFAULTS.satiety);
    s.happy = yuzde(s.happy, DEFAULTS.happy);
    s.water = yuzde(s.water, DEFAULTS.water);
    s.lastSeen = Number(s.lastSeen) || 0;
    return s;
  } catch (e) { return structuredClone(DEFAULTS); }
}
export function saveGame(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
export function resetGame() { localStorage.removeItem(KEY); }
