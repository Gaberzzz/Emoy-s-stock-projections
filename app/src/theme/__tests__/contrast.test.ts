import { contrastRatio } from '../contrast';
import { dark, light, type Palette } from '../palettes';

/** Every text colour against every background it is drawn on (002 FR-005, SC-005). */
function pairs(p: Palette): [string, string, string][] {
  const c = p.colors;
  const out: [string, string, string][] = [
    ['text on bg', c.text, c.bg],
    ['text on card', c.text, c.card],
    ['muted on bg', c.muted, c.bg],
    ['muted on card', c.muted, c.card],
    ['link on card', c.primary, c.card],
    ['link on bg', c.primary, c.bg],
    ['button text on primary', c.primaryText, c.primary],
    ['danger on card', c.danger, c.card],
    ['loss on card', c.loss, c.card],
    ['gain on card', c.gain, c.card],
    ['text on banner', c.text, c.banner],
    ['text on table header', c.text, c.surfaceAlt],
    ['text on step column', c.text, c.stepBg],
    ['text on tabs', c.text, c.tabsBg],
    ['muted on tabs', c.muted, c.tabsBg],
    ['chart ink', p.chart.ink, p.chart.surface],
    ['chart secondary ink', p.chart.inkSecondary, p.chart.surface],
    ['muted on chart', c.muted, p.chart.surface],
  ];
  for (const [band, { bg, fg }] of Object.entries(p.band)) out.push([`${band} chip`, fg, bg]);
  return out;
}

describe('contrastRatio', () => {
  it('matches WCAG for black on white and equal colours', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5);
  });
});

describe.each([light, dark])('$name palette contrast ≥ 4.5:1', (palette) => {
  it.each(pairs(palette))('%s', (_label, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it('uses the same token names as the light palette', () => {
    expect(Object.keys(palette.colors).sort()).toEqual(Object.keys(light.colors).sort());
    expect(Object.keys(palette.band).sort()).toEqual(Object.keys(light.band).sort());
  });
});
