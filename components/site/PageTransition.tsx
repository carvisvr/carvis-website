'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { pageEnter } from '@/lib/motion/timelines';
import { observeReveals } from '@/lib/motion/scroll';

export function PageTransition({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    pageEnter(ref.current);
    const dispose = observeReveals(ref.current ?? document);
    return () => dispose?.();
  }, [pathname]);

  return (
    <div ref={ref} style={{ opacity: 0 }}>
      {children}
    </div>
  );
}
