import type { Metadata } from 'next';
import { OrganExplorer } from '@/components/organ-viewer/OrganExplorer';

export const metadata: Metadata = {
  title: 'Karaciğer modülü — Couinaud segmentleri',
  description:
    'Abdominal BT üzerinde karaciğer lezyon segmentasyonu ve Couinaud sınıflamasına göre segment lokalizasyonu.',
};

export default function LiverPage() {
  return (
    <div className="container-prose section">
      <div className="max-w-3xl mb-12">
        <div className="eyebrow mb-3">Karaciğer modülü</div>
        <h1 className="h-section mb-3">Couinaud segmentleri</h1>
        <p className="lead">
          Bir Couinaud segmentine tıklayarak konum, kanlanma ve sık görülen patolojileri inceleyin.
          Segment etiketleri lezyon merkezinin anatomik referanslara göre konumlanmasıyla atanır.
        </p>
      </div>

      <OrganExplorer organ="liver" />

      <div className="mt-12 border-t hairline pt-6 max-w-3xl text-[13px] text-muted">
        <p>
          CARVIS'te Couinaud segment ataması, IVC, falsiform ligament, sol/orta/sağ hepatik ven ve safra kesesi
          fossası gibi anatomik anchor noktalarına dayanan centroid temelli bir heuristik ile yapılır. Bu yöntem
          yaklaşıklık içerir; raporda lokalizasyonun güven düzeyi ayrıca belirtilir.
        </p>
        <p className="mt-3">Bu prototip araştırma ve eğitim amaçlıdır; bağımsız bir tanı aracı değildir.</p>
      </div>
    </div>
  );
}
