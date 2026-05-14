import type { Metadata } from 'next';
import { OrganExplorer } from '@/components/organ-viewer/OrganExplorer';

export const metadata: Metadata = {
  title: 'Akciğer modülü — Lob bazlı değerlendirme',
  description:
    'Toraks BT üzerinde pulmoner nodül ve kitle segmentasyonu, lob bazlı lokalizasyon ve hacim ölçümleri.',
};

export default function LungPage() {
  return (
    <div className="container-prose section">
      <div className="max-w-3xl mb-12">
        <div className="eyebrow mb-3">Akciğer modülü</div>
        <h1 className="h-section mb-3">Lob bazlı değerlendirme</h1>
        <p className="lead">
          Bir loba tıklayarak segment bileşenlerini ve CARVIS'in pulmoner nodül değerlendirmesini görüntüleyin.
          Çap, hacim ve lob lokalizasyonu rapora birlikte aktarılır.
        </p>
      </div>

      <OrganExplorer organ="lung" />

      <div className="mt-12 border-t hairline pt-6 max-w-3xl text-[13px] text-muted">
        <p>
          Nodül ve kitle değerlendirmelerinde CARVIS yalnızca ölçüm ve lokalizasyon sunar. Lung-RADS veya
          Fleischner kılavuzlarına göre klinik yorum klinisyene bırakılır; sistem bu kılavuzları otomatik olarak
          uygulamaz.
        </p>
        <p className="mt-3">Bu prototip araştırma ve eğitim amaçlıdır; bağımsız bir tanı aracı değildir.</p>
      </div>
    </div>
  );
}
