'use client';

import { useEffect, useRef } from 'react';
import { LinkButton } from '@/components/ui/Button';
import { HeroAmbient } from './HeroAmbient';
import anime from 'animejs';
import { ease, duration } from '@/lib/motion/easings';
import { prefersReducedMotion } from '@/lib/motion/useReducedMotion';

export function Hero() {
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const start = () => {
    if (started.current || !root.current) return;
    started.current = true;
    const r = root.current;
    if (prefersReducedMotion()) {
      r.querySelectorAll<HTMLElement>('[data-anim]').forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    const title = r.querySelector('[data-anim="title"]');
    const sub = r.querySelectorAll('[data-anim="sub"]');
    const ctas = r.querySelectorAll('[data-anim="cta"]');
    const note = r.querySelector('[data-anim="note"]');

    const tl = anime.timeline({ easing: ease.out });
    if (title) {
      tl.add({ targets: title, opacity: [0, 1], translateY: [12, 0], duration: duration.slow }, 0);
    }
    if (sub.length) {
      tl.add({ targets: sub, opacity: [0, 1], translateY: [10, 0], duration: duration.base, delay: anime.stagger(80) }, 200);
    }
    if (ctas.length) {
      tl.add(
        {
          targets: ctas,
          opacity: [0, 1],
          translateY: [6, 0],
          duration: duration.base,
          delay: anime.stagger(80),
        },
        420
      );
    }
    if (note) {
      tl.add({ targets: note, opacity: [0, 1], duration: 300 }, 680);
    }
  };

  useEffect(() => {
    const t = window.setTimeout(start, 400);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <section ref={root} className="relative border-b hairline overflow-hidden">
      <HeroAmbient />
      <div className="relative container-prose py-20 md:py-32 lg:py-36 flex flex-col items-start max-w-3xl">
        <div className="eyebrow mb-5" data-anim="sub" style={{ opacity: 0 }}>
          Klinik radyoloji için karar destek
        </div>
        <h1 className="h-hero text-balance" data-anim="title" style={{ opacity: 0 }}>
          Üç organ alanında entegre bir yapay zekâ karar destek platformu
        </h1>
        <p className="lead mt-6 max-w-2xl" data-anim="sub" style={{ opacity: 0 }}>
          CARVIS; beyin, karaciğer ve akciğer için otomatik segmentasyonu, üç boyutlu anatomik incelemeyi
          ve yapılandırılmış rapor üretimini çevrimdışı bir iş istasyonu uygulamasında birleştirir.
        </p>

        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-mono text-muted uppercase tracking-[0.14em]" data-anim="sub" style={{ opacity: 0 }}>
          <span className="flex items-center gap-2"><span className="dot-marker" />nnU-Net inference</span>
          <span className="flex items-center gap-2"><span className="dot-marker" />Harvard-Oxford</span>
          <span className="flex items-center gap-2"><span className="dot-marker" />Qwen2.5-7B</span>
          <span className="flex items-center gap-2"><span className="dot-marker" />Electron · Yerel</span>
        </div>

        <div className="flex flex-wrap gap-3 mt-8">
          <span data-anim="cta" style={{ opacity: 0, display: 'inline-block' }}>
            <LinkButton href="/platform" variant="primary">Platformu inceleyin</LinkButton>
          </span>
          <span data-anim="cta" style={{ opacity: 0, display: 'inline-block' }}>
            <LinkButton href="/brain" variant="ghost">Beyin atlasını açın</LinkButton>
          </span>
        </div>

        <div className="mt-12 text-[12px] text-muted font-mono" data-anim="note" style={{ opacity: 0 }}>
          Araştırma ve eğitim amaçlı prototip. Tanı aracı değildir.
        </div>
      </div>
    </section>
  );
}
