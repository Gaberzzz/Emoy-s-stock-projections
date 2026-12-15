import type { CustomStock } from '../domain/types';
import { US_STOCKS, type CatalogStock } from './usStocks';

export type SearchHit =
  { source: 'catalog'; stock: CatalogStock } | { source: 'custom'; stock: CustomStock };

const words = (name: string) =>
  name
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** 0 = exact ticker, 1 = ticker prefix, 2 = a word of the name starts with q; null = no match. */
function rank(q: string, name: string, ticker?: string): number | null {
  const t = ticker?.toLowerCase();
  if (t && t === q) return 0;
  if (t && t.startsWith(q)) return 1;
  if (words(name).some((w) => w.startsWith(q))) return 2;
  if (name.toLowerCase().startsWith(q)) return 2;
  return null;
}

/**
 * Case-insensitive search: catalog matches first (exact ticker, then ticker prefix, then name),
 * then the user's own stocks. An empty query lists everything.
 */
export function searchCatalog(query: string, customStocks: readonly CustomStock[]): SearchHit[] {
  const q = query.trim().toLowerCase();
  const catalog: SearchHit[] = [];
  const custom: SearchHit[] = [];
  if (q === '') {
    for (const stock of US_STOCKS) catalog.push({ source: 'catalog', stock });
    for (const stock of customStocks) custom.push({ source: 'custom', stock });
    return [...catalog, ...custom];
  }
  const ranked = US_STOCKS.map((stock, i) => ({ stock, i, r: rank(q, stock.name, stock.ticker) }))
    .filter((x) => x.r !== null)
    .sort((a, b) => a.r! - b.r! || a.i - b.i);
  for (const x of ranked) catalog.push({ source: 'catalog', stock: x.stock });
  for (const stock of customStocks)
    if (rank(q, stock.name, stock.ticker) !== null) custom.push({ source: 'custom', stock });
  return [...catalog, ...custom];
}
