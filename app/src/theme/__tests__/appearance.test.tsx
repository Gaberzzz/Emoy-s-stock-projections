import { fireEvent, render, screen } from '@testing-library/react-native';
import { Appearance, Pressable, Text } from 'react-native';
import { appDataOf, type Appearance as AppearancePref } from '../../domain/types';
import { AppStateProvider, useAppState, usePreferences } from '../../state/AppState';
import { AppearanceProvider } from '../AppearanceProvider';
import { useTheme } from '../ThemeProvider';

function Probe() {
  const t = useTheme();
  const [, set] = usePreferences();
  const { data } = useAppState();
  return (
    <>
      <Text>{`palette:${t.name}`}</Text>
      <Text>{`pref:${data.preferences.appearance}`}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="go dark"
        onPress={() => set({ appearance: 'dark' })}
      />
    </>
  );
}

async function setup(appearance: AppearancePref, systemScheme: 'light' | 'dark') {
  const data = appDataOf([]);
  data.preferences.appearance = appearance;
  await render(
    <AppStateProvider initialData={data}>
      <AppearanceProvider systemScheme={systemScheme}>
        <Probe />
      </AppearanceProvider>
    </AppStateProvider>,
  );
}

describe('Appearance (002 US2, FR-004; data-model.md Preferences.appearance)', () => {
  let setScheme: jest.SpyInstance;
  beforeEach(() => {
    setScheme = jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => undefined);
  });
  afterEach(() => jest.restoreAllMocks());

  it('"Match phone" follows a dark phone and removes any override', async () => {
    await setup('system', 'dark');
    expect(screen.getByText('palette:dark')).toBeOnTheScreen();
    expect(setScheme).toHaveBeenLastCalledWith('auto');
  });

  it('"Match phone" follows a light phone', async () => {
    await setup('system', 'light');
    expect(screen.getByText('palette:light')).toBeOnTheScreen();
  });

  it('Light stays light on a dark phone and sets the native override', async () => {
    await setup('light', 'dark');
    expect(screen.getByText('palette:light')).toBeOnTheScreen();
    expect(setScheme).toHaveBeenLastCalledWith('light');
  });

  it('changing the preference switches the palette immediately and is stored', async () => {
    await setup('light', 'light');
    await fireEvent.press(screen.getByRole('button', { name: 'go dark' }));
    expect(screen.getByText('palette:dark')).toBeOnTheScreen();
    expect(screen.getByText('pref:dark')).toBeOnTheScreen();
    expect(setScheme).toHaveBeenLastCalledWith('dark');
  });
});
