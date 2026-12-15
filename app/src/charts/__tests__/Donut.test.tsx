import { render, screen } from '@testing-library/react-native';
import { Donut } from '../Donut';

describe('Donut (002 US1, FR-017)', () => {
  it('draws one slice per non-zero value with a legend showing value and share', async () => {
    await render(
      <Donut
        slices={[
          { key: 'recovered', label: 'Recovered by sales', value: 543.6 },
          { key: 'atRisk', label: 'Still at risk', value: 135.2 },
          { key: 'profit', label: 'House-money profit', value: 0 },
        ]}
        formatValue={(v) => v.toFixed(2)}
        summary="Cost split"
      />,
    );
    expect(screen.getAllByTestId(/^slice-/)).toHaveLength(2);
    expect(screen.getByText('Recovered by sales')).toBeOnTheScreen();
    expect(screen.getByText('543.60 · 80%')).toBeOnTheScreen();
    expect(screen.queryByText('House-money profit')).toBeNull();
    expect(
      screen.getByLabelText(
        'Cost split: Recovered by sales 543.60 (80%); Still at risk 135.20 (20%)',
      ),
    ).toBeOnTheScreen();
  });

  it('draws a full ring for a single slice', async () => {
    await render(
      <Donut
        slices={[{ key: 'atRisk', label: 'Still at risk', value: 1800 }]}
        formatValue={(v) => v.toFixed(2)}
        summary="Cost split"
      />,
    );
    expect(screen.getAllByTestId(/^slice-/)).toHaveLength(1);
    expect(screen.getByText('1800.00 · 100%')).toBeOnTheScreen();
  });
});
