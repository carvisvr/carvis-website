# Tasarım kararları

Açık bırakılan kararların geliştirme sırasında verilmiş hâli.

## Aksent rengi

**Karar:** Teal `#0F766E` (light) / `#2DD4BF` (dark).

Soğuk mavi alternatif değerlendirildi; ancak klinik yazılım arayüzlerinde sık kullanılan
saturasyonlu maviden ayrışmak için teal tercih edildi. Teal ayrıca dark mode'da
seçim ve hover durumlarında yeterli kontrast oranını sağladı.

## Tipografi

**Karar:** Inter (gövde + başlık) + JetBrains Mono (etiket + kod).

IBM Plex Sans alternatif değerlendirildi. Inter; metric uyumu, Cyrillic dahil geniş
karakter desteği ve `next/font/google` ile sorunsuz lazy loading nedeniyle tercih edildi.
JetBrains Mono, monospaced "klinik etiket" ihtiyaçları için tutarlı bir letter-form sunar.

## İletişim formu sağlayıcısı

**Karar:** Resend (`api.resend.com`).

Formspree alternatif değerlendirildi. Resend; basit token tabanlı API'si, kendi domain
üzerinden gönderim olanağı ve `reply_to` header'ı için doğal destek nedeniyle tercih edildi.

> `RESEND_API_KEY` boş bırakılırsa development modunda istek log'a düşülerek başarılı
> sayılır; bu sayede form lokal'de e-posta servisi olmadan da test edilebilir.

## Shadcn/ui

**Karar:** Kullanılmadı.

Şart, "yalnız gerçekten kullanılan bileşenler" olarak verilmişti. Site kapsamında
kullanılan primitif sayısı düşük (Button, Card, basic input) olduğu için Tailwind tabanlı
düz bileşenler doğrudan yazıldı. Bu kararı geri almak isteyen biri `npx shadcn add ...`
ile sonradan entegre edebilir; mevcut bileşenler `components/ui/` altında izole tutuldu.

## MDX yerine TypeScript modülleri

**Karar:** Bölge içerikleri `content/{organ}/{slug}.ts` formatında TypeScript modülleri olarak saklanır.

MDX ilk planda öneriliyordu. Ancak tip güvenliği, ekstra build adımı gerektirmemesi ve
dynamic import ile lazy loading kolaylığı için TypeScript modülleri seçildi. Yapı, MDX
dosyalarına dönüştürmeye ihtiyaç duyulduğunda kolayca taşınabilir; `lib/content.ts` içindeki
registry tek noktadan değiştirilebilir.

## 3B varlıklar

**Karar:** İlk versiyon dummy primitif mesh'lerle (sphere/box/ellipsoid) yayınlanır.

Gerçek `.glb` modelleri (`brain.glb`, `liver.glb`, `lung.glb`) `public/models/` altına eklenince
`OrganViewer` içindeki `ShellGeometry` ve `RegionMesh` bileşenleri gerçek mesh'leri yükleyecek
şekilde güncellenir. Konumlama bilgisi zaten `lib/regions.ts` içinde merkezileştirildiği için
geçiş yapısal olarak küçüktür.

## Spline sahnesi

Sahne dosyası (`public/spline/scene.splinecode`) bu repoda yer almıyor. `SplineBrain` bileşeni
dosyayı HEAD isteğiyle kontrol eder; bulunmazsa otomatik olarak statik `BrainPosterFallback`
çizimine düşer. Sahne eklendiğinde site otomatik olarak Spline'a geçer; ek kod değişikliği gerekmez.
