import type { Metadata } from 'next';
import { LayerStack } from '@/components/diagrams/LayerStack';
import { FullSystemDiagram } from '@/components/diagrams/FullSystemDiagram';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { FeatureCard } from '@/components/ui/FeatureCard';
import { Quote } from '@/components/ui/Quote';

export const metadata: Metadata = {
  title: 'Teknoloji: Mimari ve bileşenler',
  description:
    'Segmentasyon, anatomik lokalizasyon, bağlam-kilitli soru-cevap, hibrit raporlama ve Unity XR görüntüleyici dahil tüm CARVIS mimarisinin teknik açıklaması.',
};

const segDetails = [
  {
    title: 'Segmentasyon katmanı',
    body:
      'Üç organ alanı için önceden eğitilmiş nnU-Net modelleri inference modunda çalıştırılır. Beyin için BraTS 2020 protokolüne uygun çoklu-modaliteli MR girdisi alınır; konfigürasyon 3D fullres olarak yapılandırılmıştır.',
    sub:
      'Akciğer modülü Medical Segmentation Decathlon Task06 (MSD Lung) veri kümesi üzerinde eğitilmiş nnU-Net modeliyle toraks BT görüntülerini işler. Pipeline iç yapısı: ön-işleme (resample · normalize) → patch-tabanlı sliding-window inference → son-işleme (bağlı bileşen birleştirme, belirsizlik haritası).',
    closing:
      'CARVIS yeni bir segmentasyon mimarisi önermez ve modelleri yeniden eğitmez; mevcut nnU-Net çıktılarını karar destek akışının başlangıç katmanı olarak kullanır.',
  },
  {
    title: 'Maske geçerlilik kontrolü',
    body:
      'Segmentasyon çıktısı kantitatif kalite kontrolden geçer: maskenin bağlı bileşen yapısı, hacim aralığı ve belirsizlik dağılımı eşiklere göre değerlendirilir.',
    sub:
      'Geçerli sayılmayan maskeler için akış erken sonlandırılır ("reject path"). Sistem, kötü maske üzerinden iç-tutarlı ama klinik olarak yanıltıcı bir rapor üretmek yerine açıkça başarısız olur.',
    closing:
      'Bu, "tüm aşağı akış açıklama kalitesi segmentasyon kalitesine bağlıdır" prensibinin pratik uygulamasıdır.',
  },
  {
    title: 'Anatomik lokalizasyon',
    body:
      'Beyin için lezyon merkezi, hasta hacminin MNI152 uzayına SimpleITK rigid + affine + histogram-matching ile kayıt edilmesinin ardından Harvard-Oxford kortikal ve subkortikal atlas etiketlerine eşlenir. Hemisfer, lob ve derinlik bilgisi raporda birlikte sunulur.',
    sub:
      'Karaciğer için Couinaud sınıflaması; IVC, falsiform ligament, sol/orta/sağ hepatik ven ve safra kesesi fossası gibi anatomik anchor noktalarına dayanan centroid-temelli bir heuristik ile uygulanır. Akciğer için lob bazlı haritalama kullanılır.',
    closing:
      'Atlas güveni düşük olduğunda akış "soften wording" dalına girer: rapor dilinde hedge ifadeleri ("yaklaşık", "lokalizasyon belirsizdir") otomatik olarak uygulanır.',
  },
  {
    title: 'patient_context: Paylaşılan veri deposu',
    body:
      'Bağlam yükleme aşamasında oluşturulan patient_context yapısı tüm akışın merkezindedir. Hasta ID, yaş, cinsiyet, tarama tarihi ve modalite bilgisi burada toplanır.',
    sub:
      'Son-işleme adımı segmentasyon bulgularını bu yapıya yazar; metrik + bölge haritalama burada okur; Q&A motoru aynı yapıdan vakaya özel bağlamı çeker. Tek bir vaka boyunca tüm bileşenler aynı veriyi görür.',
    closing:
      'Bu paylaşılan durum, dil katmanının "klasik RAG"den farkını netleştirir: model serbest geri-getirme yapmaz, sadece patient_context içeriğini kullanır.',
  },
  {
    title: 'Bağlam-kilitli soru-cevap',
    body:
      'CARVIS dil katmanı, klasik açık-uçlu RAG yerine vaka için önceden üretilmiş patient_context tanımı üzerinden çalışır. Modelin bu bağlamın dışına çıkmasına izin verilmez.',
    sub:
      'Soru sınıflandırma + bağlam geri-getirme adımı yüksek-risk konuları tespit eder (örn. histopatolojik tanı talebi, tedavi kararı, prognoz hesabı). Bu sorular guardrail dalına yönlendirilir; sistem konuyu açıkça reddedip klinisyene yönlendirir.',
    closing:
      'Çalışma zamanında kullanılan model Qwen2.5-7B-Instruct (GGUF, q4_k_m). Çıkarım, gömülü llama.cpp sunucu süreci üzerinden yerel olarak yapılır; bulut çağrısı veya dış API yoktur.',
  },
  {
    title: 'Hibrit raporlama',
    body:
      'Rapor iskeleti deterministik olarak üretilir: Clinical Context, Findings, Impression, Limitations, Suggested Clinical Correlation ve Disclaimer bölümleri sabit başlıklar olarak yer alır (sırasıyla: Klinik Bağlam, Bulgular, Klinik Değerlendirme, Sınırlılıklar, Klinik Korelasyon Önerisi, Yasal Uyarı).',
    sub:
      'Dil modeli yalnızca Clinical Context, Findings ve Impression bölümlerinde anlatım tonunu sağlar; ölçümler, lokalizasyon etiketleri, güven düzeyleri ve uyarılar şablon tarafından doğrudan yerleştirilir.',
    closing:
      'Bu yaklaşım, raporun klinik açıdan güvenli bir minimum yapı korumasını ve dil modeli çıktısının yapısal denetim altında kalmasını hedefler.',
  },
  {
    title: 'Unity XR Görüntüleyici',
    body:
      'Akışın çıktısı Unity XR Viewer aracılığıyla VR/AR modlarında üç boyutlu olarak incelenebilir. Tümör maskesi, anatomik referans katmanı ve metrik etiketleri sahnede birlikte sunulur.',
    sub:
      'Bu bileşen ana karar akışının üstünde isteğe bağlı bir görselleştirme dalıdır; eğitim ortamlarında ve karmaşık vakaların hekimler arası tartışmasında kullanılmak üzere tasarlanmıştır.',
    closing:
      'Unity XR sahnesi, raporun yanında kanıt katmanı olarak işlev görür. Web tanıtım sitesinde gördüğünüz Three.js tabanlı atlas, masaüstü uygulamadaki XR görüntüleyicinin tarayıcı eşdeğeridir.',
  },
];

