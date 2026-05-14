import Link from 'next/link';
import { clsx } from 'clsx';
import React from 'react';

interface Props {
  index?: string;
  eyebrow?: string;
  title: string;
  body: React.ReactNode;
  href?: string;
  footer?: React.ReactNode;
  meta?: React.ReactNode;
  className?: string;
}

export function FeatureCard({ index, eyebrow, title, body, href, footer, meta, className }: Props) {
  const inner = (
    <>
      {index && <span className="card-index">{index}</span>}
      {eyebrow && <div className="eyebrow mb-4">{eyebrow}</div>}
      <h3 className="h-sub mb-3 transition-colors group-hover:text-accent">{title}</h3>
      <div className="text-[14px] text-muted leading-relaxed">{body}</div>
      {meta && (
        <div className="mt-4 pt-4 border-t hairline flex items-center justify-between text-[11px] font-mono text-muted">
          {meta}
        </div>
      )}
      {footer && (
        <div className="mt-5 text-[12px] font-mono text-muted group-hover:text-accent transition-colors flex items-center gap-1">
          {footer}
        </div>
      )}
      <span className="card-corner" aria-hidden="true" />
    </>
  );

  if (href) {
    return (
      <Link href={href} className={clsx('card card-link group', className)}>
        {inner}
      </Link>
    );
  }
  return <div className={clsx('card group', className)}>{inner}</div>;
}
