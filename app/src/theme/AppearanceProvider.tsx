import { useEffect, type ReactNode } from 'react';
import { Appearance, useColorScheme } from 'react-native';
import { usePreferences } from '../state/AppState';
import { palettes } from './palettes';
import { ThemeProvider } from './ThemeProvider';

/**
 * Applies the saved appearance (002 FR-004, research R3): "Match phone" follows the phone,
 * Light / Dark override it. The override is also sent to the OS so native alerts and pickers
 * match.
 */
export function AppearanceProvider({
  children,
  systemScheme,
}: {
  children: ReactNode;
  /** For tests: the phone's scheme. Defaults to the live value. */
  systemScheme?: 'light' | 'dark' | null;
}) {
  const [prefs] = usePreferences();
  const live = useColorScheme();
  const appearance = prefs.appearance;

  useEffect(() => {
    // Native only (not on web); the app's own colours follow `resolved` either way.
    if (typeof Appearance.setColorScheme === 'function')
      Appearance.setColorScheme(appearance === 'system' ? 'auto' : appearance);
  }, [appearance]);

  const phone = systemScheme !== undefined ? systemScheme : live;
  const resolved = appearance === 'system' ? (phone === 'dark' ? 'dark' : 'light') : appearance;
  return <ThemeProvider palette={palettes[resolved]}>{children}</ThemeProvider>;
}
