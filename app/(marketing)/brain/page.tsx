import type { Metadata } from 'next';
import { OrganExplorer } from '@/components/organ-viewer/OrganExplorer';

export const metadata: Metadata = {
  title: 'Beyin modülü — Etkileşimli atlas',
  description:
    'BraTS protokolünde çoklu-modaliteli MR ile gliom segmentasyonu ve Harvard-Oxford atlas üzerinde anatomik lokalizasyon. Bir bölgeye tıklayarak işlevini ve ilgili patolojileri inceleyin.',
};

export default function BrainPage() {
  return (
    <div className="container-prose section">
      <div className="max-w-3xl mb-12">
        <div className="eyebrow mb-3">Beyin modülü</div>
        <h1 className="h-section mb-3">Etkileşimli beyin atlası</h1>
        <p className="lead">
          Bir bölgeye tıklayarak işlevini, ilgili patolojileri ve CARVIS'in o bölgede ne yaptığını
          inceleyin. Görsel bilgi referans amaçlıdır; klinik kararda bağımsız olarak kullanılmaz.
        </p>
      </div>

      <OrganExplorer organ="brain" />

      <div className="mt-12 border-t hairline pt-6 max-w-3xl text-[13px] text-muted">
        <p>
          Bu sayfadaki üç boyutlu görselleştirme tanıtım amaçlı şematik bir modeldir. CARVIS uygulamasında
          segmentasyon, hastaya özel hacim verisi üzerinde nnU-Net ile çalıştırılır; lokalizasyon Harvard-Oxford
          atlasının MNI152 uzayına kayıt edilmiş haline göre yapılır.
        </p>
        <p className="mt-3">
          Bu prototip araştırma ve eğitim amaçlıdır; bağımsız bir tanı aracı değildir.
        </p>
      </div>
    </div>
  );
}
