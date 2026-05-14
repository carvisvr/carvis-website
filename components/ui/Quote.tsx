import React from 'react';

interface Props {
  children: React.ReactNode;
  cite?: string;
}

export function Quote({ children, cite }: Props) {
  return (
    <figure className="relative border-l border-accent pl-6 md:pl-10 max-w-3xl" data-reveal="fade">
      <span
        aria-hidden="true"
        className="absolute -left-[7px] top-2 w-3 h-3 rounded-full bg-accent"
      />
      <blockquote className="text-[clamp(20px,2.2vw,28px)] leading-snug font-medium tracking-tight2 text-balance">
        {children}
      </blockquote>
      {cite && <figcaption className="mt-4 text-[11px] font-mono text-muted">{cite}</figcaption>}
    </figure>
  );
}
