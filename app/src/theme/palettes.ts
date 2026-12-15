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

/**
 * Dark palette: its own steps, not an automatic inversion. Chart colours are the data-viz
 * palette's dark steps, validated on the #191919 surface.
 */
export const dark: Palette = {
  name: 'dark',
  colors: {
    bg: '#0B0B0B',
    card: '#191919',
    text: '#EFEFEF',
    muted: '#A3A9B2',
    border: '#34383E',
    primary: '#6AABF1',
    primaryText: '#0B0B0B',
    danger: '#FF8A80',
    loss: '#FF8A80',
    gain: '#53C556',
    banner: '#3A2F10',
    surfaceAlt: '#24272C',
    stepBg: '#1F2226',
    tabsBg: '#24272C',
  },
  chart: {
    surface: '#191919',
    series: [
      '#338ced',
      '#e76624',
      '#00a888',
      '#d28e05',
      '#e24d8b',
      '#0aac23',
      '#9887ef',
      '#eb6263',
    ],
    positive: '#338ced',
    negative: '#eb6263',
    grid: '#303030',
    axis: '#474747',
    ink: '#efefef',
    inkSecondary: '#9c9c9c',
  },
  band: {
    PARTIAL_RECOVERY: { bg: '#5A2A10', fg: '#FFD9C2' },
    COST_RECOVERED: { bg: '#4A3905', fg: '#FFE6A6' },
    PROFIT_LOCKED: { bg: '#0E4A38', fg: '#BDF0DC' },
    OVER_LIQUIDATION: { bg: '#123E63', fg: '#CFE4F7' },
    CAPITAL_GAP: { bg: '#5A2A10', fg: '#FFD9C2' },
    BREAKEVEN: { bg: '#4A3905', fg: '#FFE6A6' },
    PROFIT_ZONE: { bg: '#0E4A38', fg: '#BDF0DC' },
  },
};

export const palettes = { light, dark } as const;
