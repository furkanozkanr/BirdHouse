// Mağaza ve Ev (özelleştirme) ekranlarının HTML'i. Oyun mantığı main.js içindedir.
import { COLORS, ITEMS, CATEGORIES, CONSUMABLES } from './data.js';

const kat = id => CATEGORIES.find(c => c.id === id);
const fiyat = i => (i.price ? `${i.price} Altın` : 'Ücretsiz');
export const aktifMi = (S, i) => (kat(i.cat).multi ? S.placed.includes(i.id) : S.sel[i.cat] === i.id);

const kart = (ico, ad, alt, btn, stil = '', cls = '') =>
  `<div class="shop ${cls}"><div class="ico" style="${stil}">${ico}</div><b>${ad}</b><small>${alt}</small>${btn}</div>`;

// Bir ürün kartı: SATIN AL / KULLAN / KALDIR / KULLANILIYOR
function urunKarti(S, i) {
  const sahip = S.owned.includes(i.id), aktif = aktifMi(S, i), coklu = !!kat(i.cat).multi;
  let alt, btn;
  if (!sahip) {
    alt = `<span class="fiyat">🪙 ${fiyat(i)}</span>`;
    btn = `<button class="btn ${S.coins < i.price ? 'off' : ''}" data-buy="${i.id}">SATIN AL</button>`;
  } else {
    alt = '<span class="sahip">SAHİP ✓</span>';
    btn = aktif ? (coklu ? `<button class="btn" data-use="${i.id}">KALDIR</button>` : '<button class="btn off">KULLANILIYOR ✓</button>')
                : `<button class="btn" data-use="${i.id}">KULLAN</button>`;
  }
  const v = i.v || {}, renk = v.bar || v.color;
  const stil = Array.isArray(i.c) ? `background:linear-gradient(${i.c[0]},${i.c[1]})` : renk ? `background:radial-gradient(circle at 30% 25%,#fff,${renk}66)` : '';
  return kart(i.e, i.name, alt, btn, stil, aktif ? 'act' : '');
}

export function renderShop(S) {
  return '<h3>🛒 MAĞAZA</h3><h3>🥣 BAKIM</h3><div class="grid">' +
    CONSUMABLES.map(c => kart(c.e, c.name, `${c.desc} Stoğun: ${S[c.key]}`,
      `<button class="btn ${S.coins < c.price ? 'off' : ''}" data-cons="${c.id}">SATIN AL · 🪙 ${c.price}</button>`)).join('') +
    '</div><h3>🎀 DEKORASYONLAR</h3><div class="grid">' + ITEMS.filter(i => i.shop).map(i => urunKarti(S, i)).join('') + '</div>';
}

// view: null = kategori menüsü, 'bird' = Kuşum, 'settings' = Ayarlar, diğerleri = kategori kimliği
export function renderHouse(S, view, durum) {
  if (!view) {
    return '<h3>🏠 EVİM</h3><div class="tiles">' + CATEGORIES.map(c => {
      const l = ITEMS.filter(i => i.cat === c.id), n = l.filter(i => S.owned.includes(i.id)).length;
      return `<button class="tile" data-cat="${c.id}"><i>${c.e}</i><b>${c.name}</b><small>${n}/${l.length}</small></button>`;
    }).join('') + `<button class="tile" data-cat="bird"><i>🐤</i><b>Kuşum</b><small>${durum}</small></button>` +
      '<button class="tile" data-cat="settings"><i>⚙️</i><b>Ayarlar</b><small>Ses, sıfırla</small></button></div>';
  }
  const geri = '<button class="back" data-cat="">← GERİ</button>';
  if (view === 'bird') {
    return geri + `<h3>🐤 KUŞUM</h3><p>Durum: <b>${durum}</b></p><h3>🎒 ENVANTER</h3><p>🥣 Yem: <b>${S.stock}</b> &nbsp; 💧 Su: <b>${S.waterStock}</b></p>` +
      '<h3>RENK DEĞİŞTİR</h3><div class="sw">' +
      COLORS.map(c => `<button style="background:${c.hex}" class="${S.color === c.id ? 'sel' : ''}" data-color="${c.id}" aria-label="${c.name}"></button>`).join('') +
      `</div><h3>İSİM DEĞİŞTİR</h3><input id="newName" maxlength="12" value="${S.name}"><button class="btn" data-rename>İSMİ KAYDET</button>`;
  }
  if (view === 'settings') {
    return geri + `<h3>⚙️ AYARLAR</h3><button class="btn" data-sound>🔊 SES: ${S.sound ? 'AÇIK' : 'KAPALI'}</button><br><br><button class="btn off" data-reset>OYUNU SIFIRLA</button>`;
  }
  const c = kat(view);
  return geri + `<h3>${c.e} ${c.name.toLocaleUpperCase('tr-TR')}</h3><div class="grid">` + ITEMS.filter(i => i.cat === view).map(i => urunKarti(S, i)).join('') + '</div>';
}
