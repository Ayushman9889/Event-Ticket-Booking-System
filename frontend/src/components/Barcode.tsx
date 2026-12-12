/** Pseudo-random but deterministic bar layout (x, width in a 0–100 viewBox) for a string. */
function barsFor(value: string): { x: number; w: number }[] {
  let seed = [...value].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const next = () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return seed / 2 ** 32;
  };
  const bars: { x: number; w: number }[] = [];
  for (let x = 0; x < 100; ) {
    const w = 0.6 + Math.floor(next() * 4) * 0.55;
    bars.push({ x, w });
    x += w + 0.5 + next() * 1.4;
  }
  return bars;
}

/** Decorative barcode generated from a string (e.g. an event code). */
export function Barcode({ value, className = '' }: { value: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 20" preserveAspectRatio="none" className={className} aria-hidden="true">
      {barsFor(value).map((b, i) => (
        <rect key={i} x={b.x} y="0" width={b.w} height="20" fill="currentColor" />
      ))}
    </svg>
  );
}
