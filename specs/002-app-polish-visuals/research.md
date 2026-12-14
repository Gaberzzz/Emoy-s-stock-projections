# Research: App Polish, Visuals, Stock Links & Custom Formulas

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-14

Expo facts below were checked against the SDK 58 docs (`docs.expo.dev/versions/v58.0.0/…`) on
2026-12-14, as `app/AGENTS.md` requires. Install every new package with `npx expo install`.

## R1. Charts (FR-016 – FR-019)

**Decision**: Draw the charts with `react-native-svg` (Expo SDK 58 recommends 15.16.0, included in Expo
Go) and a few small chart components of our own in `src/charts/`: `BarChart`, `LineChart`, `HeatGrid`,
`LevelGauge`, `Donut`. Each takes already-computed numbers; no chart computes anything.

**Rationale**: Only five simple chart shapes are needed and the data is tiny (≤ 20 TSRs × ≤ 10 steps).
Our own components can use the theme's band colors and labels, expose accessibility labels per element,
and be tested with React Native Testing Library. `react-native-svg` works in Expo Go, which the app is run
through (001 plan).

**Alternatives considered**:
- *victory-native (XL)*: needs Skia + Reanimated + Gesture Handler; three heavy native dependencies for
  five simple charts (Principle IV).
- *react-native-gifted-charts / chart-kit*: less control over band colors, accessibility and dark mode;
  harder to make each element show the exact table value (FR-018).
- *Tables only with colored cells*: does not meet the user's request for bar/pie/level visuals.

## R2. Chart forms per analysis

**Decision**:

| Analysis | Chart | Why |
|----------|-------|-----|
| Projection | Vertical bars of Net Profit per TSR, zero line, loss bars below zero in the loss color | One value per TSR; sign matters |
| Liquidation | Line chart: x = % sold, one line per TSR (legend + direct end labels) | Shows how cash grows with % sold for each price |
| Classification | `HeatGrid` (% sold × TSR, cell = band color + M value); tapping a cell opens a `LevelGauge` that places M on the 1 / 1.5 / 2.5 band ladder | The user asked for "levels"; band is the message |
| To Play | `HeatGrid` (cell = band color + x value); tap → `LevelGauge` on the 0 / threshold ladder | Same pattern, same reading |
| Position summary | `Donut`: cost recovered by recorded sales vs cost still at risk (+ house-money profit when NE < 0) | Uses data the app already has; no prices needed |

Charts render values from `CalcResult`; every element carries an accessibility label with the same
formatted value as the table (FR-018, FR-019). Table view stays one tap away.

## R3. Light / dark appearance (FR-004, FR-005)

