/**
 * Colour palettes. Light and dark share the same token names so every component reads
 * `useTheme().colors.x` and works in both (002 research R3). Contrast of every text pair is
 * checked by theme/__tests__/contrast.test.ts.
 */
import type { ClassBand, PlayBand } from '../calc/types';

export type Band = ClassBand | PlayBand;

export interface Colors {
  bg: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  primaryText: string;
  danger: string;
  loss: string;
  gain: string;
  banner: string;
  /** Table header and segmented-control backgrounds. */
  surfaceAlt: string;
  /** Fixed first column of result grids. */
  stepBg: string;
  tabsBg: string;
}

/**
 * Chart colours from the data-viz reference palette (validated for colour-blind separation on
 * the matching surface). Categorical slots are used in fixed order, never cycled.
 */
export interface ChartColors {
  surface: string;
  /** Categorical slots 1–8. */
  series: string[];
  /** Diverging poles for gains and losses (blue ↔ red). */
  positive: string;
  negative: string;
  grid: string;
  axis: string;
  ink: string;
  inkSecondary: string;
}

export interface Palette {
  name: 'light' | 'dark';
  colors: Colors;
  chart: ChartColors;
  /** Band chips and chart cells. Bands are always labelled in text too, never colour alone. */
  band: Record<Band, { bg: string; fg: string }>;
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

export const light: Palette = {
  name: 'light',
  colors: {
    bg: '#F7F8FA',
    card: '#FFFFFF',
    text: '#1A1D21',
    muted: '#5C6470',
    border: '#D9DDE3',
    primary: '#0B5CAD',
    primaryText: '#FFFFFF',
    danger: '#B3261E',
    loss: '#B3261E',
    gain: '#0B6E4F',
    banner: '#FFF4D6',
    surfaceAlt: '#EEF1F5',
    stepBg: '#F6F7F9',
    tabsBg: '#E6E9EE',
  },
  chart: {
    surface: '#FFFFFF',
    series: [
      '#257de0',
      '#f47230',
      '#00b894',
      '#f2a600',
      '#ee7fac',
      '#008a17',
      '#6a4ce2',
      '#ec4647',
    ],
    positive: '#257de0',
    negative: '#ec4647',
    grid: '#e7e7e7',
    axis: '#c2c2c2',
    ink: '#191919',
    inkSecondary: '#666666',
  },
  // Okabe–Ito colour-blind-safe hues as light tints with dark text.
  band: {
    PARTIAL_RECOVERY: { bg: '#FBD9C4', fg: '#7A2E00' },
    COST_RECOVERED: { bg: '#FCE7B2', fg: '#5C4100' },
    PROFIT_LOCKED: { bg: '#BFE8DA', fg: '#00513A' },
    OVER_LIQUIDATION: { bg: '#C6DDF0', fg: '#003A63' },
    CAPITAL_GAP: { bg: '#FBD9C4', fg: '#7A2E00' },
    BREAKEVEN: { bg: '#FCE7B2', fg: '#5C4100' },
    PROFIT_ZONE: { bg: '#BFE8DA', fg: '#00513A' },
  },
};
