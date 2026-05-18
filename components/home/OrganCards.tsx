import Link from 'next/link';
import { FeatureCard } from '@/components/ui/FeatureCard';

const organs = [
  {
    href: '/brain',
    label: 'Beyin',
    sub: 'BraTS 2020 protokolü · MR',
    summary:
      'Çoklu-modaliteli MR (FLAIR, T1, T1ce, T2) üzerinde gliom segmentasyonu; Harvard-Oxford atlas üzerinde lezyon lokalizasyonu ve hemisfer-lob-derinlik raporlaması.',
    points: ['12 anatomik bölge', 'MNI152 kayıt', 'BraTS protokol uyumu'],
    foot: 'BraTS 2020',
    index: '01',
  },
  {
    href: '/liver',
    label: 'Karaciğer',
    sub: 'Abdominal BT · Couinaud',
    summary:
      'Hepatik lezyon segmentasyonu ve Couinaud segment haritalaması. IVC, falsiform ligament, sol/orta/sağ hepatik ven ve safra kesesi fossası anatomik anchor olarak kullanılır.',
    points: ['8 Couinaud segmenti', 'Centroid-temelli heuristik', 'Güven düzeyi raporlama'],
    foot: 'CT · MSD',
    index: '02',
  },
  {
    href: '/lung',
    label: 'Akciğer',
    sub: 'Toraks BT · MSD Task06',
    summary:
      'Pulmoner nodül ve kitle segmentasyonu, lob bazlı lokalizasyon. Medical Segmentation Decathlon Task06 veri kümesinde eğitilmiş nnU-Net modeli kullanılır.',
    points: ['5 lob etiketi', 'Çap + hacim ölçümü', 'Anatomik dağılım analizi'],
    foot: 'CT · MSD Task06',
    index: '03',
  },
];

export function OrganCards() {
  return (
    <div className="grid md:grid-cols-3 gap-4">
      {organs.map((o, i) => (
        <FeatureCard
          key={o.href}
          index={o.index}
          eyebrow={o.sub}
          title={o.label}
          href={o.href}
          body={
            <>
              <p>{o.summary}</p>
              <ul className="mt-4 space-y-1.5">
                {o.points.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-[13px] text-fg">
                    <span className="dot-marker mt-1.5 flex-none" />
                    {p}
                  </li>
                ))}
              </ul>
            </>
          }
          meta={
            <>
              <span>{o.foot}</span>
              <span>Modülü aç →</span>
            </>
          }
        />
      ))}
    </div>
  );
}
