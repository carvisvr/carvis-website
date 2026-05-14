# CARVIS Tanıtım Websitesi — Claude Code Brief

## Görev
CARVIS adlı klinik yapay zekâ platformunun resmi tanıtım websitesini sıfırdan üret. Hedef kitle radyologlar ve klinisyenler. Site profesyonel, ciddi, teknik ama sade. Hiçbir yerde emoji yok. Pazarlama klişesi yok ("revolutionary", "game-changing" gibi). Mevcut bir akademik / klinik araştırma platformu tanıtımı tonunda.

## Proje Bağlamı (önemli — içerik yazarken referans al)
CARVIS, üç organ alanında çalışan bir klinik karar destek prototipidir:
- **Beyin**: BraTS protokolü çoklu-modaliteli MR ile gliom segmentasyonu
- **Karaciğer**: BT ile hepatik lezyon segmentasyonu + Couinaud segment lokalizasyonu
- **Akciğer**: BT ile pulmoner nodül/kitle segmentasyonu

Bileşenler:
- Segmentasyon motoru: nnUNet (PyTorch)
- 3B render: Three.js volume raycasting
- Klinik Q&A: Qwen tabanlı LLM + RAG grounding (kanıta dayalı cevap)
- Anatomik lokalizasyon: Harvard-Oxford beyin atlası, Couinaud karaciğer haritası
- Format desteği: NIfTI, DICOM
- Dağıtım: Electron masaüstü, tamamen çevrimdışı (bulut bağımlılığı yok)
- Konum: Klinik iş istasyonu yerel
- Sınırlılık: Araştırma / eğitim amaçlı karar destek prototipi (klinik tanı aracı değil)

Bu site CARVIS yazılımı **değil**, CARVIS'i **tanıtan** bir vitrindir.

---

