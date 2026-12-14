# Quickstart & Validation: App Polish, Visuals, Stock Links & Custom Formulas

How to run the app and prove this feature works. Details being validated: [contracts/](./contracts/),
[data-model.md](./data-model.md). Base setup is the same as
[001 quickstart](../001-stock-projection-app/quickstart.md).

## Prerequisites

- Node.js LTS and npm; Expo Go on a phone, or an Android emulator / iOS simulator
- Python 3.11+ with `cairosvg`, only to re-render the app icon PNGs

## Setup and checks

```bash
cd app && npm install
npm run typecheck && npm run lint && npm test
```

Expected: all suites pass, including:

| Suite | Proves |
|-------|--------|
| `calc/__tests__/projection.test.ts`, `liquidation.test.ts`, `sales.test.ts` | Workbook fixture: defaults still match the workbook (SC-001, FR-040) |
| `calc/formula/__tests__/*` | Parser, allowed names, errors, DIV_ZERO, defaults = 001 engine |
| `calc/__tests__/custom-profile.test.ts` | Reference tests 2–5 in [calc-engine-v1.1](./contracts/calc-engine-v1.1.md#reference-tests) |
| `storage/__tests__/migration-v2.test.ts` | v1 → v2 keeps every position unchanged (SC-008) |
| `theme/__tests__/contrast.test.ts` | Every text and band color ≥ 4.5:1 in light and dark (SC-005) |
| `catalog/__tests__/*` | ≥ 30 stocks, unique, valid links, search, URL rules, offline handling |
| `domain/__tests__/sort.test.ts` | Sort order, ties, invalid positions last (US4) |
| `charts/__tests__/*` | Chart labels equal table values; empty / house-money / fully-sold states |
| `screens/__tests__/*` | One place per action; marker shows with custom formulas; reduce-motion |

To re-render icons after editing `app/assets/icon-source/*.svg`:

```bash
python3 scripts/render_icons.py
```

## Run

```bash
cd app && npx expo start
```

## Manual validation (on a phone)

1. **Charts (US1)**: Add example (KEEL) → Analyses → Projection → Chart. Five bars; tap 4.53 → "2,730.00".
   Add TSR 1.50 → its bar is below zero in the loss color. To Play → Chart → tap 20 % @ 8.53 → "−94.00 ·
   Capital Gap". Summary donut shows all 1,800.00 at risk.
2. **Appearance (US2)**: Settings → Dark → every screen, chart and band chip is dark and readable. Set
   Match phone and toggle the phone's dark mode → app follows. Restart app → choice kept.
3. **Reduce motion (US2)**: Turn on the phone's reduce-motion setting → tab and chart changes have no
   movement.
4. **One place per action (US2, SC-007)**: On the list, rows show only a "⋯" menu; on Analyses, Edit and
   Sales appear only in the header.
5. **Stocks (US3)**: Edit KEEL → Stock → search "nvd" → NVIDIA (green badge) → save. Analyses → View live
   chart → TradingView NVDA page opens. Airplane mode → View live chart → offline message; analyses still
   work. Add your own stock "Jollibee", link `https://www.tradingview.com/symbols/PSE-JFC/`, photo icon →
   appears in picker with the photo. Try link `javascript:alert(1)` → rejected.
6. **Sorting (US4)**: Create ABC and MBT; sort Name A–Z → ABC, KEEL, MBT; NE high→low → by NE. Restart →
   same sort. In Analyses, reverse rows → 80 % first.
7. **Custom formula (US5)**: Settings → Formulas → NP = `GP - NE - 20` → Save. KEEL Projection 4.53 →
   2,710.00 with "Custom formula" marker; tap marker → shows `GP - NE - 20`, revision 1. Try
   `GP - fees` → "`fees` isn't a value you can use here". Reset to default → 2,730.00, no marker.
   Edit KEEL → custom formulas for this position → M = `p * TSR / (AP - 1.80)` → it saves
   (it works on the second sample input, whose AP is not 1.80), and KEEL Classification shows "—" in
   every cell with the reason "division by zero". Then try M = `p * TSR / 0` → Save is refused ("This
   formula can't produce a number").
8. **App icon (US6)**: Development or release build on Android and iOS: own icon on home screen; Android
   themed icons show the monochrome version; round mask does not crop.
9. **Upgrade (FR-041)**: Install the 001 build, create positions, then install this build → all present,
   unchanged.
10. **Airplane mode (SC-009)**: everything except View live chart works offline.
