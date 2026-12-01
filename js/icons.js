// ============================================================
// BirdHouse ikonları: emoji yerine kendi çizdiğimiz küçük SVG resimler.
// Kullanım: ikon('kalp') veya renkli: ikon('kus', '#4aa3ff')
// Yeni ikon eklemek için aşağıdaki IK listesine bir satır ekle (48x48 alana çiz).
// Boyutu çevresindeki yazı boyutu belirler (css/style.css içinde .ik).
// ============================================================
const hx = h => { const n = parseInt(String(h).replace('#', '').padEnd(6, '0').slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rg = (r, g, b) => '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
const koyu = (h, k = .22) => { const [r, g, b] = hx(h); return rg(Math.round(r * (1 - k)), Math.round(g * (1 - k)), Math.round(b * (1 - k))); };
const acik = (h, k = .4) => { const [r, g, b] = hx(h); return rg(Math.round(r + (255 - r) * k), Math.round(g + (255 - g) * k), Math.round(b + (255 - b) * k)); };
const isin = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

const yuz = (govde) => `<circle cx="24" cy="24" r="19" fill="#ffd23f" stroke="#e6a400" stroke-width="2"/>${govde}`;

const IK = {
  // ---- Kuş: renk verilirse kuşun rengi değişir ----
  kus: (c = '#ffd23f') => {
    const d = koyu(c);
    return `<path d="M10 30 L1 24 L3 35Z" fill="${d}"/>` +
      `<path d="M18 12 Q19 3 24 9 Q27 3 30 11 Q24 8 18 12Z" fill="${d}"/>` +
      `<circle cx="23" cy="27" r="16" fill="${c}" stroke="${d}" stroke-width="1.2"/>` +
      `<ellipse cx="24" cy="34" rx="9" ry="6.5" fill="#fff" opacity=".6"/>` +
      `<ellipse cx="14" cy="29" rx="4.8" ry="8" fill="${d}" transform="rotate(-18 14 29)"/>` +
      `<circle cx="30" cy="22" r="2.7" fill="#3b2b45"/><circle cx="31" cy="21" r=".9" fill="#fff"/>` +
      `<ellipse cx="33.5" cy="27.5" rx="2.6" ry="1.7" fill="#ff7a9a" opacity=".6"/>` +
      `<path d="M37 24 L45 27 L37 30Z" fill="#ff9a3c"/>` +
      `<path d="M19 42 V46 M27 42 V46" stroke="#ff9a3c" stroke-width="2.6" stroke-linecap="round"/>`;
  },
  altin: () =>
    `<circle cx="24" cy="24" r="19" fill="#e69b00"/><circle cx="24" cy="24" r="16.5" fill="#ffc933"/>` +
    `<circle cx="24" cy="24" r="11.5" fill="#ffdf5e" stroke="#e69b00" stroke-width="2"/>` +
    `<polygon points="24,15 26.8,21 33.4,21.8 28.5,26.3 29.9,33 24,29.7 18.1,33 19.5,26.3 14.6,21.8 21.2,21" fill="#e69b00"/>` +
    `<path d="M12 14 Q16 9 22 8" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  kalp: (c = '#ff4d7d') =>
    `<path d="M24 42 C7 29 4 18 11 12 C16 8 22 11 24 16 C26 11 32 8 37 12 C44 18 41 29 24 42Z" fill="${c}"/>` +
    `<ellipse cx="14.5" cy="17" rx="3.6" ry="2.4" fill="#fff" opacity=".55" transform="rotate(-35 14.5 17)"/>`,
  yem: (c = '#ff8fa3') => {
    const d = koyu(c);
    return `<path d="M5 23 H43 C43 34 35 42 24 42 C13 42 5 34 5 23Z" fill="${c}"/>` +
      `<path d="M9 29 Q24 35 39 29" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<ellipse cx="24" cy="23" rx="19" ry="3.6" fill="${d}"/>` +
      `<path d="M9 23 Q11 10 24 9 Q37 10 39 23 Q24 28 9 23Z" fill="#f2c35b"/>` +
      `<g fill="#c98f1f"><ellipse cx="17" cy="17" rx="2.6" ry="1.3" transform="rotate(-25 17 17)"/><ellipse cx="25" cy="14" rx="2.6" ry="1.3" transform="rotate(20 25 14)"/><ellipse cx="31" cy="19" rx="2.6" ry="1.3" transform="rotate(-15 31 19)"/><ellipse cx="22" cy="21" rx="2.4" ry="1.2" transform="rotate(15 22 21)"/></g>` +
      `<path d="M5 23 Q24 31 43 23" stroke="${d}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  },
  su: (c = '#4aa3ff') =>
    `<path d="M24 4 C24 4 10 20 10 30 A14 14 0 0 0 38 30 C38 20 24 4 24 4Z" fill="${c}"/>` +
    `<path d="M16 31 A8 8 0 0 0 22 38" stroke="#fff" stroke-opacity=".75" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  ev: () =>
    `<path d="M9 22 H39 V42 Q39 44 37 44 H11 Q9 44 9 42Z" fill="#ffe0b8"/>` +
    `<path d="M3 24 L24 5 L45 24Z" fill="#ff6f8a"/><path d="M3 24 L24 5 L45 24" stroke="#e0457a" stroke-width="2" fill="none" stroke-linejoin="round"/>` +
    `<rect x="19" y="30" width="10" height="14" rx="3" fill="#a8693a"/><circle cx="26.5" cy="37.5" r="1" fill="#ffc933"/>` +
    `<rect x="12" y="26" width="5" height="5" rx="1" fill="#8fd3ff"/><rect x="31" y="26" width="5" height="5" rx="1" fill="#8fd3ff"/>`,
  sepet: () =>
    `<path d="M13 15 H43 L39 31 H17Z" fill="#ff8fb8"/>` +
    `<path d="M20 15 L21.5 31 M28 15 V31 M36 15 L34.5 31" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>` +
    `<path d="M3 8 H9 L17 31 H39" stroke="#6b4f73" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="21" cy="39" r="3.6" fill="#6b4f73"/><circle cx="35" cy="39" r="3.6" fill="#6b4f73"/>`,
  tik: () => `<path d="M9 25 L20 36 L39 13" stroke="currentColor" stroke-width="6.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  kapat: () => `<path d="M12 12 L36 36 M36 12 L12 36" stroke="currentColor" stroke-width="6.5" stroke-linecap="round"/>`,
  geri: () => `<path d="M30 9 L15 24 L30 39" stroke="currentColor" stroke-width="6.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  ayar: () =>
    `<g fill="#8a7a99">${isin(4, i => `<rect x="20" y="3" width="8" height="42" rx="3" transform="rotate(${i * 45} 24 24)"/>`)}<circle cx="24" cy="24" r="14"/></g>` +
    `<circle cx="24" cy="24" r="6" fill="#fff"/>`,
  ses: () =>
    `<path d="M5 19 H13 L24 9 V39 L13 29 H5Z" fill="#6b4f73" stroke="#6b4f73" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M30 17 Q36 24 30 31 M35 11 Q45 24 35 37" stroke="#6b4f73" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
  yildiz: () =>
    `<polygon points="24,3 30.2,16.8 45,18.4 34,28.5 37,43 24,35.8 11,43 14,28.5 3,18.4 17.8,16.8" fill="#ffc933" stroke="#e69b00" stroke-width="2" stroke-linejoin="round"/>` +
    `<polygon points="24,10 27,17.5 24,19 21,17.5" fill="#fff" opacity=".6"/>`,
  parilti: () =>
    `<path d="M22 5 Q24.5 22 41 24.5 Q24.5 27 22 43 Q19.5 27 3 24.5 Q19.5 22 22 5Z" fill="#ffc933"/>` +
    `<path d="M39 3 Q40 9 46 10 Q40 11 39 17 Q38 11 32 10 Q38 9 39 3Z" fill="#ffe27a"/>`,
  gokkusagi: () =>
    `<g fill="none" stroke-width="5">` +
    `<path d="M5 35 A19 19 0 0 1 43 35" stroke="#ff4d5a"/><path d="M10 35 A14 14 0 0 1 38 35" stroke="#ffd23f"/><path d="M15 35 A9 9 0 0 1 33 35" stroke="#4aa3ff"/></g>` +
    `<ellipse cx="7" cy="37" rx="6" ry="4" fill="#fff" stroke="#cfe4f5" stroke-width="1.5"/><ellipse cx="41" cy="37" rx="6" ry="4" fill="#fff" stroke="#cfe4f5" stroke-width="1.5"/>`,
  kutuk: () =>
    `<rect x="4" y="15" width="36" height="20" rx="7" fill="#a8693a"/>` +
    `<path d="M10 21 H30 M9 29 H31" stroke="#8b5a2b" stroke-width="2.2" stroke-linecap="round"/>` +
    `<ellipse cx="38" cy="25" rx="6" ry="10" fill="#d9b27c" stroke="#8b5a2b" stroke-width="1.5"/>` +
    `<ellipse cx="38" cy="25" rx="3" ry="5.5" fill="none" stroke="#a8693a" stroke-width="1.6"/>`,
  tunek: (c = '#d9c2a0') =>
    `<path d="M7 26 H41" stroke="${koyu(c, .25)}" stroke-width="8" stroke-linecap="round"/><path d="M7 25 H41" stroke="${c}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M12 23.5 H34" stroke="#fff" stroke-opacity=".4" stroke-width="1.8" stroke-linecap="round"/>` +
    `<path d="M14 31 V42 M34 31 V42" stroke="#b69a6e" stroke-width="3" stroke-linecap="round"/>`,
  dal: () =>
    `<path d="M4 38 Q20 32 42 12" stroke="#7a5230" stroke-width="4.5" fill="none" stroke-linecap="round"/>` +
    `<path d="M16 34 Q14 40 20 42" stroke="#7a5230" stroke-width="2.5" fill="none" stroke-linecap="round"/>` +
    `<g fill="#4cd964"><ellipse cx="16" cy="25" rx="3.6" ry="7.5" transform="rotate(-35 16 25)"/><ellipse cx="28" cy="31" rx="3.6" ry="7.5" transform="rotate(50 28 31)"/><ellipse cx="33" cy="15" rx="3.4" ry="7" transform="rotate(-30 33 15)"/></g>` +
    `<ellipse cx="42" cy="9" rx="3" ry="5.5" fill="#3bb455" transform="rotate(40 42 9)"/>`,
  kafes: (c = '#e8b84a') => {
    const d = koyu(c, .3);
    return `<circle cx="24" cy="3.6" r="2.6" fill="none" stroke="${c}" stroke-width="2.4"/>` +
      `<path d="M7 38 V22 A17 17 0 0 1 41 22 V38Z" fill="#fff" fill-opacity=".55"/>` +
      `<circle cx="24" cy="32" r="5.6" fill="#ffd23f"/><circle cx="26.4" cy="30.6" r="1.1" fill="#3b2b45"/><path d="M29 31.5 L32.5 33 L29 34.5Z" fill="#ff9a3c"/>` +
      `<path d="M7 38 V22 A17 17 0 0 1 41 22 V38" fill="none" stroke="${c}" stroke-width="3"/>` +
      `<path d="M15.5 9 V38 M24 5 V38 M32.5 9 V38" stroke="${c}" stroke-width="2.4" fill="none"/>` +
      `<rect x="4" y="37" width="40" height="7" rx="3.5" fill="${d}"/>`;
  },
  ayi: () =>
    `<circle cx="11" cy="13" r="6.5" fill="#c98f5a"/><circle cx="37" cy="13" r="6.5" fill="#c98f5a"/>` +
    `<circle cx="11" cy="13" r="3.2" fill="#e8b88a"/><circle cx="37" cy="13" r="3.2" fill="#e8b88a"/>` +
    `<circle cx="24" cy="26" r="17" fill="#c98f5a"/>` +
    `<ellipse cx="24" cy="32" rx="8" ry="6" fill="#f0d2ad"/><ellipse cx="24" cy="29.5" rx="3" ry="2.2" fill="#4a3550"/>` +
    `<path d="M24 31.5 V34 M20.5 35 Q24 38 27.5 35" stroke="#4a3550" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
    `<circle cx="17" cy="22" r="2.3" fill="#4a3550"/><circle cx="31" cy="22" r="2.3" fill="#4a3550"/>`,
  zil: () =>
    `<circle cx="24" cy="5" r="2.8" fill="#e69b00"/>` +
    `<path d="M24 6 C15 6 12 15 12 23 C12 30 8 33 7 36 H41 C40 33 36 30 36 23 C36 15 33 6 24 6Z" fill="#ffc933"/>` +
    `<path d="M16 14 Q15 20 16 26" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<path d="M7 36 H41" stroke="#e69b00" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="41" r="4" fill="#e69b00"/>`,
  ayna: () =>
    `<rect x="21" y="35" width="6" height="10" rx="3" fill="#c98f1f"/>` +
    `<ellipse cx="24" cy="20" rx="15" ry="17" fill="#c98f1f"/><ellipse cx="24" cy="20" rx="11.5" ry="13.5" fill="#cfeeff"/>` +
    `<path d="M16 14 Q18 10 22 9 M15 20 Q15 18 16 17" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  ip: () =>
    `<path d="M9 40 C6 14 42 34 39 8" stroke="#b98a3e" stroke-width="7" fill="none" stroke-linecap="round"/>` +
    `<path d="M9 40 C6 14 42 34 39 8" stroke="#e8c47c" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="2.5 4.5"/>` +
    `<circle cx="9" cy="41" r="3.6" fill="#ff8fb8"/><circle cx="39" cy="7" r="3.6" fill="#ff8fb8"/>`,
  salincak: () =>
    `<rect x="6" y="3" width="36" height="5" rx="2.5" fill="#a8693a"/>` +
    `<path d="M14 8 V35 M34 8 V35" stroke="#c98f1f" stroke-width="2.6"/>` +
    `<rect x="8" y="34" width="32" height="7" rx="3.5" fill="#ff8fb8"/><rect x="8" y="34" width="32" height="2.6" rx="1.3" fill="#fff" opacity=".35"/>`,
  tas: () =>
    `<path d="M5 37 C3 26 12 13 25 15 C38 14 44 26 42 37 C42 41 39 43 35 43 H12 C8 43 5 41 5 37Z" fill="#a7a2b0"/>` +
    `<path d="M14 20 Q20 15 28 17" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<path d="M26 26 L23 33 L28 38" stroke="#8a8596" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  bitki: () =>
    `<ellipse cx="24" cy="21" rx="5" ry="13" fill="#4cd964"/>` +
    `<ellipse cx="14" cy="26" rx="4.6" ry="10" fill="#3bb455" transform="rotate(-38 14 26)"/>` +
    `<ellipse cx="34" cy="26" rx="4.6" ry="10" fill="#3bb455" transform="rotate(38 34 26)"/>` +
    `<path d="M14 35 H34 L31.5 45 H16.5Z" fill="#d98b5f"/><rect x="13" y="33" width="22" height="4" rx="2" fill="#c27248"/>`,
  cicek: () =>
    `<path d="M24 28 V45" stroke="#3bb455" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="30" cy="39" rx="5" ry="2.6" fill="#4cd964" transform="rotate(-25 30 39)"/>` +
    `<g fill="#ff8fb8">${isin(5, i => { const a = (i * 72 - 90) * Math.PI / 180; return `<circle cx="${(24 + 9 * Math.cos(a)).toFixed(1)}" cy="${(19 + 9 * Math.sin(a)).toFixed(1)}" r="6.5"/>`; })}</g>` +
    `<circle cx="24" cy="19" r="5.2" fill="#ffd23f"/>`,
  agac: () =>
    `<rect x="21" y="28" width="6" height="16" rx="2" fill="#a8693a"/>` +
    `<circle cx="14" cy="27" r="9" fill="#4cd964"/><circle cx="34" cy="27" r="9" fill="#4cd964"/><circle cx="24" cy="17" r="12.5" fill="#3bb455"/>` +
    `<circle cx="20" cy="13" r="3.4" fill="#fff" opacity=".25"/>`,
  fiyonk: () =>
    `<path d="M21 28 L13 43 L22 38Z" fill="#e0457a"/><path d="M27 28 L35 43 L26 38Z" fill="#e0457a"/>` +
    `<path d="M24 23 C12 8 3 13 5 23 C3 33 12 38 24 23Z" fill="#ff6f9c"/><path d="M24 23 C36 8 45 13 43 23 C45 33 36 38 24 23Z" fill="#ff6f9c"/>` +
    `<path d="M10 17 Q14 14 18 18" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" fill="none" stroke-linecap="round"/>` +
    `<rect x="19" y="18" width="10" height="11" rx="4" fill="#e0457a"/>`,
  gunes: () =>
    `<g stroke="#ffb300" stroke-width="3.6" stroke-linecap="round">${isin(8, i => `<path d="M24 3.5 V9.5" transform="rotate(${i * 45} 24 24)"/>`)}</g>` +
    `<circle cx="24" cy="24" r="11" fill="#ffc933" stroke="#ffb300" stroke-width="2"/><circle cx="20.5" cy="20.5" r="3" fill="#fff" opacity=".5"/>`,
  ay: () =>
    `<path d="M30 5 A19 19 0 1 0 43 30 A15 15 0 1 1 30 5Z" fill="#ffd86b" stroke="#e6b422" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M40 7 Q40.7 10.3 44 11 Q40.7 11.7 40 15 Q39.3 11.7 36 11 Q39.3 10.3 40 7Z" fill="#ffe27a"/>`,
  dalga: () =>
    `<path d="M0 20 Q6 13 12 20 T24 20 T36 20 T48 20 V48 H0Z" fill="#4aa3ff"/>` +
    `<path d="M0 31 Q6 24 12 31 T24 31 T36 31 T48 31 V48 H0Z" fill="#7cc4ff"/>` +
    `<path d="M0 41 Q6 35 12 41 T24 41 T36 41 T48 41 V48 H0Z" fill="#a8dcff"/>`,
  palet: () =>
    `<path d="M24 4 C12 4 3 13 3 24 C3 35 12 44 24 44 C29 44 30 40.500 29 37.500 C28 34.500 30 31.500 34 31.500 H38 C42 31.500 45 28 45 24 C45 12 36 4 24 4Z" fill="#ffd9a0" stroke="#e0b070" stroke-width="1.6"/>` +
    `<circle cx="13" cy="23" r="3.6" fill="#ff4d5a"/><circle cx="21" cy="13" r="3.6" fill="#4aa3ff"/><circle cx="33" cy="14" r="3.6" fill="#4cd964"/><circle cx="38" cy="24" r="3.2" fill="#a56bff"/>`,
  kalem: () =>
    `<g transform="rotate(45 24 24)"><rect x="19" y="4" width="10" height="7" rx="2.5" fill="#ff8fb8"/><rect x="19" y="10" width="10" height="3" fill="#b8b8c8"/>` +
    `<rect x="19" y="13" width="10" height="22" fill="#ffc933"/><rect x="19" y="13" width="3.4" height="22" fill="#fff" opacity=".35"/>` +
    `<polygon points="19,35 29,35 24,45" fill="#f2d9a0"/><polygon points="22,40.500 26,40.500 24,45" fill="#4a3550"/></g>`,
  tohum: () =>
    `<g fill="#e0a52e"><ellipse cx="15" cy="28" rx="4.4" ry="9" transform="rotate(-30 15 28)"/><ellipse cx="33" cy="28" rx="4.4" ry="9" transform="rotate(30 33 28)"/><ellipse cx="24" cy="20" rx="4.4" ry="9"/></g>` +
    `<g fill="#fff" opacity=".4"><ellipse cx="13.500" cy="25" rx="1.200" ry="3.500" transform="rotate(-30 13.500 25)"/><ellipse cx="22.500" cy="16.500" rx="1.200" ry="3.500"/></g>`,
  bugday: () =>
    `<path d="M24 45 V13" stroke="#c98f1f" stroke-width="2.6" stroke-linecap="round"/>` +
    `<g fill="#f2c35b" stroke="#c98f1f" stroke-width="1">${[[17, 17, -28], [31, 17, 28], [16.500, 26, -28], [31.500, 26, 28], [17.500, 35, -28], [30.500, 35, 28]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="5.600" transform="rotate(${r} ${x} ${y})"/>`).join('')}<ellipse cx="24" cy="9" rx="3.200" ry="5.600"/></g>`,
  suluk: (c = '#6ec1ff') => {
    const cam = c.toLowerCase() === '#c9f3ff';
    return `<rect x="18" y="3" width="12" height="7" rx="2.500" fill="#8a7a99"/>` +
      `<path d="M16 10 H32 L36 17 V41 Q36 45 32 45 H16 Q12 45 12 41 V17Z" fill="${cam ? '#eafbff' : '#eef9ff'}" stroke="${cam ? '#9adcf0' : '#bfdff5'}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M12 27 H36 V41 Q36 45 32 45 H16 Q12 45 12 41Z" fill="${c}"/>` +
      `<path d="M17 15 V24" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>` +
      (cam ? '<path d="M38 8 Q39 12 43 13 Q39 14 38 18 Q37 14 33 13 Q37 12 38 8Z" fill="#9adcf0"/>' : '');
  },
  // ---- Suratlar (mutluluk seviyeleri) ----
  suratCokMutlu: () => yuz(
    `<path d="M12 21 Q16 14 20 21 M28 21 Q32 14 36 21" stroke="#4a3550" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<path d="M13 28 Q24 44 35 28Z" fill="#c0392b" stroke="#4a3550" stroke-width="2" stroke-linejoin="round"/><path d="M18 35 Q24 40 30 35 Q24 33 18 35Z" fill="#ff8fa3"/>` +
    `<circle cx="11" cy="28" r="3" fill="#ff8fb8" opacity=".7"/><circle cx="37" cy="28" r="3" fill="#ff8fb8" opacity=".7"/>`),
  suratMutlu: () => yuz(
    `<circle cx="17" cy="21" r="2.8" fill="#4a3550"/><circle cx="31" cy="21" r="2.8" fill="#4a3550"/>` +
    `<path d="M14 29 Q24 39 34 29" stroke="#4a3550" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<circle cx="11" cy="28" r="3" fill="#ff8fb8" opacity=".6"/><circle cx="37" cy="28" r="3" fill="#ff8fb8" opacity=".6"/>`),
  suratDuz: () => yuz(
    `<circle cx="17" cy="21" r="2.8" fill="#4a3550"/><circle cx="31" cy="21" r="2.8" fill="#4a3550"/>` +
    `<path d="M16 33 H32" stroke="#4a3550" stroke-width="3" stroke-linecap="round"/>`),
  suratUzgun: () => yuz(
    `<circle cx="17" cy="21" r="2.8" fill="#4a3550"/><circle cx="31" cy="21" r="2.8" fill="#4a3550"/>` +
    `<path d="M15 35 Q24 26 33 35" stroke="#4a3550" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<path d="M36 25 Q40 30 36 33 Q32 30 36 25Z" fill="#4aa3ff"/>`),
};

// Eski adlar / kolay takma adlar
const TAKMA = { renk: 'kus', bird: 'kus', coin: 'altin', heart: 'kalp', drop: 'su', house: 'ev', cart: 'sepet', check: 'tik', close: 'kapat', gear: 'ayar' };

export function ikon(ad, renk, sinif = '') {
  const f = IK[TAKMA[ad] || ad] || IK.yildiz;
  return `<svg class="ik${sinif ? ' ' + sinif : ''}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${f(renk)}</svg>`;
}
export const IKON_ADLARI = Object.keys(IK);
