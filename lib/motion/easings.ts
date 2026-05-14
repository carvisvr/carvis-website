export const ease = {
  out: 'cubicBezier(0.16, 1, 0.3, 1)',
  inOut: 'cubicBezier(0.65, 0, 0.35, 1)',
  swift: 'cubicBezier(0.22, 1, 0.36, 1)',
  drift: 'cubicBezier(0.4, 0, 0.2, 1)',
} as const;

export const duration = {
  micro: 180,
  base: 420,
  slow: 720,
  glide: 1200,
} as const;
