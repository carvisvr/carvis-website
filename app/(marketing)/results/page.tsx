import type { Metadata } from 'next';
import { SectionHeader } from '@/components/ui/SectionHeader';

export const metadata: Metadata = {
  title: 'Sonuçlar — Değerlendirme',
  description:
    'CARVIS bileşenlerinin değerlendirildiği veri kümeleri, metrikler ve sınırlılıklar.',
};

const datasets = [
  { name: 'BraTS 2020 — Doğrulama kümesi', organ: 'Beyin', modality: 'MR (FLAIR, T1, T1ce, T2)', model: 'nnU-Net 3D fullres' },
  { name: 'Abdominal BT (önceden eğitilmiş model)', organ: 'Karaciğer', modality: 'BT', model: 'nnU-Net' },
  { name: 'MSD Task06 — Lung', organ: 'Akciğer', modality: 'BT', model: 'nnU-Net' },
];

const dimensions = [
  {
    title: 'Segmentasyon',
    body: 'Standart Dice katsayısı ve Hausdorff95 mesafesi ile maske kalitesi değerlendirilir.',
  },
  {
    title: 'Anatomik lokalizasyon',
    body: 'Beyin için Harvard-Oxford eşleme tutarlılığı; karaciğer için Couinaud segment ataması güven düzeyi.',
  },
  {
    title: 'Rapor üretimi',
    body: 'Bölüm bütünlüğü, kanıt-ifade örtüşmesi, desteklenmemiş ifade oranı, çelişki tespiti, okunabilirlik ve sözcüksel çeşitlilik.',
  },
  {
    title: 'Q&A',
    body: 'Bağlam-kilitli yanıtların kaynak-örtüşmesi ve yüksek-risk soru sınıflandırma doğruluğu.',
  },
];

export default function ResultsPage() {
  return (
    <>
      <section className="container-prose section">
        <SectionHeader
          eyebrow="Sonuçlar"
          title="Değerlendirme metodolojisi"
          lead="CARVIS bileşenleri açık veri kümeleri ve sistem-içi metriklerle test edilmektedir. Bu sayfa metodolojinin özetini sunar; sayısal sonuçlar metodoloji yayını ile birlikte paylaşılır."
        />

        <div className="border hairline">
          <div className="grid grid-cols-12 px-4 py-3 text-[11px] font-mono text-muted border-b hairline">
            <div className="col-span-5">Veri kümesi</div>
            <div className="col-span-2">Organ</div>
            <div className="col-span-3">Modalite</div>
            <div className="col-span-2">Model</div>
          </div>
          {datasets.map((d) => (
            <div key={d.name + d.organ} className="grid grid-cols-12 px-4 py-3 text-[13px] border-b hairline last:border-b-0">
              <div className="col-span-5">{d.name}</div>
              <div className="col-span-2">{d.organ}</div>
              <div className="col-span-3 text-muted">{d.modality}</div>
              <div className="col-span-2 text-muted font-mono text-[12px]">{d.model}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-prose section border-t hairline">
        <SectionHeader
          index="02"
          eyebrow="Metrikler"
          title="Dört boyutta ölçüm"
          lead="Değerlendirme yalnızca segmentasyon kalitesini değil sistemin iç tutarlılığını da ölçer."
        />
        <div className="grid md:grid-cols-2 gap-4">
          {dimensions.map((d, i) => (
            <div key={d.title} className="card" data-reveal="fade" data-delay={i * 60}>
              <div className="text-[15px] font-semibold mb-2 tracking-tight2">{d.title}</div>
              <p className="text-[13.5px] text-muted leading-relaxed">{d.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-prose section border-t hairline">
        <div className="max-w-3xl">
          <div className="eyebrow mb-3">Sınırlılıklar</div>
          <h2 className="h-sub mb-4 tracking-tight2 text-balance">
            Değerlendirme dış geçerlilik içermez
          </h2>
          <p className="prose-body mb-4">
            Bu çalışma sistemin iç tutarlılığını ölçer; klinik koşullarda dış geçerliliği yerel kohortlar üzerinde
            ayrıca değerlendirilmelidir. Segmentasyon kalitesindeki herhangi bir bozulma, alt katmanlardaki tüm
            yorumlamaları tutarlı görünmesine rağmen yanıltıcı kılabilir.
          </p>
          <p className="prose-body">
            Kütle etkisi ve orta hat kayması gibi türev göstergeler kantitatif biyobelirteç olarak değil heuristik
            uyarılar olarak rapor edilir. Histopatolojik veya moleküler tanı (örn. IDH/MGMT durumu) sistem
            kapsamına girmez.
          </p>
        </div>
      </section>
    </>
  );
}
