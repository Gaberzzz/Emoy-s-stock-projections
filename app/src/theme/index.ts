import { light } from './palettes';

export { ThemeProvider, makeStyles, useTheme } from './ThemeProvider';
export { dark, light, palettes, space, type Band, type Colors, type Palette } from './palettes';
export { contrastRatio } from './contrast';
export { motion, useReducedMotion } from './motion';

/**
 * Light-palette constants for code not yet converted to `useTheme()`.
 * @deprecated use `useTheme()` / `makeStyles()` so dark mode applies.
 */
export const colors = light.colors;
/** @deprecated use `useTheme().band`. */
export const bandColors = light.band;