**Decision**: Set `"userInterfaceStyle": "automatic"` in `app.json` and add `expo-system-ui` (the SDK 58
config docs say Android needs it for `userInterfaceStyle`). The app keeps an `appearance` preference
(`system | light | dark`). On change it calls React Native's `Appearance.setColorScheme('light' | 'dark' |
'auto')`, which also switches native Alerts and pickers, and the app reads the result with
`useColorScheme()`. `theme.ts` becomes two palettes (`light`, `dark`) with the same token names, served
by a `ThemeProvider` / `useTheme()` hook. Dark splash via the `expo-splash-screen` plugin's `dark` key.

**Rationale**: One source of truth for colors; native UI follows the same choice.

**Contrast**: A unit test computes WCAG contrast for every text/background token pair and every band
chip in both palettes and fails under 4.5:1 (SC-005). Band colors in dark mode are darker tints with
light text; band meaning stays in the text label too.

**Alternatives considered**: a theming library (styled-components, NativeWind/Tailwind) — new styling
system across all screens for a two-palette need (Principle IV).

## R4. Typography (FR-001)

**Decision**: Inter via `@expo-google-fonts/inter` loaded with `useFonts` (works in Expo Go; the SDK 58
fonts guide uses this package as its example). Weights: 400, 500, 600, 700. The splash screen stays up
until fonts load (`expo-splash-screen` `preventAutoHideAsync` / `hideAsync`). A `type` scale in the
theme: `title 22/28`, `heading 17/22`, `body 15/20`, `caption 13/18`, `number 15/20` with
`fontVariant: ['tabular-nums']` so table digits line up. A single `<Text variant=…>` component replaces
ad-hoc font styles.

**Rationale**: Inter is free (SIL OFL), very readable at small sizes on phones, and has tabular figures.

**Alternatives considered**: embedding via the `expo-font` config plugin — needs a development build, not
Expo Go; can be switched later with no code change beyond the family names. System fonts only — what the
app has now, which the user asked to improve.

## R5. Animations (FR-003)

**Decision**: No animation library. Use the native-stack screen transitions already in place (native,
60 fps), React Native's `Animated` (native driver) for tab-content cross-fades and chart bars/lines
growing on first show (≤ 300 ms), and `LayoutAnimation` for list re-ordering after a sort. A
`useReducedMotion()` hook wraps `AccessibilityInfo.isReduceMotionEnabled()` + its change event; when on,
durations become 0 (instant) and only opacity fades remain. Results are never hidden behind an animation:
values render at their final position for screen readers and tests.

**Alternatives considered**: `react-native-reanimated` — powerful but a large native dependency for a
handful of fades and grows (Principle IV).

## R6. Removing redundant actions (FR-002)

**Decision** (UI contract in [contracts/ui-navigation.md](./contracts/ui-navigation.md)):

| Where | Today | After |
|-------|-------|-------|
| Positions list row | Tap opens + three buttons (Edit, Duplicate, Delete) on every row | Tap opens; a "⋯" menu holds Edit / Duplicate / Delete |
| Analyses | "Edit" + "Sales & what-if" buttons at the bottom, and a second "Edit position" button in the empty state | Header icons for Edit and Sales; empty state keeps its single "Add a lot" call to action, which goes to the editor |
| Positions list | "Add example (KEEL)" button always visible | Shown only in the empty state |
| Formula info | Reached only from the disclaimer link | Also reachable from Settings → Formulas (the disclaimer link stays: Principle II) |

## R7. Sorting (FR-010 – FR-012)

**Decision**: A pure `sortPositions(positions, sort)` in `src/domain/sort.ts` with fields `name`,
`createdAt`, `updatedAt`, `totalShares`, `netExpense` and direction `asc | desc`; name compare is
case-insensitive with `localeCompare(…, { numeric: true })`; ties break by name then id; positions whose
inputs are invalid sort last. The sort is saved in preferences. Analyses get a "reverse rows" and
"reverse columns" toggle (also saved) applied as a view transform on the result; the engine output order
is unchanged.

## R8. App icon (FR-015)

**Decision**: An original vector icon (rising bars and a target line on a deep-blue tile) kept as SVG in
`app/assets/icon-source/`. A dev-only script, `scripts/render_icons.py` (Python 3.11 + `cairosvg`),
renders `icon.png` 1024², Android adaptive `foreground` / `background` / `monochrome` 1024² (artwork kept
inside the 66 % safe zone so round/squircle masks never crop it), and light/dark `splash-icon` PNGs. The
PNGs are committed so builds need no Python.

**Rationale**: SVG source is reviewable and easy to tweak; the repo already uses Python for one-off
scripts (`scripts/extract_workbook_reference.py`).

## R9. Stock catalog and live-chart links (FR-021 – FR-028)

**Decision**:
- **Catalog**: a static, versioned TypeScript module `src/catalog/usStocks.ts` with ≥ 30 well-known US
  stocks (NASDAQ / NYSE), e.g. AAPL, MSFT, NVDA, AMZN, GOOGL, META, TSLA, AVGO, AMD, INTC, NFLX, ADBE,
  CRM, ORCL, CSCO, QCOM, PEP, COST, SBUX (NASDAQ); KO, DIS, JPM, V, MA, WMT, JNJ, PG, XOM, BA, NKE, MCD,
  IBM (NYSE). Shape in [contracts/stock-catalog.md](./contracts/stock-catalog.md).
- **Link site**: TradingView symbol pages, `https://www.tradingview.com/symbols/{EXCHANGE}-{TICKER}/`.
  Checked 2026-12-14: `…/NASDAQ-AAPL/` and `…/NYSE-KO/` both load their symbol page. Free, no sign-in
  needed to view a chart, and its mobile app can open the same links.
- **Icons**: company logos are trademarks and the app has no licence to bundle them, so each catalog
  entry gets a **monogram badge** (1–4 letters of the ticker) on the company's recognisable brand color,
  e.g. KO white on red, NFLX white on black. This keeps the list colorful (the user's "dili bland") with
  no third-party image assets. The catalog entry has an optional `logo` slot for later if licensed assets
  are ever added.
- **Opening**: `Linking.openURL(url)` (React Native) hands the link to the phone, which opens the browser
  or TradingView's app. Before opening, `Network.getNetworkStateAsync()` (`expo-network`, SDK 58, in Expo
  Go) is checked; if `isInternetReachable === false` (or `isConnected === false`), the app shows "You're
  offline — the live chart needs an internet connection" instead (FR-025). The disclosure "Opens
  TradingView, a third-party site" is shown under the button (FR-024).
- **Overrides**: the user can replace any catalog entry's link (stored as an override keyed by ticker)
  and reset it.
