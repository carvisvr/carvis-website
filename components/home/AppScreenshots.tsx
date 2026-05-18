'use client';

import Image from 'next/image';
import { useState } from 'react';
import { clsx } from 'clsx';

const tabs = [
  {
    id: 'slices',
    label: '2D Dilimler',
    sub: 'Axial · Coronal · Sagittal',
    src: '/screenshots/brain-slices.png',
    alt: 'CARVIS 2D dilim görüntüleyici: NCR, ED, ET segmentasyon maskesi üst üste bindirilmiş',
    desc: 'nnU-Net çıktısı anında üç anatomik düzlemde görüntülenir. NCR, Ödem ve ET katmanları bağımsız olarak açılıp kapatılabilir.',
    href: null,
    pdfLabel: null,
  },
  {
    id: 'mesh',
    label: '3B Mesh',
    sub: 'PBR · Glow shader',
    src: '/screenshots/brain-mesh.png',
    alt: 'CARVIS 3B mesh modeli: tümör bölgeleri yarı saydam beyin kabuğu içinde',
    desc: 'Segmentasyon maskesi marching-cubes ile mesh\'e dönüştürülür. Tümör opaklığı, beyin kabuğu görünürlüğü ve her bölge bağımsız kontrol edilir.',
    href: '/viewer',
    pdfLabel: null,
  },
  {
    id: 'volume',
    label: 'Hacim Render',
    sub: 'VTK · Transfer fonksiyon',
    src: '/screenshots/brain-volume.png',
    alt: 'CARVIS hacim render: organik beyin dokusu ile tümör maskesi',
    desc: 'Ham MR hacmi gerçek zamanlı volume rendering ile gösterilir. Dilim ROI, yoğunluk penceresi ve maske şeffaflığı ayarlanabilir.',
    href: '/viewer',
    pdfLabel: null,
  },
  {
    id: 'qa',
    label: 'Klinik Q&A',
    sub: 'Qwen2.5-7B · Yerel LLM',
    src: '/screenshots/report-preview.png',
    alt: 'CARVIS BraTS20 Validation 001: Örnek klinik rapor',
    desc: 'Vakaya kilitlenmiş doğal dil Q&A motoru. Vaka metrikleri, lokalizasyon ve klinik yorumlama için hazır soru şablonları sunulur. Aşağıdaki bağlantıdan örnek raporu inceleyin.',
    href: '/CARVIS_BraTS20_Report.pdf',
    pdfLabel: 'Örnek raporu aç (PDF) →',
  },
];

export function AppScreenshots() {
  const [active, setActive] = useState('slices');
  const current = tabs.find((t) => t.id === active)!;

  return (
    <div data-reveal="fade">
      {/* Tab bar */}
      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            className={clsx(
              'px-4 py-2 rounded-full text-[12px] font-mono uppercase tracking-widest transition-all border',
              active === t.id
                ? 'bg-accent text-bg border-accent'
                : 'text-muted border-border hover:text-fg hover:border-fg'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Screenshot frame */}
      <div className="relative rounded-xl overflow-hidden border hairline shadow-2xl bg-[#0A0E18]">
        {/* Window chrome */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
          <span className="w-3 h-3 rounded-full bg-red-500/70" />
          <span className="w-3 h-3 rounded-full bg-yellow-400/70" />
          <span className="w-3 h-3 rounded-full bg-green-500/70" />
          <span className="ml-3 font-mono text-[11px] text-white/40">
            CARVIS · Clinical AI Platform · {current.sub}
          </span>
        </div>

        <div className={clsx(
          'relative w-full',
          active === 'qa' ? 'aspect-[3/2]' : 'aspect-[16/9]'
        )}>
          <Image
            key={active}
            src={current.src}
            alt={current.alt}
            fill
            className={clsx(
              'object-top',
              active === 'qa' ? 'object-contain bg-white' : 'object-cover'
            )}
            sizes="(max-width: 768px) 100vw, 1100px"
            priority
          />

          {/* PDF badge overlay on QA tab */}
          {current.pdfLabel && (
            <a
              href={current.href!}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-4 right-4 flex items-center gap-2 bg-accent text-bg font-mono text-[11px] px-4 py-2 rounded-full hover:opacity-90 transition-opacity shadow-lg"
            >
              📄 {current.pdfLabel}
            </a>
          )}
        </div>
      </div>

      {/* Caption + optional link */}
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <p className="text-[13px] text-muted leading-relaxed max-w-2xl">
          <span className="font-mono text-accent mr-2">{current.label}</span>
          {current.desc}
        </p>
        {current.href && !current.pdfLabel && (
          <a
            href={current.href}
            className="flex-none font-mono text-[12px] text-accent hover:opacity-70 transition-opacity whitespace-nowrap"
          >
            3B Görüntüleyicide incele →
          </a>
        )}
      </div>
    </div>
  );
}
