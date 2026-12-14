# Implementation Plan: App Polish, Visuals, Stock Links & Custom Formulas

**Branch**: `claude/youthful-fermat-58fgw9` | **Date**: 2026-12-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-app-polish-visuals/spec.md`

## Summary

Improve the 001 Stock Projection app (Expo / React Native, offline, data on the phone) with: a consistent
Inter type scale, a light/dark theme, subtle animations that respect reduce-motion, one place per action;
position sorting and reversible table order; an original app icon; SVG charts for every analysis plus a
cost donut; a built-in catalog of ≥ 30 US stocks with colored monogram badges that open TradingView in
the browser, plus user-made stocks with symbol or photo icons; and user-editable formulas (thresholds and
the six workbook expressions) through a small safe expression language, app-wide with per-position
override, versioned and always visibly marked.

Approach: keep the pure `calc/` engine but make it evaluate compiled expressions, with the workbook
formulas as the default expressions, so the existing reference fixture keeps guarding the defaults.
Store everything in the same on-device JSON document, migrated to schema v2. No backend, no market data.

## Technical Context

**Language/Version**: TypeScript (strict), as in 001; Python 3.11+ only for the dev icon-render script

**Primary Dependencies**: Existing (Expo SDK 58, React Native 0.88, React Navigation native stack,
AsyncStorage) plus, all via `npx expo install`: `react-native-svg` (charts), `expo-font` +
`@expo-google-fonts/inter` (type), `expo-splash-screen` (hold splash until fonts load, dark splash),
`expo-system-ui` (Android light/dark), `expo-network` (offline check before opening links),
`expo-image-picker` + `expo-image-manipulator` (photo icons), `@expo/vector-icons` (symbols). Dev:
`cairosvg` (Python). Each justified in [research.md](./research.md).

**Storage**: Same single JSON document under `emoy.appData`, schema v1 → v2 migration
([contracts/storage-schema-v2.md](./contracts/storage-schema-v2.md))

**Testing**: Jest + React Native Testing Library; workbook reference fixture (unchanged) + new
custom-formula reference cases; contrast test; migration test

**Target Platform**: iOS 16+ and Android 8+ phones; Expo Go for development (fonts via `useFonts` keep
Expo Go working); icon and splash verified on a development/release build

**Project Type**: mobile-app (client only)

**Performance Goals**: results and charts refresh < 1 s after any input or formula change (SC-006);
animations ≤ 300 ms at 60 fps; formula compile once per calculation (≤ 20 × 10 cells × 6 expressions)

**Constraints**: fully offline except the user-initiated "View live chart"; no data leaves the device;
4.5:1 contrast in both themes; reduce-motion respected; no `eval`

**Scale/Scope**: 1 user; ≤ 50 positions; ≥ 30 catalog stocks; ≤ 100 custom stocks; screens: 5 existing
+ 4 new (Settings, Formulas, Stock picker, Custom stock editor)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.* Constitution v2.0.0.

| Principle | Gate | Pre-design | Post-design |
|-----------|------|-----------|-------------|
| I. Data Integrity | Market data has source and timestamp; inputs validated; nothing dropped silently | ✅ No market data is fetched; live charts are a hand-off to a third-party site. New inputs (URLs, formulas, thresholds) validated | ✅ `validateUrl`, `checkForSave`, threshold rules ([data-model](./data-model.md)); migration keeps all v1 data, corrupt docs kept aside ([storage v2](./contracts/storage-schema-v2.md)); failed cells show "—" with a reason, never a wrong number (R12) |
| II. Transparent Projections | Formula and inputs shown; disclaimer on every projection screen; formula changes versioned and traceable | ✅ FR-033, FR-034 | ✅ `CALC_VERSION` 1.1.0; every result carries `formula { source, revision, customKeys }`; "Custom formula" marker on tables and charts; Formulas screen shows the effective formulas ([calc-engine v1.1](./contracts/calc-engine-v1.1.md)). Defaults unchanged, so no before/after fixture diff is needed |
| III. Test-First | Unit tests first; reference-dataset tests; no skipped tests | ✅ | ✅ Workbook fixture unchanged and run through the new expression path; new fixed reference cases for custom formulas; parser, migration, contrast and catalog tests ([quickstart](./quickstart.md)) |
| IV. Simplicity | Simplest design; dependencies justified | ✅ | ✅ Own SVG charts instead of a Skia chart stack (R1); RN `Animated` instead of Reanimated (R5); own ~200-line parser instead of mathjs/expr-eval (R10); no theming library (R3). New Expo modules are each tied to one requirement |
| V. Safety, Security & Privacy | No secrets; on-device data stays; no trades/advice; store policies | ✅ | ✅ No keys, no backend. Opening a link sends only the ticker in the URL, only on tap. Only `http(s)` links accepted. Photos are resized and stored on the device only; iOS photo-permission text set. Charts and catalog give no buy/sell advice; disclaimer kept |
| Platform constraints | One RN + TS-strict codebase, parity iOS/Android; Jest + RNTL; offline degradation | ✅ | ✅ No native code; offline message for links; everything else offline |

**Result**: PASS (pre- and post-design). No violations, so Complexity Tracking is empty.

## Project Structure

### Documentation (this feature)

```text
specs/002-app-polish-visuals/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── calc-engine-v1.1.md
│   ├── formula-language.md
│   ├── storage-schema-v2.md
│   ├── stock-catalog.md
│   └── ui-navigation.md
├── checklists/requirements.md
└── tasks.md             # created by /speckit-tasks
```

### Source Code (repository root)

```text
app/
├── app.json                      # userInterfaceStyle automatic; plugins: expo-system-ui,
│                                 #   expo-splash-screen (light/dark), expo-image-picker (photosPermission)
├── assets/
│   ├── icon-source/              # NEW: icon.svg, adaptive-foreground.svg, monochrome.svg, splash.svg
│   └── *.png                     # re-rendered icon / adaptive / monochrome / splash (light + dark)
└── src/
    ├── calc/
    │   ├── formula/              # NEW: tokenizer, parser, evaluator, defaults, checks (+ __tests__)
    │   ├── profile.ts            # NEW: resolveProfile, EffectiveProfile
    │   ├── calculate.ts          # evaluates compiled expressions; costSplit; formula trace
    │   ├── bands.ts              # thresholds as parameters
    │   ├── view.ts               # NEW: orderForDisplay
    │   └── version.ts            # CALC_VERSION 1.1.0
    ├── catalog/                  # NEW: usStocks.ts, links.ts (catalogUrl, validateUrl, openLiveChart),
    │                             #   search.ts, monogram.ts (+ __tests__)
    ├── charts/                   # NEW: BarChart, LineChart, HeatGrid, LevelGauge, Donut, ChartFrame
    ├── theme/                    # theme.ts → palettes.ts (light/dark), typography.ts, ThemeProvider,
    │                             #   useReducedMotion, contrast util (+ __tests__)
    ├── components/               # + Text (variants), IconButton, OverflowMenu, StockBadge,
    │                             #   CustomFormulaMarker, ViewToggle, SortSheet
    ├── domain/                   # + sort.ts, stock types, profile/customStock validation
    ├── storage/                  # MIGRATIONS[1] (v1 → v2)
    ├── state/                    # reducer actions: preferences, custom stocks, overrides, profiles
    ├── navigation/               # + Settings, Formulas, StockPicker, CustomStockEditor routes
    └── screens/                  # updated list/editor/analyses; NEW SettingsScreen, FormulasScreen,
                                  #   StockPickerScreen, CustomStockEditorScreen; analyses/*Chart views

scripts/
└── render_icons.py               # NEW (dev only): SVG → PNG icons and splash
```

**Structure Decision**: Same client-only `app/` layout as 001. New concerns get their own folders
(`calc/formula`, `catalog`, `charts`, `theme`) so the pure parts (formula language, catalog, sort,
contrast) stay free of React and are unit-tested in isolation; screens only compose them.

## Complexity Tracking

No constitution violations.
