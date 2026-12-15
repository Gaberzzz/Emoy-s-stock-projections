import { fireEvent, screen } from '@testing-library/react-native';
import * as Network from 'expo-network';
import { Linking } from 'react-native';
import { examplePosition } from '../../domain/examples';
import { appDataOf, type AppData, type CustomStock } from '../../domain/types';
import { renderScreen } from '../../testing/renderScreen';
import { AnalysesScreen } from '../AnalysesScreen';
import { CustomStockEditorScreen } from '../CustomStockEditorScreen';
import { StockPickerScreen } from '../StockPickerScreen';

jest.mock('expo-network', () => ({ getNetworkStateAsync: jest.fn() }));
const getNetworkState = Network.getNetworkStateAsync as jest.Mock;

const NOW = '2026-12-15T10:00:00.000Z';
const keel = () => examplePosition({ id: 'p1', now: NOW });
const mine: CustomStock = {
  id: 'c1',
  name: 'Keel Holdings',
  ticker: 'KEEL',
  url: 'https://example.com/keel',
  icon: { kind: 'symbol', name: 'rocket', color: '#1F5FAD' },
  createdAt: NOW,
  updatedAt: NOW,
};
const withStock = (ref: AppData['positions'][number]['stockRef'], extra: Partial<AppData> = {}) =>
  appDataOf([{ ...keel(), stockRef: ref }], extra);

describe('Stocks and live charts (002 US3)', () => {
  beforeEach(() => jest.clearAllMocks());
  afterEach(() => jest.restoreAllMocks());

  it('picker searches the catalog and links the chosen stock', async () => {
    const { navigation, getData } = await renderScreen(
      StockPickerScreen,
      'StockPicker',
      { positionId: 'p1' },
      appDataOf([keel()]),
    );
    await fireEvent.changeText(screen.getByLabelText('Search stocks'), 'coca');
    expect(screen.queryByRole('button', { name: 'Apple, AAPL' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Coca-Cola, KO' }));
    expect(getData().positions[0]!.stockRef).toEqual({ kind: 'catalog', ticker: 'KO' });
    expect(navigation.goBack).toHaveBeenCalled();
  });

  it('picker can clear the link with "No stock"', async () => {
    const { getData } = await renderScreen(
      StockPickerScreen,
      'StockPicker',
      { positionId: 'p1' },
      withStock({ kind: 'catalog', ticker: 'KO' }),
    );
    expect(screen.getByRole('button', { name: 'Coca-Cola, KO' })).toBeSelected();
    await fireEvent.press(screen.getByRole('button', { name: 'No stock' }));
    expect(getData().positions[0]!.stockRef).toBeNull();
  });

  it('picker lists my stocks with their icon', async () => {
    await renderScreen(
      StockPickerScreen,
      'StockPicker',
      { positionId: 'p1' },
      appDataOf([keel()], { customStocks: [mine] }),
    );
    expect(screen.getByRole('button', { name: 'Keel Holdings, KEEL' })).toBeOnTheScreen();
    expect(
      screen.getAllByTestId('stock-badge-symbol', { includeHiddenElements: true }),
    ).toHaveLength(1);
  });

  it('custom stock editor rejects unsafe links', async () => {
    const { getData, navigation } = await renderScreen(
      CustomStockEditorScreen,
      'CustomStockEditor',
      { positionId: 'p1' },
      appDataOf([keel()]),
    );
    await fireEvent.changeText(screen.getByLabelText('Name'), 'Keel Holdings');
    await fireEvent.changeText(screen.getByLabelText('Live-chart link'), 'javascript:alert(1)');
    await fireEvent.press(screen.getByRole('button', { name: 'Save stock' }));
    expect(screen.getByText('Enter a web address that starts with https://')).toBeOnTheScreen();
    expect(getData().customStocks).toEqual([]);
    expect(navigation.goBack).not.toHaveBeenCalled();
  });

  it('saves a custom stock with a symbol icon and links it to the position', async () => {
    const { getData, navigation } = await renderScreen(
      CustomStockEditorScreen,
      'CustomStockEditor',
      { positionId: 'p1' },
      appDataOf([keel()]),
    );
    await fireEvent.changeText(screen.getByLabelText('Name'), 'Keel Holdings');
    await fireEvent.changeText(screen.getByLabelText('Ticker (optional)'), 'keel');
    await fireEvent.changeText(
      screen.getByLabelText('Live-chart link'),
      'https://example.com/keel',
    );
    await fireEvent.press(screen.getByRole('radio', { name: 'Symbol' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Symbol rocket' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Color 3' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save stock' }));
    const [s] = getData().customStocks;
    expect(s).toMatchObject({
      name: 'Keel Holdings',
      ticker: 'KEEL',
      url: 'https://example.com/keel',
      icon: { kind: 'symbol', name: 'rocket', color: '#1E7B34' },
    });
    expect(getData().positions[0]!.stockRef).toEqual({ kind: 'custom', id: s!.id });
    expect(navigation.goBack).toHaveBeenCalled();
  });

  it('Analyses has no live-chart button when no stock is linked', async () => {
    await renderScreen(AnalysesScreen, 'Analyses', { positionId: 'p1' }, appDataOf([keel()]));
    expect(screen.queryByRole('button', { name: 'View live chart' })).toBeNull();
    expect(screen.queryByText('Opens TradingView, a third-party site.')).toBeNull();
  });

  it('Analyses opens the linked stock’s live chart', async () => {
    getNetworkState.mockResolvedValue({ isConnected: true, isInternetReachable: true });
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await renderScreen(
      AnalysesScreen,
      'Analyses',
      { positionId: 'p1' },
      withStock({ kind: 'catalog', ticker: 'KO' }),
    );
    expect(screen.getByText('Opens TradingView, a third-party site.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'View live chart' }));
    expect(openURL).toHaveBeenCalledWith('https://www.tradingview.com/symbols/NYSE-KO/');
  });

  it('Analyses explains when the phone is offline', async () => {
    getNetworkState.mockResolvedValue({ isConnected: false, isInternetReachable: false });
    const openURL = jest.spyOn(Linking, 'openURL');
    await renderScreen(
      AnalysesScreen,
      'Analyses',
      { positionId: 'p1' },
      withStock({ kind: 'custom', id: 'c1' }, { customStocks: [mine] }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'View live chart' }));
    expect(
      await screen.findByText('You’re offline — the live chart needs an internet connection.'),
    ).toBeOnTheScreen();
    expect(openURL).not.toHaveBeenCalled();
  });
});
