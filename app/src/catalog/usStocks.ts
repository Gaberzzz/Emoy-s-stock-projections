/**
 * Built-in list of well-known US stocks (002 research R9, contracts/stock-catalog.md).
 * Badges are monograms on a brand-like color; no company logos are bundled (trademarks).
 * Bump CATALOG_VERSION whenever entries change.
 */
export interface CatalogStock {
  ticker: string;
  name: string;
  exchange: 'NASDAQ' | 'NYSE';
  /** Badge background. */
  brandColor: string;
  /** Badge text; at least 4.5:1 against brandColor (tested). */
  textColor: string;
  /** Reserved for licensed logo assets; always null for now. */
  logo?: null;
}

export const CATALOG_VERSION = '1';

const W = '#FFFFFF';
const K = '#111111';

const s = (
  ticker: string,
  name: string,
  exchange: CatalogStock['exchange'],
  brandColor: string,
  textColor: string,
): CatalogStock => ({ ticker, name, exchange, brandColor, textColor, logo: null });

export const US_STOCKS: readonly CatalogStock[] = [
  s('AAPL', 'Apple', 'NASDAQ', '#1D1D1F', W),
  s('MSFT', 'Microsoft', 'NASDAQ', '#0067B8', W),
  s('NVDA', 'NVIDIA', 'NASDAQ', '#76B900', K),
  s('AMZN', 'Amazon', 'NASDAQ', '#FF9900', K),
  s('GOOGL', 'Alphabet (Google)', 'NASDAQ', '#1A73E8', W),
  s('META', 'Meta Platforms', 'NASDAQ', '#0466C8', W),
  s('TSLA', 'Tesla', 'NASDAQ', '#CC0000', W),
  s('AVGO', 'Broadcom', 'NASDAQ', '#B3121E', W),
  s('AMD', 'Advanced Micro Devices', 'NASDAQ', '#111111', W),
  s('INTC', 'Intel', 'NASDAQ', '#0068B5', W),
  s('NFLX', 'Netflix', 'NASDAQ', '#000000', W),
  s('ADBE', 'Adobe', 'NASDAQ', '#C8102E', W),
  s('CRM', 'Salesforce', 'NYSE', '#0B5CAB', W),
  s('ORCL', 'Oracle', 'NYSE', '#C74634', W),
  s('CSCO', 'Cisco', 'NASDAQ', '#005073', W),
  s('QCOM', 'Qualcomm', 'NASDAQ', '#3253DC', W),
  s('PEP', 'PepsiCo', 'NASDAQ', '#004B93', W),
  s('COST', 'Costco', 'NASDAQ', '#005DAA', W),
  s('SBUX', 'Starbucks', 'NASDAQ', '#00704A', W),
  s('PYPL', 'PayPal', 'NASDAQ', '#003087', W),
  s('KO', 'Coca-Cola', 'NYSE', '#C8102E', W),
  s('DIS', 'Walt Disney', 'NYSE', '#113CCF', W),
  s('JPM', 'JPMorgan Chase', 'NYSE', '#2D2A26', W),
  s('V', 'Visa', 'NYSE', '#1A1F71', W),
  s('MA', 'Mastercard', 'NYSE', '#C4001A', W),
  s('WMT', 'Walmart', 'NYSE', '#0071CE', W),
  s('JNJ', 'Johnson & Johnson', 'NYSE', '#C8102E', W),
  s('PG', 'Procter & Gamble', 'NYSE', '#003DA5', W),
  s('XOM', 'Exxon Mobil', 'NYSE', '#B5121B', W),
  s('BA', 'Boeing', 'NYSE', '#0033A1', W),
  s('NKE', 'Nike', 'NYSE', '#111111', W),
  s('MCD', "McDonald's", 'NYSE', '#FFC72C', K),
  s('IBM', 'IBM', 'NYSE', '#0F62FE', W),
  s('UBER', 'Uber', 'NYSE', '#000000', W),
  s('T', 'AT&T', 'NYSE', '#00388F', W),
];

const BY_TICKER = new Map(US_STOCKS.map((x) => [x.ticker, x]));

export function catalogStock(ticker: string): CatalogStock | undefined {
  return BY_TICKER.get(ticker);
}

export function isCatalogTicker(ticker: string): boolean {
  return BY_TICKER.has(ticker);
}
