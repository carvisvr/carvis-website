'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/motion/useReducedMotion';

/**
 * Scroll-linked Meta Quest 3 reveal.
 *
 * Layout:
 *   - Outer section is ~360vh tall so there's room to scrub through phases.
 *   - Inside, a sticky wrapper centers the headset in the viewport.
 *   - As the user scrolls through the section, a single `progress` value
 *     (0 → 1) drives: scale, Y-translate, rotation and the opacity of three
 *     text panels.
 *
 * Phases (progress 0..1):
 *   0.00 – 0.25  headset rises from below, scale 0.7 → 1, rotateY 0 → 25deg
 *   0.25 – 0.55  panel A (specs) fades in on the left
 *   0.55 – 0.85  panel B (workflow) fades in on the right, rotateY → 0
 *   0.85 – 1.00  panel C (close) fades in; headset settles
 */
export function Quest3Scrollytell() {
  const sectionRef = useRef<HTMLElement>(null);
  const headsetRef = useRef<HTMLDivElement>(null);
  const panelARef = useRef<HTMLDivElement>(null);
  const panelBRef = useRef<HTMLDivElement>(null);
  const panelCRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      const section = sectionRef.current;
      const headset = headsetRef.current;
      if (!section || !headset) return;

      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      // Progress: 0 when the section's top hits the viewport top,
      // 1 when its bottom has scrolled past the viewport bottom.
      const total = rect.height - vh;
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const p = total > 0 ? scrolled / total : 0;

      // Headset: scale + rotate + subtle Y bob
      const scale = 0.7 + Math.min(p / 0.25, 1) * 0.45; // 0.7 → 1.15
      const settleScale = p > 0.85 ? 1.15 - (p - 0.85) * 0.6 : Math.min(scale, 1.15);
      // Image already has built-in 3/4 perspective, so we keep rotateY subtle
      // and let it drift back toward 0 at the end of the scroll.
      const rotY = Math.sin(p * Math.PI) * 14 - 6; // -6 → 8 → -6
      const rotZ = Math.sin(p * Math.PI * 2) * 1.6;
      const yBob = (1 - Math.min(p / 0.25, 1)) * 60; // rises from 60px below
      headset.style.transform = `translate3d(0, ${yBob}px, 0) scale(${settleScale}) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`;
      headset.style.opacity = String(Math.min(p / 0.1, 1));

      // Glow halo intensity
      if (glowRef.current) {
        glowRef.current.style.opacity = String(0.25 + Math.sin(p * Math.PI) * 0.55);
      }

      // Text panels: opacity windows
      const fadeWindow = (start: number, end: number) => {
        const enter = (p - start) / (0.12);
        const exit = (end - p) / (0.12);
        return Math.max(0, Math.min(1, Math.min(enter, exit, 1)));
      };
      const slideY = (op: number) => `translateY(${(1 - op) * 24}px)`;

      const a = fadeWindow(0.18, 0.5);
      const b = fadeWindow(0.46, 0.78);
      const c = fadeWindow(0.74, 1.02);

      if (panelARef.current) {
        panelARef.current.style.opacity = String(a);
        panelARef.current.style.transform = slideY(a);
      }
      if (panelBRef.current) {
        panelBRef.current.style.opacity = String(b);
        panelBRef.current.style.transform = slideY(b);
      }
      if (panelCRef.current) {
        panelCRef.current.style.opacity = String(c);
        panelCRef.current.style.transform = slideY(c);
      }
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative"
      style={{ height: '360vh' }}
      aria-label="Meta Quest 3 ile çevrimdışı VR incelemesi"
    >
      <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">
        {/* Halo behind headset */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="absolute"
          style={{
            width: '70vmin',
            height: '70vmin',
            borderRadius: '9999px',
            background:
              'radial-gradient(closest-side, rgb(var(--accent) / 0.35), rgb(var(--accent) / 0) 70%)',
            filter: 'blur(40px)',
            opacity: 0.25,
            transition: 'opacity 0.25s linear',
          }}
        />

        {/* Headset */}
        <div
          ref={headsetRef}
          className="relative"
          style={{
            width: 'min(72vmin, 760px)',
            opacity: 0,
            willChange: 'transform, opacity',
            transformStyle: 'preserve-3d',
            perspective: '1200px',
          }}
        >
          <Image
            src="/quest3.png"
            alt="Meta Quest 3 başlığı"
            width={1600}
            height={1000}
            priority
            sizes="(max-width: 768px) 72vw, 760px"
            style={{
              width: '100%',
              height: 'auto',
              filter: 'drop-shadow(0 30px 40px rgba(0,0,0,0.35))',
            }}
          />
        </div>

        {/* Text panels: absolutely positioned over sticky viewport */}
        <div
          ref={panelARef}
          className="absolute left-6 md:left-16 top-1/4 max-w-xs md:max-w-sm"
          style={{ opacity: 0, willChange: 'transform, opacity' }}
        >
          <div className="eyebrow mb-3">Donanım</div>
          <h3 className="h-sub mb-2">Meta Quest 3</h3>
          <p className="prose-body">
            CARVIS VR akışı, kablosuz çalışan tek başlı bir cihaz üzerinden incelenmek üzere
            optimize edilmiştir. Renderleme tamamen yerel; harici bir iş istasyonu gerekmez.
          </p>
        </div>

        <div
          ref={panelBRef}
          className="absolute right-6 md:right-16 top-1/4 max-w-xs md:max-w-sm text-right"
          style={{ opacity: 0, willChange: 'transform, opacity' }}
        >
          <div className="eyebrow mb-3 justify-end">Akış</div>
          <h3 className="h-sub mb-2">Tek vakada üç katman</h3>
          <p className="prose-body">
            Tümör maskesi, anatomik referans ve ölçüm etiketleri aynı sahnede bir arada sunulur.
            Başınızı çevirerek lezyonu kortikal yapılarla karşılaştırabilirsiniz.
          </p>
        </div>

        <div
          ref={panelCRef}
          className="absolute left-1/2 -translate-x-1/2 bottom-12 md:bottom-20 max-w-md text-center px-6"
          style={{ opacity: 0, willChange: 'transform, opacity' }}
        >
          <div className="eyebrow mb-3 no-mark justify-center">Eğitim · Hekimler arası tartışma</div>
          <p className="prose-body">
            Modül, klinik kararın yerine geçmek için değil; hekimin değerlendirme sürecini
            desteklemek, anatomik kavrayışı pekiştirmek ve hekimler arası tartışmaya zemin
            hazırlamak için tasarlanmıştır.
          </p>
        </div>
      </div>
    </section>
  );
}
