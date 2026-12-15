import { light } from './palettes';

export { ThemeProvider, makeStyles, useTheme } from './ThemeProvider';
export { light, space, type Band, type Colors, type Palette } from './palettes';
export { motion, useReducedMotion } from './motion';

/**
 * Light-palette constants for code not yet converted to `useTheme()`.
 * @deprecated use `useTheme()` / `makeStyles()` so dark mode applies.
 */
export const colors = light.colors;
/** @deprecated use `useTheme().band`. */
export const bandColors = light.band;
