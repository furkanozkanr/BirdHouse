// Mağaza, Ev (özelleştirme) ve Kuşum ekranlarının HTML'i. Oyun mantığı main.js içindedir.
import { COLORS, ITEMS, CATEGORIES, CONSUMABLES, NAME_MAX, moodLevel } from './data.js';
import { ikon } from './icons.js';

const kat = id => CATEGORIES.find(c => c.id === id);
const fiyat = i => (i.price ? `${i.price} Altın` : 'Ücretsiz');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const aktifMi = (S, i) => (kat(i.cat).multi ? S.placed.includes(i.id) : S.sel[i.cat] === i.id);

const AKTIF = '<span class="rozet">AKTİF</span>';   // kullanılan ürünün köşesindeki yeşil rozet
const kart = (ico, ad, alt, btn, stil = '', cls = '', rozet = '') =>
  `<div class="shop ${cls}">${rozet}<div class="ico" style="${stil}">${ico}</div><b>${ad}</b><small>${alt}</small>${btn}</div>`;

// Bir ürün kartı: SATIN AL / KULLAN / KALDIR / KULLANILIYOR (+ AKTİF rozeti)
function urunKarti(S, i) {
  const sahip = S.owned.includes(i.id), aktif = aktifMi(S, i), coklu = !!kat(i.cat).multi;
  let alt, btn;
  if (!sahip) {
    alt = `<span class="fiyat">${ikon('altin')} ${fiyat(i)}</span>`;
    btn = `<button class="btn ${S.coins < i.price ? 'off' : ''}" data-buy="${i.id}">SATIN AL</button>`;
  } else {
    alt = `<span class="sahip">SAHİP ${ikon('tik')}</span>`;
    btn = aktif ? (coklu ? `<button class="btn" data-use="${i.id}">KALDIR</button>` : `<button class="btn off">KULLANILIYOR ${ikon('tik')}</button>`)
                : `<button class="btn" data-use="${i.id}">KULLAN</button>`;
  }
  const v = i.v || {}, renk = v.bar || v.color;
  const stil = Array.isArray(i.c) ? `background:linear-gradient(${i.c[0]},${i.c[1]})` : renk ? `background:radial-gradient(circle at 30% 25%,#fff,${renk}40)` : '';
  return kart(ikon(i.e, renk), i.name, alt, btn, stil, aktif ? 'act' : '', aktif ? AKTIF : '');
}

export function renderShop(S) {
  return `<h3>${ikon('sepet')} MAĞAZA</h3><h3>${ikon('yem')} BAKIM</h3><div class="grid">` +
    CONSUMABLES.map(c => kart(ikon(c.e), c.name, `${c.desc} Stoğun: ${S[c.key]}`,
      `<button class="btn ${S.coins < c.price ? 'off' : ''}" data-cons="${c.id}">SATIN AL · ${ikon('altin')} ${c.price}</button>`)).join('') +
    `</div><h3>${ikon('fiyonk')} DEKORASYONLAR</h3><div class="grid">` + ITEMS.filter(i => i.shop).map(i => urunKarti(S, i)).join('') + '</div>';
}

// Kuşum ekranındaki bir ilerleme çubuğu. id + 'B' = çubuk, id + 'T' = yazı (main.js canlı günceller)
const cubuk = (id, ico, ad, v, yazi, cls) =>
  `<div class="stat"><div class="sh"><span>${ico} ${ad}</span><b id="${id}T">${yazi}</b></div>` +
  `<div class="bar"><i id="${id}B" class="${cls}" style="width:${Math.round(v)}%"></i></div></div>`;

