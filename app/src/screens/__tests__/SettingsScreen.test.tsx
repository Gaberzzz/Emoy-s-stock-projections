import { fireEvent, screen } from '@testing-library/react-native';
import { CALC_VERSION } from '../../calc/version';
import { emptyAppData } from '../../domain/types';
import { renderScreen } from '../../testing/renderScreen';
import { SettingsScreen } from '../SettingsScreen';

describe('SettingsScreen (002 US2)', () => {
  it('offers Match phone / Light / Dark and stores the choice (Preferences.appearance)', async () => {
    const { getData } = await renderScreen(SettingsScreen, 'Settings', undefined, emptyAppData());
    expect(screen.getByRole('radio', { name: 'Match phone' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Dark' }));
    expect(getData().preferences.appearance).toBe('dark');
    expect(screen.getByRole('radio', { name: 'Dark' })).toBeChecked();
  });

  it('shows the app and calculation versions', async () => {
    await renderScreen(SettingsScreen, 'Settings', undefined, emptyAppData());
    expect(screen.getByText(`Calculation version ${CALC_VERSION}`)).toBeOnTheScreen();
    expect(screen.getByText(/^App version \d+\.\d+\.\d+$/)).toBeOnTheScreen();
  });
});
