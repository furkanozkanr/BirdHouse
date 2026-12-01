// Kayıt sistemi (localStorage). Eski kayıtlar yeni alanlarla otomatik tamamlanır.
import { DEFAULTS } from './data.js';
const KEY = 'birdhouse_save_v1';
export function loadGame() {
  try {
    const s = { ...structuredClone(DEFAULTS), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    s.sel = { ...DEFAULTS.sel, ...s.sel };
    s.owned = [...new Set([...DEFAULTS.owned, ...(s.owned || [])])];
    s.placed = s.placed || [];
    return s;
  } catch (e) { return structuredClone(DEFAULTS); }
}
export function saveGame(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
export function resetGame() { localStorage.removeItem(KEY); }