export default function TechnologyPage() {
  return (
    <>
      <section className="container-prose section">
        <SectionHeader
          eyebrow="Teknoloji"
          title="Görüntüden rapora yedi katmanlı akış ve paralel Q&A hattı"
          lead="CARVIS, her katmanı ayrıştırılabilir biçimde tasarlanmış bir karar destek prototipidir. Aşağıdaki yığın şeması klinik veri akışının soldan sağa hangi bileşenlerden geçtiğini özetler; tam sistem mimarisi ise bunun ardından, karar dalları ve Unity XR dahil olmak üzere ayrıntılandırılır."
        />

        <div className="grid md:grid-cols-2 gap-10 items-start">
          <LayerStack />
          <div className="text-[14px] text-muted leading-relaxed space-y-4">
            <p>
              Veri görüntü I/O katmanından girer ve segmentasyon, lokalizasyon, soru-cevap ve rapor üretimi
              katmanlarından geçerek klinisyen arayüzüne ulaşır.
            </p>
            <p>
              Her katman bağımsız çalışacak biçimde tanımlanmıştır. Bu yapı, bileşenlerin ayrı ayrı değerlendirilmesini
              ve değiştirilmesini kolaylaştırır.
            </p>
            <p>
              Dil katmanı tamamen devre dışı bırakıldığında dahi deterministik üretim (segmentasyon, atlas
              eşleme, sayısal metrikler) çalışmaya devam eder. Sistemin alt katmanları üst katmanların varlığına
              bağlı değildir.
            </p>
          </div>
        </div>
      </section>

      <section className="container-prose section border-t hairline">
        <SectionHeader
          index="02"
          eyebrow="Tam sistem akışı"
          title="Karar dalları, paylaşılan bağlam, XR çıktı"
          lead="Ana boru hattı ile paralel Q&A hattı, patient_context yapısı üzerinden birbirine bağlanır. Karar düğümleri (maske geçerlilik, atlas güveni, yüksek-risk soru) akışın hangi dala saplandığını belirler."
        />
        <FullSystemDiagram />
      </section>

      <section className="container-prose section border-t hairline">
        <SectionHeader
          index="03"
          eyebrow="Bileşen detayı"
          title="Yedi temel modülün her biri"
          lead="Her bileşenin girdisi, mantığı ve neyi karara bağladığı; her ifadenin neden öyle yazıldığı."
        />

        <div className="space-y-px bg-border border hairline">
          {segDetails.map((s, i) => (
            <div
              key={s.title}
              className="bg-bg p-6 md:p-10 grid md:grid-cols-12 gap-6 md:gap-10"
              data-reveal="fade"
              data-delay={i * 50}
            >
              <div className="md:col-span-4">
                <div className="font-mono text-[11px] text-accent tracking-[0.18em] mb-2">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <h3 className="h-sub text-balance">{s.title}</h3>
              </div>
              <div className="md:col-span-8 space-y-3 prose-body">
                <p>{s.body}</p>
                <p className="text-muted">{s.sub}</p>
                <p className="text-[13px] font-mono text-accent">{s.closing}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-prose section border-t hairline">
        <Quote cite="CARVIS · Karar dalları prensibi">
          Sistem, kötü maskenin üzerinden iç-tutarlı görünen yanıltıcı bir rapor üretmek yerine
          akışı erken sonlandırır. Atlas güveni düşükse dilini yumuşatır. Yüksek-risk bir soru
          için yanıt üretmeyi reddeder. Karar dalları, sistemin güvenliğinin kalbidir.
        </Quote>
      </section>
    </>
  );
}
