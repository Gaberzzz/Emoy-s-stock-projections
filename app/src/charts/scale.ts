/** Small, pure helpers for chart geometry. */

export interface Domain {
  min: number;
  max: number;
}

/** "Nice" tick values covering [min, max], always including 0 when the range spans it. */
export function niceTicks(min: number, max: number, count = 4): number[] {
  let lo = Math.min(min, 0);
  let hi = Math.max(max, 0);
  if (lo === hi) {
    hi = lo === 0 ? 1 : Math.abs(lo) * 1.2;
    if (lo < 0) hi = 0;
  }
  const raw = (hi - lo) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  lo = Math.floor(lo / step) * step;
  hi = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v / step) * step);
  return ticks;
}

/** Maps a value in the domain to a coordinate in [from, to]. */
export function linear(domain: Domain, from: number, to: number) {
  const span = domain.max - domain.min || 1;
  return (v: number) => from + ((v - domain.min) / span) * (to - from);
}

/** Compact axis text: in full under 10,000, then 10K / 1.2M. */
export function compactNumber(v: number): string {
  const a = Math.abs(v);
  if (a >= 1e6) return `${+(v / 1e6).toFixed(1)}M`;
  if (a >= 1e4) return `${+(v / 1e3).toFixed(1)}K`;
  return v.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

/**
 * SVG path for a bar with a 4px rounded data end and a square end at the baseline.
 * `top` and `bottom` are pixel ys; the data end is `top` for gains and `bottom` for losses.
 */
export function barPath(x: number, w: number, y0: number, y1: number, dataEndUp: boolean): string {
  const top = Math.min(y0, y1);
  const bottom = Math.max(y0, y1);
  const h = bottom - top;
  const r = Math.min(4, w / 2, h);
  if (h <= 0) return `M${x},${top}h${w}v0h${-w}Z`;
  if (dataEndUp) {
    return `M${x},${bottom}V${top + r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top + r}V${bottom}Z`;
  }
  return `M${x},${top}H${x + w}V${bottom - r}Q${x + w},${bottom} ${x + w - r},${bottom}H${x + r}Q${x},${bottom} ${x},${bottom - r}Z`;
}
