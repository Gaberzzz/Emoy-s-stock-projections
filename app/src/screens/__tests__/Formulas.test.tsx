import { fireEvent, screen } from '@testing-library/react-native';
import { examplePosition } from '../../domain/examples';
import {
  appDataOf,
  DEFAULT_CLASS_THRESHOLDS,
  type AppData,
  type FormulaProfile,
} from '../../domain/types';
import { autoConfirmAlerts, renderScreen } from '../../testing/renderScreen';
import { AnalysesScreen } from '../AnalysesScreen';
import { FormulasScreen } from '../FormulasScreen';

const NOW = '2026-12-15T10:00:00.000Z';
const keelData = (): AppData => appDataOf([examplePosition({ id: 'p1', now: NOW })]);
const profile = (expressions: FormulaProfile['expressions']): FormulaProfile => ({
  expressions,
  classThresholds: { ...DEFAULT_CLASS_THRESHOLDS },
  breakevenFloor: 0,
  revision: 1,
  updatedAt: NOW,
});
const TABS = ['Projection', 'Liquidation', 'Classification', 'To Play'];

async function openAnalyses(data: AppData) {
  return renderScreen(AnalysesScreen, 'Analyses', { positionId: 'p1' }, data);
}

describe('Custom formulas (002 US5)', () => {
  afterEach(() => jest.restoreAllMocks());

  it('shows inline errors and keeps Save disabled while a formula is invalid', async () => {
    const { getData, navigation } = await renderScreen(
      FormulasScreen,
      'Formulas',
      undefined,
      keelData(),
    );
    const np = screen.getByLabelText('Net Profit (NP)');
    await fireEvent.changeText(np, 'GP - XYZ');
    expect(
      screen.getByText("`XYZ` isn't a value you can use here. Allowed: TS, NE, AP, TSR, GP."),
    ).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Save formulas' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', { name: 'Save formulas' }));
    expect(getData().formulaProfile).toBeNull();

    await fireEvent.changeText(screen.getByLabelText('Profit Locked starts at M ='), '0.5');
    await fireEvent.changeText(np, 'GP - NE - 20');
    expect(screen.getByText(/Band limits must go up/)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Save formulas' })).toBeDisabled();

    await fireEvent.changeText(screen.getByLabelText('Profit Locked starts at M ='), '1.5');
    expect(screen.getByText('On KEEL @ 4.53: 2,710.00')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Save formulas' })).toBeEnabled();
    await fireEvent.press(screen.getByRole('button', { name: 'Save formulas' }));
    expect(getData().formulaProfile).toMatchObject({
      expressions: { NP: 'GP - NE - 20' },
      revision: 1,
    });
    expect(navigation.goBack).toHaveBeenCalled();
  });

  it('after saving NP = GP - NE - 20, Projection @ 4.53 reads 2,710.00 with the marker on every tab and chart', async () => {
    const data = keelData();
    data.formulaProfile = profile({ NP: 'GP - NE - 20' });
    const { navigation } = await openAnalyses(data);
    expect(screen.getByText('2,710.00')).toBeOnTheScreen();
    for (const tab of TABS) {
      await fireEvent.press(screen.getByRole('tab', { name: tab }));
      for (const view of ['Show as table', 'Show as chart']) {
        const toggle = screen.queryByRole('button', { name: view });
        if (toggle) await fireEvent.press(toggle);
        expect(screen.getByText('Custom formula · app-wide, revision 1')).toBeOnTheScreen();
      }
    }
    await fireEvent.press(
      screen.getByRole('link', { name: /^Custom formula · app-wide, revision 1/ }),
    );
    expect(navigation.navigate).toHaveBeenCalledWith('FormulaInfo', { positionId: 'p1' });
  });

  it('cells a custom formula cannot calculate show "—" with the reason', async () => {
    const data = keelData();
    data.formulaProfile = profile({ M: 'p * TSR / (AP - 1.80)' });
    await openAnalyses(data);
    await fireEvent.press(screen.getByRole('tab', { name: 'Classification' }));
    const toggle = screen.queryByRole('button', { name: 'Show as table' });
    if (toggle) await fireEvent.press(toggle);
    const failed = screen.getAllByRole('button', {
      name: 'Not calculated: This formula divides by zero here.',
    });
    expect(failed.length).toBeGreaterThan(0);
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
  });

  it('a position override applies to that position only and is marked as such', async () => {
    const data = keelData();
    data.positions[0] = { ...data.positions[0]!, formulaOverride: profile({ NP: 'GP - NE - 50' }) };
    await openAnalyses(data);
    expect(screen.getByText('2,680.00')).toBeOnTheScreen();
    expect(screen.getByText('Custom formula · this position, revision 1')).toBeOnTheScreen();
  });

  it('Reset to default restores 2,730.00 and removes the marker', async () => {
    autoConfirmAlerts();
    const data = keelData();
    data.formulaProfile = profile({ NP: 'GP - NE - 20' });
    const { getData } = await renderScreen(FormulasScreen, 'Formulas', undefined, data);
    expect(screen.getByText(/^Revision 1 · saved/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Reset to default' }));
    expect(getData().formulaProfile).toBeNull();

    await openAnalyses(getData());
    expect(screen.getByText('2,730.00')).toBeOnTheScreen();
    expect(screen.queryByText(/^Custom formula/)).toBeNull();
  });
});
