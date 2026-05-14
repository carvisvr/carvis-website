import Link from 'next/link';
import { clsx } from 'clsx';
import React from 'react';

type Variant = 'primary' | 'ghost';

interface BaseProps {
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
}

const cls = (variant: Variant, className?: string) =>
  clsx(
    'group/btn relative inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[13px] font-medium',
    'border focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent focus-visible:outline-offset-2',
    'transition-[background-color,border-color,color,transform] duration-200 ease-out active:translate-y-[1px]',
    variant === 'primary' && 'border-fg text-bg bg-fg hover:bg-accent hover:border-accent',
    variant === 'ghost' && 'border-border text-fg hover:border-accent hover:text-accent',
    className
  );

function Arrow() {
  return (
    <span
      aria-hidden="true"
      className="inline-block w-[12px] transition-transform duration-200 ease-out group-hover/btn:translate-x-1"
    >
      →
    </span>
  );
}

export function Button({
  variant = 'primary',
  className,
  children,
  ...rest
}: BaseProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cls(variant, className)} {...rest}>
      {children}
      <Arrow />
    </button>
  );
}

export function LinkButton({
  href,
  variant = 'primary',
  className,
  children,
}: BaseProps & { href: string }) {
  return (
    <Link href={href} className={cls(variant, className)}>
      {children}
      <Arrow />
    </Link>
  );
}
