import type { AppData, StockIcon, StockRef } from '../domain/types';
import { validateUrl } from '../domain/url';
import { catalogStock, type CatalogStock } from './usStocks';

export { URL_ERROR, validateUrl } from '../domain/url';

/** TradingView symbol page for a catalog stock (research R9). */
export function defaultCatalogUrl(stock: Pick<CatalogStock, 'exchange' | 'ticker'>): string {
  return `https://www.tradingview.com/symbols/${stock.exchange}-${stock.ticker.replace(/\./g, '_')}/`;
}

/** The link to open: the user's override when one is set, else the default. */
export function catalogUrl(
  stock: Pick<CatalogStock, 'exchange' | 'ticker'>,
  overrides: Record<string, string> = {},
): string {
  const o = overrides[stock.ticker];
  return o && validateUrl(o) === null ? o : defaultCatalogUrl(stock);
}

export interface ResolvedStock {
  source: 'catalog' | 'custom';
  name: string;
  ticker?: string;
  url: string;
  icon: StockIcon;
  /** Monogram text color when the badge has its own (catalog brand colors). */
  textColor?: string;
}

/** What a position's stock link points at, or null if it is unset or no longer exists. */
export function resolveStock(
  data: Pick<AppData, 'customStocks' | 'catalogLinkOverrides'>,
  ref: StockRef | null,
): ResolvedStock | null {
  if (!ref) return null;
  if (ref.kind === 'catalog') {
    const c = catalogStock(ref.ticker);
    if (!c) return null;
    return {
      source: 'catalog',
      name: c.name,
      ticker: c.ticker,
      url: catalogUrl(c, data.catalogLinkOverrides),
      icon: { kind: 'monogram', text: c.ticker.slice(0, 4), color: c.brandColor },
      textColor: c.textColor,
    };
  }
  const s = data.customStocks.find((x) => x.id === ref.id);
  if (!s) return null;
  return { source: 'custom', name: s.name, ticker: s.ticker, url: s.url, icon: s.icon };
}
