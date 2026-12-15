import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { newPosition } from '../../domain/position';
import { examplePosition } from '../../domain/examples';
import { appDataOf, type Position } from '../../domain/types';
import { renderScreen } from '../../testing/renderScreen';
import { AnalysesScreen } from '../AnalysesScreen';
import { PositionsListScreen } from '../PositionsListScreen';

const D = (n: number) => `2026-12-0${n}T00:00:00.000Z`;
function pos(id: string, name: string, shares: number, price: number, day: number): Position {
  return {
    ...newPosition({ id, now: D(day), name }),
    lots: [{ id: `${id}-l`, shares, averagePrice: price }],
  };
}

type HeaderOptions = { headerRight?: () => ReactElement };
const headerOf = (navigation: { setOptions: jest.Mock }): HeaderOptions =>
  ([...navigation.setOptions.mock.calls] as [HeaderOptions][])
    .reverse()
    .find(([o]) => o.headerRight)?.[0] ?? {};

const rowOrder = () =>
  screen
    .getAllByRole('button', { name: /^Open / })
    .map((b) => b.props.accessibilityLabel as string);

describe('Sorting (002 US4)', () => {
  it('the Sort sheet reorders the list and saves the choice', async () => {
    const data = appDataOf([
      pos('a', 'KEEL', 100, 5, 1),
      pos('b', 'ABC', 900, 2, 2),
      pos('c', 'MBT', 30, 3, 3),
    ]);
    const { navigation, getData } = await renderScreen(
      PositionsListScreen,
      'PositionsList',
      undefined,
      data,
    );
    // Default: last updated, newest first.
    expect(rowOrder()).toEqual(['Open MBT', 'Open ABC', 'Open KEEL']);

    await fireEvent.press(screen.getByRole('button', { name: /^Sorted by .*Change sort$/ }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Name, A to Z' }));
    expect(rowOrder()).toEqual(['Open ABC', 'Open KEEL', 'Open MBT']);
    expect(getData().preferences.positionSort).toEqual({ field: 'name', dir: 'asc' });

    // The same sheet also opens from the header's Sort button.
    await render(headerOf(navigation).headerRight!());
    expect(screen.getByRole('button', { name: 'Sort positions' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Settings' })).toBeOnTheScreen();
  });

  it('a saved sort is applied when the app opens', async () => {
    const data = appDataOf([
      pos('a', 'KEEL', 100, 5, 1),
      pos('b', 'ABC', 900, 2, 2),
      pos('c', 'MBT', 30, 3, 3),
    ]);
    data.preferences.positionSort = { field: 'netExpense', dir: 'desc' };
    await renderScreen(PositionsListScreen, 'PositionsList', undefined, data);
    expect(rowOrder()).toEqual(['Open ABC', 'Open KEEL', 'Open MBT']);
  });

  it('reverse toggles flip table columns and chart rows, and are saved', async () => {
    const keel = examplePosition({ id: 'p1', now: D(1) });
    const { getData } = await renderScreen(
      AnalysesScreen,
      'Analyses',
      { positionId: 'p1' },
      appDataOf([keel]),
    );
    await fireEvent.press(screen.getByRole('tab', { name: 'Liquidation' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Show as table' }));

    const columns = () =>
      screen
        .getAllByLabelText(/^Target sell rate /)
        .map((t) => t.props.accessibilityLabel as string);
    const before = columns();
    expect(before.length).toBeGreaterThan(1);
    await fireEvent.press(screen.getByRole('switch', { name: 'Reverse TSR columns' }));
    expect(columns()).toEqual([...before].reverse());
    expect(getData().preferences.reverseTsrs).toBe(true);
    expect(screen.getByRole('switch', { name: 'Reverse TSR columns' })).toBeChecked();

    await fireEvent.press(screen.getByRole('button', { name: 'Show as chart' }));
    const xs = () =>
      screen
        .getAllByRole('button', { name: / sold: / })
        .map((b) => (b.props.accessibilityLabel as string).split(' sold:')[0]);
    const chartBefore = xs();
    await fireEvent.press(screen.getByRole('switch', { name: 'Reverse % sold rows' }));
    expect(xs()).toEqual([...chartBefore].reverse());
    expect(getData().preferences.reverseSteps).toBe(true);
  });
});
