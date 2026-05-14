'use client';

import anime from 'animejs';
import { ease } from './easings';
import { prefersReducedMotion } from './useReducedMotion';

export function pageEnter(root: HTMLElement | null) {
  if (!root) return;
  if (prefersReducedMotion()) {
    root.style.opacity = '1';
    return;
  }
  anime({
    targets: root,
    opacity: [0, 1],
    translateY: [8, 0],
    duration: 360,
    delay: 80,
    easing: ease.out,
  });
}
