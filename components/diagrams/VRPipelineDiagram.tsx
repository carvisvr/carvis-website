'use client';

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/motion/useReducedMotion';

/**
 * VR module pipeline: CARVIS masaüstü çıktısı → Unity sahne → APK build → ADB
 * aktarımı → Quest 3 çalıştırma. Same visual language as ArchitectureDiagram
 * (flow-dot animated edges, surface/fg/muted color tokens).
 */
export function VRPipelineDiagram() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const svg = svgRef.current;
    if (!svg) return;

    const dots = svg.querySelectorAll<SVGCircleElement>('[data-flow-dot]');
    let raf = 0;
    let start = performance.now();

    function tick(now: number) {
      const t = (now - start) / 1000;
      dots.forEach((d, i) => {
        const path = d.previousElementSibling as SVGLineElement | null;
        if (!path || !(path instanceof SVGLineElement)) return;
        const x1 = parseFloat(path.getAttribute('x1') || '0');
        const y1 = parseFloat(path.getAttribute('y1') || '0');
        const x2 = parseFloat(path.getAttribute('x2') || '0');
        const y2 = parseFloat(path.getAttribute('y2') || '0');
        const phase = (t * 0.35 + i * 0.27) % 1;
        const x = x1 + (x2 - x1) * phase;
        const y = y1 + (y2 - y1) * phase;
        d.setAttribute('cx', String(x));
        d.setAttribute('cy', String(y));
        const alpha = phase < 0.1 ? phase / 0.1 : phase > 0.9 ? (1 - phase) / 0.1 : 1;
        d.setAttribute('opacity', String(alpha));
      });
      raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);
    let running = true;
    const onVis = () => {
      if (document.hidden && running) {
        cancelAnimationFrame(raf);
        running = false;
      } else if (!document.hidden && !running) {
        start = performance.now();
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1100 220"
      className="w-full h-auto"
      role="img"
      aria-label="VR modülü pipeline: CARVIS çıktısı, Unity sahne kurgusu, APK build, cihaza aktarım, Quest 3 üzerinde inceleme"
    >
      <defs>
        <style>{`
          .node  { fill: rgb(var(--surface)); stroke: rgb(var(--fg)); stroke-width: 1; }
          .label { font: 12px var(--font-mono); fill: rgb(var(--fg)); }
          .sub   { font: 10px var(--font-sans); fill: rgb(var(--muted)); }
          .step  { font: 700 10px var(--font-mono); letter-spacing: 0.16em; fill: rgb(var(--accent)); }
          .edge  { stroke: rgb(var(--fg)); stroke-width: 1; fill: none; opacity: 0.7; }
          .flow  { fill: rgb(var(--accent)); }
        `}</style>
      </defs>

      {/* 01 — Veri hazırlığı */}
      <g>
        <text className="step" x="120" y="65" textAnchor="middle">01</text>
        <rect className="node" x="30" y="80" width="180" height="100" rx="2" />
        <text className="label" x="120" y="115" textAnchor="middle">Veri hazırlığı</text>
        <text className="sub" x="120" y="138" textAnchor="middle">DICOM → NIFTI</text>
        <text className="sub" x="120" y="154" textAnchor="middle">.nii / .nii.gz</text>
      </g>

      <line className="edge" x1="210" y1="130" x2="240" y2="130" />
      <circle data-flow-dot className="flow" r="3" cx="0" cy="0" />

      {/* 02 — Unity build */}
      <g>
        <text className="step" x="330" y="65" textAnchor="middle">02</text>
        <rect className="node" x="240" y="80" width="180" height="100" rx="2" />
        <text className="label" x="330" y="115" textAnchor="middle">Unity build</text>
        <text className="sub" x="330" y="138" textAnchor="middle">Unity 6 · URP · Meta XR</text>
        <text className="sub" x="330" y="154" textAnchor="middle">→ MedDemo.apk</text>
      </g>

      <line className="edge" x1="420" y1="130" x2="450" y2="130" />
      <circle data-flow-dot className="flow" r="3" cx="0" cy="0" />

      {/* 03 — Deploy paketi */}
      <g>
        <text className="step" x="540" y="65" textAnchor="middle">03</text>
        <rect className="node" x="450" y="80" width="180" height="100" rx="2" />
        <text className="label" x="540" y="115" textAnchor="middle">Deploy paketi</text>
        <text className="sub" x="540" y="138" textAnchor="middle">UnityProje/</text>
        <text className="sub" x="540" y="154" textAnchor="middle">APK + data + adb + .bat</text>
      </g>

      <line className="edge" x1="630" y1="130" x2="660" y2="130" />
      <circle data-flow-dot className="flow" r="3" cx="0" cy="0" />

      {/* 04 — Cihaza aktarım */}
      <g>
        <text className="step" x="750" y="65" textAnchor="middle">04</text>
        <rect className="node" x="660" y="80" width="180" height="100" rx="2" />
        <text className="label" x="750" y="115" textAnchor="middle">Cihaza aktarım</text>
        <text className="sub" x="750" y="138" textAnchor="middle">install.bat (ADB)</text>
        <text className="sub" x="750" y="154" textAnchor="middle">APK kur · NIFTI push</text>
      </g>

      <line className="edge" x1="840" y1="130" x2="870" y2="130" />
      <circle data-flow-dot className="flow" r="3" cx="0" cy="0" />

      {/* 05 — Quest 3'te çalıştırma */}
      <g>
        <text className="step" x="960" y="65" textAnchor="middle">05</text>
        <rect className="node" x="870" y="80" width="180" height="100" rx="2" />
        <text className="label" x="960" y="115" textAnchor="middle">Quest 3'te çalıştırma</text>
        <text className="sub" x="960" y="138" textAnchor="middle">RuntimeVolumeBootstrap</text>
        <text className="sub" x="960" y="154" textAnchor="middle">tutma · kesit · ölçek</text>
      </g>
    </svg>
  );
}
