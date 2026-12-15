import { fireEvent, screen } from '@testing-library/react-native';
import type { ComponentType } from 'react';
import { examplePosition } from '../../domain/examples';
import { appDataOf, type AppData, type CustomStock } from '../../domain/types';
import type { RootStackParamList, ScreenProps } from '../../navigation/types';
import { renderScreen } from '../../testing/renderScreen';
import { AnalysesScreen } from '../AnalysesScreen';
import { CustomStockEditorScreen } from '../CustomStockEditorScreen';
import { FormulaInfoScreen } from '../FormulaInfoScreen';
import { FormulasScreen } from '../FormulasScreen';
import { PositionEditorScreen } from '../PositionEditorScreen';
import { PositionsListScreen } from '../PositionsListScreen';
import { SalesScreen } from '../SalesScreen';
import { SettingsScreen } from '../SettingsScreen';
import { StockPickerScreen } from '../StockPickerScreen';

const NOW = '2026-12-15T10:00:00.000Z';
const mine: CustomStock = {
  id: 'c1',
  name: 'Keel Holdings',
  url: 'https://example.com/keel',
  icon: { kind: 'symbol', name: 'rocket', color: '#1F5FAD' },
  createdAt: NOW,
  updatedAt: NOW,
};
const data = (): AppData =>
  appDataOf(
    [{ ...examplePosition({ id: 'p1', now: NOW }), stockRef: { kind: 'catalog', ticker: 'KO' } }],
    {
      customStocks: [mine],
    },
  );

type Node = { props: Record<string, unknown>; children: (Node | string)[] };
const textOf = (n: Node | string): string =>
  typeof n === 'string' ? n : n.children.map(textOf).join('');

/** Every control a screen reader can reach has a name. */
function expectAllNamed() {
  for (const role of ['button', 'link', 'radio', 'switch', 'tab'] as const) {
    for (const el of screen.queryAllByRole(role)) {
      const node = el as unknown as Node;
      const name = (node.props.accessibilityLabel as string | undefined) ?? textOf(node);
      expect({ role, name: name.trim() }).toEqual({ role, name: expect.stringMatching(/\S/) });
    }
  }
}

const SCREENS: [
  string,
  ComponentType<ScreenProps<never>>,
  keyof RootStackParamList,
  object | undefined,
][] = [
  ['Positions list', PositionsListScreen as never, 'PositionsList', undefined],
  ['Position editor', PositionEditorScreen as never, 'PositionEditor', { positionId: 'p1' }],
  ['Sales', SalesScreen as never, 'Sales', { positionId: 'p1' }],
  ['Settings', SettingsScreen as never, 'Settings', undefined],
  ['Stock picker', StockPickerScreen as never, 'StockPicker', { positionId: 'p1' }],
  ['Custom stock editor', CustomStockEditorScreen as never, 'CustomStockEditor', { stockId: 'c1' }],
  ['Formulas', FormulasScreen as never, 'Formulas', { positionId: 'p1' }],
  ['Formula info', FormulaInfoScreen as never, 'FormulaInfo', { positionId: 'p1' }],
];

describe('Accessibility pass (002 T079, FR-003)', () => {
  it.each(SCREENS)('%s: every control has a name', async (_n, Screen, route, params) => {
    await renderScreen(Screen, route as never, params as never, data());
    expectAllNamed();
  });

  it.each(['Projection', 'Liquidation', 'Classification', 'To Play'])(
    'Analyses › %s: controls are named and charts have a summary',
    async (tab) => {
      await renderScreen(AnalysesScreen, 'Analyses', { positionId: 'p1' }, data());
      await fireEvent.press(screen.getByRole('tab', { name: tab }));
      expectAllNamed();
      await fireEvent.press(screen.getByRole('button', { name: 'Show as chart' }));
      expectAllNamed();
      const images = screen.getAllByRole('image');
      expect(images.length).toBeGreaterThan(0);
      for (const img of images) expect(String(img.props.accessibilityLabel ?? '')).toMatch(/\S/);
    },
  );

  it('menus can be closed without tapping outside', async () => {
    await renderScreen(PositionsListScreen, 'PositionsList', undefined, data());
    await fireEvent.press(screen.getByRole('button', { name: 'More actions for KEEL' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('button', { name: 'Duplicate' })).toBeNull();
  });
});
