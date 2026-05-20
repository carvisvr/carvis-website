/**
 * Fixed, decorative colour field rendered behind all page content.
 * Three softly drifting glows (teal / indigo / clay) add depth and warmth
 * to otherwise text-heavy pages. Purely presentational — see globals.css.
 */
export function AmbientBackground() {
  return (
    <div className="ambient-bg" aria-hidden="true">
      <span className="ambient-orb ambient-orb--1" />
      <span className="ambient-orb ambient-orb--2" />
      <span className="ambient-orb ambient-orb--3" />
      <div className="ambient-grid" />
    </div>
  );
}
