'use client';

import type { RegionContent } from '@/lib/content';

export function RegionInfoPanel({
  content,
  fallbackName,
}: {
  content: RegionContent | null;
  fallbackName?: string;
}) {
  if (!content) {
    return (
      <div className="card">
        <div className="eyebrow mb-2">Bölge seçin</div>
        <p className="text-[14px] text-muted leading-relaxed">
          {fallbackName ?? 'Soldaki 3B görüntü üzerinde bir bölgeye tıklayın veya alttaki listeden seçin.'}
        </p>
      </div>
    );
  }

  return (
    <article className="card">
      <div className="eyebrow mb-1">Anatomik bölge</div>
      <h3 className="text-[22px] font-semibold mb-1 tracking-tight2">{content.name}</h3>
      <div className="text-[12px] font-mono text-muted mb-4">{content.latin}</div>

      <section className="mb-5">
        <div className="eyebrow mb-1">Konum</div>
        <p className="text-[14px] leading-relaxed">{content.location}</p>
      </section>

      <section className="mb-5">
        <div className="eyebrow mb-1">Temel işlev</div>
        <ul className="space-y-1.5 text-[14px] leading-relaxed">
          {content.function.map((line, i) => (
            <li key={i} className="pl-4 relative">
              <span className="absolute left-0 top-[10px] w-2 h-px bg-fg/40" />
              {line}
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-5">
        <div className="eyebrow mb-1">CARVIS bu bölgede</div>
        <p className="text-[14px] leading-relaxed">{content.carvis}</p>
      </section>

      <section className="mb-5">
        <div className="eyebrow mb-1">İlgili patolojiler</div>
        <ul className="space-y-1.5 text-[14px] leading-relaxed">
          {content.pathologies.map((p, i) => (
            <li key={i} className="pl-4 relative">
              <span className="absolute left-0 top-[10px] w-2 h-px bg-fg/40" />
              {p}
            </li>
          ))}
        </ul>
      </section>

      <section className="pt-3 border-t hairline">
        <div className="eyebrow mb-1">Referans</div>
        <p className="text-[12px] text-muted font-mono">{content.reference}</p>
      </section>
    </article>
  );
}
