import { clsx } from 'clsx';
import React from 'react';

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={clsx('card', className)}>{children}</div>;
}
