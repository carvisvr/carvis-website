import type { Metadata } from 'next';
import { Quest3Scrollytell } from '@/components/immersive/Quest3Scrollytell';

export const metadata: Metadata = {
  title: 'Immersive VR',
  description:
    'CARVIS Immersive VR — anatomik hacim verisinin Meta Quest 3 üzerinden sanal gerçeklik ortamında üç boyutlu incelenmesi.',
};

export default function ImmersiveVRPage() {
  return (
    <>
      <section className="container-prose section">
        <div className="max-w-3xl">
          <div className="eyebrow mb-3">Immersive VR</div>
          <h1 className="h-hero mb-5 text-balance">
            Sanal gerçeklik ortamında anatomik inceleme
          </h1>
          <p className="lead">
            CARVIS akışının üç boyutlu çıktısı, Meta Quest 3 başlığı üzerinden hacimsel olarak
            incelenebilir. Sayfayı aşağı kaydırarak başlığın CARVIS akışı içindeki rolünü görün.
          </p>
        </div>
      </section>

      <Quest3Scrollytell />

      <section className="container-prose section border-t hairline">
        <div className="max-w-2xl">
          <div className="eyebrow mb-3">Sınırlılık</div>
          <p className="prose-body">
            VR modülü tanı kararını üretmez. Klinik kararın yerine geçmez; eğitim ve hekimler-arası
            tartışma sürecinde anatomik kavrayışı desteklemek için tasarlanmıştır.
          </p>
        </div>
      </section>
    </>
  );
}
