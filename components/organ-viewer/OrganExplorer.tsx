'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type RegionDef, regionsFor } from '@/lib/regions';
import { loadRegion, type Organ, type RegionContent } from '@/lib/content';
import { RegionInfoPanel } from '@/components/region-info-panel/RegionInfoPanel';
import { RegionListFallback } from './RegionListFallback';
import { ViewerControls } from './ViewerControls';

const OrganViewer = dynamic(() => import('./OrganViewer').then((m) => m.OrganViewer), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center text-[12px] text-muted font-mono">
      3B görüntü hazırlanıyor…
    </div>
  ),
});

export function OrganExplorer({ organ }: { organ: Organ }) {
  const regions = regionsFor(organ);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [content, setContent] = useState<RegionContent | null>(null);
  const [supportsWebGL, setSupportsWebGL] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      setSupportsWebGL(!!gl);
    } catch {
      setSupportsWebGL(false);
    }
  }, []);

  useEffect(() => {
    if (!selected) {
      setContent(null);
      return;
    }
    let cancelled = false;
    loadRegion(organ, selected).then((c) => {
      if (!cancelled) setContent(c);
    });
    return () => {
      cancelled = true;
    };
  }, [organ, selected]);

  const [resetToken, setResetToken] = useState(0);
  const onSelect = useCallback((slug: string) => setSelected(slug), []);
  const onReset = useCallback(() => {
    setSelected(null);
    setHovered(null);
    setResetToken((n) => n + 1);
  }, []);

  // Global key handler: only active while the viewer is in viewport, so
  // arrow keys still scroll the page normally when the user is elsewhere.
  const viewerWrapRef = (useRef<HTMLDivElement>(null!));

  useEffect(() => {
    const wrap = viewerWrapRef.current;
    if (!wrap) return;
    let inView = false;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          inView = e.isIntersecting;
        });
      },
      { threshold: 0.4 }
    );
    io.observe(wrap);

    const handler = (e: KeyboardEvent) => {
      if (!inView) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (!regions.length) return;
      const idx = regions.findIndex((r) => r.slug === selected);
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = regions[(idx + 1 + regions.length) % regions.length];
        setSelected(next.slug);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const next = regions[(idx - 1 + regions.length) % regions.length];
        setSelected(next.slug);
      } else if (e.key === 'Escape') {
        onReset();
      }
    };
    window.addEventListener('keydown', handler);
    return () => {
      io.disconnect();
      window.removeEventListener('keydown', handler);
    };
  }, [regions, selected, onReset]);

  const activeRegion: RegionDef | undefined =
    regions.find((r) => r.slug === (hovered ?? selected)) ?? regions.find((r) => r.slug === selected);

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <div
        ref={viewerWrapRef}
        onMouseLeave={() => setHovered(null)}
        className="lg:col-span-8 relative h-[440px] sm:h-[560px] md:h-[680px] lg:h-[min(780px,calc(100vh-160px))] border hairline rounded-sm overflow-hidden bg-surface"
      >
        {supportsWebGL === false ? (
          <div className="p-6 h-full">
            <div className="eyebrow mb-4">3B görünüm kullanılamıyor</div>
            <p className="text-[14px] text-muted mb-4">
              Tarayıcınız WebGL desteklemediği için bölgeler aşağıdaki listeden seçilebilir.
            </p>
            <RegionListFallback regions={regions} selected={selected} onSelect={onSelect} />
          </div>
        ) : (
          <>
            <div className="absolute top-3 left-3 z-10 text-[11px] font-mono text-muted bg-surface/85 backdrop-blur px-2 py-1 border hairline">
              {activeRegion ? activeRegion.name : 'Bir bölgeye tıklayın'}
            </div>
            <ViewerControls onReset={onReset} />
            <OrganViewer
              organ={organ}
              selected={selected}
              hovered={hovered}
              onHover={setHovered}
              onSelect={onSelect}
              onReset={onReset}
              resetToken={resetToken}
            />
          </>
        )}
      </div>

      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-20">
          <RegionInfoPanel content={content} fallbackName={activeRegion?.name} />
        </div>
      </div>

      <div className="lg:col-span-8">
        <div className="eyebrow mb-2">Tüm bölgeler</div>
        <RegionListFallback regions={regions} selected={selected} onSelect={onSelect} compact />
      </div>
    </div>
  );
}
