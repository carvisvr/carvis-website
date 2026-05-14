'use client';

import dynamic from 'next/dynamic';
import { Suspense, useEffect, useRef, useState } from 'react';
import { BrainPosterFallback } from './BrainPosterFallback';
import { prefersReducedMotion } from '@/lib/motion/useReducedMotion';

const Spline = dynamic(() => import('@splinetool/react-spline').then((m) => m.default), {
  ssr: false,
  loading: () => <BrainPosterFallback />,
});

interface Props {
  scene?: string;
  onLoad?: () => void;
}

function canUseSpline(): boolean {
  if (typeof window === 'undefined') return false;
  if (prefersReducedMotion()) return false;
  if (window.matchMedia('(max-width: 768px)').matches) return false;
  const cores = (navigator as Navigator & { hardwareConcurrency?: number }).hardwareConcurrency ?? 4;
  if (cores < 4) return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
  } catch {
    return false;
  }
  return true;
}

type State = 'probing' | 'spline' | 'fallback';

export function SplineBrain({ scene = '/spline/scene.splinecode', onLoad }: Props) {
  const [state, setState] = useState<State>('probing');
  const triggered = useRef(false);

  useEffect(() => {
    if (!canUseSpline()) {
      setState('fallback');
      return;
    }
    let cancelled = false;
    fetch(scene, { method: 'HEAD' })
      .then((r) => {
        if (cancelled) return;
        setState(r.ok ? 'spline' : 'fallback');
      })
      .catch(() => {
        if (!cancelled) setState('fallback');
      });
    return () => {
      cancelled = true;
    };
  }, [scene]);

  // Whenever we settle on fallback, fire onLoad once so hero timeline kicks off.
  useEffect(() => {
    if (state === 'fallback' && !triggered.current) {
      triggered.current = true;
      onLoad?.();
    }
  }, [state, onLoad]);

  if (state !== 'spline') {
    return <BrainPosterFallback />;
  }

  return (
    <Suspense fallback={<BrainPosterFallback />}>
      <Spline
        scene={scene}
        onLoad={() => {
          if (!triggered.current) {
            triggered.current = true;
            onLoad?.();
          }
        }}
      />
    </Suspense>
  );
}
