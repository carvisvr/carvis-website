# CARVIS — Tanıtım Websitesi

CARVIS klinik karar destek prototipinin resmi tanıtım sitesidir. Beyin, karaciğer ve akciğer modüllerinin
tanıtımı, etkileşimli anatomik atlaslar, teknik mimari özetleri ve iletişim bileşenlerini içerir. Bu repo
CARVIS yazılımının kendisi **değil**, CARVIS'i tanıtan bir vitrindir.

## Hızlı başlangıç

```bash
npm install
cp .env.example .env.local
npm run dev
```

Geliştirme sunucusu varsayılan olarak `http://localhost:3000` üzerinde çalışır.

Tip kontrolü ve production build:

```bash
npm run typecheck
npm run build
npm start
```

## Teknoloji yığını

- Next.js 14 (App Router, TypeScript)
- Tailwind CSS + CSS değişkenleriyle design token sistemi
- Anime.js v3 — tüm UI motion, scroll reveal, cursor, SVG draw animasyonları
- React Three Fiber + drei + three.js — anatomik atlas
- Spline runtime — anasayfa hero dekoratif beyni
- React Hook Form + Zod — iletişim formu doğrulama

> **Animasyon kuralı:** Framer Motion kullanılmaz. Tüm motion, `lib/motion/` altındaki Anime.js
> helper'ları üzerinden gider; bu sayede easing/timing tutarlılığı korunur.

## Proje yapısı

Önemli yollar:

```
app/
  (marketing)/             # marketing route group (nav + footer + transition wrapper)
  api/contact/             # iletişim formu endpoint'i
components/
  hero/Hero.tsx            # anasayfa hero (Spline + Anime.js timeline)
  organ-viewer/            # R3F atlas (brain, liver, lung paylaşır)
  region-info-panel/       # sağ panel — bölge bilgisi
  spline/                  # Spline wrapper + fallback poster
  diagrams/                # SVG mimari diyagramlar
  ui/                      # düz Button + Card primitifleri
  site/                    # Nav, Footer, Cursor, PageTransition
content/
  brain/, liver/, lung/    # bölge başına TypeScript modülü
lib/
  motion/                  # Anime.js helper'ları (easing, timeline, stagger, scroll, cursor, svg)
  regions.ts               # 3B viewer için bölge konumları + metaveri
  content.ts               # MDX/TS içerik yükleyici
public/
  models/                  # brain.glb / liver.glb / lung.glb (henüz dağıtılmadı)
  spline/scene.splinecode  # hero için Spline runtime sahnesi (eklenmesi gerekli)
  posters/                 # fallback poster görselleri
scripts/
  build_brain_model.py     # Harvard-Oxford atlasından .glb üretim pipeline'ı
```

## 3B varlıklar

Sitede **iki ayrı 3B katmanı** vardır ve farklı amaca hizmet ederler:

| Yer | Teknoloji | Etkileşim | Amaç |
|---|---|---|---|
| Anasayfa hero | Spline (`public/spline/scene.splinecode`) | Pasif, mouse takip | Atmosfer |
| /brain · /liver · /lung | React Three Fiber | Hover, click, klavye, kamera geçişi | Klinik bilgi sunumu |

### Spline hero beyni

Hero alanında dekoratif bir parçacık beyni `@splinetool/react-spline` ile renderlanır.

1. Spline editöründen sahneyi `Export → Code Export` ile alın.
2. Üretilen `scene.splinecode` dosyasını `public/spline/scene.splinecode` yoluna kopyalayın.
3. Spline editör kaynağını (`*.spline`) `assets/spline-source/` altında arşivleyin. Bu klasör
   `.gitignore` ile bundle'a dahil edilmez.

`SplineBrain` bileşeni dosyanın varlığını HEAD isteğiyle kontrol eder; bulunamazsa otomatik olarak
statik `BrainPosterFallback` çizimine düşer. Bu nedenle sahne henüz eklenmemiş olsa bile site
çalışır durumdadır.

Spline ayrıca aşağıdaki koşullarda otomatik olarak fallback'e düşer:

- `prefers-reduced-motion: reduce`
- Mobil cihaz (`max-width: 768px`)
- `navigator.hardwareConcurrency < 4`
- WebGL desteği yok

### Anatomik atlas (R3F)

