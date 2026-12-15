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

export interface Palette {
  name: 'light' | 'dark';
  colors: Colors;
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
