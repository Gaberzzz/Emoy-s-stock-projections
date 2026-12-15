/**
 * Choices for custom stock icons (002 FR-026). Every color carries white text or glyphs at
 * ≥ 4.5:1 (tested), so a badge is readable in light and dark mode.
 */
import type { IconName } from '../components/IconButton';

export const ICON_COLORS: readonly string[] = [
  '#1F5FAD', // blue
  '#0B7A75', // teal
  '#1E7B34', // green
  '#8A5A00', // amber
  '#B42318', // red
  '#A3195B', // magenta
  '#5B3CC4', // violet
  '#3F4A5A', // slate
];

export const ICON_SYMBOLS: readonly IconName[] = [
  'trending-up',
  'bar-chart',
  'pie-chart',
  'cash',
  'business',
  'rocket',
  'flash',
  'leaf',
  'medkit',
  'car-sport',
  'airplane',
  'cart',
  'restaurant',
  'game-controller',
  'hardware-chip',
  'globe',
  'diamond',
  'star',
];

export function isIconSymbol(name: string): name is IconName {
  return (ICON_SYMBOLS as readonly string[]).includes(name);
}
