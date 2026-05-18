'use client';

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/motion/useReducedMotion';

export function ArchitectureDiagram() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const svg = svgRef.current;
    if (!svg) return;

    // Animate the data dots along each connection path.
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
        // Each dot has a phase offset so they don't all align.
        const phase = (t * 0.35 + i * 0.27) % 1;
        const x = x1 + (x2 - x1) * phase;
        const y = y1 + (y2 - y1) * phase;
        d.setAttribute('cx', String(x));
        d.setAttribute('cy', String(y));
        // Fade out at the ends.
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
      viewBox="0 0 1100 320"
      className="w-full h-auto"
      data-reveal="svg-draw"
      data-stagger="120"
      role="img"
      aria-label="CARVIS mimari diyagramı: segmentasyon, maske doğrulama, lokalizasyon, klinik Q&A, raporlama ve XR çıktı katmanları"
    >
      <defs>
        <style>{`
          .node { fill: rgb(var(--surface)); stroke: rgb(var(--fg)); stroke-width: 1; }
          .label { font: 12px var(--font-mono); fill: rgb(var(--fg)); }
          .sub { font: 10.5px var(--font-sans); fill: rgb(var(--muted)); }
          .edge { stroke: rgb(var(--fg)); stroke-width: 1; fill: none; opacity: 0.7; }
          .flow { fill: rgb(var(--accent)); }
        `}</style>
      </defs>

      {/* Input */}
      <g>
        <rect className="node" x="20" y="120" width="110" height="80" rx="2" />
        <text className="label" x="75" y="155" textAnchor="middle">Girdi</text>
        <text className="sub" x="75" y="172" textAnchor="middle">NIfTI / DICOM</text>
      </g>

      <line className="edge" x1="130" y1="160" x2="170" y2="160" />
      <circle data-flow-dot className="flow" r="3" cx="0" cy="0" />

      {/* Segmentation */}
      <g>
        <rect className="node" x="170" y="100" width="140" height="120" rx="2" />
        <text className="label" x="240" y="135" textAnchor="middle">Segmentasyon</text>
        <text className="sub" x="240" y="155" textAnchor="middle">nnU-Net (PyTorch)</text>
        <text className="sub" x="240" y="172" textAnchor="middle">Beyin · Karaciğer · Akciğer</text>
      </g>

      <line className="edge" x1="310" y1="160" x2="350" y2="160" />
      <circle data-flow-dot className="flow" r="3" cx="0" cy="0" />

      {/* Mask validation */}
      <g>
        <rect className="node" x="350" y="120" width="130" height="80" rx="2" />
        <text className="label" x="415" y="155" textAnchor="middle">Maske doğrulama</text>
        <text className="sub" x="415" y="172" textAnchor="middle">Reject · Hedge</text>
      </g>

      <line className="edge" x1="480" y1="160" x2="520" y2="80" />
      <circle data-flow-dot className="flow" r="3" cx="0" cy="0" />

      <line className="edge" x1="480" y1="160" x2="520" y2="240" />
      <circle data-flow-dot className="flow" r="3" cx="0" cy="0" />

      {/* Localization */}
      <g>
        <rect className="node" x="520" y="40" width="170" height="80" rx="2" />
        <text className="label" x="605" y="72" textAnchor="middle">Anatomik lokalizasyon</text>
        <text className="sub" x="605" y="90" textAnchor="middle">Harvard-Oxford</text>
        <text className="sub" x="605" y="105" textAnchor="middle">Couinaud · Lob</text>
      </g>

      {/* QA */}
      <g>
        <rect className="node" x="520" y="200" width="170" height="80" rx="2" />
        <text className="label" x="605" y="232" textAnchor="middle">Klinik Q&amp;A</text>
        <text className="sub" x="605" y="250" textAnchor="middle">Qwen2.5-7B (llama.cpp)</text>
        <text className="sub" x="605" y="265" textAnchor="middle">Bağlam-kilitli yanıtlama</text>
      </g>

      <line className="edge" x1="690" y1="80" x2="740" y2="160" />
      <circle data-flow-dot className="flow" r="3" cx="0" cy="0" />

      <line className="edge" x1="690" y1="240" x2="740" y2="160" />
      <circle data-flow-dot className="flow" r="3" cx="0" cy="0" />

      {/* Report */}
      <g>
        <rect className="node" x="740" y="120" width="140" height="80" rx="2" />
        <text className="label" x="810" y="155" textAnchor="middle">Rapor</text>
        <text className="sub" x="810" y="172" textAnchor="middle">Hibrit yapılandırılmış</text>
      </g>

      <line className="edge" x1="880" y1="160" x2="920" y2="160" />
      <circle data-flow-dot className="flow" r="3" cx="0" cy="0" />

      {/* XR Output */}
      <g>
        <rect className="node" x="920" y="120" width="160" height="80" rx="2" />
        <text className="label" x="1000" y="155" textAnchor="middle">XR çıktı</text>
        <text className="sub" x="1000" y="172" textAnchor="middle">Unity · VR / AR</text>
      </g>

    </svg>
  );
}
