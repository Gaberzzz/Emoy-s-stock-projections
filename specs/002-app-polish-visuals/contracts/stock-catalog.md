# Contract: Stock Catalog & Live-Chart Links

Module: `src/catalog/`. Decisions: [research R9](../research.md#r9-stock-catalog-and-live-chart-links-fr-021--fr-028).

## Catalog entry

```ts
interface CatalogStock {
  ticker: string;              // unique, A–Z / '.', 1–6 chars, e.g. "AAPL", "BRK.B"
  name: string;                // "Apple"
  exchange: 'NASDAQ' | 'NYSE';
  brandColor: string;          // badge background, #RRGGBB
  textColor: string;           // badge text; contrast vs brandColor ≥ 4.5:1 (tested)
  logo?: null;                 // reserved; no logo assets bundled
}
export const CATALOG_VERSION = '1';
export const US_STOCKS: readonly CatalogStock[]; // ≥ 30 entries
```

## Links

| Function | Behaviour |
|----------|-----------|
| `catalogUrl(stock)` | `https://www.tradingview.com/symbols/${exchange}-${ticker with '.' → '_'}/` unless overridden |
| `resolveStock(appData, stockRef)` | `{ name, ticker?, url, icon, source: 'catalog' \| 'custom' }` or `null` → placeholder |
| `searchCatalog(query, customStocks)` | Case-insensitive match on ticker prefix or any word of the name; tickers matching exactly first; custom stocks listed after catalog matches |
| `openLiveChart(url, deps)` | Checks network (`expo-network`); offline → returns `'OFFLINE'` and the UI shows the offline message; else `Linking.openURL(url)`; failure → `'FAILED'` with "Couldn't open the link" |

## Link rules

`validateUrl(text)`: trim; must parse with `URL`; protocol `https:` or `http:`; non-empty host
containing a dot; ≤ 500 chars. Everything else is rejected with "Enter a web address that starts with
https://". Links are never fetched or checked by the app.

## Placeholder icon

`monogramFor(name)`: first letters of up to two words (e.g. "Keel Holdings" → "KH", "KEEL" → "KE"),
color chosen deterministically from the icon palette by a hash of the name.

## Tests

- ≥ 30 entries; unique tickers; every URL passes `validateUrl`; every badge text/background ≥ 4.5:1.
- `searchCatalog('app')` → AAPL first; `searchCatalog('coca')` → KO.
- `validateUrl` accepts `https://x.com/a`; rejects `javascript:alert(1)`, `ftp://a.com`, `intent://…`, `https://` and `notaurl`.
- `openLiveChart` with a fake network state offline → `'OFFLINE'` and `openURL` not called.
