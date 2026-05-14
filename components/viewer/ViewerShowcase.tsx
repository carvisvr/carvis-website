'use client';

import Image from 'next/image';
import { useState } from 'react';
import { clsx } from 'clsx';

type Mode  = 'slices' | 'mesh' | 'volume';
type Organ = 'brain' | 'liver' | 'lung';

const organs: { id: Organ; label: string; color: string }[] = [
  { id: 'brain', label: 'Beyin',     color: 'text-accent'     },
  { id: 'liver', label: 'Karaciğer', color: 'text-amber-500'  },
  { id: 'lung',  label: 'Akciğer',   color: 'text-sky-400'    },
];

const modes: { id: Mode; label: string; badge: string }[] = [
  { id: 'slices', label: '2D Dilimler',   badge: 'Axial · Coronal · Sagittal' },
  { id: 'mesh',   label: '3D Mesh',       badge: 'PBR + Glow'                 },
  { id: 'volume', label: 'Volume Render', badge: 'Transfer Fonksiyon'         },
];

const screenshots: Record<Organ, Record<Mode, { src: string; caption: string }>> = {
  brain: {
    slices: {
      src: '/screenshots/brain-slices.png',
      caption:
        'Beyin: axial, coronal ve sagittal kesitlerde NCR (mavi), ödem (turuncu) ve ET (kırmızı) katmanları üst üste bindirilmiş. Her katman bağımsız açılıp kapatılabilir.',
    },
    mesh: {
      src: '/screenshots/brain-mesh.png',
      caption:
        'Beyin: tümör bölgeleri marching-cubes ile poligon yüzeye dönüştürüldü. Beyin kabuğu %16 opaklıkta yarı saydam; NCR mavi, ödem turuncu, ET kırmızı renk kodlamasıyla.',
    },
    volume: {
      src: '/screenshots/brain-volume.png',
      caption:
        'Beyin: ham T1 hacmi Slicer MR-Default transfer fonksiyonuyla işlendi. Segmentasyon maskesi ek katman olarak üzerine bindirildi; maske opaklığı bağımsız ayarlanabilir.',
    },
  },
  liver: {
    slices: {
      src: '/screenshots/liver-slices.png',
      caption:
        'Karaciğer: abdominal BT kesitlerinde parankima ve hepatik tümör lezyonları ayrı renk etiketleriyle görüntüleniyor. Couinaud segment sınırları referans katman olarak eklenebilir.',
    },
    mesh: {
      src: '/screenshots/liver-mesh.png',
      caption:
        'Karaciğer: parankima ve tümör lezyonları 3D mesh olarak sunuldu. Her etiket bağımsız opaklık kaydırıcısıyla kontrol edilir; Couinaud segmentasyonu referans katman olarak gösterilebilir.',
    },
    volume: {
      src: '/screenshots/liver-volume.png',
      caption:
        'Karaciğer: abdominal BT hacmi karaciğer pencereleme ön ayarıyla volume rendering modunda. Tümör maskesi şeffaflık kaydırıcısıyla overlay olarak gösteriliyor.',
    },
  },
  lung: {
    slices: {
      src: '/screenshots/lung-slices.png',
      caption:
        'Akciğer: toraks BT kesitlerinde pulmoner nodül/kitle segmentasyonu görüntüleniyor. Lob-bazlı renk kodlaması ile anatomik konum belirlenir; çoklu lezyon ayrı bileşenler olarak etiketlenir.',
    },
    mesh: {
      src: '/screenshots/lung-mesh.png',
      caption:
        'Akciğer: tümör lezyonları 3D mesh olarak sunuldu. Lob sınırları saydam referans katmanı olarak eklenebilir; çoklu lezyon ayrı renklerle ayrıştırılır.',
    },
    volume: {
      src: '/screenshots/lung-volume.png',
      caption:
        'Akciğer: toraks BT hacmi akciğer penceresi (WL −600 HU, WW 1500 HU) ile volume rendering modunda. Nodül yoğunluğu izometrik perspektiften değerlendirilebilir.',
    },
  },
};

