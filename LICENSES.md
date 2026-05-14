# Üçüncü taraf varlık lisansları

CARVIS tanıtım sitesinin kullandığı üçüncü taraf veriler, modeller ve fontlar
aşağıda kaynak ve lisansları ile birlikte listelenmiştir.

## Fontlar

| Font | Kaynak | Lisans |
|---|---|---|
| Inter | Google Fonts | SIL Open Font License 1.1 |
| JetBrains Mono | Google Fonts | SIL Open Font License 1.1 |

## Atlaslar ve modeller

| Varlık | Kaynak | Lisans | Notlar |
|---|---|---|---|
| Harvard-Oxford kortikal/subkortikal atlas | FMRIB / Oxford (FSL ile birlikte dağıtılır) | CC-BY 4.0 | `scripts/build_brain_model.py` ile `public/models/brain.glb` üretiminde kullanılır. |
| Couinaud şematik konum referansı | Klasik anatomi şeması (kamuya açık) | Kamu malı | Yalnızca konum koordinatları, görsel kopyalama yok. |
| Akciğer lob şematik referansı | Klasik anatomi şeması (kamuya açık) | Kamu malı | Yalnızca konum koordinatları. |

> Repo içinde dağıtılan `.glb` dosyaları henüz eklenmemiş ise, üretim
> `scripts/build_brain_model.py` ile yapılır; üretim sırasında atlas dosyası
> bağımsız olarak indirilir ve bundle'a dahil edilmez.

## Spline sahnesi

`public/spline/scene.splinecode` ve `assets/spline-source/*.spline` proje sahibine
aittir. Spline (https://spline.design) düzenleyicisi üzerinden ihraç edilmiştir.

## Açık kaynak bağımlılıklar

Tüm npm bağımlılıkları için lisans bilgisi `node_modules/` içindeki `LICENSE`
dosyalarında yer alır. Üretim build'inde aktif olarak kullanılan başlıca paketler:

- next, react, react-dom — MIT
- tailwindcss, postcss, autoprefixer — MIT
- animejs — MIT
- three, @react-three/fiber, @react-three/drei — MIT
- @splinetool/react-spline, @splinetool/runtime — MIT
- react-hook-form, zod, @hookform/resolvers — MIT
- lucide-react — ISC
- react-markdown — MIT
- clsx — MIT
