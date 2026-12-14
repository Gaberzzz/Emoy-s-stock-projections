# Contract: On-Device Storage Schema v2

Base: [001 storage-schema](../../001-stock-projection-app/contracts/storage-schema.md) (key `emoy.appData`,
load/save/corrupt-copy rules unchanged). Field rules: [../data-model.md](../data-model.md).

## Shape (schemaVersion 2)

```json
{
  "schemaVersion": 2,
  "positions": [
    {
      "id": "8f1c…", "name": "KEEL", "capitalNote": "Capital: USD 677",
      "lots": [{ "id": "l1", "shares": 1000, "averagePrice": 1.8 }],
      "targetSellRates": [4.53, 6.53, 8.53, 10.53, 12.53],
      "soldSteps": [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8],
      "profitZoneThreshold": 350,
      "sales": [],
      "stockRef": { "kind": "catalog", "ticker": "AAPL" },
      "formulaOverride": null,
      "createdAt": "2026-11-27T10:00:00Z", "updatedAt": "2026-12-14T09:00:00Z"
    }
  ],
  "preferences": {
    "appearance": "system",
    "positionSort": { "field": "updatedAt", "dir": "desc" },
    "analysisView": { "projection": "table", "liquidation": "table", "classification": "table", "toPlay": "table" },
    "reverseSteps": false, "reverseTsrs": false
  },
  "customStocks": [
    { "id": "c1", "name": "Jollibee", "ticker": "JFC", "url": "https://www.tradingview.com/symbols/PSE-JFC/",
      "icon": { "kind": "symbol", "name": "fast-food", "color": "#C8102E" },
      "createdAt": "2026-12-14T09:00:00Z", "updatedAt": "2026-12-14T09:00:00Z" }
  ],
  "catalogLinkOverrides": {},
  "formulaProfile": null
}
```

## Migration 1 → 2 (`MIGRATIONS[1]`)

Adds, without touching existing fields: `preferences` (defaults), `customStocks: []`,
`catalogLinkOverrides: {}`, `formulaProfile: null`; on each position `stockRef: null`,
`formulaOverride: null`. Sets `schemaVersion: 2`. Idempotent on already-migrated data is not required
(it runs only from v1).

## Tests

- A stored v1 document (the 001 KEEL example + a second position with sales) loads as v2 with all
  original fields deep-equal and the defaults above (SC-008).
- An invalid v2 document (e.g. a custom stock URL `javascript:alert(1)`, a `stockRef` to a missing custom
  stock, a profile whose thresholds are not increasing) is kept aside as `emoy.appData.corrupt-<time>`,
  the app starts empty and says so (001 rule).
- Save refuses invalid data (001 rule) — now including the v2 fields.
- Size: 100 custom stocks with photo icons stays under 3 MB (well within on-device storage limits).
