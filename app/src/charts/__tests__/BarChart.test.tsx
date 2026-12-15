import { fireEvent, render, screen } from '@testing-library/react-native';
import { argb, svgFill } from '../../testing/svgColor';
import { light } from '../../theme';
import { BarChart } from '../BarChart';

const bars = [
  { key: 'a', label: '4.53', value: 2730, description: 'Net profit at 4.53: 2,730.00' },
  { key: 'b', label: '1.50', value: -300, description: 'Net profit at 1.50: -300.00' },
  { key: 'c', label: '6.53', value: 4730, description: 'Net profit at 6.53: 4,730.00' },
];

describe('BarChart (002 US1, FR-016/FR-018)', () => {
  it('draws one bar per value with a zero line', async () => {
    await render(<BarChart bars={bars} summary="Net profit by target sell rate" />);
    expect(screen.getAllByTestId(/^bar-/)).toHaveLength(3);
    expect(screen.getByTestId('zero-line')).toBeOnTheScreen();
    expect(screen.getByLabelText('Net profit by target sell rate')).toBeOnTheScreen();
  });

  it('colours losses with the loss colour and gains with the gain colour', async () => {
    await render(<BarChart bars={bars} summary="s" />);
    expect(svgFill(screen.getByTestId('bar-b'))).toBe(argb(light.chart.negative));
    expect(svgFill(screen.getByTestId('bar-a'))).toBe(argb(light.chart.positive));
  });

  it('every bar has a hit target labelled with its exact table value, and tapping shows it', async () => {
    await render(<BarChart bars={bars} summary="s" />);
    const target = screen.getByRole('button', { name: 'Net profit at 4.53: 2,730.00' });
    await fireEvent.press(target);
    expect(screen.getByTestId('chart-callout')).toHaveTextContent('Net profit at 4.53: 2,730.00');
  });

  it('handles a single bar', async () => {
    await render(<BarChart bars={[bars[0]!]} summary="s" />);
    expect(screen.getAllByTestId(/^bar-/)).toHaveLength(1);
  });
});