`/brain`, `/liver`, `/lung` sayfalarındaki etkileşimli atlas R3F ile render edilir.
İlk versiyon `lib/regions.ts` içindeki konum metaverisine göre **dummy primitif mesh'lerle** çalışır.
Production'a geçişten önce her organ için gerçek `.glb` modeli `public/models/` altına yerleştirilir.

#### Brain `.glb` üretim pipeline'ı

`scripts/build_brain_model.py`, Harvard-Oxford atlasından her bölge için ayrı mesh üretir ve
hepsini isimlendirilmiş node'lar halinde tek bir `brain.glb` içine paketler.

```bash
pip install nibabel numpy scikit-image trimesh
export HARVARD_OXFORD_ATLAS=/path/to/HarvardOxford-cort-maxprob-thr25-2mm.nii.gz
python scripts/build_brain_model.py
```

Atlas dosyasını [FSL](https://fsl.fmrib.ox.ac.uk/fsl/fslwiki/Atlases) üzerinden veya
[NeuroVault](https://identifiers.org/neurovault.collection:262) üzerinden indirin.
Lisans: Harvard-Oxford CC-BY kapsamındadır.

> Atlas pipeline'ı kurulamıyorsa geçici çözüm olarak açık lisanslı (CC0 veya CC-BY) bir
> lobe-segmented model kullanılabilir. Kullanılan model `LICENSES.md` içinde belirtilmelidir.

## Çevre değişkenleri

`.env.example` dosyasındaki anahtarları `.env.local` içine kopyalayın.

| Değişken | Amaç |
|---|---|
| `RESEND_API_KEY` | İletişim formu için Resend API anahtarı |
| `CONTACT_TO_EMAIL` | Form gönderimlerinin iletileceği adres |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile site anahtarı (opsiyonel) |
| `TURNSTILE_SECRET_KEY` | Turnstile sunucu doğrulama anahtarı |
| `NEXT_PUBLIC_SITE_URL` | Kanonik URL — metadata, sitemap, OG için |

Geliştirme modunda `RESEND_API_KEY` boş bırakılırsa form yine de gönderilir; mesaj sunucu logunda
gösterilir. Production modunda boş bırakmak 500 ile sonuçlanır.

## İçerik güncelleme

Anatomik bölge içerikleri TypeScript modülleri halinde `content/{organ}/{slug}.ts` yapısında
saklanır. Yeni bir bölge eklemek için:

1. `lib/regions.ts` içindeki ilgili dizine yeni bir `RegionDef` ekleyin (slug, isim, 3B konum).
2. `content/{organ}/{slug}.ts` dosyasını şablona uygun olarak oluşturun.
3. `lib/content.ts` içindeki uygun `registry` map'ine yeni slug için dynamic import ekleyin.

Tüm bölge metinleri özgün olarak yazılmıştır; klinik referans kaynaklardan birebir alıntı içermez.
Yeni bir bölge eklerken aynı yazım kuralına uyun.

## Vercel'e dağıtım

1. Repoyu GitHub'a (veya başka bir Git sağlayıcıya) push edin.
2. [vercel.com](https://vercel.com) üzerinde "Import Project" ile repoyu bağlayın.
3. Framework otomatik olarak Next.js algılanır; ek ayar gerekmez.
4. Environment Variables sekmesinde `.env.example` içindeki anahtarları girin.
5. Deploy.

### Özel domain bağlama

1. Domain registrar'ınızdan domaini satın alın (Namecheap, Cloudflare Registrar vb.).
2. Vercel proje ayarlarında **Settings → Domains → Add** ile domaini ekleyin.
3. Registrar'da Vercel'in verdiği A / CNAME kayıtlarını girin.
4. SSL otomatik olarak sağlanır.

## Erişilebilirlik

- Tüm interaktif öğeler klavye ile erişilebilirdir; OrganExplorer ok tuşlarıyla bölgeler arası geçişi destekler.
- 3B viewer için metin liste alternatifi her sayfada görüntülenir.
- `prefers-reduced-motion: reduce` aktifse Anime.js helper'ları transformları uygulamaz, kamera geçişleri snap olur, özel imleç kapanır.
- WebGL desteklenmeyen tarayıcılarda atlas otomatik olarak liste görünümüne düşer.

## Lisans

Üçüncü taraf varlıkların lisansları [LICENSES.md](LICENSES.md) içinde listelenmiştir.

## Açık tasarım kararları

Geliştirme sürecinde verilen kararların kısa açıklaması için
[DESIGN_DECISIONS.md](DESIGN_DECISIONS.md) dosyasına bakınız.
