import { fireEvent, screen } from '@testing-library/react-native';
import { examplePosition } from '../../domain/examples';
import { appDataOf, type Position } from '../../domain/types';
import { renderScreen } from '../../testing/renderScreen';
import { AnalysesScreen } from '../AnalysesScreen';

const NOW = '2026-12-15T10:00:00.000Z';
const keel = () => examplePosition({ id: 'p1', now: NOW });

function setup(position: Position = keel()) {
  return renderScreen(
    AnalysesScreen,
    'Analyses',
    { positionId: position.id },
    appDataOf([position]),
  );
}

describe('Analyses charts (002 US1)', () => {
  it('Projection chart: one bar per TSR, 4.53 reads 2,730.00, and the choice is saved', async () => {
    const { getData } = await setup();
    await fireEvent.press(screen.getByRole('button', { name: 'Show as chart' }));
    expect(screen.getAllByTestId(/^bar-/)).toHaveLength(5);
    expect(
      screen.getByRole('button', { name: 'Net profit if all sold at 4.53: 2,730.00' }),
    ).toBeOnTheScreen();
    // data-model.md Preferences.analysisView
    expect(getData().preferences.analysisView.projection).toBe('chart');
  });

  it('Liquidation chart: one line per TSR', async () => {
    await setup();
    await fireEvent.press(screen.getByRole('tab', { name: 'Liquidation' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Show as chart' }));
    expect(screen.getAllByTestId(/^line-/)).toHaveLength(5);
  });

  it('To Play chart: 20% @ 8.53 reads -94.00 · Capital Gap and opens its level', async () => {
    await setup();
    await fireEvent.press(screen.getByRole('tab', { name: 'To Play' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Show as chart' }));
    const cell = screen.getByRole('button', { name: '20% sold at 8.53: -94.00 · Capital Gap' });
    await fireEvent.press(cell);
    expect(
      screen.getByLabelText('20% sold at 8.53: -94.00, in Capital Gap (below 0)'),
    ).toBeOnTheScreen();
  });

  it('Classification chart: 30% @ 6.53 reads 1.09 · Cost Recovered', async () => {
    await setup();
    await fireEvent.press(screen.getByRole('tab', { name: 'Classification' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Show as chart' }));
    expect(
      screen.getByRole('button', { name: '30% sold at 6.53: 1.09 · Cost Recovered' }),
    ).toBeOnTheScreen();
  });

  it('shows the cost donut in the summary', async () => {
    await setup();
    expect(
      screen.getByLabelText(/^Cost split: Still at risk 1,800.00 \(100%\)$/),
    ).toBeOnTheScreen();
  });

  it('keeps the same empty state as the table when there are no lots', async () => {
    await setup({ ...keel(), lots: [] });
    expect(screen.getByText('Add a lot to see the analyses.')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Show as chart' })).toBeNull();
  });

  it('house money: Classification chart shows the house-money note instead of a grid', async () => {
    const p: Position = {
      ...keel(),
      sales: [{ id: 's1', shares: 500, price: 5, date: '2026-12-01' }],
    };
    await setup(p);
    await fireEvent.press(screen.getByRole('tab', { name: 'Classification' }));
    expect(screen.getByText(/^Cost fully recovered — house money/)).toBeOnTheScreen();
  });

  it('opens on the saved view (Preferences.analysisView)', async () => {
    const data = appDataOf([keel()]);
    data.preferences.analysisView.projection = 'chart';
    await renderScreen(AnalysesScreen, 'Analyses', { positionId: 'p1' }, data);
    expect(screen.getAllByTestId(/^bar-/)).toHaveLength(5);
  });
});
