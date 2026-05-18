import type { Metadata } from 'next';
import Image from 'next/image';
import { Quest3Scrollytell } from '@/components/immersive/Quest3Scrollytell';
import { VRPipelineDiagram } from '@/components/diagrams/VRPipelineDiagram';

export const metadata: Metadata = {
  title: 'Sanal Gerçeklik Ortamı',
  description:
    'CARVIS Sanal Gerçeklik Ortamı: anatomik hacim verisinin Meta Quest 3 üzerinden sanal gerçeklik ortamında üç boyutlu incelenmesi.',
};

const technologies = [
  {
    name: 'Unity 6',
    body:
      'VR uygulamasının geliştirildiği oyun motoru (sürüm 6000.3.7f1). Sahne kurgusu, etkileşim sistemi, build hattı ve uygulama yaşam döngüsü Unity üzerinden yönetilir.',
  },
  {
    name: 'Unity URP 17.3',
    body:
      'Universal Render Pipeline. Quest 3\'ün mobil sınıf GPU\'sunda tek geçişli forward rendering ve sabit kare hızı sağladığı için tercih edilmiştir.',
  },
  {
    name: 'UnityVolumeRenderer (mlavik)',
    body:
      'com.mlavik1.easyvolumerenderer paketi. NIfTI hacmini GPU shader üzerinde gerçek zamanlı render eder, CT için Hounsfield pencereleme sunar.',
  },
  {
    name: 'Meta XR SDK 85.0 + Oculus XR Plugin 4.5.4',
    body:
      'Meta\'nın resmi geliştirme kiti. El takibi, kontrolcü etkileşimi, görüş alanı yönetimi ve Quest cihazlarına özgü çalışma zamanı hizmetlerini sağlar.',
  },
  {
    name: 'ADB (Android Platform Tools)',
    body:
      'Google Android Platform Tools, deploy paketi içinde taşınabilir biçimde dağıtılır. install.bat ve push-data-only.bat scriptleri, APK kurulumunu ve hasta verisi aktarımını otomatikleştirir.',
  },
];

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
        <div className="max-w-3xl mb-10">
          <div className="eyebrow mb-3">Kullanılan teknolojiler</div>
          <h2 className="h-section mb-3 text-balance">VR modülünün geliştirme yığını</h2>
          <p className="lead">
            Sanal gerçeklik ortamı, Quest 3 üzerinde bağımsız çalışan bir uygulama olarak geliştirildi;
            aşağıdaki açık kaynak ve resmi geliştirici araçları üzerine kuruludur.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {technologies.map((t) => (
            <div key={t.name} className="card">
              <div className="text-[15px] font-semibold mb-2 tracking-tight2">{t.name}</div>
              <p className="text-[13.5px] text-muted leading-relaxed">{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-prose section border-t hairline">
        <div className="max-w-3xl mb-10">
          <div className="eyebrow mb-3">Akış</div>
          <h2 className="h-section mb-3 text-balance">VR modülünün dağıtım hattı</h2>
          <p className="lead">
            Uygulama derlemesi ile hasta verisi birbirinden ayrıştırılmıştır. APK yalnızca bir kez
            derlenir; sonraki her vakada cihaza ADB üzerinden yalnızca yeni NIFTI hacmi aktarılır.
          </p>
        </div>
        <VRPipelineDiagram />
      </section>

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

      <section className="container-prose section border-t hairline">
        <div className="relative w-full aspect-[2048/1095] overflow-hidden rounded-sm border hairline">
          <Image
            src="/vr-screenshot.jpeg"
            alt="CARVIS VR modülünün Meta Quest 3 başlığı üzerinde test edilmesi"
            fill
            sizes="(max-width: 768px) 100vw, 1200px"
            className="object-cover"
          />
        </div>
        <p className="mt-4 text-[12px] font-mono text-muted text-center">
          CARVIS VR modülünün Meta Quest 3 başlığı üzerinde test edilmesi
        </p>
      </section>
    </>
  );
}
