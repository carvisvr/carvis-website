import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ekip',
  description: 'CARVIS prototipini geliştiren ekip.',
};

const members: { name: string; role: string; email: string }[] = [
  {
    name: 'Muhammed Yusuf Özcan',
    role: 'Geliştirici',
    email: 'm.yusufozcann@gmail.com',
  },
  {
    name: 'Alperen Berke Çetinkaya',
    role: 'Geliştirici',
    email: 'cetinkayaalperenberkee@gmail.com',
  },
  {
    name: 'Sezer Ataş',
    role: 'Geliştirici',
    email: 'sezeratas@gmail.com',
  },
];

export default function TeamPage() {
  return (
    <section className="container-prose section">
      <div className="max-w-3xl mb-12">
        <div className="eyebrow mb-3">Ekip</div>
        <h1 className="h-section mb-3">CARVIS'i geliştirenler</h1>
        <p className="lead">
          CARVIS, klinik radyolojiye yönelik karar destek yöntemleri üzerine çalışan bir araştırma ekibi
          tarafından geliştirilmektedir.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((m) => (
          <div key={m.email} className="card">
            <div className="text-[15px] font-semibold mb-1">{m.name}</div>
            <div className="text-[11px] font-mono text-muted mb-2">{m.role}</div>
            <a
              href={`mailto:${m.email}`}
              className="text-[12px] font-mono text-accent hover:underline"
            >
              {m.email}
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
