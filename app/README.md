# Stock Projections (mobile app)

A personal, offline iOS/Android app that reproduces the `Stocks-Projection.xlsx` calculator:
Projection, Liquidation, Classification and To Play analyses, plus a sales history and
"what if I sell?" previews. All data stays on the phone.

Version 2 (`specs/002-app-polish-visuals/`) adds charts, light/dark mode, sorting, a stock catalog
with live-chart links, custom formulas and the app icon.

Specs, plans and validation steps:
[`specs/001-stock-projection-app/`](../specs/001-stock-projection-app/) and
[`specs/002-app-polish-visuals/`](../specs/002-app-polish-visuals/) (start with each `quickstart.md`).

## Screens

| Screen | What it does |
|--------|--------------|
| Positions list | Your positions with their stock badge, TS and NE. Header: **Sort** and **Settings**. Each row's **⋯** menu has Edit, Duplicate and Delete. "Add example (KEEL)" appears only when the list is empty |
| Analyses | Summary (TS, NE, AP, cost-split donut, **View live chart**) and the four analysis tabs. Each tab switches between a table and a chart, and can reverse the % sold rows / TSR columns. Header: Sales and Edit |
| Position editor | Name, capital note, **Stock**, **Formulas** (own formulas for this position), lots, TSRs, % sold steps, Profit Zone threshold |
| Sales & what-if | Recorded sales and an unsaved "what if I sell?" preview |
| Settings | Appearance (Match phone / Light / Dark), My stocks, Formulas, About (app and calculation versions) |
| Stocks | Search the built-in US stocks, pick one for a position, add your own, or change a stock's live-chart link |
| Formulas | Edit the six formulas, the Classification band limits and the To Play break-even floor, app-wide or for one position |
| Formulas & legend | The formulas actually in use, where they come from (workbook / app / this position) and the band rules |

## Formula language

The six workbook formulas are written in a small expression language (`src/calc/formula/`) and the
engine always evaluates them, so the workbook fixture tests the formula engine itself.

| Key | Default | Names it can use |
|-----|---------|------------------|
| GP | `TS * TSR` | TS, NE, AP, TSR |
| NP | `GP - NE` | TS, NE, AP, TSR, GP |
| RD | `TSR - AP` | TSR, AP (the lot's price for per-lot rows) |
| REALIZED | `TS * p * TSR` | TS, NE, AP, TSR, p |
| M | `p * TSR / AP` | TS, NE, AP, TSR, p, REALIZED |
| X | `REALIZED - NE` | TS, NE, AP, TSR, p, REALIZED |

Numbers, `+ - * /`, unary minus, parentheses and `min`, `max` (2–5 values), `abs`, `round2`. Names
are case-insensitive; `p` is the % sold as a fraction. Up to 200 characters and 50 parts. The parser
is our own: there is no `eval` and no way to reach anything but these numbers.

A saved profile has a revision (+1 on each save). A position's own profile replaces the app-wide one
for that position. Every result carries `formula: { calcVersion, source, revision, customKeys }`, and
analyses show a **Custom formula** marker whenever the formulas are not the workbook's. A value a
custom formula cannot produce (division by zero, no average price in house money, not a finite
number) shows as "—"; tap it for the reason. Saving is refused if a formula fails on both sample
positions.

## Stocks and live charts

`src/catalog/usStocks.ts` lists 35 well-known US stocks (NASDAQ / NYSE). Their badges are letters on
a brand-like color (no company logos are bundled). **View live chart** opens the stock's TradingView
symbol page (`https://www.tradingview.com/symbols/{EXCHANGE}-{TICKER}/`) in the browser, only when
tapped and only when the phone is online; nothing about your position is sent. You can change any
stock's link, and add your own stocks with a name, an optional ticker, an `http(s)` link and an icon
(letters, a built-in symbol or a photo, stored as a small JPEG in the app's data). When the catalog
changes, bump `CATALOG_VERSION`.

## Run

```bash
npm install
npx expo start
```

Scan the QR code with the Expo Go app, or press `a` (Android emulator) / `i` (iOS simulator).

## Check

```bash
npm run lint && npm run typecheck && npm test
```

## Regenerate the reference fixture

The calculation tests compare every result with the computed cells of the workbook. When the
workbook changes, regenerate the fixture from the repository root:

```bash
python3 scripts/extract_workbook_reference.py Stocks-Projection.xlsx app/src/calc/__fixtures__/workbook-reference.json
```

Any change to a formula or band rule must bump `CALC_VERSION` in `src/calc/version.ts`
(see `contracts/calc-engine.md` and `specs/002-app-polish-visuals/contracts/calc-engine-v1.1.md`).

## Re-render the app icon

The icon's source is SVG in `assets/icon-source/` (rising bars and a target line on a deep-blue
tile). The PNGs in `assets/` are committed, so builds need no Python. After changing an SVG, from
the repository root:

```bash
python3 -m venv .venv && .venv/bin/pip install cairosvg
.venv/bin/python scripts/render_icons.py
```

The Android adaptive foreground keeps its art inside the 66 dp safe circle, so round, squircle and
rounded-square launcher masks never crop it. `src/__tests__/app-config.test.ts` checks that every
image `app.json` names exists.

## Layout

| Path | What |
|------|------|
| `src/calc/` | Pure calculation engine (no React, no I/O) and its tests |
| `src/calc/formula/` | Formula language: parser, evaluator, defaults |
| `src/catalog/` | US stock catalog, links, search, badges, opening a live chart |
| `src/charts/` | SVG charts (bar, line, donut, heat grid, level gauge) |
| `src/theme/` | Light and dark palettes, Inter type scale, motion (honours Reduce Motion) |
| `src/domain/` | Entity types, examples, validation of stored data |
| `src/storage/` | On-device repository (one versioned JSON document) |
| `src/state/` | Reducer + provider with debounced persistence |
| `src/screens/`, `src/components/` | UI |
| `src/navigation/` | React Navigation native stack |
