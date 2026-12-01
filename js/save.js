// Kayıt sistemi (localStorage)
import { DEFAULTS } from './data.js';
const KEY = 'birdhouse_save_v1';
export function loadGame() {
  try { return { ...structuredClone(DEFAULTS), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch (e) { return structuredClone(DEFAULTS); }
}
export function saveGame(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
export function resetGame() { localStorage.removeItem(KEY); }
