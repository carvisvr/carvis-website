'use client';

import { useState } from 'react';

interface Props {
  onReset: () => void;
}

export function ViewerControls({ onReset }: Props) {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-2 text-[11px] font-mono">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setHelpOpen((o) => !o)}
          className="bg-surface/85 backdrop-blur px-2 py-1 border hairline text-muted hover:text-fg transition-colors"
          aria-label="Yardım"
        >
          ?
        </button>
        <button
          type="button"
          onClick={onReset}
          className="bg-surface/85 backdrop-blur px-2 py-1 border hairline text-muted hover:text-fg transition-colors"
        >
          ↺ Sıfırla
        </button>
      </div>

      {helpOpen && (
        <div className="bg-surface/95 backdrop-blur px-3 py-2 border hairline text-muted leading-relaxed max-w-[200px]">
          <div className="flex justify-between gap-3">
            <span>Sürükle</span>
            <span className="text-fg">döndür</span>
          </div>
          <div className="flex justify-between gap-3">
            <span>Tekerlek / kıstır</span>
            <span className="text-fg">yakınlaştır</span>
          </div>
          <div className="flex justify-between gap-3">
            <span>Sağ tık + sürükle</span>
            <span className="text-fg">kaydır</span>
          </div>
          <div className="flex justify-between gap-3 hidden sm:flex">
            <span>← → ↑ ↓</span>
            <span className="text-fg">bölge gez</span>
          </div>
        </div>
      )}
    </div>
  );
}
