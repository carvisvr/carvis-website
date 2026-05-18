import Image from 'next/image';
import Link from 'next/link';

const previews = [
  {
    src: '/screenshots/brain-slices.png',
    label: '2D Dilim Görüntüleyici',
    sub: 'NCR · ED · ET overlay',
    href: '/viewer',
    external: false,
  },
  {
    src: '/screenshots/brain-mesh.png',
    label: '3B Mesh Modu',
    sub: 'PBR + Glow shader',
    href: '/viewer',
    external: false,
  },
  {
    src: '/screenshots/brain-volume.png',
    label: 'Volume Render',
    sub: 'Transfer fonksiyon',
    href: '/viewer',
    external: false,
  },
  {
    src: '/screenshots/report-preview.png',
    label: 'Klinik Q&A · Örnek Rapor',
    sub: 'Qwen2.5-7B · Yerel',
    href: '/CARVIS_BraTS20_Report.pdf',
    external: true,
  },
];

export function AppPreviewStrip() {
  return (
    <div className="border-b hairline bg-[rgb(var(--canvas-bg))] overflow-hidden">
      <div className="container-prose py-6">
        {/* Header row */}
        <div className="flex items-center gap-2 mb-4">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
            Platform görünümü
          </span>
          <span className="flex-1 h-px bg-border" />
          <Link
            href="/viewer"
            className="font-mono text-[10px] uppercase tracking-widest text-accent hover:opacity-70 transition-opacity"
          >
            3B Görüntüleyici →
          </Link>
        </div>

        {/* Cards */}
        <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
          {previews.map((p) => {
            const inner = (
              <>
                {/* Window chrome */}
                <div className="bg-[#0A0E18] flex items-center gap-1.5 px-3 py-2">
                  <span className="w-2 h-2 rounded-full bg-red-500/60" />
                  <span className="w-2 h-2 rounded-full bg-yellow-400/60" />
                  <span className="w-2 h-2 rounded-full bg-green-500/60" />
                  <span className="ml-2 font-mono text-[9px] text-white/30 truncate">{p.sub}</span>
                </div>
                {/* Screenshot */}
                <div className="relative w-full aspect-[16/9] bg-[#0A0E18]">
                  <Image
                    src={p.src}
                    alt={p.label}
                    fill
                    className="object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
                    sizes="300px"
                  />
                  {/* PDF badge */}
                  {p.external && (
                    <div className="absolute bottom-2 right-2">
                      <span className="bg-accent/90 text-bg font-mono text-[9px] px-2 py-1 rounded">
                        PDF Aç ↗
                      </span>
                    </div>
                  )}
                </div>
                {/* Label */}
                <div className="bg-[#0A0E18] px-3 py-2 border-t border-white/10">
                  <span className="font-mono text-[11px] text-white/60 group-hover:text-accent transition-colors">
                    {p.label}
                  </span>
                </div>
              </>
            );

            return p.external ? (
              <a
                key={p.src}
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-none group w-[260px] sm:w-[300px] rounded-lg overflow-hidden border hairline hover:border-accent transition-colors shadow-sm"
              >
                {inner}
              </a>
            ) : (
              <Link
                key={p.src}
                href={p.href}
                className="flex-none group w-[260px] sm:w-[300px] rounded-lg overflow-hidden border hairline hover:border-accent transition-colors shadow-sm"
              >
                {inner}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
