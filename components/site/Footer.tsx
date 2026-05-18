import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t hairline mt-24">
      <div className="container-prose py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-[13px]">
        <div className="md:col-span-2">
          <div className="font-mono mb-3">CARVIS</div>
          <p className="text-muted max-w-prose2">
            Klinik radyoloji için entegre bir yapay zekâ karar destek prototipidir. Araştırma ve eğitim amaçlıdır;
            bağımsız bir tanı aracı değildir.
          </p>
        </div>

        <div>
          <div className="eyebrow mb-3">Platform</div>
          <ul className="space-y-2 text-muted">
            <li><Link className="hover:text-fg" href="/platform">Genel bakış</Link></li>
            <li><Link className="hover:text-fg" href="/brain">Beyin</Link></li>
            <li><Link className="hover:text-fg" href="/liver">Karaciğer</Link></li>
            <li><Link className="hover:text-fg" href="/lung">Akciğer</Link></li>
            <li><Link className="hover:text-fg" href="/viewer">3B Görüntüleyici</Link></li>
            <li><Link className="hover:text-fg" href="/immersive-vr">Sanal Gerçeklik Ortamı</Link></li>
          </ul>
        </div>

        <div>
          <div className="eyebrow mb-3">Diğer</div>
          <ul className="space-y-2 text-muted">
            <li><Link className="hover:text-fg" href="/technology">Teknoloji</Link></li>
            <li><Link className="hover:text-fg" href="/results">Sonuçlar</Link></li>
            <li><Link className="hover:text-fg" href="/publication">Makale</Link></li>
            <li><Link className="hover:text-fg" href="/team">Ekip</Link></li>
            <li><Link className="hover:text-fg" href="/contact">İletişim</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t hairline">
        <div className="container-prose py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 text-[12px] text-muted">
          <div>© {new Date().getFullYear()} CARVIS. Tüm hakları saklıdır.</div>
        </div>
      </div>
    </footer>
  );
}
