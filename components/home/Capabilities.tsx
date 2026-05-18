import { FeatureCard } from '@/components/ui/FeatureCard';

const items = [
  {
    title: 'Çevrimdışı çalışma',
    body:
      'Tüm bileşenler (segmentasyon, atlas eşleme, dil modeli) klinik iş istasyonunda yerel olarak yürütülür. Bulut bağlantısı veya dış API çağrısı gerekmez.',
    meta: 'Electron · Yerel',
  },
  {
    title: 'Bağlam-kilitli yanıtlama',
    body:
      'Klasik açık-uçlu RAG yerine vakaya özel yapılandırılmış bağlam tanımı (case descriptor) kullanılır. Dil modeli bu bağlamın dışına çıkamaz.',
    meta: 'Qwen2.5 · llama.cpp',
  },
  {
    title: 'Hibrit deterministik üretim',
    body:
      'Rapor iskeleti, sayısal bulgular ve güvenlik açısından kritik ifadeler deterministik kalır. Dil modeli yalnızca anlatım akışını üretir.',
    meta: '6 sabit bölüm',
  },
  {
    title: 'Anatomik referans katmanı',
    body:
      'Beyin için Harvard-Oxford, karaciğer için Couinaud, akciğer için lob bazlı haritalama. Tüm lokalizasyonlar güven düzeyiyle birlikte raporlanır.',
    meta: 'Atlas · MNI152',
  },
  {
    title: 'Sayısal bulgu çıkarımı',
    body:
      'Lezyon çapı, hacim, anatomik dağılım ve kompozisyon (türetilmiş alt-bölge oranları) segmentasyon maskelerinden otomatik hesaplanır.',
    meta: 'Volüm · Çap · HD',
  },
  {
    title: 'Denetlenebilir kanıt zinciri',
    body:
      'Her ifade için kaynak (atlas etiketi, kesit aralığı, ölçüm) raporda izlenebilir. Klinisyen, sistemin neye dayanarak konuştuğunu görür.',
    meta: 'Kanıt indeksi',
  },
];

export function Capabilities() {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((it, i) => (
        <div key={it.title} data-reveal="fade" data-delay={i * 60}>
          <FeatureCard
            index={String(i + 1).padStart(2, '0')}
            title={it.title}
            body={<p>{it.body}</p>}
            meta={<><span>{it.meta}</span><span /></>}
          />
        </div>
      ))}
    </div>
  );
}
