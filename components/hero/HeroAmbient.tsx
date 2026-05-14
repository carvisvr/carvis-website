'use client';

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/motion/useReducedMotion';

/**
 * Continuously animated ambient backdrop for the hero. Renders a sparse,
 * professionally restrained particle field with thin connection lines that
 * suggest a neural / data-flow pattern. Intentionally subtle: low contrast,
 * slow drift, no flicker.
 */
export function HeroAmbient() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    type Particle = { x: number; y: number; vx: number; vy: number; r: number; phase: number };
    let particles: Particle[] = [];
    let w = 0;
    let h = 0;
    let rafId = 0;
    let accent = '15, 118, 110';

    function readAccent() {
      const v = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      if (v) accent = v.split(/\s+/).filter(Boolean).slice(0, 3).join(', ');
    }
    readAccent();
    const themeObserver = new MutationObserver(readAccent);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });

    function resize() {
      const rect = parent!.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas!.width = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);
      canvas!.style.width = w + 'px';
      canvas!.style.height = h + 'px';
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Density scales with area but capped — keeps perf solid on big screens
      const count = Math.max(28, Math.min(72, Math.floor((w * h) / 16000)));
      particles = new Array(count).fill(0).map(() => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        r: 0.8 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    function step(t: number) {
      ctx!.clearRect(0, 0, w, h);

      // Drift particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;
      }

      // Connection lines (sparse — only pairs under threshold)
      const linkDist = Math.min(140, Math.max(80, w / 10));
      const linkDist2 = linkDist * linkDist;
      ctx!.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < linkDist2) {
            const alpha = (1 - d2 / linkDist2) * 0.18;
            ctx!.strokeStyle = `rgba(${accent}, ${alpha})`;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.stroke();
          }
        }
      }

      // Particles themselves — gentle pulse via sin(phase)
      for (const p of particles) {
        const pulse = 0.55 + 0.45 * Math.sin(t * 0.0008 + p.phase);
        ctx!.fillStyle = `rgba(${accent}, ${0.22 + 0.35 * pulse})`;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.r * (0.85 + 0.35 * pulse), 0, Math.PI * 2);
        ctx!.fill();
      }

      rafId = requestAnimationFrame(step);
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    rafId = requestAnimationFrame(step);

    let running = true;
    const onVis = () => {
      if (document.hidden && running) {
        cancelAnimationFrame(rafId);
        running = false;
      } else if (!document.hidden && !running) {
        running = true;
        rafId = requestAnimationFrame(step);
      }
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVis);
      ro.disconnect();
      themeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
      style={{ opacity: 0.5 }}
    />
  );
}
