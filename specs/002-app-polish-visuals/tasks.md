---

description: "Task list for App Polish, Visuals, Stock Links & Custom Formulas"
---

# Tasks: App Polish, Visuals, Stock Links & Custom Formulas

**Input**: Design documents from `/specs/002-app-polish-visuals/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Included. Constitution v2.0.0 Principle III (Test-First, NON-NEGOTIABLE) requires tests to be
written and seen to fail before implementation, and the workbook reference fixture must keep passing.

**Organization**: Tasks are grouped by user story so each story can be implemented and tested independently.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: The user story the task belongs to (US1–US6, as numbered in spec.md)
- All app paths are under `app/`. Install packages only with `npx expo install` and check the Expo SDK 58
  docs before using an Expo API (`app/AGENTS.md`)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Dependencies and config every story needs

- [X] T001 Install `react-native-svg`, `expo-system-ui` and `expo-splash-screen` with `npx expo install` (recorded in `app/package.json`); add a Jest mock for `react-native-svg` if `jest-expo` does not already render it, in `app/jest.setup.ts`
- [X] T002 Set `"userInterfaceStyle": "automatic"` and add `expo-system-ui` to `plugins` in `app/app.json` (research R3)
- [X] T003 [P] Create the folders `app/src/theme/`, `app/src/charts/`, `app/src/catalog/`, `app/src/calc/formula/` each with an `index.ts` barrel, and confirm `npm run typecheck`, `npm run lint` and `npm test` are green before any change

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Theme access, schema v2 storage and preference state that every story uses

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Write failing tests for migration v1 → v2 per contracts/storage-schema-v2.md (stored v1 KEEL example + a position with sales loads as v2; every original field deep-equal; new fields equal the defaults for data-model.md AppData.preferences, AppData.customStocks, AppData.catalogLinkOverrides, AppData.formulaProfile, Position.stockRef and Position.formulaOverride) in `app/src/storage/__tests__/migration-v2.test.ts`
- [X] T005 Add the v2 types `Preferences`, `StockRef`, `CustomStock`, `StockIcon`, `FormulaProfile`, `FormulaKey` exactly as in data-model.md (Preferences.appearance, Preferences.positionSort, Preferences.analysisView, Preferences.reverseSteps, Preferences.reverseTsrs, StockRef.ticker, StockRef.id, CustomStock.*, StockIcon.*, FormulaProfile.*), set `SCHEMA_VERSION = 2`, add `DEFAULT_PREFERENCES` and extend `emptyAppData()` in `app/src/domain/types.ts`
- [X] T006 Implement `MIGRATIONS[1]` (v1 → v2) to pass T004 in `app/src/storage/repository.ts`
- [X] T007 Write failing tests, then extend `appDataProblem` to validate the v2 fields: data-model.md AppData.customStocks (count), AppData.catalogLinkOverrides (keys are catalog tickers once the catalog exists; until US3, any non-empty string), Position.stockRef (custom ids must exist), FormulaProfile.classThresholds (strictly increasing, > 0), FormulaProfile.revision (≥ 1) and Preferences.* (enum values), in `app/src/domain/__tests__/validatePosition-v2.test.ts` and `app/src/domain/validatePosition.ts`
- [X] T008 Write failing reducer tests, then add actions `setPreference` (any Preferences field) and make every input edit set Position.updatedAt (data-model.md Position.createdAt/updatedAt), in `app/src/state/__tests__/preferences-reducer.test.ts` and `app/src/state/reducer.ts`; expose `usePreferences()` from `app/src/state/AppState.tsx`
- [X] T009 Move `app/src/theme.ts` to `app/src/theme/palettes.ts` as a `light` palette (same token names and values, band colors included) and add `ThemeProvider` + `useTheme()` returning the active palette (light only for now) in `app/src/theme/ThemeProvider.tsx`; update all 16 imports of `../theme` and wrap the navigator in `app/App.tsx`. Existing tests must stay green
- [X] T010 [P] Write a failing test, then implement `useReducedMotion()` (wraps `AccessibilityInfo.isReduceMotionEnabled()` and its `reduceMotionChanged` event) and a `motion(ms)` helper that returns 0 when reduce motion is on, in `app/src/theme/__tests__/useReducedMotion.test.tsx` and `app/src/theme/motion.ts`

**Checkpoint**: Foundation ready. `npm test` is green, the app opens, and existing v1 data loads as v2.

---

## Phase 3: User Story 1 - See the analyses as charts (Priority: P1) 🎯 MVP

**Goal**: Every analysis has a chart view next to its table, plus a cost donut on the position summary.

**Independent Test**: Load the KEEL example and check that every bar, point and cell in each chart shows the
same value and band as the table (spec US1, quickstart step 1).

### Tests for User Story 1 ⚠️

> Write these tests FIRST and see them FAIL before implementation

- [X] T011 [P] [US1] Failing tests for `costSplit` per contracts/calc-engine-v1.1.md (KEEL: grossCost 1,800, recovered 0, atRisk 1,800; 100 @ 3.53 + 181 @ 1.80 with sale 120 @ 4.53: recovered 543.60, atRisk 135.20; a house-money case with houseMoneyProfit > 0) in `app/src/calc/__tests__/cost-split.test.ts`
- [X] T012 [P] [US1] Failing tests for `BarChart` (one bar per value, zero line, negative bars use the loss color, each bar's accessibility label equals `formatMoney` of its value, one-bar case) in `app/src/charts/__tests__/BarChart.test.tsx`
- [X] T013 [P] [US1] Failing tests for `LineChart` (one series per TSR, points labelled with formatted values, single-step case) in `app/src/charts/__tests__/LineChart.test.tsx`
- [X] T014 [P] [US1] Failing tests for `HeatGrid` + `LevelGauge` (cell color = band color, label "value · band", tap reports the cell; gauge places M against the 1 / 1.5 / 2.5 ladder and x against 0 / threshold) in `app/src/charts/__tests__/HeatGrid.test.tsx`
- [X] T015 [P] [US1] Failing tests for `Donut` (slices proportional, zero-value slices omitted, text summary label) in `app/src/charts/__tests__/Donut.test.tsx`
- [X] T016 [P] [US1] Failing screen tests: Analyses shows a Table ⇄ Chart toggle per tab; with KEEL, Projection chart has 5 bars and the 4.53 bar reads "2,730.00"; To Play chart cell 20 % @ 8.53 reads "−94.00 · Capital Gap"; empty / fully-sold / house-money positions show the same state as the table; choice is saved in Preferences.analysisView, in `app/src/screens/__tests__/AnalysesCharts.test.tsx`

### Implementation for User Story 1

- [X] T017 [US1] Add `costSplit` to `CalcResult` and compute it in `app/src/calc/types.ts` and `app/src/calc/calculate.ts` (pass T011; workbook fixture tests stay green)
- [X] T018 [P] [US1] Create `ChartFrame` (SVG `viewBox`, padding, axes, accessibility summary prop) in `app/src/charts/ChartFrame.tsx`
- [X] T019 [P] [US1] Implement `BarChart` with bars growing on first show via `Animated` and `motion()` (≤ 300 ms) in `app/src/charts/BarChart.tsx` (pass T012)
- [X] T020 [P] [US1] Implement `LineChart` with a legend and end labels in `app/src/charts/LineChart.tsx` (pass T013)
- [X] T021 [P] [US1] Implement `HeatGrid` and `LevelGauge` in `app/src/charts/HeatGrid.tsx` and `app/src/charts/LevelGauge.tsx` (pass T014)
- [X] T022 [P] [US1] Implement `Donut` in `app/src/charts/Donut.tsx` (pass T015)
- [X] T023 [US1] Add chart views `ProjectionChart`, `LiquidationChart`, `ClassificationChart`, `ToPlayChart` that map `CalcResult` to the chart components (research R2) in `app/src/screens/analyses/`
- [X] T024 [US1] Create a `ViewToggle` (Table / Chart) component in `app/src/components/ViewToggle.tsx` and wire it into each tab of `app/src/screens/AnalysesScreen.tsx`, reading and writing data-model.md Preferences.analysisView; add the position summary card with the cost `Donut` (pass T016)

**Checkpoint**: Charts work for all four analyses and the summary, in the light theme.

---

## Phase 4: User Story 2 - Light and dark mode with a cleaner, calmer interface (Priority: P1)

**Goal**: Light / Dark / Match phone, Inter type scale, short animations that respect reduce-motion, and
each action in one place.

**Independent Test**: Switch between Light and Dark and check that every screen stays readable and no
screen offers the same action twice (spec US2, quickstart steps 2–4).

### Tests for User Story 2 ⚠️

- [X] T025 [P] [US2] Failing contrast test: every text/background token pair and every band chip in both `light` and `dark` palettes is ≥ 4.5:1 (WCAG formula), in `app/src/theme/__tests__/contrast.test.ts`
- [X] T026 [P] [US2] Failing tests: appearance `system` follows a mocked `useColorScheme`, `light`/`dark` override it and call `Appearance.setColorScheme('light'|'dark'|'auto')`; the choice persists (data-model.md Preferences.appearance), in `app/src/theme/__tests__/appearance.test.tsx`
- [X] T027 [P] [US2] Failing screen tests for contracts/ui-navigation.md: Positions list rows have one "More actions for <name>" menu (Edit, Duplicate, Delete) and no inline buttons; "Add example (KEEL)" only when the list is empty; Analyses has Edit and Sales only as header buttons; the empty state has a single "Add a lot" button, in `app/src/screens/__tests__/OnePlacePerAction.test.tsx` (update `PositionsListScreen.test.tsx` and `AnalysesScreen.test.tsx` where they press the old buttons)
- [X] T028 [P] [US2] Failing test: Settings screen shows Appearance (Match phone / Light / Dark) and About (app version, `CALC_VERSION`), in `app/src/screens/__tests__/SettingsScreen.test.tsx`

### Implementation for User Story 2

- [X] T029 [US2] Add the `dark` palette (same tokens, darker band tints with light text) in `app/src/theme/palettes.ts` and a `contrastRatio()` util in `app/src/theme/contrast.ts` (pass T025)
- [X] T030 [US2] Make `ThemeProvider` resolve the palette from Preferences.appearance + `useColorScheme()`, call `Appearance.setColorScheme`, and theme React Navigation's container and headers, in `app/src/theme/ThemeProvider.tsx` and `app/src/navigation/RootNavigator.tsx` (pass T026)
- [X] T031 [US2] Install `expo-font` and `@expo-google-fonts/inter` with `npx expo install`; load Inter 400/500/600/700 with `useFonts` and keep the splash up until loaded (`expo-splash-screen` `preventAutoHideAsync` / `hideAsync`) in `app/App.tsx` (research R4)
- [X] T032 [US2] Add the type scale (title, heading, body, caption, number with `fontVariant: ['tabular-nums']`) in `app/src/theme/typography.ts` and a themed `Text` component with `variant` in `app/src/components/Text.tsx`
- [X] T033 [US2] Replace hard-coded colors and font styles with `useTheme()` + `Text` in `app/src/components/ui.tsx`, `BandChip.tsx`, `MoneyText.tsx`, `ResultGrid.tsx`, `NumberField.tsx`, `Disclaimer.tsx`
- [X] T034 [US2] Apply the same to the screens: `app/src/screens/PositionsListScreen.tsx`, `PositionEditorScreen.tsx`, `AnalysesScreen.tsx`, `SalesScreen.tsx`, `FormulaInfoScreen.tsx` and `app/src/screens/analyses/*`, plus the chart components in `app/src/charts/*`
- [X] T035 [P] [US2] Create `IconButton` (≥ 44 pt, required accessibility label) and `OverflowMenu` (bottom sheet / action sheet) in `app/src/components/IconButton.tsx` and `app/src/components/OverflowMenu.tsx`
- [X] T036 [US2] Remove duplicated actions per contracts/ui-navigation.md and research R6: row "⋯" menu and empty-state-only example button in `app/src/screens/PositionsListScreen.tsx`; header Edit / Sales icons and a single empty-state action in `app/src/screens/AnalysesScreen.tsx` (pass T027)
- [X] T037 [US2] Create `SettingsScreen` (Appearance, About) and a gear header button on the positions list; register the route in `app/src/navigation/types.ts` and `app/src/navigation/RootNavigator.tsx`, screen in `app/src/screens/SettingsScreen.tsx` (pass T028)
- [X] T038 [US2] Add motion: tab-content cross-fade (150–200 ms) in `app/src/screens/AnalysesScreen.tsx` and `LayoutAnimation` on list changes in `app/src/screens/PositionsListScreen.tsx`, both through `motion()` so reduce-motion turns them off
- [X] T039 [US2] Add the dark splash (`expo-splash-screen` plugin with `dark.backgroundColor`) in `app/app.json`

**Checkpoint**: US1 + US2 deliver the P1 scope: charts, light/dark, new type, cleaner actions.

---

## Phase 5: User Story 3 - Open a stock's live chart from a catalog with icons (Priority: P2)

**Goal**: Link a position to a catalog or custom stock with an icon and open its live chart outside the app.

**Independent Test**: Link a position to a catalog stock and open its live chart; add a custom stock with a
custom icon and see it in the list (spec US3, quickstart step 5).

### Tests for User Story 3 ⚠️

- [X] T040 [P] [US3] Failing catalog tests per contracts/stock-catalog.md: ≥ 30 entries, unique tickers, data-model.md CatalogStock.exchange is NASDAQ or NYSE, every CatalogStock.textColor vs CatalogStock.brandColor ≥ 4.5:1, every `catalogUrl` passes `validateUrl`; `catalogUrl` for NASDAQ AAPL equals `https://www.tradingview.com/symbols/NASDAQ-AAPL/`, in `app/src/catalog/__tests__/catalog.test.ts`
- [X] T041 [P] [US3] Failing tests for `validateUrl` (CustomStock.url rules in data-model.md + the cases in contracts/stock-catalog.md), `searchCatalog` ('app' → AAPL first; 'coca' → KO; custom stocks after catalog), `monogramFor` ("Keel Holdings" → "KH", "KEEL" → "KE", deterministic color), `resolveStock` (catalog with override, custom, missing → null), in `app/src/catalog/__tests__/links.test.ts`
- [X] T042 [P] [US3] Failing test for `openLiveChart`: offline network state → `'OFFLINE'` and `Linking.openURL` not called; online → called with the URL; `openURL` rejects → `'FAILED'`, in `app/src/catalog/__tests__/openLiveChart.test.ts`
- [X] T043 [P] [US3] Failing reducer tests: add / edit / delete custom stock (delete clears matching Position.stockRef), set / clear Position.stockRef, set / reset a catalog link override (AppData.catalogLinkOverrides), in `app/src/state/__tests__/stocks-reducer.test.ts`
- [X] T044 [P] [US3] Failing screen tests: Stock picker search and selection; Custom stock editor rejects `javascript:alert(1)` with "Enter a web address that starts with https://"; saved stock appears with its icon; Analyses shows "View live chart" with the third-party note only when a stock is linked; offline shows the offline message, in `app/src/screens/__tests__/Stocks.test.tsx`

### Implementation for User Story 3

- [X] T045 [P] [US3] Create the catalog of ≥ 30 US stocks (research R9 list) with `CATALOG_VERSION`, fields per data-model.md CatalogStock.* (ticker, name, exchange, brandColor, textColor, logo = null) in `app/src/catalog/usStocks.ts` (pass T040)
- [X] T046 [P] [US3] Implement `catalogUrl`, `validateUrl`, `resolveStock`, `searchCatalog` and `monogramFor` in `app/src/catalog/links.ts`, `app/src/catalog/search.ts`, `app/src/catalog/monogram.ts` (pass T041); tighten T007's AppData.catalogLinkOverrides key check to catalog tickers
- [X] T047 [US3] Install `expo-network` with `npx expo install` and implement `openLiveChart(url, deps)` using `Network.getNetworkStateAsync()` and `Linking.openURL` in `app/src/catalog/openLiveChart.ts` (pass T042)
- [X] T048 [US3] Add reducer actions for custom stocks, Position.stockRef and catalog link overrides, with ids from `expo-crypto` and validation of CustomStock.name, CustomStock.ticker, CustomStock.url (data-model.md), in `app/src/state/reducer.ts` (pass T043)
- [X] T049 [P] [US3] Create `StockBadge` rendering data-model.md StockIcon.* variants (monogram text + color, `@expo/vector-icons` symbol + color, photo `dataUri`) and the placeholder monogram, in `app/src/components/StockBadge.tsx`; install `@expo/vector-icons` with `npx expo install` if it is not already a dependency, and define the allowed symbol list and accessible icon color palette in `app/src/catalog/iconOptions.ts`
- [X] T050 [US3] Install `expo-image-picker` and `expo-image-manipulator` with `npx expo install`; add the `expo-image-picker` plugin with `photosPermission` text in `app/app.json`; implement `pickPhotoIcon()` (square crop, resize to 128 px, JPEG base64 via `ImageManipulator.manipulate(...).resize(...).renderAsync()` then `saveAsync({ base64: true })`; reject if larger than data-model.md StockIcon.dataUri allows) in `app/src/catalog/photoIcon.ts`
- [X] T051 [US3] Create `StockPickerScreen` (search, catalog list with badges, "My stocks", "Add your own stock", "No stock") in `app/src/screens/StockPickerScreen.tsx`
- [X] T052 [US3] Create `CustomStockEditorScreen` (name, ticker, link with inline validation, icon chooser: monogram / symbol + color / photo, live badge preview, Delete with confirm) in `app/src/screens/CustomStockEditorScreen.tsx`
- [X] T053 [US3] Register the StockPicker and CustomStockEditor routes in `app/src/navigation/types.ts` and `app/src/navigation/RootNavigator.tsx`; add a "Stock" row to `app/src/screens/PositionEditorScreen.tsx`, the stock badge to list rows in `app/src/screens/PositionsListScreen.tsx`, and "My stocks" to `app/src/screens/SettingsScreen.tsx`
- [X] T054 [US3] Add "View live chart" with the "Opens TradingView, a third-party site" note and the offline / failed messages to the Analyses summary card in `app/src/screens/AnalysesScreen.tsx`; allow editing / resetting a catalog link override from the stock picker's entry details (pass T044)

**Checkpoint**: Stocks can be linked, opened and added by hand; all calculations still work offline.

---

## Phase 6: User Story 4 - Sort positions and analysis rows (Priority: P2)

**Goal**: Sort the positions list (saved), and reverse % sold rows and TSR columns in tables and charts.

**Independent Test**: Create three positions and apply each sort; restart and see the same sort (spec US4,
quickstart step 6).

### Tests for User Story 4 ⚠️

- [X] T055 [P] [US4] Failing tests for `sortPositions` per research R7: each data-model.md Preferences.positionSort field and direction; KEEL / ABC / MBT by name A–Z → ABC, KEEL, MBT; NE 500 / 1,800 / 90 desc → 1,800, 500, 90; ties by name then id; invalid positions last, in `app/src/domain/__tests__/sort.test.ts`
- [X] T056 [P] [US4] Failing tests for `orderForDisplay` (reverseSteps / reverseTsrs reverse rows / columns of every table and projection; values unchanged) in `app/src/calc/__tests__/view.test.ts`
- [X] T057 [P] [US4] Failing screen tests: Sort sheet changes the list order and persists Preferences.positionSort; reverse toggles on Analyses persist Preferences.reverseSteps and Preferences.reverseTsrs and affect both table and chart, in `app/src/screens/__tests__/Sorting.test.tsx`

### Implementation for User Story 4

- [X] T058 [P] [US4] Implement `sortPositions` in `app/src/domain/sort.ts` (pass T055)
- [X] T059 [P] [US4] Implement `orderForDisplay` in `app/src/calc/view.ts` and export it from `app/src/calc/index.ts` (pass T056)
- [X] T060 [US4] Create `SortSheet` in `app/src/components/SortSheet.tsx`; add a Sort header button and apply `sortPositions` in `app/src/screens/PositionsListScreen.tsx`
- [X] T061 [US4] Add reverse-rows / reverse-columns toggles to `app/src/screens/AnalysesScreen.tsx` and apply `orderForDisplay` before passing results to tables and chart views (pass T057)

**Checkpoint**: Sorting works and is remembered.

---

## Phase 7: User Story 5 - Use my own formula (Priority: P2)

**Goal**: Change band thresholds and rewrite any of the six workbook formulas, app-wide or for one
position, always versioned and visibly marked, with one-tap reset.

**Independent Test**: Change NP on the example, see results change and a "Custom formula" marker; reset and
match the workbook again (spec US5, quickstart step 7).

### Tests for User Story 5 ⚠️

- [ ] T062 [P] [US5] Failing tokenizer / parser tests per contracts/formula-language.md: grammar, precedence, unary minus, parentheses, `min`/`max` (2–5 args), `abs`/`round2` (1 arg), case-insensitive names, 200-char and 50-node limits, error `position` index, in `app/src/calc/formula/__tests__/parse.test.ts`
- [ ] T063 [P] [US5] Failing evaluator tests: allowed names per formula key (e.g. `p` in GP rejected with the contract message), unknown name message, `DIV_ZERO`, `NOT_FINITE`, `NEEDS_AP`, `checkForSave` → `ALWAYS_FAILS` for `p * TSR / 0` but accepts `p * TSR / (AP - 1.80)`; no access to globals (e.g. `constructor`, `__proto__` are unknown names), in `app/src/calc/formula/__tests__/evaluate.test.ts`
- [ ] T064 [P] [US5] Failing engine tests for contracts/calc-engine-v1.1.md reference tests 2–5 and `resolveProfile` (position override wins per key over app profile; missing keys fall back to defaults; `formula` trace source / revision / customKeys), in `app/src/calc/__tests__/custom-profile.test.ts`
- [ ] T065 [P] [US5] Failing band tests: `classify(m, thresholds)` and `playBand(x, floor, profitZone)` with default thresholds give the 001 results; thresholds 1 / 2 / 3 change 50 % @ 6.53 to COST_RECOVERED, in `app/src/calc/__tests__/bands-thresholds.test.ts`
- [ ] T066 [P] [US5] Failing reducer tests: saving an app or position profile increments FormulaProfile.revision and sets FormulaProfile.updatedAt; an invalid FormulaProfile.expressions entry or non-increasing FormulaProfile.classThresholds is refused and state is unchanged; reset sets AppData.formulaProfile or Position.formulaOverride to null, in `app/src/state/__tests__/formula-reducer.test.ts`
- [ ] T067 [P] [US5] Failing screen tests: Formulas screen inline errors and disabled Save while invalid; after saving NP = `GP - NE - 20`, KEEL Projection 4.53 reads 2,710.00 and every analysis tab and chart shows the "Custom formula" marker linking to the effective formula; failed cells show "—" with the reason; Reset to default restores 2,730.00 and removes the marker, in `app/src/screens/__tests__/Formulas.test.tsx`

### Implementation for User Story 5

- [ ] T068 [US5] Implement the tokenizer and recursive-descent parser (no `eval` / `Function`) in `app/src/calc/formula/parse.ts` (pass T062)
- [ ] T069 [US5] Implement `compile`, `evaluate`, `checkForSave`, `describe` and `DEFAULT_FORMULAS` (allowed names per key, contract error messages, two sample inputs) in `app/src/calc/formula/evaluate.ts` and `app/src/calc/formula/defaults.ts` (pass T063)
- [ ] T070 [US5] Make band thresholds parameters (defaults = 001 values) in `app/src/calc/bands.ts` and update its callers (pass T065)
- [ ] T071 [US5] Implement `resolveProfile` and `EffectiveProfile` in `app/src/calc/profile.ts`; change `calculate()` to compile the effective profile once and evaluate every value through it (GP → NP; RD; REALIZED → M, X), returning `null` + failure reasons and the `formula` trace; extend `CalcResult` types in `app/src/calc/types.ts`; bump `CALC_VERSION` to `1.1.0` in `app/src/calc/version.ts`. The workbook fixture tests must stay green unchanged (pass T064)
- [ ] T072 [US5] Update table and chart rendering to show "—" plus a tappable reason for `null` values in `app/src/components/ResultGrid.tsx`, `app/src/components/MoneyText.tsx`, `app/src/screens/analyses/*` and `app/src/charts/*`
- [ ] T073 [US5] Add reducer actions to save / reset the app profile (AppData.formulaProfile) and a position override (Position.formulaOverride), validating FormulaProfile.expressions with `checkForSave` and FormulaProfile.classThresholds / FormulaProfile.breakevenFloor per data-model.md, in `app/src/state/reducer.ts`; pass the effective profile into `calculate` wherever it is called (pass T066)
- [ ] T074 [US5] Create `FormulasScreen` (app or position scope: six expression fields with live validation and preview on the current or example position, class thresholds, break-even floor, Save disabled while invalid, Reset to default, revision and saved date) in `app/src/screens/FormulasScreen.tsx`; register the route; link it from Settings and from a "Use custom formulas for this position" row in `app/src/screens/PositionEditorScreen.tsx`
- [ ] T075 [US5] Create `CustomFormulaMarker` in `app/src/components/CustomFormulaMarker.tsx`; show it on every analysis tab and chart when `formula.source ≠ 'default'`, and update `app/src/screens/FormulaInfoScreen.tsx` to show the effective formulas with source and revision (pass T067)

**Checkpoint**: Custom formulas work end to end; defaults still match the workbook exactly.

---

## Phase 8: User Story 6 - Recognizable app icon (Priority: P3)

**Goal**: The app's own icon and name on home screen, drawer and app switcher on Android and iOS.

**Independent Test**: Install a build on Android and iOS and check the icon in each place (spec US6,
quickstart step 8).

- [ ] T076 [P] [US6] Draw the original icon artwork (rising bars and a target line on a deep-blue tile) as SVG: `icon.svg`, `adaptive-foreground.svg` (art inside the 66 % safe zone), `adaptive-background.svg`, `monochrome.svg`, `splash.svg`, `splash-dark.svg` in `app/assets/icon-source/`
- [ ] T077 [US6] Write `scripts/render_icons.py` (Python 3.11 + `cairosvg`, dev only) that renders `icon.png` 1024², `android-icon-foreground.png`, `android-icon-background.png`, `android-icon-monochrome.png` 1024², `splash-icon.png`, `splash-icon-dark.png` into `app/assets/`; run it and commit the PNGs
- [ ] T078 [US6] Point `app/app.json` at the new assets (`icon`, `android.adaptiveIcon.foregroundImage` / `backgroundImage` / `monochromeImage` / `backgroundColor`, splash light and dark images) and keep `"name": "Stock Projections"`; add a test that every image path in `app/app.json` exists in `app/src/__tests__/app-config.test.ts`

**Checkpoint**: All six user stories are complete.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Checks across all stories

- [ ] T079 [P] Accessibility pass: every icon button labelled, touch targets ≥ 44 pt, every chart has a summary label; add any missing labels found by `app/src/screens/__tests__/*`
- [ ] T080 [P] Update `app/README.md` with the new screens, the formula language, the stock catalog / TradingView links, and how to re-render icons
- [ ] T081 Performance check: a position with 20 TSRs × 10 steps and all six custom formulas recalculates and redraws in < 1 s (SC-006); add a timing test in `app/src/calc/__tests__/performance.test.ts`
- [ ] T082 Run `npx expo-doctor`, `npm run typecheck`, `npm run lint` and `npm test` in `app/`; fix any failures
- [ ] T083 Run the manual validation in `specs/002-app-polish-visuals/quickstart.md` (steps 1–10) on Android and iOS and record the results in the pull request

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: no dependencies
- **Foundational (Phase 2)**: after Setup; blocks all user stories
- **User Stories (Phases 3–8)**: after Foundational; in priority order, or in parallel if staffed
- **Polish (Phase 9)**: after the stories you plan to ship

### User Story Dependencies

- **US1 Charts (P1)**: Foundational only
- **US2 Appearance & clean UI (P1)**: Foundational only. T034 also themes `app/src/charts/*`, so if US1 is
  done first, include its charts; if US2 is done first, US1 charts use `useTheme()` from the start
- **US3 Stocks (P2)**: Foundational. Adds a Settings row (T053); if US2's Settings screen is not there yet,
  create the "My stocks" entry from the positions list header instead
- **US4 Sorting (P2)**: Foundational only. T061 also reorders charts if US1 is done
- **US5 Custom formulas (P2)**: Foundational. T072 / T075 touch charts if US1 is done; T074 links from
  Settings if US2 is done
- **US6 App icon (P3)**: Setup only (independent of all stories)

### Within Each User Story

- Tests first, seen failing; then pure logic (`calc/`, `catalog/`, `domain/`), then state, then
  components, then screens
- Workbook fixture tests must stay green after every task

### Parallel Opportunities

- Setup: T003 alongside T001–T002
- Foundational: T010 alongside T004–T009
- US1: all tests T011–T016 together; charts T018–T022 together
- US2: tests T025–T028 together; T035 alongside T029–T032
- US3: tests T040–T044 together; T045, T046, T049 together
- US4: tests T055–T057 together; T058 and T059 together
- US5: tests T062–T067 together
- US6: entirely parallel with any other story
- Across stories: once Foundational is done, US1, US4 and US6 touch mostly separate files and can run in
  parallel; US2 and US5 both touch many screens, so sequence them

---

## Parallel Example: User Story 1

```bash
# All US1 tests together (they must fail first):
Task: "Failing tests for costSplit in app/src/calc/__tests__/cost-split.test.ts"
Task: "Failing tests for BarChart in app/src/charts/__tests__/BarChart.test.tsx"
Task: "Failing tests for LineChart in app/src/charts/__tests__/LineChart.test.tsx"
Task: "Failing tests for HeatGrid + LevelGauge in app/src/charts/__tests__/HeatGrid.test.tsx"
Task: "Failing tests for Donut in app/src/charts/__tests__/Donut.test.tsx"

# Then the chart components together:
Task: "Implement BarChart in app/src/charts/BarChart.tsx"
Task: "Implement LineChart in app/src/charts/LineChart.tsx"
Task: "Implement HeatGrid and LevelGauge in app/src/charts/"
Task: "Implement Donut in app/src/charts/Donut.tsx"
```

## Parallel Example: User Story 5

```bash
Task: "Failing parser tests in app/src/calc/formula/__tests__/parse.test.ts"
Task: "Failing evaluator tests in app/src/calc/formula/__tests__/evaluate.test.ts"
Task: "Failing engine tests in app/src/calc/__tests__/custom-profile.test.ts"
Task: "Failing band threshold tests in app/src/calc/__tests__/bands-thresholds.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 Setup → Phase 2 Foundational
2. Phase 3 US1 (charts)
3. **STOP and VALIDATE** with quickstart step 1; demo

### Incremental Delivery

1. Setup + Foundational → existing app still works on schema v2
2. US1 Charts → demo (MVP)
3. US2 Appearance & clean UI → demo (completes the P1 scope)
4. US3 Stocks, US4 Sorting, US5 Custom formulas → demo after each
5. US6 App icon → any time; needs a development or release build to see it
6. Polish → quickstart on both platforms → pull request

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- Commit after each task or logical group; every commit keeps `npm test` green
- Default formulas must never change results: the workbook fixture tests are the guard (FR-040, SC-001)
- Avoid: `eval`/`Function`, new animation or chart libraries, network calls other than `openLiveChart`
