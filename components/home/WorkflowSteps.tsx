interface Step {
  num: string;
  title: string;
  body: string;
  meta?: string;
}

const steps: Step[] = [
  {
    num: '01',
    title: 'Hacim yükleme',
    body:
      'Hasta hacmi NIfTI veya DICOM olarak iş istasyonuna alınır; veri yerel diskten okunur. Bağlam yükleme adımı patient_context yapısını oluşturur.',
    meta: 'NIfTI · DICOM',
  },
  {
    num: '02',
    title: 'Segmentasyon',
    body:
      'Önceden eğitilmiş nnU-Net modelleri inference modunda çalıştırılır: ön-işleme, patch sliding-window, son-işleme (CC merge, belirsizlik).',
    meta: 'nnU-Net · 3D fullres',
  },
  {
    num: '03',
    title: 'Maske doğrulama',
    body:
      'Maske kalite kontrolden geçer. Geçerli değilse akış erken sonlandırılır (reject). Kötü maske üzerinden iç-tutarlı ama yanıltıcı bir rapor üretilmez.',
    meta: 'Reject path',
  },
  {
    num: '04',
    title: 'Lokalizasyon + metrik',
    body:
      'Lezyon merkezleri Harvard-Oxford / Couinaud / lob etiketlerine eşlenir; hacim ve çap hesaplanır. Düşük güven varsa rapor dili otomatik yumuşatılır.',
    meta: 'Atlas · Metrik',
  },
  {
    num: '05',
    title: 'Hibrit rapor',
    body:
      'Deterministik şablon sayısal bulguları yerleştirir; Qwen2.5-7B-Instruct yalnızca Clinical Context, Findings ve Impression bölümlerinin metnini üretir.',
    meta: 'Qwen · llama.cpp',
  },
  {
    num: '06',
    title: 'XR çıktı',
    body:
      'Rapor + segmentasyon Unity XR Viewer aracılığıyla VR/AR modunda incelenebilir. Eğitim ve hekimler arası tartışma için isteğe bağlı çıktı.',
    meta: 'Unity · VR/AR',
  },
];

export function WorkflowSteps() {
  return (
    <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-px bg-border border hairline">
      {steps.map((s, i) => (
        <div
          key={s.num}
          className="bg-bg p-5 md:p-6 flex flex-col gap-3 relative group hover:bg-surface transition-colors"
          data-reveal="fade"
          data-delay={i * 70}
        >
          <span className="font-mono text-[11px] text-accent tracking-[0.18em]">{s.num}</span>
          <h4 className="text-[15px] font-semibold tracking-tight2">{s.title}</h4>
          <p className="text-[12.5px] text-muted leading-relaxed">{s.body}</p>
          {s.meta && (
            <div className="mt-auto pt-3 text-[10px] font-mono text-muted uppercase tracking-[0.14em]">
              {s.meta}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