export function ViewerShowcase() {
  const [organ, setOrgan] = useState<Organ>('brain');
  const [mode,  setMode]  = useState<Mode>('slices');

  const current   = screenshots[organ][mode];
  const organData = organs.find((o) => o.id === organ)!;
  const modeData  = modes.find((m) => m.id === mode)!;

  return (
    <div>
      {/* Organ selector */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <span className="font-mono text-[11px] uppercase tracking-widest text-muted">Organ:</span>
        {organs.map((o) => (
          <button
            key={o.id}
            onClick={() => setOrgan(o.id)}
            className={clsx(
              'px-5 py-2 rounded-full text-[13px] font-semibold transition-all border',
              organ === o.id
                ? 'bg-fg text-bg border-fg'
                : 'text-muted border-border hover:text-fg hover:border-fg'
            )}
          >
            {o.label}
          </button>
        ))}
      </div>

      {/* Mode selector */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        <span className="font-mono text-[11px] uppercase tracking-widest text-muted">Mod:</span>
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={clsx(
              'px-4 py-1.5 rounded-full text-[12px] font-mono uppercase tracking-widest transition-all border',
              mode === m.id
                ? 'bg-accent text-bg border-accent'
                : 'text-muted border-border hover:text-fg hover:border-fg'
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Screenshot frame */}
      <div
        className="relative rounded-2xl overflow-hidden border hairline shadow-2xl"
        style={{ background: '#080c18' }}
        data-reveal="fade"
      >
        {/* Window bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500/70" />
            <span className="w-3 h-3 rounded-full bg-yellow-400/70" />
            <span className="w-3 h-3 rounded-full bg-green-500/70" />
          </div>
          <div className="font-mono text-[11px] text-white/40 flex items-center gap-3">
            <span className={clsx('font-semibold', organData.color)}>{organData.label}</span>
            <span className="text-white/20">|</span>
            <span>{modeData.label}</span>
            <span className="text-white/20">—</span>
            <span>{modeData.badge}</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[10px] text-white/30">
            <span className="w-2 h-2 rounded-full bg-green-400/60" />
            CARVIS · Local
          </div>
        </div>

        {/* Image */}
        <div className="relative w-full aspect-[16/9]">
          <Image
            key={`${organ}-${mode}`}
            src={current.src}
            alt={`${organData.label} — ${modeData.label}`}
            fill
            className="object-cover object-top"
            sizes="(max-width: 768px) 100vw, 1200px"
            priority
          />

          {/* Badge overlay */}
          <div className="absolute top-4 left-4">
            <span className="bg-black/60 backdrop-blur-sm text-white/90 font-mono text-[10px] px-3 py-1.5 rounded-full border border-white/10">
              {organData.label} · {modeData.badge}
            </span>
          </div>

          {/* Live indicator */}
          <div className="absolute top-4 right-4">
            <span className="flex items-center gap-1.5 bg-black/60 backdrop-blur-sm text-green-400 font-mono text-[10px] px-3 py-1.5 rounded-full border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Yerel · Çevrimdışı
            </span>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="px-5 py-3 border-t border-white/10 flex items-center justify-between">
          <span className="font-mono text-[11px] text-white/30">
            nnU-Net ·{' '}
            {organ === 'brain' ? 'BraTS 2020' : organ === 'liver' ? 'Task003_Liver' : 'MSD Task06'} · CARVIS v0.1
          </span>
          <span className="font-mono text-[11px] text-white/20">Araştırma & Eğitim prototipi</span>
        </div>
      </div>

      {/* Caption */}
      <p className="mt-5 text-[14px] text-muted leading-relaxed max-w-3xl">
        <span className={clsx('font-semibold mr-2', organData.color)}>
          {organData.label} · {modeData.label}
        </span>
        {current.caption}
      </p>
    </div>
  );
}
