import type { Metadata } from 'next';
import { Quest3Scrollytell } from '@/components/immersive/Quest3Scrollytell';

export const metadata: Metadata = {
  title: 'Sanal Gerçeklik Ortamı',
  description:
    'CARVIS Sanal Gerçeklik Ortamı: anatomik hacim verisinin Meta Quest 3 üzerinden sanal gerçeklik ortamında üç boyutlu incelenmesi.',
};

export default function ImmersiveVRPage() {
  return (
    <>
      <section className="container-prose section">
        <div className="max-w-3xl">
          <div className="eyebrow mb-3">Sanal Gerçeklik Ortamı</div>
          <h1 className="h-hero mb-5 text-balance">
            Sanal gerçeklik ortamında anatomik inceleme
          </h1>
          <p className="lead">
            CARVIS akışının üç boyutlu çıktısı, Meta Quest 3 başlığı üzerinden hacimsel olarak
            incelenebilir. Klinisyen tıbbi hacmi sahnede tutarak canlı olarak kesebilir, döndürebilir,
            büyütüp küçültebilir ve serbestçe yeniden konumlandırabilir; segmentasyon maskesi ve
            anatomik referans katmanı bu işlemler boyunca hacme bağlı kalır.
          </p>
        </div>
      </section>

      <Quest3Scrollytell />

      <section className="container-prose section border-t hairline">
        <div className="max-w-2xl">
          <div className="eyebrow mb-3">Sınırlılık</div>
          <p className="prose-body">
            VR modülü tanı kararını üretmez ve klinik kararın yerine geçmez; eğitim ve hekimler arası
            tartışma sürecinde anatomik kavrayışı desteklemek için tasarlanmıştır.
          </p>
          <p className="prose-body mt-4">
            Modül şu an yalnızca Meta Quest 3 başlığı için geliştirilmiştir; kurulum ve sahne aktarımı
            Windows tabanlı bir iş istasyonu üzerinden yürütülür. Çalışma zamanında modül tamamen
            çevrimdışıdır: render, etkileşim ve görselleştirme dahil tüm ağır hesaplama işlemleri
            başlığın kendi donanımı üzerinde yürütülür; harici bir bilgisayara, sunucuya veya bulut
            hizmetine bağımlı değildir.
          </p>
        </div>
      </section>
    </>
  );
}
