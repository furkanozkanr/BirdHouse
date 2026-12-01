<div align="center">

<img src="assets/icon-512.png" alt="BirdHouse" width="220">

# BirdHouse

**Sevimli kuşunla ilgilen: sev, besle, su ver, kafesini ve evini süsle.**

Türkçe, mobil öncelikli 3D evcil kuş oyunu. Tarayıcıda çalışır, telefona uygulama gibi yüklenir.

![Platform](https://img.shields.io/badge/platform-Mobil%20Web%20(PWA)-ff6f9c?style=for-the-badge)
![Dil](https://img.shields.io/badge/dil-T%C3%BCrk%C3%A7e-e30a17?style=for-the-badge)
![3D](https://img.shields.io/badge/3D-three.js-4aa3ff?style=for-the-badge)
![Çevrimdışı](https://img.shields.io/badge/%C3%A7evrimd%C4%B1%C5%9F%C4%B1-destekli-2e9e57?style=for-the-badge)
![Lisans](https://img.shields.io/badge/lisans-%C3%96zel%20(T%C3%BCm%20haklar%C4%B1%20sakl%C4%B1d%C4%B1r)-555?style=for-the-badge)

</div>

---

## Ekran görüntüleri

<div align="center">

| Yükleme | Mağaza | Kuşum | Evim |
|:---:|:---:|:---:|:---:|
| <img src="docs/yukleme.png" width="180"> | <img src="docs/magaza.png" width="180"> | <img src="docs/kusum.png" width="180"> | <img src="docs/evim.png" width="180"> |

</div>

## Özellikler

| Özellik | Açıklama |
|---|---|
| **Sev** | Kuşa dokun veya SEV düğmesine bas, mutluluğu artsın |
| **Yem ve su** | Kuşun tokluk ve su seviyesi zamanla azalır, düzenli bakım gerekir |
| **Altın** | Kuşla ilgilenince altın kazanırsın |
| **Mağaza** | Yem, su ve dekorasyon satın al |
| **Ev özelleştirme** | Kafes, arka plan, tünek, oyuncak, dekorasyon, yemlik ve suluk seç |
| **Kuş rengi** | Mavi, sarı, yeşil, kırmızı, beyaz ve mor |
| **Ses** | Kendi `.mp3` seslerini ekleyebilirsin, yoksa kodla üretilen sesler çalar |
| **Çevrimdışı** | Service worker sayesinde internet olmadan da açılır |

> Oyundaki tüm simgeler kodla çizilmiş SVG'dir (`js/icons.js`), emoji kullanılmaz.

## Oyun döngüsü

```mermaid
flowchart LR
    A([Kuşunla ilgilen]) --> B[Sev]
    A --> C[Yem ver]
    A --> D[Su ver]
    B --> E((Mutluluk artar))
    C --> E
    D --> E
    E --> F[Altın kazan]
    F --> G[Mağazadan alışveriş]
    G --> H[Kafesi ve evi süsle]
    H --> A
```

## Proje yapısı

```mermaid
flowchart TD
    I[index.html] --> M[js/main.js<br/>oyun mantığı]
    M --> S[js/scene.js<br/>3D sahne, kuş, kafes]
    M --> P[js/panels.js<br/>mağaza, ev, kuşum ekranları]
    M --> D[js/data.js<br/>ürünler, fiyatlar, denge ayarları]
    M --> V[js/save.js<br/>localStorage kayıt]
    M --> O[js/sound.js<br/>sesler]
    P --> K[js/icons.js<br/>SVG ikonlar]
    S --> G[(assets/bird.glb)]
```

```
BirdHouse/
├── index.html
├── manifest.json        PWA ayarları
├── sw.js                çevrimdışı destek
├── css/style.css
├── js/                  main, scene, panels, data, save, sound, icons
├── assets/              bird.glb, logo ve uygulama simgeleri
├── docs/                README görselleri
└── .github/workflows/   dosyaları otomatik yerleştiren akış
```

## Oyunu ayarlamak

`js/data.js` içinde:

- **Fiyatlar:** ürün satırlarındaki `price` değeri (0 = ücretsiz)
- **Denge:** `TUNING` bölümü; açlık, susuzluk ve mutluluk düşüş hızları
- **Yeni renk veya ürün:** listeye bir satır eklemen yeter
- **Kuş yönü ve boyutu:** `BIRD_YAW` ve `BIRD_SIZE`

## Güncelleme akışı (sadece telefonla)

1. Güncel proje zip'ini deponun ana klasörüne yükle.
2. `.github/workflows/duzenle.yml` akışı zip'i açar ve dosyaları `js/`, `css/`, `assets/` altına yerleştirir.
3. GitHub Pages kendiliğinden yenilenir. Eski sürüm takılırsa sayfayı bir kez yenile.

## Teknolojiler

HTML, CSS, JavaScript (ES modülleri), [three.js](https://threejs.org/), PWA (Service Worker + Web App Manifest), GitHub Pages.

## Lisans

**© 2026 Furkan Özkan. Tüm hakları Furkan Özkan'a aittir ve saklıdır.**

Bu proje özel mülkiyettir. Kod, tasarım, logo ve içerikler izinsiz kopyalanamaz, değiştirilemez, dağıtılamaz veya ticari olarak kullanılamaz. Ayrıntılar için [LICENSE](LICENSE) dosyasına bakın.

İzin ve iletişim: furkanozkanr@gmail.com
