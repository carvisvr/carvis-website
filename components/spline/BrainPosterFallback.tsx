export function BrainPosterFallback() {
  return (
    <div
      role="img"
      aria-label="CARVIS hero görseli"
      className="relative w-full h-full overflow-hidden"
      style={{
        background:
          'radial-gradient(60% 60% at 70% 40%, rgb(var(--accent) / 0.10), transparent 60%), radial-gradient(50% 50% at 30% 70%, rgb(var(--accent) / 0.06), transparent 70%)',
      }}
    >
      <svg
        viewBox="0 0 600 600"
        className="absolute inset-0 w-full h-full opacity-40"
        fill="none"
        stroke="rgb(var(--fg))"
        strokeWidth="0.4"
      >
        {Array.from({ length: 36 }).map((_, i) => {
          const angle = (i / 36) * Math.PI * 2;
          const r = 180;
          const cx = 300 + Math.cos(angle) * r;
          const cy = 300 + Math.sin(angle) * r;
          return <circle key={i} cx={cx} cy={cy} r="1.4" />;
        })}
        {Array.from({ length: 80 }).map((_, i) => {
          const a = Math.random() * Math.PI * 2;
          const r = 60 + Math.random() * 180;
          return (
            <circle
              key={'p' + i}
              cx={300 + Math.cos(a) * r}
              cy={300 + Math.sin(a) * r}
              r={Math.random() * 1.2 + 0.3}
              opacity={0.3 + Math.random() * 0.5}
            />
          );
        })}
      </svg>
    </div>
  );
}
