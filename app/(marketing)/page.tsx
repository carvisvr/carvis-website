import { Hero } from '@/components/hero/Hero';
import { OrganCards } from '@/components/home/OrganCards';
import { Capabilities } from '@/components/home/Capabilities';
import { WorkflowSteps } from '@/components/home/WorkflowSteps';
import { ArchitectureDiagram } from '@/components/diagrams/ArchitectureDiagram';
import { AppScreenshots } from '@/components/home/AppScreenshots';
import { AppPreviewStrip } from '@/components/home/AppPreviewStrip';
import { LinkButton } from '@/components/ui/Button';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatCallout } from '@/components/ui/StatCallout';
import { Quote } from '@/components/ui/Quote';

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* APP PREVIEW STRIP */}
      <AppPreviewStrip />

      {/* PROBLEM / SOLUTION */}
      <section className="section border-b hairline">
        <div className="container-prose">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionHeader
                index="01"
                eyebrow="Çıkış noktası"
                title="Radyolojik karar süreci, görselleştirme ile rapor arasında dağılır"
              />
            </div>
            <div className="lg:col-span-7 prose-body" data-reveal="fade">
              <p>
                Klinik radyolojide karar verme süreci üç ayrı düzlemde sürer: ham hacim verisinin
                inspeksiyonu, anatomik referans ile mukayese ve bulgunun yapılandırılmış bir rapora
                aktarılması. Pratikte bu üç düzlem genellikle ayrı yazılımlarda — viewer'da kesit,
                el ile ölçüm aracında çap, ayrı bir editörde rapor metni — birbirinden kopuk olarak
                ele alınır.
              </p>
              <p>
                CARVIS, üç düzlemi tek bir çevrimdışı iş istasyonu uygulamasında birleştirir. Otomatik
                segmentasyon sayısal bulguları üretir; atlas eşleme anatomik konumu sağlar; bağlam-kilitli
                bir dil modeli sayısal bulgu setini denetlenebilir bir anlatıma dönüştürür. Akışın çıktısı
                radyolog onayı için hazır bir rapor taslağıdır.
              </p>
              <p>
                Sistem bir tanı motoru değildir. Önerdiği şey yeni bir tanı yöntemi değil; klinisyenin
                halihazırda kullandığı kararı destekleyen unsurları — segmentasyon, lokalizasyon, ölçüm
                ve dil — denetlenebilir, çevrimdışı ve uçtan uca tek bir akış içinde toplamaktır.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HERO STATS */}
      <section className="section border-b hairline">
        <div className="container-prose">
          <SectionHeader
            index="02"
            eyebrow="Kapsam"
            title="Üç organ alanı, ortak bir akış"
            lead="Her organ alanı için ayrı bir segmentasyon modeli, ayrı bir anatomik referans şeması ve organ-spesifik bir rapor şablonu tanımlıdır. Klinisyen tek bir uygulama içinde üç farklı vaka tipini sırayla inceler."
          />

          <StatCallout
            stats={[
              { value: '3', label: 'Organ alanı', detail: 'Beyin · Karaciğer · Akciğer' },
              { value: '23', label: 'Anatomik referans', detail: '10 + 8 + 5 bölge / segment / lob' },
              { value: '3', label: 'Karar dalı', detail: 'Reject · Hedge · Guardrail' },
              { value: '0', label: 'Bulut bağlantısı', detail: 'Tamamen yerel inference' },
            ]}
          />

          <div className="mt-16">
            <OrganCards />
          </div>
        </div>
      </section>

      {/* APP IN ACTION — Screenshot showcase */}
      <section className="section border-b hairline">
        <div className="container-prose">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 mb-12">
            <div className="lg:col-span-4">
              <SectionHeader
                index="03"
                eyebrow="Uygulama"
                title="Platformu çalışırken görün"
                lead="Dilim görüntüleyici, klinik Q&A motoru, 3D mesh ve hacim render — dört mod, tek çevrimdışı uygulama."
              />
              <LinkButton href="/viewer" variant="ghost">
                3D görüntüleyiciyi inceleyin
              </LinkButton>
            </div>
            <div className="lg:col-span-8">
              <AppScreenshots />
            </div>
          </div>
        </div>
      </section>

      {/* WORKFLOW */}
      <section className="section border-b hairline">
        <div className="container-prose">
          <SectionHeader
            index="04"
            eyebrow="Akış"
            title="Görüntüden raporlanmış vakaya beş katman"
            lead="Veri uçtan uca tek bir uygulama içinde işlenir; her katmanın çıktısı bir sonraki katmanın yapılandırılmış girdisidir."
          />
          <WorkflowSteps />
        </div>
      </section>

      {/* QUOTE */}
      <section className="section border-b hairline">
        <div className="container-prose">
          <Quote cite="CARVIS metodolojisi · 2026">
            Dil modeli sayıları üretmez. Sayıları üretenler segmentasyon ve atlas
            katmanlarıdır; dil katmanının görevi bu sayıları radyologun okuduğu cümleye
            denetlenebilir biçimde aktarmaktır.
          </Quote>
        </div>
      </section>

      {/* ARCHITECTURE */}
      <section className="section border-b hairline">
        <div className="container-prose">
          <div className="grid lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <SectionHeader
                index="05"
                eyebrow="Mimari"
                title="Dört katman, tek veri akışı"
                lead="Segmentasyon, lokalizasyon, klinik soru-cevap ve raporlama bileşenleri birbirine veri akışıyla bağlanır. Dil katmanı, deterministik çıktıların üstünde sınırlı bir rol üstlenir."
              />
              <LinkButton href="/technology" variant="ghost">
                Teknik detay
              </LinkButton>
            </div>
            <div className="lg:col-span-8" data-reveal="fade">
              <ArchitectureDiagram />
            </div>
          </div>
        </div>
      </section>

      {/* CAPABILITIES */}
      <section className="section border-b hairline">
        <div className="container-prose">
          <SectionHeader
            index="06"
            eyebrow="Yetenekler"
            title="Pratikte ne yapar"
            lead="CARVIS'in klinik karar destek akışına eklediği ölçülebilir bileşenler."
          />
          <Capabilities />
        </div>
      </section>

      {/* OFFLINE / VALIDATION */}
      <section className="section border-b hairline">
        <div className="container-prose grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6" data-reveal="fade">
            <div className="eyebrow mb-4">Çevrimdışı ve yerel</div>
            <h2 className="h-section mb-5 text-balance">
              Hasta verisi klinik istasyondan çıkmaz
            </h2>
            <div className="prose-body">
              <p>
                CARVIS bir Electron tabanlı masaüstü uygulaması olarak dağıtılır. Segmentasyon, atlas
                eşleme ve dil modeli çıkarımının tamamı yerel donanımda yürütülür. Veri akışında bulut
                bileşeni yoktur; ağ kesintisi sırasında bile değerlendirme akışı kesilmez.
              </p>
              <p>
                Bu yerel mimari iki amaca hizmet eder. Birincisi, hasta verisi kurum sınırları içinde
                kalır; çapraz-bulut veri sözleşmeleri gerekmez. İkincisi, dil modeli dahil her bileşen
                tek bir versiyon altında dondurulabilir; aynı vaka üzerinde tekrarlanabilir sonuçlar üretmek
                mümkündür.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6" data-reveal="fade">
            <div className="eyebrow mb-4">Değerlendirme yaklaşımı</div>
            <h2 className="h-section mb-5 text-balance">
              Açık veri kümeleri üzerinde, çoklu metrik
            </h2>
            <div className="prose-body">
              <p>
                Beyin modülü BraTS 2020 doğrulama kümesi üzerinde değerlendirildi; akciğer için Medical
                Segmentation Decathlon Task06 (MSD Lung) veri kümesi kullanıldı.
              </p>
              <p>
                Değerlendirme yalnızca segmentasyon kalitesini değil, sistemin iç tutarlılığını da
                ölçer: bölüm bütünlüğü, kanıt örtüşmesi, desteklenmemiş ifade oranı, çelişki tespiti,
                okunabilirlik ve sözcüksel çeşitlilik. Sayısal sonuçlar metodoloji yayını ile birlikte
                paylaşılmaktadır.
              </p>
              <div className="mt-6">
                <LinkButton href="/results" variant="ghost">
                  Sonuçlar ve metodoloji
                </LinkButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLOSING / DISCLAIMER */}
      <section className="section">
        <div className="container-prose">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7" data-reveal="fade">
              <div className="eyebrow mb-4">Sınırlılık</div>
              <h2 className="h-section mb-5 text-balance">
                Araştırma ve eğitim amaçlı bir karar destek prototipidir
              </h2>
              <p className="prose-body">
                CARVIS bağımsız bir tanı aracı değildir. Üretilen segmentasyonlar, lokalizasyonlar ve
                metinler uzman radyolog ya da klinisyen tarafından doğrulanmadan klinik bir karara
                dönüştürülemez. Histopatolojik veya moleküler tanı (örn. IDH/MGMT durumu) sistem
                kapsamına girmez; bu kararlar doku tanısı gerektirir.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-col gap-3" data-reveal="fade">
              <LinkButton href="/platform" variant="primary">
                Platformu inceleyin
              </LinkButton>
              <LinkButton href="/brain" variant="ghost">
                Beyin atlasını açın
              </LinkButton>
              <LinkButton href="/contact" variant="ghost">
                İş birliği için iletişime geçin
              </LinkButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