## Teknoloji Yığını (kesin)
- **Framework**: Next.js 14 (App Router, TypeScript)
- **Stil**: Tailwind CSS + CSS değişkenleri ile design token sistemi
- **UI primitifleri**: shadcn/ui (yalnız gerçekten kullanılan bileşenler)
- **3B**: React Three Fiber + drei + three.js
- **Animasyon motoru**: Anime.js v3 (`npm i animejs`) — tüm UI motion, scroll, hover, cursor, SVG morph ve text reveal animasyonları Anime.js ile yapılır. Framer Motion **kullanılmaz**.
- **Form / iletişim**: React Hook Form + Zod doğrulama
- **İçerik**: MDX (organ sayfaları ve bölge bilgileri için)
- **Dağıtım**: Vercel
- **Domain**: Site canlıya alındıktan sonra Vercel üzerinden bağlanacak özel domain (örn. `carvis.health` veya benzeri — README'de yapılandırma adımlarını ayrı bir bölümde yaz)

Şart: Production build'de Lighthouse Performance >= 85, Accessibility >= 95.

---

## Sayfa Mimarisi

```
/                        Anasayfa
/platform                CARVIS platformu genel anlatım
/brain                   Beyin modülü (3B etkileşimli atlas burada)
/liver                   Karaciğer modülü (Couinaud şeması)
/lung                    Akciğer modülü
/technology              Teknik mimari (nnUNet, RAG, Qwen, atlaslar)
/results                 Değerlendirme metrikleri + örnek vakalar
/team                    Ekip
/contact                 İletişim formu
```

Tüm sayfalar yatay üst navigasyon, sade footer, koyu/açık tema desteği.

---

## Tasarım Sistemi

**Renk paleti (klinik / araştırma tonu):**
- Arka plan: yumuşak beyaz `#FAFAF9` (light), derin lacivert-siyah `#0A0E1A` (dark)
- Ana metin: `#1A1A1A` / `#E8EAED`
- İkincil metin: `#555` / `#9CA3AF`
- Aksent: ölçülü teal `#0F766E` veya soğuk mavi `#1E40AF` — tek bir aksent seç, tutarlı kullan
- Doku/border: hairline (1px) `#E5E5E5` / `#1F2937`
- Hiçbir gradient banner, hiçbir parlak buton yok

**Tipografi:**
- Başlıklar: Inter veya IBM Plex Sans, weight 500-600
- Gövde: aynı font ailesi, weight 400, satır yüksekliği 1.6
- Teknik etiketler / kod: JetBrains Mono veya IBM Plex Mono
- Hero başlık boyutu: max 56px desktop, görsel hipnoz uyandıracak boyutlardan kaçın

**Boşluk:**
- 8px grid sistemi
- Bol white space; ekranı doldurma kaygısı yok
- Bölümler arası en az 96px dikey boşluk

**Bileşen tonu:**
- Butonlar düz, gölgesiz; sadece focus halinde 1px outline
- Kartlar düz arka plan + 1px border, gölge yok
- İkonografi: Lucide Icons (line, 1.5px stroke)

---

## Motion Sistemi (Anime.js)

UI bilinçli olarak minimal tutulur ki hareket öne çıksın. Hiçbir parlak banner, hiçbir dekoratif gradient yok. Site karakterini büyük ölçüde Anime.js ile yazılmış, ölçülü ama akıcı geçişler üzerine kurar. "Premium" hissi efektten değil; doğru timing, doğru easing ve doğru gecikmeden gelir.

### Kurulum ve mimari

```bash
npm i animejs
npm i -D @types/animejs
```

Tüm animasyon mantığı tek bir yerden yönetilir:

```
lib/motion/
├── timelines.ts        # sayfa giriş timeline'ları
├── stagger.ts          # text reveal, list reveal yardımcıları
├── scroll.ts           # IntersectionObserver + anime() köprüsü
├── cursor.ts           # özel imleç davranışı
├── svg.ts              # SVG draw, morph, path animasyonları
└── easings.ts          # proje genelinde kullanılan tek easing seti
```

Bir bileşen animasyona ihtiyaç duyduğunda her seferinde `anime()` çağırmaz; bu modüllerden hazır helper'ları import eder. Bu, motion'ın **tutarlı** kalmasını sağlar.

### Easing ve timing kuralları (tek kaynak)

`easings.ts` içinde yalnızca şu set bulunur, sayfa boyunca başka easing kullanılmaz:

```ts
export const ease = {
  out:    'cubicBezier(0.16, 1, 0.3, 1)',     // varsayılan, çoğu giriş
  inOut:  'cubicBezier(0.65, 0, 0.35, 1)',    // simetrik geçişler
  swift:  'cubicBezier(0.22, 1, 0.36, 1)',    // hover, kısa
  drift:  'cubicBezier(0.4, 0, 0.2, 1)',      // kamera, parallax
};

export const duration = {
  micro: 180,    // hover, küçük state değişimleri
  base:  420,    // giriş, panel
  slow:  720,    // hero, büyük geçiş
  glide: 1200,   // SVG draw, kamera
};
```

Aşırı yumuşak (>1.4s) ve çok hızlı (<150ms) animasyondan kaçın. İvmelenme her zaman hafif `out` veya `expo-out` ailesinden; doğrusal asla.

### Sayfa giriş timeline'ı

Her sayfa yüklendiğinde Anime.js `anime.timeline()` ile koreografi:

1. Üst nav fade-in (240ms, opacity 0→1, ease.out)
2. Hero başlık: her kelime ayrı span, `y: 24px → 0`, `opacity: 0 → 1`, **stagger 60ms** (kelime kelime)
3. Hero alt başlık: 200ms gecikmeli, tek parça fade + 16px yukarı kayma
4. CTA grubu: stagger 80ms, scale 0.96 → 1
5. Hero görsel/3B önizleme: 320ms gecikmeli opacity + 24px sağdan kayma
6. Scroll indicator: en sonda, sonsuz hafif bounce loop (translateY 0→6→0, 1600ms)

Aynı timeline yapısı diğer sayfaların hero'ları için de paylaşılır (helper olarak `enterHero(elements)`).

### Staggered text reveal

Gövde metinleri scroll viewport'a girdiğinde kelime veya satır bazında reveal olur:
- Helper: `revealLines(el, { delay: 0, stagger: 40 })`
- Implementasyon: metin önce satırlara bölünür (Splittype veya kendi util), her satır overflow-hidden bir kap içinde, alt satır `translateY(100%)`'tan 0'a gelir
- Tetik: `IntersectionObserver`, threshold 0.2
- Yalnızca **bir kere** çalışır (re-trigger yok); ikinci girişte zaten görünür halde kalır
- Performans: aynı anda 80'den fazla element olmasın; uzun listeler chunk'lara bölünür

Başlık ve önemli ifadelerde kelime staggeri; uzun paragraflarda satır staggeri kullan. Karışık kullanma.

### Hover animasyonları

`hoverLift(el)` helper'ı: kart veya buton üzerinde mouseenter → `translateY: -2px`, `borderColor` aksent tonuna, 180ms, ease.swift. mouseleave → geri dönüş 240ms.

Linkler için underline draw: `<a>` altındaki `::after` yerine gerçek bir span, hover'da `scaleX: 0 → 1`, transform-origin sol, 220ms ease.out. Çıkışta sağdan geri çekilir (transform-origin değişir).

3B viewer içindeki bölgelerde hover Three.js tarafında (emissive), DOM tarafı sadece tooltip fade (120ms).

### Scroll-bağımlı motion

Tek bir `scroll.ts` modülü, IntersectionObserver kullanır. GSAP ScrollTrigger benzeri progress-driven (kaydırma yüzdesine bağlı sürekli) animasyon **sınırlı tut** — yalnızca:
- /technology sayfasındaki katman diyagramının soldan içeri kayması
- Anasayfa "mimari özet" bölümündeki SVG çizgilerinin scroll ilerledikçe çizilmesi

Onun dışında her şey "viewport'a girdi → bir kez çal" desenidir. Sonsuz parallax veya pin'leme yok.

### SVG motion

Site içindeki diyagramlar (mimari özet, technology sayfasındaki katmanlar) Anime.js `strokeDashoffset` tekniği ile çizilir:

```ts
anime({
  targets: '.diagram path',
  strokeDashoffset: [anime.setDashoffset, 0],
  easing: ease.out,
  duration: duration.glide,
  delay: anime.stagger(120),
});
```

Bağlantı çizgileri sırayla çizilir, ardından düğümler scale 0 → 1 ile pop yapar (stagger 80ms).

Beyin sayfasındaki bölge listesinde küçük ikon SVG'leri için path morph; ama bunu tek bir bileşende sınırla, sayfa genelinde aşırıya kaçma.

### Özel imleç (cursor)

Sadece pointer cihazlarda (mobil/touch'ta tamamen kapalı). Helper: `lib/motion/cursor.ts`.

Davranış:
- Varsayılan: 8px daire, 1px hairline border, takip lerp ile (her frame `x += (target - x) * 0.18`)
- İnteraktif elementler üzerinde (`button`, `a`, `[data-cursor="hover"]`): 28px'e büyür, dolu zemin (aksent rengi %12 opaklık), 220ms ease.swift
- 3B viewer bölgelerinde: cursor'a "+" işareti fade-in ile gelir (180ms)
- Tıklama anında: scale 0.85 → 1, 160ms ease.inOut

Performans: `requestAnimationFrame` ile tek bir loop, `transform: translate3d()` ile compose; `top/left` kullanma. `will-change: transform` sadece cursor element'inde.

Erişilebilirlik: `prefers-reduced-motion: reduce` ise özel cursor kapanır, sistem cursor'ı görünür kalır.

### Sayfa geçişleri

Next.js App Router ile route geçişlerinde:
- Çıkış: mevcut sayfa içeriği opacity 1 → 0 + `translateY: 0 → -8px`, 240ms ease.out
- Giriş: yeni sayfa opacity 0 → 1 + `translateY: 8px → 0`, 360ms ease.out, 80ms gecikme

Bunu bir `<PageTransition>` wrapper bileşeniyle yönet. Nav her zaman sabit kalır, animasyon olmaz.

### Reduced motion (zorunlu)

`useReducedMotion()` hook'u tüm motion helper'larında ilk satırda kontrol edilir:
- Aktif ise: süreler 0'a çekilir, transformlar uygulanmaz, opacity geçişi de anlık olur
- Cursor özel davranışı kapanır
- SVG draw'lar son haliyle direkt görünür
- 3B viewer kamera geçişleri lerp yerine snap

Bu, premium motion ile WCAG uyumu arasında köprü kurar.

### Performans bütçesi

- Aynı anda **8'den fazla** elementte transform animasyonu çalışmasın (stagger ile sıraya sok)
- `anime()` instance'ları sayfa unmount olduğunda `.pause()` ile temizlensin
- Layout-trigger özellikleri (width, height, top, left, margin) animate etme — yalnızca `transform`, `opacity`, `filter`, `clip-path`, `stroke-dashoffset`
- 60fps hedefle; Chrome Performance panelinde long task > 50ms varsa o animasyon yeniden düşünülür

### Yapma listesi (motion için)

- Aşırı bouncy, elastic veya geri-tepme easing'ler
- Sayfa açılışında 1 saniyeden uzun süren "splash"
- Sürekli dönen, nabız atan, blink eden dekoratif öğeler (loading dışında)
- 3B viewer dışında parallax katmanları
- "Cool" görünmek için eklenmiş, anlamı olmayan motion. Her animasyonun bir işlevi var: dikkat yönlendirmek, hiyerarşi göstermek, durum değişikliğini iletmek

---

## 3B Varlıklar — Hibrit Yaklaşım (Spline + R3F)

Sitede iki ayrı 3B katmanı vardır. Farklı amaca hizmet ederler, farklı teknoloji kullanırlar. Bunları karıştırma.

### Katman 1 — Dekoratif Beyin (Spline)

Anasayfa hero alanı ve `/platform` sayfasındaki atmosferik beyin görseli Spline ile renderlanır. Kullanılacak dosyalar projeyle birlikte sağlandı:

```
public/spline/scene.splinecode               # runtime export, browser yükler (542 KB)
assets/spline-source/particle_ai_brain.spline  # editör kaynağı, repo'da saklı ama bundle'a dahil değil
```

`scene.splinecode` `public/spline/` altına kopyalanır. `.spline` kaynak dosyası repo'da arşiv amaçlı tutulur, build çıktısında yer almaz (`.gitignore` veya `.vercelignore` ile dışla).

**Kurulum:**

```bash
npm i @splinetool/react-spline @splinetool/runtime
```

**Kullanım:**

```tsx
'use client';
import dynamic from 'next/dynamic';

const Spline = dynamic(() => import('@splinetool/react-spline'), {
  ssr: false,
  loading: () => <BrainPosterFallback />,
});

<Spline
  scene="/spline/scene.splinecode"
  onLoad={(app) => {
    // Hero Anime.js timeline'ını burada başlat
    // (yoksa metin animasyonu boş 3B alanın üstüne çakılır)
  }}
/>
```

**Kurallar:**
- Yalnızca **hero ve dekoratif alanlarda**. Diyalog kutusu, açıklama veya etkileşimli atlas için kullanılmaz
- Lazy load: `next/dynamic` ile `ssr: false`, suspense fallback olarak Spline sahnesinden ihraç edilmiş statik PNG poster
- Hero Anime.js timeline'ı Spline `onLoad` callback'ini bekler
- Pasif çalışır: mouse hafif takip / autorotate yeterli, kullanıcı etkileşimi şart değil
- Üzerine doğrudan metin gelmez; hero düzeni Spline sahnesi sağda/arkada, metin solda/önde, gerekirse hafif gradient overlay ile okunabilirlik korunur
- Hiçbir başka sayfaya kopyalanmaz; tekrar kullanmak demek aşırı yüklenme demek

**Cihaz fallback'i zorunlu** (542 KB sahne + parçacık simülasyonu zayıf donanımda kasar):
- `prefers-reduced-motion: reduce` → fallback
- `window.matchMedia('(max-width: 768px)')` → fallback
- `navigator.hardwareConcurrency < 4` → fallback
- WebGL desteği yok → fallback

Fallback olarak Spline editöründen ihraç edilmiş yüksek kaliteli still PNG (1600×1000, WebP de). Tek bir `<BrainPosterFallback>` bileşeni hem suspense fallback'i hem de düşük cihaz fallback'i için kullanılır.

**Spline sahnesini düzenleme:**
Kaynak `.spline` dosyası ileride gerekirse Spline (https://spline.design) içinde açılır, sahne düzenlenir, **Export → Code Export** ile yeni bir `scene.splinecode` üretilir, `public/spline/` altındaki dosya değiştirilir. Bu manuel adımdır, README'de not düşülür.

### Katman 2 — Anatomik Atlas (R3F + Harvard-Oxford)

`/brain`, `/liver`, `/lung` sayfalarındaki tıklanabilir, segmentli anatomik atlas Spline ile yapılmaz. Mevcut R3F planı korunur:
- React Three Fiber + drei
- Her bölge ayrı mesh, raycasting ile hover/click
- Harvard-Oxford pipeline veya CC-BY lobe-segmented model
- Kamera geçişleri Three.js içinde, panel güncellemesi React state ile

**Neden Spline değil:**
- Spline sahnelerinde her anatomik bölgeye doğru metaveri (atlas etiketi, MDX dosyası bağlantısı, klavye sırası) bağlamak Spline event API'siyle sürdürülemez biçimde karmaşıklaşır
- Programatik bölge vurgulama, kamera pozisyonunu URL state'ten okuma, klavyeyle gezinme R3F'de doğrudan kontrol edilir
- 12+ anatomik bölgenin bakımı kod tarafından üretilen `.glb` ile sürdürülebilir; Spline'da her güncelleme manuel editör işi gerektirir
- Atlas verisi (Harvard-Oxford etiketleri) zaten CARVIS projesinde kullanılıyor; aynı kaynaktan üretmek tutarlılık sağlar

### Katmanların net ayrımı

| Yer | Teknoloji | Etkileşim | Amaç |
|---|---|---|---|
| Anasayfa hero | Spline (`scene.splinecode`) | Pasif, mouse takip | Atmosfer |
| /platform dekoratif alan | Spline (aynı sahne, küçük boyut) | Pasif | Atmosfer |
| /brain, /liver, /lung atlas | R3F + segmentli `.glb` | Hover, click, klavye, kamera geçişi | Klinik bilgi sunumu |

İki katman arasında "köprü" bir UX kurulur: anasayfa hero CTA'sı **"Beyin atlasını açın"** → kullanıcı /brain'e geçer → orada R3F atlas yüklenir. Bu, ziyaretçinin dekoratiften işlevsel olana geçişini doğal kılar.

---

## Anasayfa İçeriği

Hero bölümü:
- Başlık (öneri): "Klinik radyoloji için entegre bir yapay zekâ karar destek platformu"
- Alt başlık (1-2 cümle): Üç organ alanında otomatik segmentasyon, 3B anatomik inceleme ve yapılandırılmış raporlamayı tek bir çevrimdışı iş istasyonu uygulamasında birleştirir.
- İki CTA: "Platformu inceleyin" → /platform, "Beyin atlasını açın" → /brain
- Sağda **Spline parçacık beyni** (`public/spline/scene.splinecode`), pasif autorotate. Mobil ve düşük cihazlarda statik PNG fallback. Bkz: "3B Varlıklar — Hibrit Yaklaşım" bölümü.

Sonrası dört bölüm:
1. **Üç organ alanı** — beyin, karaciğer, akciğer için 3 kart (görsel + 2 cümle özet + link)
2. **Mimari özet** — segmentasyon, 3B render, klinik Q&A, otomatik rapor diyagramı (SVG)
3. **Çevrimdışı ve yerel** — neden bulutsuz, neden iş istasyonu, veri gizliliği avantajı
4. **Doğrulama** — BraTS 2020 + MSD karaciğer/akciğer üzerinde değerlendirildi (kısa, /results'a link)

---

## /brain Sayfası — En Kritik Sayfa

Referans yapı: https://neurotorium.org/tool/brain-atlas/

### Sayfa düzeni
- Sol panel (%55-60): 3B etkileşimli beyin
- Sağ panel (%40-45): seçili bölge bilgisi
- Üstte: "Bir bölgeye tıklayarak işlevini ve ilgili patolojileri inceleyin" yönergesi

### 3B Beyin — Teknik

React Three Fiber kullan. Beyin modelini **segment edilmiş halde** yükle: her anatomik bölge ayrı bir mesh olarak (`.glb` içinde gruplandırılmış). Önerilen kaynaklar:

1. **Birincil yaklaşım**: Harvard-Oxford kortikal/subkortikal atlas verisinden üretilmiş glTF modeli kullan. Eğer hazır model yoksa, Claude Code şunları yapsın:
   - FSL Harvard-Oxford NIfTI atlasını indir (CC-BY)
   - Python ile her etiketi ayrı mesh'e çevir (`nibabel` + `scikit-image marching_cubes` + `trimesh`)
   - Hepsini tek bir `.glb` içine isimlendirilmiş node'lar olarak paketle
   - Bu işlemi `scripts/build_brain_model.py` altında, dokümante edilmiş şekilde yaz

2. **Yedek yaklaşım**: Eğer atlas pipeline'ı kurmak süreyi aşıyorsa, açık lisanslı bir lobe-segmented beyin modeli (BodyParts3D veya benzeri CC-BY kaynak) kullan. Lisansı footer'da kredilendir.

**Telif uyarısı**: Sketchfab'dan rastgele indirilmiş modelleri kullanma. Yalnızca CC0 veya CC-BY lisanslı, ticari kullanıma uygun modeller. Her kullanılan kaynak `LICENSES.md` dosyasında listelensin.

### Etkileşim davranışı
- Hover: bölge hafifçe vurgulanır (emissive renk artar), imleç pointer olur, sağ üstte tooltip ile bölge adı
- Click: kamera o bölgeye yumuşak geçişle yakınlaşır (lerp), bölge seçili renge döner, sağ panel güncellenir
- Çift tık veya "Görünümü sıfırla" butonu: kamera ve seçim sıfırlanır
- Klavye: Tab ile bölgeler arasında geçiş, Enter ile seçim (erişilebilirlik)
- Sağ üstte küçük kontroller: opaklık slider'ı (beyin saydamlaştırma), tüm bölgeleri göster/gizle, görünüm preset'leri (sagittal/coronal/axial/3D)

### Performans
- Modelin toplam boyutu < 8 MB hedefle (Draco sıkıştırma)
- DPR sınırı: max 2
- Mobil cihazlarda fallback: 2B statik anatomik diyagram + bölge listesi (3B yüklenmesin)

### Sağ panel içeriği (seçili bölge için)
Her bölge için MDX dosyasından okunan yapılandırılmış içerik:
- **Bölge adı** (Türkçe + Latince/İngilizce)
- **Anatomik konum** (1 cümle)
- **Temel işlev** (sade dil, 2-3 cümle; jargon kullanılırsa parantez içi açıklama)
- **CARVIS bu bölgede ne yapar** (örn: "Bu bölgedeki gliomlar BraTS protokolü altında segmente edilir; lezyon merkezinin Harvard-Oxford atlas üzerinde lokalizasyonu otomatik raporlanır.")
- **İlgili patolojiler** (madde listesi, her biri 1 satır açıklamalı — gliom, metastaz, enfarkt vb.)
- **Referans** (atlas etiket numarası, ilgili kılavuz)

### İçerik kaynakları — telif
Tıbbi bölge açıklamalarını **kelime kelime kopyalama**. Neurotorium dahil hiçbir siteden cümle taşıma. Bunun yerine:
- Açık kaynak referans olarak kullan: NIH MedlinePlus, Wikipedia (CC-BY-SA, kaynak göster), Radiopaedia (akademik kullanım kuralları dahilinde özet)
- Her bölge için 4-6 cümleyi **kendi sözcüklerinle yeniden yaz**
- Aynı anlamı koru ama yapıyı tamamen değiştir
- Hiçbir kaynaktan birden fazla cümlenin yapısını ardışık takip etme

### Başlangıç bölge seti (en az şu 12)
Frontal lobe, Parietal lobe, Temporal lobe, Occipital lobe, Cerebellum, Brainstem, Hippocampus, Amygdala, Thalamus, Basal ganglia, Insular cortex, Corpus callosum. Sonradan genişletilebilir bir MDX yapısı kur.

---

## /liver Sayfası
- 3B karaciğer modeli (Couinaud 8 segmentine bölünmüş, her segment tıklanabilir)
- Her segment için: konum, kanlanma, sık görülen lezyonlar, CARVIS'in Couinaud lokalizasyon çıktısı nasıl rapor ettiği
- Yan panelde örnek bir BT görselleştirmesi (statik, anonim) + segmentasyon overlay'i

## /lung Sayfası
- 3B akciğer modeli, lob bazlı bölümlü (sağ üst, sağ orta, sağ alt, sol üst, sol alt)
- Pulmoner nodül/kitle değerlendirmesi nasıl yapılıyor: çap, hacim, lob lokalizasyonu
- Lung-RADS / Fleischner kılavuz referansları (sadece referans, klinik yorum sunma — prototip olduğu vurgusu)

Liver ve lung sayfaları brain'in sadeleştirilmiş şablonlarıdır. Aynı bileşenleri yeniden kullan (`<OrganViewer>`, `<RegionInfoPanel>`).

---

## /technology Sayfası

Dört bölüm, her biri katmanlı diyagram + sade açıklama:
1. **Segmentasyon katmanı** — nnUNet'in self-configuring yapısı, PyTorch eğitim çerçevesi, BraTS+MSD üzerinde nasıl eğitildiği
2. **Anatomik lokalizasyon** — Harvard-Oxford (beyin), Couinaud haritalama (karaciğer), lob bölünmesi (akciğer)
3. **Klinik Q&A** — Qwen LLM + RAG; "evidence tracking" ve "auditable QA" kavramlarını açıkla; kanıt zincirleme nasıl raporlara aktarılıyor
4. **Raporlama** — hybrid (deterministic + LLM) yapı; BT-RADS gibi standartlardan haberdar tasarım

Diyagramlar SVG, animasyonsuz veya çok ölçülü reveal animasyonu ile.

---

## /results Sayfası
- Doğrulama veri kümeleri tablosu (BraTS 2020 validation, MSD Liver, MSD Lung)
- Metrik kartları (Dice, Hausdorff, hacim doğruluğu) — gerçek sayılar konulana kadar placeholder, README'de `TODO: gerçek metrikleri ekle` notu
- Örnek vaka galerisi (sentetik veya anonim, 3-5 vaka): orijinal görüntü, segmentasyon overlay, otomatik rapor özeti
- Sınırlılık beyanı: "Bu prototip araştırma ve eğitim amaçlıdır, tıbbi tanı için onaylanmamıştır."

## /team Sayfası
README'de takım üyesi adları için placeholder bırak. Her üye için: ad, rol, kısa biyo, opsiyonel sosyal link. Üye sayısını esnek tut.

## /contact Sayfası
Form alanları: ad, kurum, e-posta, mesaj. Backend: Resend veya Formspree (env var ile yapılandırılabilir). Spam koruması: Cloudflare Turnstile veya basit honeypot.

---

## Dosya Yapısı

```
carvis-website/
├── app/
│   ├── (marketing)/
│   │   ├── page.tsx                  # /
│   │   ├── platform/page.tsx
│   │   ├── brain/page.tsx
│   │   ├── liver/page.tsx
│   │   ├── lung/page.tsx
│   │   ├── technology/page.tsx
│   │   ├── results/page.tsx
│   │   ├── team/page.tsx
│   │   └── contact/page.tsx
│   ├── api/contact/route.ts
│   └── layout.tsx
├── components/
│   ├── organ-viewer/                 # R3F 3B viewer (brain, liver, lung paylaşır)
│   │   ├── OrganViewer.tsx
│   │   ├── RegionMesh.tsx
│   │   ├── ViewerControls.tsx
│   │   └── CameraTransition.tsx
│   ├── region-info-panel/
│   ├── ui/                           # shadcn/ui
│   └── site/                         # nav, footer
├── content/
│   ├── brain/                        # MDX, bölge başına bir dosya
│   │   ├── frontal-lobe.mdx
│   │   ├── temporal-lobe.mdx
│   │   └── ...
│   ├── liver/
│   └── lung/
├── public/
│   ├── models/
│   │   ├── brain.glb                 # segment isimli node'lar ile (R3F atlas)
│   │   ├── liver.glb
│   │   └── lung.glb
│   ├── spline/
│   │   └── scene.splinecode          # dekoratif hero beyni
│   └── posters/
│       └── brain-hero-fallback.webp  # Spline yüklenemediğinde statik görsel
├── assets/
│   └── spline-source/
│       └── particle_ai_brain.spline  # Spline editör kaynağı, bundle dışı
├── scripts/
│   └── build_brain_model.py          # Harvard-Oxford → .glb pipeline
├── lib/
│   ├── content.ts                    # MDX okuma
│   ├── three-utils.ts
│   └── motion/                       # Anime.js helper'ları
│       ├── timelines.ts
│       ├── stagger.ts
│       ├── scroll.ts
│       ├── cursor.ts
│       ├── svg.ts
│       └── easings.ts
├── styles/
├── LICENSES.md                       # tüm 3. taraf varlık lisansları
├── README.md
└── .env.example
```

---

## İçerik Yazım Kuralları

- Türkçe içerik. Teknik terimler ilk geçtiğinde parantez içinde sade karşılığı verilir.
- Cümleler kısa. Bir paragraf max 4 cümle.
- Pazarlama dili yok: "devrim", "öncü", "dünyada ilk" gibi ifadeler yasak. Bunun yerine ne olduğunu söyle.
- Hiçbir sayfada emoji yok.
- Hastalık açıklamalarında "tedavi edilemez" gibi mutlak ifadelerden kaçın; "klinik takip gerektirir", "ileri inceleme yapılır" gibi nötr dil.
- Sınırlılık beyanı her organ sayfasının altında: "Bu platform araştırma ve eğitim amaçlı bir karar destek prototipidir; bağımsız tanı aracı değildir."

---

## Erişilebilirlik

- Tüm interaktif öğeler klavye ile erişilebilir
- 3B viewer'a alternatif: her sayfada bölgelerin metin listesi + aynı bilgilere ulaşan link
- WCAG AA kontrast oranları
- `prefers-reduced-motion` desteği: kamera animasyonları kapanır, geçişler anlık olur
- Alt metinler tüm görsellerde

---

## SEO ve Metadata

- Her sayfa için unique title + meta description
- Open Graph görselleri (statik render edilmiş organ önizlemeleri)
- `sitemap.xml` ve `robots.txt`
- Yapısal veri (Organization, WebSite schema.org)
- Canonical URL'ler

---

## README Gereksinimleri

`README.md` şunları içermeli:
1. Projenin amacı (3 cümle)
2. Local kurulum: `pnpm install && pnpm dev`
3. 3B model üretim pipeline'ı: `scripts/build_brain_model.py` çalıştırma talimatı
4. Çevre değişkenleri (`.env.example`'a referans): iletişim formu servisi, Turnstile anahtarı
5. Vercel'e dağıtım adımları
6. Özel domain bağlama (Vercel DNS kayıtları)
7. İçerik nasıl güncellenir: MDX dosyalarına yeni bölge ekleme rehberi
8. Lisans bilgisi (`LICENSES.md`'ye referans)

---

## Domain ve Dağıtım

Claude Code domain satın alamaz — bu manuel adım. README'de şu yönergeyi ekle:
1. Namecheap / Cloudflare Registrar üzerinden domain alın
2. Vercel projesine domain ekleyin (Settings → Domains)
3. DNS kayıtlarını Vercel'in verdiği A / CNAME değerleriyle güncelleyin
4. SSL otomatik olarak Vercel tarafından sağlanır

---

## Yapılacaklar Sırası (Claude Code'a)

1. Next.js + TS + Tailwind + shadcn iskeletini kur
2. Tasarım token'larını ve global stilleri uygula (renk, tipografi, spacing)
3. **Anime.js kurulumu** (`npm i animejs` + types) ve `lib/motion/` altyapısı: `easings.ts`, `timelines.ts`, `stagger.ts`, `scroll.ts`, `cursor.ts`, `svg.ts`. `useReducedMotion` hook'u her helper'da entegre.
4. **Spline runtime kurulumu** (`npm i @splinetool/react-spline @splinetool/runtime`). `scene.splinecode` dosyasını `public/spline/` altına yerleştir. `<SplineBrain>` wrapper bileşeni: `next/dynamic` ile SSR kapalı, `<BrainPosterFallback>` suspense + cihaz fallback'i, `onLoad` callback'i ile hero timeline tetiği.
5. Site yerleşimi: nav, footer, layout, `<PageTransition>` wrapper, özel cursor bileşeni
6. Statik sayfalar: anasayfa (hero'ya `<SplineBrain>` yerleştir), platform, technology, results, team, contact — her birinde `enterHero` timeline'ı ve `revealLines` scroll reveal'ı bağlı
7. MDX altyapısı ve içerik şeması
8. `OrganViewer` bileşenini R3F ile oluştur (önce dummy küre meshes ile)
9. Brain `.glb` pipeline'ı: `scripts/build_brain_model.py` ile Harvard-Oxford'dan üret
   - Bu uzun bir adımsa, ilk geçişte CC-BY hazır lobe-segmented model kullan; pipeline ikinci aşamada
10. Brain sayfasında etkileşimi tamamla (hover, click, kamera geçişi, panel güncelleme — DOM tarafı Anime.js, 3B tarafı Three.js lerp)
11. Bölge bilgilerini MDX dosyalarına yaz (12 bölge, kendi yazımla)
12. Liver ve lung sayfalarını brain şablonu üzerinden üret
13. SVG diyagramlarına `strokeDashoffset` draw animasyonu bağla (anasayfa mimari özet, /technology katman diyagramı)
14. İletişim formu + Turnstile + Resend
15. Motion + 3B denetimi: Chrome Performance panelinde her sayfa hero + scroll testi; Spline yüklenmesi ile hero timeline senkronizasyonu kontrol; long task > 50ms varsa düzelt
16. Erişilebilirlik denetimi (reduced-motion testi, Spline fallback testi dahil), Lighthouse optimizasyonu
17. Vercel'e dağıt, README'yi tamamla

---

## Onaylanmadan Yapma

- Üçüncü taraf, lisansı belirsiz beyin/akciğer/karaciğer 3B modeli indirme
- Neurotorium veya başka bir tıbbi siteden metin kopyalama
- Klinik tanı önerisi sunan dil kullanma
- Emoji ekleme
- Kullanıcı verisini analytics dışı bir servise gönderme (sadece Vercel Analytics veya Plausible)

---

## Açık Kalan Kararlar — Geliştirici tarafında karar verebilir
- Tam aksent rengi: teal ya da soğuk mavi (ekibin tercihi)
- Tipografi: Inter vs IBM Plex Sans
- Form sağlayıcısı: Resend vs Formspree

Bu kararlar README'de `DESIGN_DECISIONS.md` altında not edilsin.
