import type { Metadata } from 'next';
import { ViewerShowcase } from '@/components/viewer/ViewerShowcase';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { LinkButton } from '@/components/ui/Button';

export const metadata: Metadata = {
  title: '3D Görüntüleyici — Hacim Render & Mesh',
  description:
    'CARVIS 3D görüntüleyici: beyin, karaciğer ve akciğer için hacim render (Volume Rendering) ve 3D mesh modu. nnU-Net segmentasyon maskesi gerçek zamanlı olarak üç boyutlu görselleştirilir.',
};

export default function ViewerPage() {
  return (
    <>
      {/* Header */}
      <section className="container-prose section border-b hairline">
        <div className="max-w-3xl">
          <div className="eyebrow mb-3">3D Görüntüleyici</div>
          <h1 className="h-section mb-4 text-balance">
            Hacim render ve 3D mesh ile segmentasyon görselleştirme
          </h1>
          <p className="lead mb-8">
            nnU-Net çıktısı iki farklı 3D modda incelenebilir: gerçek MR hacmini doku yoğunluğuna göre
            işleyen <strong>Volume Render</strong> ve tümör maskesini poligon yüzeye dönüştüren{' '}
            <strong>3D Mesh</strong>. Her iki mod da beyin, karaciğer ve akciğer için desteklenir.
          </p>
          <div className="flex flex-wrap gap-3">
            <LinkButton href="/platform" variant="ghost">Platforma dön</LinkButton>
            <LinkButton href="/brain" variant="ghost">Beyin atlasını aç</LinkButton>
          </div>
        </div>
      </section>

      {/* Main showcase */}
      <section className="container-prose section border-b hairline">
        <ViewerShowcase />
      </section>

      {/* Feature details */}
      <section className="container-prose section border-b hairline">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Volume Render */}
          <div data-reveal="fade">
            <div className="eyebrow mb-3">Mod 1</div>
            <h2 className="h-sub mb-4">Volume Rendering</h2>
            <div className="prose-body space-y-3">
              <p>
                Ham NIfTI hacmi transfer fonksiyonu aracılığıyla gerçek zamanlı olarak işlenir.
                Her yoğunluk değeri için renk ve opaklık kullanıcı tarafından ayarlanabilir; bu sayede
                tümör dokusu, sağlıklı parankima ve kemik yapılar aynı anda ve ayrı görünürlüklerde sunulabilir.
              </p>
              <p>
                Segmentasyon maskesi ek bir katman olarak volume üzerine bindirilir. Maske şeffaflığı,
                pencere-level ve dilim ROI bağımsız kontrol edilir.
              </p>
              <ul className="space-y-2 mt-4">
                {[
                  'Slicer MR-Default ve Composite transfer fonksiyonu',
                  'Vol / Mask / Dim bağımsız kaydırıcı',
                  '3 eksende ROI yoğunlaştırma',
                  'Beyin · Karaciğer · Akciğer',
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[13px] text-fg">
                    <span className="dot-marker mt-1.5 flex-none" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3D Mesh */}
          <div data-reveal="fade">
            <div className="eyebrow mb-3">Mod 2</div>
            <h2 className="h-sub mb-4">3D Mesh</h2>
            <div className="prose-body space-y-3">
              <p>
                Segmentasyon maskesi marching-cubes algoritmasıyla poligon yüzeyine dönüştürülür.
                Her tümör bölgesi (NCR, Ödem, ET) ayrı renk ve opaklıkla temsil edilir; şeffaf beyin
                kabuğu aynı sahnede birlikte gösterilir.
              </p>
              <p>
                PBR (Physically-Based Rendering) ve Glow shader ile her bölge klinik renk kodlamasına
                göre ayırt edilir: ödem turuncu, non-enhancing mavi, enhancing tumor kırmızı.
              </p>
              <ul className="space-y-2 mt-4">
                {[
                  'NCR · ED · ET bağımsız opaklık',
                  'Beyin kabuğu şeffaflık kaydırıcısı',
                  'Auto-rotate · Focus · Clip modu',
                  'Bölge sayısı ve yüzey istatistikleri',
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[13px] text-fg">
                    <span className="dot-marker mt-1.5 flex-none" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Organ matrix */}
      <section className="container-prose section border-b hairline">
        <SectionHeader
          eyebrow="Organ kapsamı"
          title="Her üç organ için tam görüntüleyici desteği"
          lead="Volume render ve 3D mesh modları beyin, karaciğer ve akciğer segmentasyonlarında bağımsız olarak çalışır. Her organ kendi renk şeması ve anatomik referans katmanıyla sunulur."
        />
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              organ: 'Beyin',
              color: 'text-accent',
              mesh: 'NCR (mavi) · ED (turuncu) · ET (kırmızı)',
              volume: 'T1 / T1ce / FLAIR / T2 kanal seçimi',
              ref: 'Harvard-Oxford atlas lokalizasyonu',
            },
            {
              organ: 'Karaciğer',
              color: 'text-amber-500',
              mesh: 'Parankima (yeşil) · Tümör (kırmızı)',
              volume: 'Abdominal BT pencereleme',
              ref: 'Couinaud segment haritalaması',
            },
            {
              organ: 'Akciğer',
              color: 'text-sky-400',
              mesh: 'Nodül / Kitle (mavi tonları)',
              volume: 'Toraks BT — akciğer penceresi',
              ref: 'Lob-bazlı lokalizasyon',
            },
          ].map((o) => (
            <div key={o.organ} className="card" data-reveal="fade">
              <h3 className={`h-sub mb-4 ${o.color}`}>{o.organ}</h3>
              <div className="space-y-3 text-[13px] text-muted">
                <div>
                  <span className="font-mono uppercase text-[10px] tracking-widest block mb-1">3D Mesh</span>
                  <span>{o.mesh}</span>
                </div>
                <div>
                  <span className="font-mono uppercase text-[10px] tracking-widest block mb-1">Volume Render</span>
                  <span>{o.volume}</span>
                </div>
                <div>
                  <span className="font-mono uppercase text-[10px] tracking-widest block mb-1">Anatomik Ref.</span>
                  <span>{o.ref}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Disclaimer */}
      <section className="container-prose section">
        <div className="max-w-2xl">
          <div className="eyebrow mb-3">Sınırlılık</div>
          <p className="prose-body text-muted">
            Bu görselleştirme araştırma ve eğitim amaçlıdır. Gösterilen segmentasyonlar BraTS 2020
            doğrulama kümesinden alınan anonim vakalar üzerinde üretilmiştir. Klinik karar için
            bağımsız olarak kullanılamaz; uzman radyolog onayı gereklidir.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href="/results" variant="primary">Değerlendirme sonuçları</LinkButton>
            <LinkButton href="/technology" variant="ghost">Teknik mimari</LinkButton>
            <LinkButton href="/contact" variant="ghost">İletişime geçin</LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
