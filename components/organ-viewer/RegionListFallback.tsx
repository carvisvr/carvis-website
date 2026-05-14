'use client';

import { clsx } from 'clsx';
import type { RegionDef } from '@/lib/regions';

interface Props {
  regions: RegionDef[];
  selected: string | null;
  onSelect: (slug: string) => void;
  compact?: boolean;
}

export function RegionListFallback({ regions, selected, onSelect, compact }: Props) {
  return (
    <ul className={clsx('grid gap-1', compact ? 'grid-cols-2' : 'grid-cols-1')}>
      {regions.map((r) => (
        <li key={r.slug}>
          <button
            type="button"
            onClick={() => onSelect(r.slug)}
            className={clsx(
              'w-full text-left px-3 py-2 border hairline text-[13px] transition-colors',
              selected === r.slug
                ? 'border-accent text-accent bg-accent/5'
                : 'text-muted hover:text-fg hover:border-fg/40'
            )}
          >
            {r.name}
          </button>
        </li>
      ))}
    </ul>
  );
}
