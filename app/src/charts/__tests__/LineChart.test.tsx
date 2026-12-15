import { fireEvent, render, screen } from '@testing-library/react-native';
import { LineChart } from '../LineChart';

const props = {
  xLabels: ['10%', '20%', '30%'],
  series: [
    { key: '4.53', label: '@ 4.53', values: [453, 906, 1359] },
    { key: '6.53', label: '@ 6.53', values: [653, 1306, 1959] },
  ],
  formatValue: (v: number) => v.toFixed(2),
  xTitle: '% sold',
  summary: 'Cash realized by % sold',
};

describe('LineChart (002 US1)', () => {
  it('draws one line per series with a legend', async () => {
    await render(<LineChart {...props} />);
    expect(screen.getAllByTestId(/^line-/)).toHaveLength(2);
    expect(screen.getByText('@ 4.53')).toBeOnTheScreen();
    expect(screen.getByText('@ 6.53')).toBeOnTheScreen();
  });

  it('draws a marker per point', async () => {
    await render(<LineChart {...props} />);
    expect(screen.getAllByTestId(/^point-/)).toHaveLength(6);
  });

  it('labels each % sold column with every series value, and tapping shows them', async () => {
    await render(<LineChart {...props} />);
    const col = screen.getByRole('button', { name: '30% sold: @ 6.53 1959.00; @ 4.53 1359.00' });
    await fireEvent.press(col);
    expect(screen.getByTestId('chart-callout')).toHaveTextContent(
      '30% sold: @ 6.53 1959.00; @ 4.53 1359.00',
    );
  });

  it('handles a single % sold step', async () => {
    await render(
      <LineChart {...props} xLabels={['50%']} series={[{ key: 'a', label: 'a', values: [10] }]} />,
    );
    expect(screen.getAllByTestId(/^point-/)).toHaveLength(1);
  });

  it('shows at most 8 lines and says how many more are in the table', async () => {
    const many = Array.from({ length: 10 }, (_, i) => ({
      key: `s${i}`,
      label: `@ ${i}`,
      values: [i, 2 * i, 3 * i],
    }));
    await render(<LineChart {...props} series={many} />);
    expect(screen.getAllByTestId(/^line-/)).toHaveLength(8);
    expect(screen.getByText(/2 more target sell rates are in the table/)).toBeOnTheScreen();
  });
});
