import { fireEvent, render, screen } from '@testing-library/react-native';
import { light } from '../../theme';
import { HeatGrid } from '../HeatGrid';
import { LevelGauge } from '../LevelGauge';

describe('HeatGrid (002 US1)', () => {
  const cells = [
    [
      {
        text: '-94.00',
        band: 'CAPITAL_GAP' as const,
        description: '20% sold at 8.53: -94.00 · Capital Gap',
      },
      {
        text: '306.00',
        band: 'BREAKEVEN' as const,
        description: '20% sold at 10.53: 306.00 · Breakeven',
      },
    ],
  ];

  it('colours each cell with its band colour and labels it "value · band"', async () => {
    const onSelect = jest.fn();
    await render(
      <HeatGrid
        rowLabels={['20%']}
        colLabels={['@ 8.53', '@ 10.53']}
        cell={(i, j) => cells[i]![j]!}
        onSelect={onSelect}
        summary="To Play by % sold and target sell rate"
      />,
    );
    const target = screen.getByRole('button', { name: '20% sold at 8.53: -94.00 · Capital Gap' });
    expect(target).toHaveStyle({ backgroundColor: light.band.CAPITAL_GAP.bg });
    await fireEvent.press(target);
    expect(onSelect).toHaveBeenCalledWith(0, 0);
  });

  it('shows "—" for a cell without a value', async () => {
    await render(
      <HeatGrid
        rowLabels={['20%']}
        colLabels={['@ 8.53']}
        cell={() => ({ text: '—', band: null, description: 'no value' })}
        summary="s"
      />,
    );
    expect(screen.getByText('—')).toBeOnTheScreen();
  });
});

describe('LevelGauge (002 US1, "levels")', () => {
  it('places M on the 1 / 1.5 / 2.5 ladder', async () => {
    await render(
      <LevelGauge
        value={1.09}
        valueText="1.09"
        thresholds={[1, 1.5, 2.5]}
        bands={['PARTIAL_RECOVERY', 'COST_RECOVERED', 'PROFIT_LOCKED', 'OVER_LIQUIDATION']}
        title="30% sold at 6.53"
      />,
    );
    expect(screen.getAllByTestId(/^level-/)).toHaveLength(4);
    expect(screen.getByText('1.5')).toBeOnTheScreen();
    expect(
      screen.getByLabelText('30% sold at 6.53: 1.09, in Cost Recovered (1 to 1.5)'),
    ).toBeOnTheScreen();
  });

  it('places x on the 0 / threshold ladder', async () => {
    await render(
      <LevelGauge
        value={-94}
        valueText="-94.00"
        thresholds={[0, 350]}
        bands={['CAPITAL_GAP', 'BREAKEVEN', 'PROFIT_ZONE']}
        title="20% sold at 8.53"
      />,
    );
    expect(
      screen.getByLabelText('20% sold at 8.53: -94.00, in Capital Gap (below 0)'),
    ).toBeOnTheScreen();
  });
});
