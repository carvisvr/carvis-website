import type { Metadata } from 'next';
import { LinkButton } from '@/components/ui/Button';
import { ArchitectureDiagram } from '@/components/diagrams/ArchitectureDiagram';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { FeatureCard } from '@/components/ui/FeatureCard';
import { Quote } from '@/components/ui/Quote';

export const metadata: Metadata = {
  title: 'Platform — Genel bakış',
  description:
    'CARVIS platformunun bileşenleri: segmentasyon, anatomik lokalizasyon, bağlam-kilitli soru-cevap ve hibrit raporlama.',
};

const features = [
  {
    title: 'Segmentasyon',
    body:
      'nnU-Net çerçevesi üzerinde her organ alanı için ayrı bir model dağıtılır. Beyin için BraTS protokolünde çoklu-modaliteli MR (FLAIR, T1, T1ce, T2); karaciğer için abdominal BT; akciğer için MSD Task06 üzerinde eğitilmiş toraks BT modeli. Ön-işleme, patch-tabanlı sliding-window inference ve son-işleme (bağlı bileşen birleştirme, belirsizlik haritası) adımlarını kapsar.',
    meta: 'nnU-Net · PyTorch',
  },
  {
    title: 'Anatomik lokalizasyon',
    body:
      'Beyin için Harvard-Oxford atlasının MNI152 uzayına kayıt edilmiş versiyonu; karaciğer için anatomik anchor temelli (IVC, falsiform ligament, hepatik venler, safra kesesi fossası) centroid heuristik; akciğer için lob bazlı haritalama. Düşük atlas güveninde rapor dili otomatik olarak hedge ifadelerle yumuşatılır.',
    meta: 'Atlas · MNI152',
  },
  {
    title: 'Karar dalları',
    body:
      'Akış üç anahtar düğümde dallanır: maske geçerli mi (değilse reject), atlas güveni yeterli mi (düşükse soften wording), soru yüksek-risk mi (öyleyse guardrail). Bu yapı, kötü segmentasyon üzerinden iç-tutarlı ama yanıltıcı rapor üretimini engeller.',
    meta: 'Reject · Hedge · Guardrail',
  },
  {
    title: 'patient_context — paylaşılan veri',
    body:
      'Bağlam yükleme aşamasında oluşturulan patient_context yapısı (Hasta ID, yaş, cinsiyet, tarama tarihi, modalite) tüm bileşenler tarafından okunur/yazılır. Tek vaka boyunca segmentasyon, atlas eşleme ve Q&A bileşenleri aynı veriyi görür.',
    meta: 'Tek vaka · Tek bağlam',
  },
  {
    title: 'Bağlam-kilitli soru-cevap',
    body:
      'Vaka için üretilen yapılandırılmış patient_context ile Qwen2.5-7B-Instruct (GGUF, q4_k_m) modeli, gömülü llama.cpp sunucusu üzerinden tamamen yerel çalıştırılır. Yüksek-risk sorular guardrail dalına yönlendirilir, model serbest geri-getirme yapmaz.',
    meta: 'Qwen2.5-7B · q4_k_m',
  },
  {
    title: 'Hibrit raporlama',
    body:
      'Rapor iskeleti deterministik üretilir: Clinical Context, Findings, Impression, Limitations, Suggested Clinical Correlation ve Disclaimer bölümleri sabit. Dil modeli yalnızca anlatım akışını sağlar; sayısal bulgular ve uyarılar şablon tarafından yerleştirilir.',
    meta: '6 sabit bölüm',
  },
  {
    title: 'Unity XR Görüntüleyici',
    body:
      'Akışın çıktısı VR/AR modlarında üç boyutlu olarak incelenebilir. Tümör maskesi, anatomik referans katmanı ve metrik etiketleri sahnede birlikte sunulur; eğitim ve hekimler-arası tartışma için tasarlanmıştır.',
    meta: 'Unity · VR/AR',
  },
  {
    title: 'Çevrimdışı dağıtım',
    body:
      'Tüm bileşenler Electron tabanlı bir masaüstü uygulaması içinde çalışır. Klinik veriler kurum ağı dışına çıkmaz; bulut bağlantısı gerekli değildir. Her bileşen sürüm-kilitli olarak donmuştur, aynı vakada tekrarlanabilir sonuç üretir.',
    meta: 'Electron · Yerel',
  },
];

export default function PlatformPage() {
  return (
    <>
      <section className="container-prose section">
        <SectionHeader
          eyebrow="Platform"
          title="CARVIS, görüntüden rapora bir akış oluşturur"
          lead="Segmentasyon, anatomik eşleme, soru-cevap ve raporlama bileşenleri tek bir veri akışıyla birbirine bağlanır. Her bileşen ayrıştırılabilir; dil modeli devre dışı bırakıldığında bile deterministik katmanın çıktısı geçerliliğini korur."
        />

        <ArchitectureDiagram />
      </section>

      <section className="container-prose section border-t hairline">
        <SectionHeader eyebrow="Bileşenler" title="Altı temel modül" />
        <div className="grid md:grid-cols-2 gap-4">
          {features.map((f, i) => (
            <div key={f.title} data-reveal="fade" data-delay={i * 60}>
              <FeatureCard
                index={String(i + 1).padStart(2, '0')}
                title={f.title}
                body={<p>{f.body}</p>}
                meta={<><span>{f.meta}</span><span /></>}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="container-prose section border-t hairline">
        <Quote cite="CARVIS metodolojisi">
          Sistem yeni bir segmentasyon mimarisi önermez ve modelleri yeniden eğitmez.
          Mevcut nnU-Net çıktılarını klinik karar destek akışının başlangıç katmanı
          olarak kullanır.
        </Quote>

        <div className="mt-12 flex flex-wrap gap-3">
          <LinkButton href="/technology" variant="primary">Teknik mimari</LinkButton>
          <LinkButton href="/brain" variant="ghost">Beyin atlasını açın</LinkButton>
          <LinkButton href="/results" variant="ghost">Değerlendirme</LinkButton>
        </div>
      </section>
    </>
  );
}
