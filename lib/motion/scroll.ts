'use client';

import { revealLines, revealWords, splitToLines, splitToWords } from './stagger';
import anime from 'animejs';
import { ease, duration } from './easings';
import { prefersReducedMotion } from './useReducedMotion';

type RevealMode = 'lines' | 'words' | 'fade' | 'svg-draw';

interface RevealOptions {
  mode?: RevealMode;
  stagger?: number;
  delay?: number;
  threshold?: number;
  rootMargin?: string;
}

const seen = new WeakSet<Element>();

export function observeReveals(root: ParentNode = document) {
  const els = root.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!els.length) return () => {};

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        if (seen.has(el)) return;
        seen.add(el);
        runReveal(el);
        io.unobserve(el);
      });
    },
    { threshold: 0.2, rootMargin: '0px 0px -8% 0px' }
  );

  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

function runReveal(el: HTMLElement) {
  const mode = (el.dataset.reveal || 'fade') as RevealMode;
  const stagger = parseInt(el.dataset.stagger || '40', 10);
  const delay = parseInt(el.dataset.delay || '0', 10);

  if (prefersReducedMotion()) {
    el.style.opacity = '1';
    el.style.transform = 'none';
    el.classList.add('is-revealed');
    return;
  }

  if (mode === 'lines') {
    splitToLines(el);
    revealLines(el, { stagger, delay });
    return;
  }
  if (mode === 'words') {
    splitToWords(el);
    revealWords(el, { stagger, delay });
    return;
  }
  if (mode === 'svg-draw') {
    const paths = el.querySelectorAll<SVGPathElement>('path,line,polyline,circle,rect');
    paths.forEach((p) => {
      const len = (p as any).getTotalLength?.() ?? 200;
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
    });
    anime({
      targets: paths,
      strokeDashoffset: [anime.setDashoffset, 0],
      duration: duration.glide,
      delay: anime.stagger(120, { start: delay }),
      easing: ease.out,
    });
    return;
  }

  anime({
    targets: el,
    opacity: [0, 1],
    translateY: [16, 0],
    duration: duration.base,
    delay,
    easing: ease.out,
    complete: () => {
      // Clear inline transform so subsequent CSS hover transforms can apply.
      el.style.transform = '';
      el.classList.add('is-revealed');
    },
  });
}
