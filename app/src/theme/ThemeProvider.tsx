import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import { light, type Palette } from './palettes';

const ThemeContext = createContext<Palette>(light);

/** Provides the active palette. Screens rendered without a provider get the light palette. */
export function ThemeProvider({ children, palette }: { children: ReactNode; palette?: Palette }) {
  return <ThemeContext.Provider value={palette ?? light}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Palette {
  return useContext(ThemeContext);
}

/**
 * Builds a `useStyles()` hook whose styles follow the active palette:
 *   const useStyles = makeStyles((t) => ({ text: { color: t.colors.text } }));
 */
type NamedStyles = Record<string, ViewStyle | TextStyle | ImageStyle>;

export function makeStyles<T extends NamedStyles>(build: (theme: Palette) => T): () => T {
  return function useStyles() {
    const theme = useTheme();
    return useMemo(() => StyleSheet.create(build(theme)) as T, [theme]);
  };
}