// Kuşum ekranı (alt menüdeki KUŞUM). Kuşun büyük önizlemesi bu panelin üstünde, canlı 3B kuştur.
export function renderBird(S) {
  const lv = moodLevel(S.happy), renk = COLORS.find(c => c.id === S.color) || COLORS[1];
  const kartlar = COLORS.map(c => {
    const sahip = S.ownedColors.includes(c.id), secili = S.color === c.id;
    const alt = sahip ? (c.price ? `<span class="sahip">SAHİP ${ikon('tik')}</span>` : '<span class="sahip">Ücretsiz</span>') : `<span class="fiyat">${ikon('altin')} ${c.price} Altın</span>`;
    const btn = secili ? `<button class="btn off">SEÇİLDİ ${ikon('tik')}</button>`
      : `<button class="btn ${!sahip && S.coins < c.price ? 'off' : ''}" data-color="${c.id}">${sahip ? 'SEÇ' : 'SATIN AL'}</button>`;
    return kart(ikon('kus', c.hex), c.name, alt, btn, `background:radial-gradient(circle at 30% 25%,#fff,${c.hex})`, secili ? 'act' : '', secili ? AKTIF : '');
  }).join('');
  return `<h3>${ikon('kus', renk.hex)} KUŞUM</h3><div class="infocard">` +
    `<div class="row"><span>${ikon('kus', renk.hex)} Kuşun Adı</span><b id="bNameT">${esc(S.name || 'Kuşum')}</b></div>` +
    `<div class="row"><span>${ikon('palet')} Kuş Rengi</span><b id="bColorT">${ikon('kus', renk.hex)} ${renk.name}</b></div>` +
    cubuk('bHappy', ikon('kalp'), 'Mutluluk', S.happy, `${lv.label} · %${Math.round(S.happy)}`, 'c-happy') +
    cubuk('bSat', ikon('yem'), 'Tokluk', S.satiety, `%${Math.round(S.satiety)}`, 'c-sat') +
    cubuk('bWat', ikon('su'), 'Su', S.water, `%${Math.round(S.water)}`, 'c-wat') +
    '</div>' +
    `<h3>${ikon('kalem')} ADINI DEĞİŞTİR</h3><input id="newName" maxlength="${NAME_MAX}" value="${esc(S.name)}" placeholder="Kuşunun adı" autocomplete="off">` +
    '<button class="btn" data-rename>KAYDET</button>' +
    `<h3>${ikon('palet')} KUŞ RENGİ</h3><div class="grid">${kartlar}</div>` +
    `<p class="mini">${ikon('yem')} Yem stoğu: <b>${S.stock}</b> &nbsp; ${ikon('su')} Su stoğu: <b>${S.waterStock}</b></p>`;
}

// view: null = kategori menüsü, 'settings' = Ayarlar, diğerleri = kategori kimliği
export function renderHouse(S, view) {
  if (!view) {
    return `<h3>${ikon('ev')} EVİM</h3><div class="tiles">` + CATEGORIES.map(c => {
      const l = ITEMS.filter(i => i.cat === c.id), n = l.filter(i => S.owned.includes(i.id)).length;
      return `<button class="tile" data-cat="${c.id}"><i>${ikon(c.e)}</i><b>${c.name}</b><small>${n}/${l.length}</small></button>`;
    }).join('') + `<button class="tile" data-cat="settings"><i>${ikon('ayar')}</i><b>Ayarlar</b><small>Ses, sıfırla</small></button></div>`;
  }
  const geri = `<button class="back" data-cat="">${ikon('geri')} GERİ</button>`;
  if (view === 'settings') {
    return geri + `<h3>${ikon('ayar')} AYARLAR</h3>` +
      `<div class="setrow"><div><b>${ikon('ses')} Ses</b><small>Efektler ve tıklama sesleri</small></div>` +
      `<button class="sw2 ${S.sound ? 'on' : ''}" data-sound role="switch" aria-checked="${!!S.sound}" aria-label="Ses"><i></i></button></div>` +
      '<p class="mini">BirdHouse · Sürüm 7</p>' +
      '<br><button class="btn off" data-reset>OYUNU SIFIRLA</button>';
  }
  const c = kat(view);
  return geri + `<h3>${ikon(c.e)} ${c.name.toLocaleUpperCase('tr-TR')}</h3><div class="grid">` + ITEMS.filter(i => i.cat === view).map(i => urunKarti(S, i)).join('') + '</div>';
}
