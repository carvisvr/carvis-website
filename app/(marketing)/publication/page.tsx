import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Makale',
  description: 'CARVIS projesine ait IEEE hakemli yayını.',
};

const authors = [
  { name: 'Muhammed Yusuf Özcan', email: 'm.yusufozcann@gmail.com' },
  { name: 'Alperen Berke Çetinkaya', email: 'cetinkayaalperenberkee@gmail.com' },
  { name: 'Sezer Ataş', email: 'sezeratas@gmail.com' },
];

export default function PublicationPage() {
  return (
    <section className="container-prose section">

      {/* Hero */}
      <div className="max-w-3xl mb-16">
        <div className="eyebrow mb-4">Akademik Yayın</div>
        <h1 className="h-section mb-6 text-balance">
          CARVIS: AI-Assisted Clinical Decision Support for Radiology
        </h1>
        <div className="flex flex-wrap items-center gap-4">
          <a
            href="https://ieeexplore.ieee.org/document/11418476/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-accent text-bg text-[14px] font-mono font-medium px-5 py-2.5 rounded-sm hover:opacity-90 transition-opacity"
          >
            IEEE Xplore&apos;da Aç ↗
          </a>
          <span className="text-[12px] font-mono text-muted">DOI · ieeexplore.ieee.org/document/11418476</span>
        </div>
      </div>

      {/* Meta strip */}
      <div className="grid sm:grid-cols-3 gap-px border hairline rounded-sm overflow-hidden mb-12 max-w-3xl">
        {[
          { label: 'Yayın yılı', value: '2025' },
          { label: 'Yayıncı', value: 'IEEE Xplore' },
          { label: 'Tür', value: 'Hakemli Makale' },
        ].map((item) => (
          <div key={item.label} className="bg-surface px-6 py-5">
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted mb-1">{item.label}</div>
            <div className="text-[15px] font-semibold">{item.value}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8 max-w-5xl">

        {/* Left — main content */}
        <div className="lg:col-span-2 space-y-8">

          {/* About */}
          <div className="card">
            <div className="eyebrow mb-4">Özet</div>
            <p className="text-[15px] leading-relaxed">
              Bu makale, klinik radyoloji için geliştirilmiş yapay zekâ tabanlı bir karar destek
              sistemi olan CARVIS&apos;in araştırma altyapısını sunmaktadır. Çalışma; beyin, karaciğer
              ve akciğer modüllerine ait derin öğrenme modellerini, anatomik atlas entegrasyonunu
              ve prototip değerlendirme sonuçlarını kapsamlı biçimde ele almaktadır.
            </p>
            <p className="text-[15px] leading-relaxed mt-4 text-muted">
              Sistem, radyoloji raporlarını desteklemek amacıyla bölge bazlı segmentasyon ve klinik
              karar heuristiklerini birleştirmekte; bağımsız bir tanı aracı olmaksızın klinisyenin
              iş akışına entegre olmayı hedeflemektedir.
            </p>
          </div>

          {/* Citation */}
          <div className="card">
            <div className="eyebrow mb-4">BibTeX Atıf</div>
            <pre className="text-[12px] font-mono text-muted bg-bg border hairline rounded-sm p-5 whitespace-pre-wrap leading-loose overflow-x-auto">
{`@article{carvis2025,
  title   = {CARVIS: AI-Assisted Clinical
             Decision Support for Radiology},
  author  = {Özcan, Muhammed Yusuf and
             Çetinkaya, Alperen Berke and
             Ataş, Sezer},
  journal = {IEEE Xplore},
  year    = {2025},
  url     = {https://ieeexplore.ieee.org/
             document/11418476/}
}`}
            </pre>
          </div>

        </div>

        {/* Right — sidebar */}
        <div className="space-y-6">

          {/* Authors */}
          <div className="card">
            <div className="eyebrow mb-4">Yazarlar</div>
            <ul className="space-y-4">
              {authors.map((a, i) => (
                <li key={a.email} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-[11px] font-mono text-accent font-semibold">{i + 1}</span>
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold leading-snug">{a.name}</div>
                    <a
                      href={`mailto:${a.email}`}
                      className="text-[11px] font-mono text-muted hover:text-accent transition-colors"
                    >
                      {a.email}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Links */}
          <div className="card">
            <div className="eyebrow mb-4">Bağlantılar</div>
            <div className="space-y-3">
              <a
                href="https://ieeexplore.ieee.org/document/11418476/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between group border hairline px-4 py-3 rounded-sm hover:border-accent/60 transition-colors"
              >
                <span className="text-[13px] font-mono">IEEE Xplore</span>
                <span className="text-accent text-[13px] group-hover:translate-x-0.5 transition-transform">↗</span>
              </a>
            </div>
          </div>

          {/* Keywords */}
          <div className="card">
            <div className="eyebrow mb-4">Anahtar Kelimeler</div>
            <div className="flex flex-wrap gap-2">
              {['Klinik Karar Destek', 'Derin Öğrenme', 'Radyoloji', 'Beyin', 'Karaciğer', 'Akciğer', 'Segmentasyon'].map((kw) => (
                <span key={kw} className="text-[11px] font-mono px-2.5 py-1 border hairline text-muted rounded-sm">
                  {kw}
                </span>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
