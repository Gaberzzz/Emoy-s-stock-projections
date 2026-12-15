import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { examplePosition } from '../../domain/examples';
import { appDataOf, emptyAppData } from '../../domain/types';
import { autoConfirmAlerts, renderScreen } from '../../testing/renderScreen';
import { AnalysesScreen } from '../AnalysesScreen';
import { PositionsListScreen } from '../PositionsListScreen';

const NOW = '2026-12-15T10:00:00.000Z';
const keel = () => examplePosition({ id: 'p1', now: NOW });

type HeaderOptions = { headerRight?: () => ReactElement };
function lastHeader(navigation: { setOptions: jest.Mock }): HeaderOptions {
  const calls = navigation.setOptions.mock.calls as [HeaderOptions][];
  return [...calls].reverse().find(([o]) => o.headerRight)?.[0] ?? {};
}

describe('One place per action (002 FR-002, contracts/ui-navigation.md)', () => {
  afterEach(() => jest.restoreAllMocks());

  it('list rows have one "More actions" menu with Edit, Duplicate and Delete', async () => {
    const confirm = autoConfirmAlerts();
    const { navigation, getData } = await renderScreen(
      PositionsListScreen,
      'PositionsList',
      undefined,
      appDataOf([keel()]),
    );
    expect(screen.queryByRole('button', { name: 'Edit KEEL' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Duplicate KEEL' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Delete KEEL' })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'More actions for KEEL' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Edit' }));
    expect(navigation.navigate).toHaveBeenCalledWith('PositionEditor', { positionId: 'p1' });

    await fireEvent.press(screen.getByRole('button', { name: 'More actions for KEEL' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Duplicate' }));
    expect(getData().positions).toHaveLength(2);

    await fireEvent.press(screen.getByRole('button', { name: 'More actions for KEEL (copy)' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Delete' }));
    expect(confirm).toHaveBeenCalled();
    expect(getData().positions.map((p) => p.name)).toEqual(['KEEL']);
  });

  it('shows "Add example (KEEL)" only when the list is empty', async () => {
    await renderScreen(PositionsListScreen, 'PositionsList', undefined, appDataOf([keel()]));
    expect(screen.queryByRole('button', { name: 'Add example (KEEL)' })).toBeNull();
  });

  it('empty list still offers the example', async () => {
    await renderScreen(PositionsListScreen, 'PositionsList', undefined, emptyAppData());
    expect(screen.getByRole('button', { name: 'Add example (KEEL)' })).toBeOnTheScreen();
  });

  it('Analyses: Edit and Sales live only in the header', async () => {
    const { navigation } = await renderScreen(
      AnalysesScreen,
      'Analyses',
      { positionId: 'p1' },
      appDataOf([keel()]),
    );
    expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Sales & what-if' })).toBeNull();

    const header = lastHeader(navigation);
    expect(header.headerRight).toBeDefined();
    await render(header.headerRight!());
    await fireEvent.press(screen.getByRole('button', { name: 'Edit position' }));
    expect(navigation.navigate).toHaveBeenCalledWith('PositionEditor', { positionId: 'p1' });
    await fireEvent.press(screen.getByRole('button', { name: 'Sales and what-if' }));
    expect(navigation.navigate).toHaveBeenCalledWith('Sales', { positionId: 'p1' });
  });

  it('Analyses empty state has a single "Add a lot" action', async () => {
    const { navigation } = await renderScreen(
      AnalysesScreen,
      'Analyses',
      { positionId: 'p1' },
      appDataOf([{ ...keel(), lots: [] }]),
    );
    expect(screen.getAllByRole('button')).toHaveLength(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Add a lot' }));
    expect(navigation.navigate).toHaveBeenCalledWith('PositionEditor', { positionId: 'p1' });
  });
});
