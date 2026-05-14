'use client';

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/motion/useReducedMotion';

/**
 * Full system architecture diagram — mirrors the canonical SVG provided by
 * the project (multi-organ tumor decision-support pipeline + parallel QA
 * pipeline, with patient_context as a shared data store and Unity XR as a
 * downstream consumer).
 *
 * Styled with the site's design tokens (no candy colors). Connection lines
 * carry continuously animated flow dots.
 */
export function FullSystemDiagram() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const svg = ref.current;
    if (!svg) return;
    const dots = svg.querySelectorAll<SVGCircleElement>('[data-flow]');
    if (!dots.length) return;

    let raf = 0;
    let start = performance.now();

    function tick(now: number) {
      const t = (now - start) / 1000;
      dots.forEach((d, i) => {
        const ref = d.previousElementSibling;
        if (!ref || ref.tagName.toLowerCase() !== 'line') return;
        const line = ref as SVGLineElement;
        const x1 = parseFloat(line.getAttribute('x1') || '0');
        const y1 = parseFloat(line.getAttribute('y1') || '0');
        const x2 = parseFloat(line.getAttribute('x2') || '0');
        const y2 = parseFloat(line.getAttribute('y2') || '0');
        const phase = (t * 0.32 + i * 0.21) % 1;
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
    <div className="w-full overflow-x-auto" data-reveal="fade">
      <svg
        ref={ref}
        viewBox="0 0 1600 1000"
        className="w-full h-auto min-w-[920px]"
        role="img"
        aria-label="CARVIS sistem mimarisi: ana boru hattı (görüntü → segmentasyon → metrik → rapor), QA boru hattı, patient_context veri deposu ve Unity XR Viewer dalları"
      >
        <defs>
          <marker id="arr-light" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="rgb(var(--muted))" />
          </marker>
          <style>{`
            .lbl   { font: 600 14px var(--font-sans); fill: rgb(var(--fg)); }
            .sub   { font: 11px var(--font-sans); fill: rgb(var(--muted)); }
            .group { font: 700 11px var(--font-mono); letter-spacing: 0.16em; fill: rgb(var(--accent)); text-transform: uppercase; }
            .node  { fill: rgb(var(--surface)); stroke: rgb(var(--fg)); stroke-width: 1; }
            .nseg  { fill: rgb(var(--surface)); stroke: rgb(var(--accent)); stroke-width: 1; }
            .nio   { fill: rgb(var(--surface)); stroke: rgb(var(--muted)); stroke-width: 1; stroke-dasharray: 2 2; }
            .nend  { fill: rgb(var(--accent) / 0.08); stroke: rgb(var(--accent)); stroke-width: 1; }
            .nreject { fill: rgb(var(--surface)); stroke: rgb(var(--muted)); stroke-width: 1; }
            .ndec  { fill: rgb(var(--surface)); stroke: rgb(var(--fg)); stroke-width: 1; stroke-dasharray: 4 3; }
            .edge  { stroke: rgb(var(--muted)); stroke-width: 1; fill: none; opacity: 0.7; }
            .edge-dash { stroke: rgb(var(--muted)); stroke-width: 1; fill: none; opacity: 0.6; stroke-dasharray: 4 4; }
            .flow  { fill: rgb(var(--accent)); }
            .yes   { font: 600 11px var(--font-mono); fill: rgb(var(--accent)); }
            .no    { font: 600 11px var(--font-mono); fill: rgb(var(--muted)); }
            .badge { fill: rgb(var(--bg)); stroke: rgb(var(--border)); stroke-width: 1; }
            .badge-text { font: 600 10px var(--font-mono); fill: rgb(var(--fg)); }
            .end-text { font: 700 14px var(--font-mono); fill: rgb(var(--accent)); letter-spacing: 0.04em; }
            .reject-text { font: 700 14px var(--font-mono); fill: rgb(var(--muted)); letter-spacing: 0.04em; }
            .lbl-dec { font: 600 13px var(--font-sans); fill: rgb(var(--fg)); }
          `}</style>
        </defs>

        {/* ===== Main horizontal pipeline ===== */}

        {/* Start (Imaging) */}
        <g>
          <rect className="nend" x="60" y="340" width="170" height="44" rx="22" />
          <text className="end-text" x="145" y="368" textAnchor="middle">Başlat — Görüntü</text>
        </g>
        <line className="edge" x1="145" y1="384" x2="145" y2="418" markerEnd="url(#arr-light)" />

        {/* MRI/CT Case (input) */}
        <g>
          <polygon className="nio" points="80,420 230,420 210,510 60,510" />
          <text className="lbl" x="145" y="452" textAnchor="middle">MR / BT Vakası</text>
          <text className="sub" x="145" y="475" textAnchor="middle">Beyin (MR)</text>
          <text className="sub" x="145" y="494" textAnchor="middle">Akciğer / Karaciğer (BT)</text>
        </g>

        {/* Load Context */}
        <g>
          <rect className="node" x="290" y="430" width="170" height="70" rx="4" />
          <text className="lbl" x="375" y="461" textAnchor="middle">Bağlam yükleme</text>
          <text className="sub" x="375" y="485" textAnchor="middle">tarama · DICOM ayrıştırma</text>
        </g>

        {/* SEGMENTATION group */}
        <g>
          <text className="group" x="605" y="365" textAnchor="middle">Segmentasyon</text>
          <rect className="nseg" x="520" y="374" width="170" height="50" rx="4" />
          <text className="lbl" x="605" y="395" textAnchor="middle">Ön-işleme</text>
          <text className="sub" x="605" y="412" textAnchor="middle">resample · normalize</text>

          <rect className="nseg" x="520" y="440" width="170" height="50" rx="4" />
          <text className="lbl" x="605" y="461" textAnchor="middle">nnU-Net inference</text>
          <text className="sub" x="605" y="478" textAnchor="middle">patch sliding-window</text>

          <rect className="nseg" x="520" y="506" width="170" height="50" rx="4" />
          <text className="lbl" x="605" y="527" textAnchor="middle">Son-işleme</text>
          <text className="sub" x="605" y="544" textAnchor="middle">CC birleştirme · belirsizlik</text>

          <line className="edge" x1="605" y1="424" x2="605" y2="438" markerEnd="url(#arr-light)" />
          <line className="edge" x1="605" y1="490" x2="605" y2="504" markerEnd="url(#arr-light)" />
        </g>

        {/* Mask valid? (decision diamond) */}
        <g>
          <polygon className="ndec" points="830,400 920,465 830,530 740,465" />
          <text className="lbl-dec" x="830" y="461" textAnchor="middle">Maske</text>
          <text className="lbl-dec" x="830" y="479" textAnchor="middle">geçerli?</text>
        </g>

        {/* Metrics + Region Map */}
        <g>
          <rect className="node" x="970" y="430" width="190" height="70" rx="4" />
          <text className="lbl" x="1065" y="461" textAnchor="middle">Metrik + Bölge Haritası</text>
          <text className="sub" x="1065" y="485" textAnchor="middle">hacim · atlas · bölge</text>
        </g>

        {/* Generate Report */}
        <g>
          <rect className="node" x="1210" y="430" width="170" height="70" rx="4" />
          <text className="lbl" x="1295" y="461" textAnchor="middle">Rapor üretimi</text>
          <text className="sub" x="1295" y="485" textAnchor="middle">şablon · LLM cila</text>
        </g>

        {/* End: Output */}
        <g>
          <rect className="nend" x="1430" y="430" width="140" height="70" rx="35" />
          <text className="end-text" x="1500" y="461" textAnchor="middle">Çıktı</text>
          <text className="sub" x="1500" y="485" textAnchor="middle">rapor · kanıt</text>
        </g>

        {/* Unity XR Viewer (branch) */}
        <g>
          <rect className="nseg" x="1410" y="610" width="180" height="105" rx="4" />
          <text className="lbl" x="1500" y="645" textAnchor="middle">Unity XR Görüntüleyici</text>
          <text className="sub" x="1500" y="673" textAnchor="middle">3B tümör + segmentasyon</text>
          <text className="sub" x="1500" y="693" textAnchor="middle">VR / AR (XR modu)</text>
        </g>

        {/* Output → XR (dashed data link) */}
        <line className="edge-dash" x1="1500" y1="500" x2="1500" y2="608" markerEnd="url(#arr-light)" />
        <g>
          <rect className="badge" x="1442" y="538" width="116" height="22" rx="4" />
          <text className="badge-text" x="1500" y="553" textAnchor="middle">Unity'de aç</text>
        </g>

        {/* Mask invalid → Reject (top branch) */}
        <g>
          <rect className="nreject" x="755" y="240" width="150" height="60" rx="30" />
          <text className="reject-text" x="830" y="269" textAnchor="middle">Reddet</text>
          <text className="sub" x="830" y="289" textAnchor="middle">geçerli maske yok</text>
        </g>

        {/* Atlas low confidence → Soften wording */}
        <g>
          <rect className="nseg" x="975" y="240" width="180" height="60" rx="4" />
          <text className="lbl" x="1065" y="269" textAnchor="middle">İfadeyi yumuşat</text>
          <text className="sub" x="1065" y="289" textAnchor="middle">düşük bölge güveni</text>
        </g>

        {/* ===== Bottom: QA pipeline ===== */}
        <g>
          <rect className="nend" x="290" y="660" width="170" height="44" rx="22" />
          <text className="end-text" x="375" y="688" textAnchor="middle">Başlat — Q&amp;A</text>
        </g>
        <line className="edge" x1="375" y1="704" x2="375" y2="728" markerEnd="url(#arr-light)" />

        <g>
          <polygon className="nio" points="310,730 460,730 440,800 290,800" />
          <text className="lbl" x="375" y="761" textAnchor="middle">Kullanıcı sorusu</text>
          <text className="sub" x="375" y="785" textAnchor="middle">vakaya özel sorgu</text>
        </g>

        <g>
          <rect className="node" x="520" y="730" width="170" height="70" rx="4" />
          <text className="lbl" x="605" y="761" textAnchor="middle">Q&amp;A motoru</text>
          <text className="sub" x="605" y="785" textAnchor="middle">sınıflandır + geri-getir</text>
        </g>

        <g>
          <polygon className="ndec" points="830,710 920,775 830,840 740,775" />
          <text className="lbl-dec" x="830" y="771" textAnchor="middle">Yüksek</text>
          <text className="lbl-dec" x="830" y="789" textAnchor="middle">risk?</text>
        </g>

        {/* Guardrail (yes path) */}
        <g>
          <rect className="nreject" x="970" y="860" width="170" height="60" rx="30" />
          <text className="reject-text" x="1055" y="889" textAnchor="middle">Güvenlik kalkanı</text>
          <text className="sub" x="1055" y="909" textAnchor="middle">yüksek-risk konuyu sapt.</text>
        </g>

        {/* Grounded answer (no path) */}
        <g>
          <rect className="nend" x="970" y="730" width="190" height="70" rx="35" />
          <text className="end-text" x="1065" y="761" textAnchor="middle">Kanıt-bağlı yanıt</text>
          <text className="sub" x="1065" y="785" textAnchor="middle">kanıt + güven</text>
        </g>

        {/* Patient context (data store) */}
        <g>
          <rect x="450" y="586" width="500" height="32" fill="rgb(var(--bg))" stroke="none" />
          <line x1="450" y1="586" x2="950" y2="586" stroke="rgb(var(--muted))" strokeWidth="1" />
          <line x1="450" y1="618" x2="950" y2="618" stroke="rgb(var(--muted))" strokeWidth="1" />
          <ellipse cx="450" cy="602" rx="8" ry="16" fill="rgb(var(--bg))" stroke="rgb(var(--muted))" strokeWidth="1" />
          <path d="M950,586 A8,16 0 0 1 950,618" fill="rgb(var(--bg))" stroke="rgb(var(--muted))" strokeWidth="1" />
          <text className="lbl" x="700" y="600" textAnchor="middle">patient_context</text>
          <text className="sub" x="700" y="613" textAnchor="middle">Hasta ID · Yaş · Cinsiyet · Tarama tarihi · Modalite</text>
        </g>

        {/* ===== Main flow arrows with flow dots ===== */}
        <line className="edge" x1="220" y1="465" x2="288" y2="465" markerEnd="url(#arr-light)" />
        <circle data-flow className="flow" r="3" cx="0" cy="0" />

        {/* Load Context → Pre-process (through a bent path; we approximate as single horizontal segment for the dot) */}
        <line className="edge" x1="462" y1="465" x2="518" y2="399" markerEnd="url(#arr-light)" />
        <circle data-flow className="flow" r="3" cx="0" cy="0" />

        <line className="edge" x1="690" y1="531" x2="738" y2="465" markerEnd="url(#arr-light)" />
        <circle data-flow className="flow" r="3" cx="0" cy="0" />

        <line className="edge" x1="922" y1="465" x2="968" y2="465" markerEnd="url(#arr-light)" />
        <circle data-flow className="flow" r="3" cx="0" cy="0" />

        <line className="edge" x1="1162" y1="465" x2="1208" y2="465" markerEnd="url(#arr-light)" />
        <circle data-flow className="flow" r="3" cx="0" cy="0" />

        <line className="edge" x1="1382" y1="465" x2="1428" y2="465" markerEnd="url(#arr-light)" />
        <circle data-flow className="flow" r="3" cx="0" cy="0" />

        {/* No / Yes labels */}
        <text className="no" x="838" y="356">hayır</text>
        <text className="yes" x="935" y="456">evet</text>

        {/* Decision NO branch up to reject */}
        <line className="edge" x1="830" y1="400" x2="830" y2="300" markerEnd="url(#arr-light)" />

        {/* Atlas low conf branch up */}
        <line className="edge" x1="1065" y1="430" x2="1065" y2="300" markerEnd="url(#arr-light)" />
        <text className="no" x="1080" y="370">düşükse</text>

        {/* Soften → Generate Report rejoin */}
        <line className="edge" x1="1155" y1="270" x2="1295" y2="270" markerEnd="url(#arr-light)" />
        <circle data-flow className="flow" r="3" cx="0" cy="0" />
        <line className="edge" x1="1295" y1="270" x2="1295" y2="428" markerEnd="url(#arr-light)" />
        <circle data-flow className="flow" r="3" cx="0" cy="0" />

        {/* ===== QA flow arrows ===== */}
        <line className="edge" x1="450" y1="765" x2="518" y2="765" markerEnd="url(#arr-light)" />
        <circle data-flow className="flow" r="3" cx="0" cy="0" />

        <line className="edge" x1="692" y1="775" x2="738" y2="775" markerEnd="url(#arr-light)" />
        <circle data-flow className="flow" r="3" cx="0" cy="0" />

        <line className="edge" x1="922" y1="775" x2="968" y2="775" markerEnd="url(#arr-light)" />
        <circle data-flow className="flow" r="3" cx="0" cy="0" />

        <line className="edge" x1="830" y1="840" x2="830" y2="890" markerEnd="url(#arr-light)" />
        <line className="edge" x1="830" y1="890" x2="968" y2="890" markerEnd="url(#arr-light)" />
        <text className="no" x="935" y="766">hayır</text>
        <text className="yes" x="838" y="868">evet</text>

        {/* ===== Patient_context shared store links (dashed) ===== */}
        {/* Load Context creates */}
        <line className="edge-dash" x1="375" y1="500" x2="450" y2="586" markerEnd="url(#arr-light)" />
        {/* Metrics reads */}
        <line className="edge-dash" x1="950" y1="586" x2="1065" y2="500" markerEnd="url(#arr-light)" />
        {/* Post-process writes */}
        <line className="edge-dash" x1="605" y1="556" x2="605" y2="586" markerEnd="url(#arr-light)" />
        {/* QA reads */}
        <line className="edge-dash" x1="605" y1="618" x2="605" y2="728" markerEnd="url(#arr-light)" />
      </svg>
    </div>
  );
}
