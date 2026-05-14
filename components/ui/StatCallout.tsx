import React from 'react';

interface Stat {
  value: string;
  suffix?: string;
  label: string;
  detail?: string;
}

export function StatCallout({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border border hairline" data-reveal="fade">
      {stats.map((s, i) => (
        <div
          key={i}
          className="bg-bg px-5 py-8 md:px-7 md:py-10 flex flex-col gap-2"
          data-reveal="fade"
          data-delay={i * 80}
        >
          <div className="flex items-baseline">
            <span className="stat-number">{s.value}</span>
            {s.suffix && <span className="stat-suffix">{s.suffix}</span>}
          </div>
          <div className="text-[13px] font-medium tracking-tight2">{s.label}</div>
          {s.detail && <div className="text-[11px] text-muted font-mono">{s.detail}</div>}
        </div>
      ))}
    </div>
  );
}
