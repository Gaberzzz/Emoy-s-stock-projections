import { contrastRatio } from '../../theme/contrast';
import { ICON_COLORS, ICON_SYMBOLS } from '../iconOptions';
import { catalogUrl, defaultCatalogUrl, validateUrl } from '../links';
import { CATALOG_VERSION, US_STOCKS } from '../usStocks';
import Ionicons from '@expo/vector-icons/Ionicons';

describe('US stock catalog (contracts/stock-catalog.md)', () => {
  it('has at least 30 entries with unique tickers', () => {
    expect(CATALOG_VERSION).toBe('1');
    expect(US_STOCKS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(US_STOCKS.map((s) => s.ticker)).size).toBe(US_STOCKS.length);
  });

  it.each(US_STOCKS.map((s) => [s.ticker, s] as const))('%s is well formed', (_t, s) => {
    expect(['NASDAQ', 'NYSE']).toContain(s.exchange);
    expect(s.ticker).toMatch(/^[A-Z.]{1,6}$/);
    expect(s.logo ?? null).toBeNull();
    expect(contrastRatio(s.textColor, s.brandColor)).toBeGreaterThanOrEqual(4.5);
    expect(validateUrl(catalogUrl(s))).toBeNull();
  });

  it('links to the TradingView symbol page', () => {
    expect(catalogUrl({ exchange: 'NASDAQ', ticker: 'AAPL' })).toBe(
      'https://www.tradingview.com/symbols/NASDAQ-AAPL/',
    );
    expect(defaultCatalogUrl({ exchange: 'NYSE', ticker: 'BRK.B' })).toBe(
      'https://www.tradingview.com/symbols/NYSE-BRK_B/',
    );
  });

  it('uses an override when it is a valid link', () => {
    const aapl = { exchange: 'NASDAQ' as const, ticker: 'AAPL' };
    expect(catalogUrl(aapl, { AAPL: 'https://finance.example.com/aapl' })).toBe(
      'https://finance.example.com/aapl',
    );
    expect(catalogUrl(aapl, { AAPL: 'javascript:alert(1)' })).toBe(defaultCatalogUrl(aapl));
  });

  it('icon colors carry white glyphs at 4.5:1 and every symbol exists', () => {
    for (const c of ICON_COLORS) expect(contrastRatio('#FFFFFF', c)).toBeGreaterThanOrEqual(4.5);
    const glyphs = (Ionicons as unknown as { glyphMap: Record<string, number> }).glyphMap;
    for (const name of ICON_SYMBOLS) expect(glyphs[name]).toBeDefined();
  });
});