- **Custom stocks**: name/ticker, link, icon = built-in symbol from `@expo/vector-icons` (installed with
  `npx expo install`) + a color from a fixed accessible set, **or** a photo. Photos: `expo-image-picker`
  `launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1] })` then
  `expo-image-manipulator` `manipulate(uri).resize({ width: 128 })` → `renderAsync()` →
  `saveAsync({ format: JPEG, compress: 0.8, base64: true })`; the base64 JPEG (~5–10 KB) is stored in
  the app document. iOS permission text set via the `expo-image-picker` plugin `photosPermission`.
- **Link validation**: only `https://` and `http://` URLs with a host are accepted (parsed with `URL`);
  anything else (`javascript:`, `file:`, `intent:`, …) is rejected with a message. The app does not
  check whether the page exists (spec edge case).

**Alternatives considered**: Google Finance (`/finance/quote/AAPL:NASDAQ`) and Yahoo Finance — both
fine; TradingView chosen for its chart-first page and app. Downloading logos from a logo API — licence
unclear and needs network at build or run time (Principles I/V).

**Privacy note**: opening a link sends only the ticker in the URL to the third-party site, and only when
the user taps; no position data leaves the device (Principle V, FR-014).

## R10. Custom formula language (FR-030 – FR-035)

**Decision**: A small, safe expression language with our own parser and evaluator in
`src/calc/formula/` (tokenizer → recursive-descent parser → AST → evaluator). Grammar and names in
[contracts/formula-language.md](./contracts/formula-language.md). Supports numbers, the named inputs,
`+ - * /`, unary minus, parentheses and `min`, `max`, `abs`, `round2`. No `eval`, no `Function`, no
property access, no loops — an AST interpreter over a fixed variable map cannot reach anything outside
the app. Expressions are capped at 200 characters and 50 AST nodes.

**One code path**: the default workbook formulas are themselves written in this language
(`DEFAULT_FORMULAS`), and `calculate()` always evaluates compiled expressions. The existing workbook
reference fixture therefore tests the formula engine with the defaults, and the fixture must still pass
unchanged (FR-040, SC-001).

**Rationale**: A dozen-line grammar is easy to test exhaustively (Principle III); a library brings much
more surface than needed.

**Alternatives considered**: `mathjs` (large; its own parser reaches far beyond arithmetic) and
`expr-eval` (unmaintained; had a prototype-pollution advisory). `eval`/`new Function` — unsafe and not
allowed.

## R11. Formula scope, versioning and traceability (FR-030a, FR-033, FR-034)

**Decision**:
- **Formula profile** = the six expressions (GP, NP, RD, Realized, M, x) + Classification thresholds
  (1, 1.5, 2.5) + To Play break-even floor (0). The app has one app-wide profile; a position may hold an
  override profile that replaces it for that position. The per-position `soldSteps` and
  `profitZoneThreshold` stay where they are (001).
- Each saved profile has a `revision` (integer, +1 on every save) and `updatedAt`. Every `CalcResult`
  gains `formula: { source: 'default' | 'app' | 'position', revision, customKeys }`, so each displayed
  result traces to `CALC_VERSION` + the profile revision (Principle II).
- `CALC_VERSION` goes 1.0.0 → **1.1.0** (MINOR: new outputs and capability; no default formula or band
  rule changes, so the reference fixture is untouched).
- The "Custom formula" marker shows on every analysis screen and chart whenever `source ≠ 'default'`, and
  links to the Formulas screen showing the formulas actually used. "Reset to default" removes the
  override (position) or restores defaults (app).

## R12. Bad values from custom formulas (FR-035, edge cases)

**Decision**: The evaluator returns `{ ok: true, value }` or `{ ok: false, reason }` with reasons
`DIV_ZERO`, `NOT_FINITE`, `NEEDS_AP` (expression uses AP while the position is in house-money and AP is
undefined). The cell shows "—" with the reason on tap; the band is `null`. Saving is refused when an
expression fails to parse, uses an unknown or not-allowed name, or **always** divides by zero (checked by
evaluating on the workbook example and on a second sample input; failing both → rejected).

## R13. Storage migration (FR-041, SC-008)

**Decision**: `schemaVersion` 1 → 2 with a migration in `MIGRATIONS[1]` that adds `preferences` (all
defaults), `customStocks: []`, `catalogLinkOverrides: {}`, `formulaProfile: null`, and `stockRef: null`
+ `formulaOverride: null` on every position, leaving every existing field untouched. Tested with a
stored v1 document from 001 (round-trip: load → save → reload equals the input plus defaults). A
corrupted document is still kept aside, never overwritten (001 rule).
