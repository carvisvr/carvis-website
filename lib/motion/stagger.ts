'use client';

import anime from 'animejs';
import { ease, duration } from './easings';
import { prefersReducedMotion } from './useReducedMotion';

export function splitToWords(el: HTMLElement) {
  if (el.dataset.split === 'words') return;
  const text = el.textContent ?? '';
  el.textContent = '';
  text.split(/\s+/).forEach((word, i, arr) => {
    const wrap = document.createElement('span');
    wrap.className = 'word-mask';
    wrap.setAttribute('data-hero-word', '');
    const inner = document.createElement('span');
    inner.className = 'word-inner';
    inner.textContent = word;
    wrap.appendChild(inner);
    el.appendChild(wrap);
    if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
  });
  el.dataset.split = 'words';
}

export function splitToLines(el: HTMLElement) {
  if (el.dataset.split === 'lines') return;
  const text = el.innerHTML;
  // crude split: by <br> or by sentence; simpler: keep one line container per existing line break or sentence
  const parts = text.split(/<br\s*\/?>|\.(?=\s)/g).filter(Boolean);
  el.innerHTML = '';
  parts.forEach((line) => {
    const mask = document.createElement('span');
    mask.className = 'line-mask';
    const inner = document.createElement('span');
    inner.className = 'line-inner';
    inner.innerHTML = line.trim() + (line.includes('.') ? '' : '.');
    mask.appendChild(inner);
    el.appendChild(mask);
  });
  el.dataset.split = 'lines';
}

export function revealLines(el: HTMLElement, opts: { delay?: number; stagger?: number } = {}) {
  if (prefersReducedMotion()) {
    el.classList.add('is-revealed');
    return;
  }
  const lines = el.querySelectorAll<HTMLElement>('.line-inner');
  anime({
    targets: lines,
    translateY: [8, 0],
    opacity: [0, 1],
    duration: duration.base,
    delay: anime.stagger(opts.stagger ?? 40, { start: opts.delay ?? 0 }),
    easing: ease.out,
  });
  el.classList.add('is-revealed');
}

export function revealWords(el: HTMLElement, opts: { delay?: number; stagger?: number } = {}) {
  if (prefersReducedMotion()) {
    el.querySelectorAll<HTMLElement>('.word-inner').forEach((w) => {
      w.style.opacity = '1';
      w.style.transform = 'none';
    });
    return;
  }
  const inners = el.querySelectorAll<HTMLElement>('.word-inner');
  anime({
    targets: inners,
    translateY: [24, 0],
    opacity: [0, 1],
    duration: duration.base,
    delay: anime.stagger(opts.stagger ?? 60, { start: opts.delay ?? 0 }),
    easing: ease.out,
  });
}
