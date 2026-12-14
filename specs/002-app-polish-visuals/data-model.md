# Data Model: App Polish, Visuals, Stock Links & Custom Formulas

**Feature**: [spec.md](./spec.md) | **Research**: [research.md](./research.md)

Extends [001 data model](../001-stock-projection-app/data-model.md). Everything stays in one versioned
document on the device ([contracts/storage-schema-v2.md](./contracts/storage-schema-v2.md)). Derived
results are never stored.

## Stored entities

### AppData (root) — schemaVersion 2

| Field | Type | Rules |
|-------|------|-------|
| schemaVersion | integer | `2` |
| positions | Position[] | As in 001, plus the new fields below |
| preferences | Preferences | Defaults applied on migration and first launch |
| customStocks | CustomStock[] | 0–100 |
| catalogLinkOverrides | Record<ticker, url> | Keys must be catalog tickers; values pass URL rules |
| formulaProfile | FormulaProfile \| null | App-wide custom formulas; `null` = workbook defaults |

### Position (changes only)

| Field | Type | Rules |
|-------|------|-------|
| stockRef | StockRef \| null | New. Link to a catalog or custom stock |
| formulaOverride | FormulaProfile \| null | New. Wins over the app-wide profile for this position |
| createdAt / updatedAt | ISO-8601 | Already exist (001); used for sorting. `updatedAt` changes on any input edit |

### StockRef

| Variant | Fields | Rules |
|---------|--------|-------|
| catalog | `{ kind: 'catalog', ticker }` | `ticker` must exist in the catalog; if a later catalog drops it, the ref is shown as placeholder and the user is told |
| custom | `{ kind: 'custom', id }` | `id` must exist in `customStocks`; deleting that stock (after confirm) sets matching refs to `null` |

### CustomStock

| Field | Type | Rules |
|-------|------|-------|
| id | string (UUID) | Unique |
| name | string | Required, 1–40 chars, trimmed |
| ticker | string? | Optional, 1–10 chars, upper-cased |
| url | string | Required; `http:`/`https:` with a host (see [stock-catalog](./contracts/stock-catalog.md#link-rules)); ≤ 500 chars |
| icon | StockIcon | Required |
| createdAt / updatedAt | ISO-8601 | Set by the app |

### StockIcon

| Variant | Fields | Rules |
|---------|--------|-------|
| monogram | `{ kind: 'monogram', text, color }` | `text` 1–4 chars; `color` from the accessible icon palette |
| symbol | `{ kind: 'symbol', name, color }` | `name` from the allowed symbol list; `color` from the palette |
| photo | `{ kind: 'photo', dataUri }` | `data:image/jpeg;base64,…`, 128×128, ≤ 30 KB |

### FormulaProfile

| Field | Type | Rules |
|-------|------|-------|
| expressions | Partial<Record<FormulaKey, string>> | Only keys that differ from default; each passes the [formula language](./contracts/formula-language.md) checks |
| classThresholds | `{ costRecovered, profitLocked, overLiquidation }` | Numbers, strictly increasing, each > 0; default `1, 1.5, 2.5` |
| breakevenFloor | number | Default `0`; must be < the position's `profitZoneThreshold` at use time, otherwise flagged |
| revision | integer | ≥ 1; +1 on every save |
| updatedAt | ISO-8601 | Set on save |

`FormulaKey` = `GP | NP | RD | REALIZED | M | X`.

### Preferences

| Field | Type | Default |
|-------|------|---------|
| appearance | `system \| light \| dark` | `system` |
| positionSort | `{ field: name\|createdAt\|updatedAt\|totalShares\|netExpense, dir: asc\|desc }` | `{ updatedAt, desc }` (closest to 001's newest-first) |
| analysisView | Record<`projection\|liquidation\|classification\|toPlay`, `table\|chart`> | all `table` |
| reverseSteps / reverseTsrs | boolean | `false` |

## Built-in (read-only, shipped with the app)

### CatalogStock

`{ ticker, name, exchange: 'NASDAQ' | 'NYSE', brandColor, textColor, logo?: null }` — ≥ 30 entries,
unique tickers. Link = `https://www.tradingview.com/symbols/{exchange}-{ticker}/` unless overridden.
See [contracts/stock-catalog.md](./contracts/stock-catalog.md).

## Derived (not stored)

| Name | Definition |
|------|-----------|
| Effective formula profile | `position.formulaOverride ?? appData.formulaProfile ?? DEFAULT` (per key: override's expression, else default) |
| Formula trace | `{ calcVersion, source: default\|app\|position, revision, customKeys[] }` attached to every result |
| Cost split (donut) | `grossCost = Σ lot.shares × lot.ap`; `salesProceeds = Σ sale.shares × sale.price`; `recovered = min(salesProceeds, grossCost)`; `atRisk = max(NE, 0)`; `houseMoneyProfit = max(−NE, 0)` |
| Display order | Engine order, reversed per `reverseSteps` / `reverseTsrs` |
| Resolved stock | `stockRef` → catalog entry (+ link override) or custom stock; `null` → placeholder monogram from position name |

## State transitions

```text
FormulaProfile:  default ──save──▶ custom(rev 1) ──save──▶ custom(rev n+1)
                       ◀──reset── (app: formulaProfile = null; position: formulaOverride = null)
Save is refused (state unchanged) if any expression fails validation (FR-031).

CustomStock:     (new) ──save──▶ saved ──edit──▶ saved
                 saved ──delete (confirm)──▶ removed; positions referencing it → stockRef = null

Appearance:      system ⇄ light ⇄ dark (applied immediately, persisted)
```
