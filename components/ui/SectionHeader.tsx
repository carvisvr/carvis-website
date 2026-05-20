import React from 'react';
import { clsx } from 'clsx';

interface Props {
  index?: string;
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeader({ index, eyebrow, title, lead, align = 'left', className }: Props) {
  return (
    <div
      className={clsx(
        'mb-12 md:mb-16',
        align === 'center' && 'text-center mx-auto',
        align === 'center' ? 'max-w-3xl' : 'max-w-3xl',
        className
      )}
      data-reveal="fade"
    >
      <div className="flex items-center gap-3 mb-4 text-[11px] font-mono uppercase tracking-[0.14em]">
        {index && <span className="text-muted">{index}</span>}
        {index && eyebrow && (
          <span className="w-5 h-[2px] rounded-full bg-gradient-to-r from-accent to-accent-2" />
        )}
        {eyebrow && (
          <span className="inline-flex items-center gap-2 text-accent">
            <span className="dot-marker" />
            {eyebrow}
          </span>
        )}
      </div>
      <h2 className="h-section mb-4 text-balance">{title}</h2>
      {lead && <p className="lead">{lead}</p>}
    </div>
  );
}
