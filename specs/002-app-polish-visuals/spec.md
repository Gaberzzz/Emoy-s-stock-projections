# Feature Specification: App Polish, Visuals, Stock Links & Custom Formulas

**Feature Branch**: `claude/youthful-fermat-58fgw9`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "-UI/UX (better font style, remove redundant functions, sleak animations if pwede, dark mode/light mode,
-data sorting function?
-app icon (like sa gawas unsa makita before iopen ang app)
-Better if maka show og visuals like graphs, bar, pie, levels, etc.
-since offline man, if ganahan ang user mo tanaw sa live graph sa stock, better if naay link to redirect. So pwede premade links sa well known na stocks, with their icons para dili bland. So naa sila choices. If wala sa choices, mao na e manual add ang name then custom icon.
-choice to edit the default formula, if naa sila own"

## Overview

This feature improves the Stock Projection app delivered by `specs/001-stock-projection-app`. That app
reproduces the workbook's four analyses (Projection, Liquidation, Classification, To Play) for positions
stored only on the phone, and it works fully offline. This feature adds:

1. **A cleaner look and feel**: better typography, fewer duplicated buttons, subtle animations, and a
   light/dark appearance.
2. **Sorting** of positions and of analysis rows.
3. **A proper app icon** on the home screen and in the app switcher.
4. **Charts** (bar, line, pie/donut and a "level" gauge) alongside the existing tables.
5. **Stock links**: a built-in catalog of well-known stocks, each with an icon, that opens the stock's live
   chart on an outside website. Stocks not in the catalog can be added by hand with a name, a link and a
   custom icon.
6. **Custom formulas**: the user can change the default formulas when they have their own.

The app stays offline-first. Opening a live chart is a hand-off to the phone's browser; the app itself
still downloads no market data.

## Clarifications

### Session 2026-12-14

- Q: Which market's stocks go in the built-in catalog? → A: US stocks only.
- Q: How far can the user change the formulas? → A: Change the numbers in the rules (band thresholds, % sold steps) and rewrite any of the workbook formulas (GP, NP, RD, Realized, M, To Play x) using named inputs. Adding new result columns is out of scope.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See the analyses as charts (Priority: P1)

On a position's analyses, the user switches between the existing table and a chart for each analysis:
- Projection: a bar chart of net profit for each Target Sell Rate (TSR), with losses drawn below zero.
- Liquidation: a line or grouped bar chart of the cash realized for each % sold, one series per TSR.
- Classification and To Play: a colored grid ("heat map") or a level gauge that shows each cell's band.
- Position summary: a pie or donut showing how the money is split, for example cost already recovered by
  recorded sales versus cost still at risk.

**Why this priority**: The user asked for visuals first among the new features, and charts make the
workbook's numbers quick to read on a phone.

**Independent Test**: Load the workbook example (1,000 shares @ 1.80; TSRs 4.53/6.53/8.53/10.53/12.53),
open each chart, and check that every bar, point and cell shows the same value and band as the table.

**Acceptance Scenarios**:

1. **Given** the example position, **When** the user opens the Projection chart, **Then** five bars appear, one per TSR, and the 4.53 bar shows net profit 2,730.00.
2. **Given** a TSR below the weighted average price, **When** the Projection chart is shown, **Then** that bar goes below the zero line and uses the loss color.
3. **Given** the example position, **When** the user taps the To Play cell for 20% @ 8.53 in the chart, **Then** the app shows −94.00 and "Capital Gap", the same as the table.
4. **Given** any chart, **When** the user turns on the phone's screen reader, **Then** every chart has a text summary and its values remain reachable in the table view.
5. **Given** a position with no lots, **When** the user opens a chart, **Then** an empty state asks them to add a lot, as the table does.

---

### User Story 2 - Light and dark mode with a cleaner, calmer interface (Priority: P1)

The user picks Light, Dark, or "Match phone" in a settings screen. The whole app, including tables, band
colors and charts, follows that choice. Typography is consistent and easier to read, duplicated actions
are removed, and moving between screens and tabs uses short, smooth animations.

**Why this priority**: Every screen benefits, and dark mode is a common expectation for an app used at
night when checking positions.

**Independent Test**: Switch between Light and Dark and check that every screen stays readable and that
no screen offers the same action twice.

**Acceptance Scenarios**:

1. **Given** the phone is in dark mode and the app is set to "Match phone", **When** the user opens the app, **Then** all screens use the dark appearance.
2. **Given** the app is set to Light, **When** the phone switches to dark mode, **Then** the app stays light.
3. **Given** the user chose a mode, **When** they close and reopen the app, **Then** the choice is kept.
4. **Given** any screen, **When** the user looks at its actions, **Then** each action (for example "Edit position") appears in one place only.
5. **Given** the phone's "reduce motion" setting is on, **When** the user moves between screens, **Then** animations are turned off or reduced to simple fades.

---

### User Story 3 - Open a stock's live chart from a catalog with icons (Priority: P2)

From a position, or from a "Stocks" picker, the user chooses a well-known stock from a built-in catalog.
Each entry has the stock's name, ticker and icon. Tapping "View live chart" opens the stock's chart page in
the phone's browser. If the stock is not in the catalog, the user adds it by hand: a name or ticker, a
link, and an icon they pick (from a set of built-in symbols and colors, or a photo from their phone).

**Why this priority**: The app is offline and does not show live prices; a link out gives the user a
one-tap way to check the market without leaving the app's offline design.

**Independent Test**: Link a position to a catalog stock, tap "View live chart" and confirm the expected
page opens; then add a custom stock with a custom icon and confirm it appears in the list with that icon.

**Acceptance Scenarios**:

1. **Given** the catalog, **When** the user searches by part of a ticker or name, **Then** matching stocks appear with their icons.
2. **Given** a position linked to a catalog stock, **When** the user taps "View live chart", **Then** the stock's chart page opens outside the app.
3. **Given** no internet connection, **When** the user taps "View live chart", **Then** the app explains that a connection is needed, and all calculations keep working.
4. **Given** a stock not in the catalog, **When** the user adds it with a name, a link and a chosen icon, **Then** it is saved and appears in the picker with that icon.
5. **Given** a custom link that is not a valid web address, **When** the user saves it, **Then** the app rejects it with a clear message.
6. **Given** a position with no linked stock, **When** it is shown in the list, **Then** it shows a neutral placeholder icon made from its name's first letters.

---

### User Story 4 - Sort positions and analysis rows (Priority: P2)

On the positions list, the user sorts by name (A–Z / Z–A), date created, last updated, total shares or
net expense. In analysis tables, the user can reverse the order of % sold rows and of TSR columns.

**Why this priority**: Useful once the user has several positions; the app is usable without it.

**Independent Test**: Create three positions with different names and net expenses, apply each sort, and
check the order.

**Acceptance Scenarios**:

1. **Given** positions "KEEL", "ABC", "MBT", **When** the user sorts by name A–Z, **Then** the order is ABC, KEEL, MBT.
2. **Given** positions with net expenses 500, 1,800 and 90, **When** the user sorts by net expense high to low, **Then** the order is 1,800, 500, 90.
3. **Given** a chosen sort, **When** the user closes and reopens the app, **Then** the same sort is applied.
4. **Given** two positions with the same sort value, **When** they are sorted, **Then** they are ordered by name so the order is stable.

---

### User Story 5 - Use my own formula (Priority: P2)

A user who calculates something differently from the workbook changes the formula, sees the analyses
recalculated with it, and can always go back to the workbook default. Every analysis screen shows clearly
when a custom formula is in use and what it is.

**Why this priority**: Requested by the user for people who have their own method, but the default
workbook formulas already serve the main use.

**Independent Test**: Change one formula on the example position, check that results change as expected
and that a "Custom formula" marker appears; then reset to default and check that results match the
workbook again.

**Acceptance Scenarios**:

1. **Given** the example position, **When** the user replaces a formula with their own and saves it, **Then** all affected results update and every affected screen shows a "Custom formula" marker that links to the formula in use.
2. **Given** a formula the app cannot evaluate (for example an unknown name or a division that is always by zero), **When** the user tries to save it, **Then** the app rejects it with a message that points to the problem and the previous formula stays in use.
3. **Given** a custom formula, **When** the user taps "Reset to default", **Then** results match the workbook values again.
4. **Given** a custom formula that produces a division by zero for one cell, **When** results are shown, **Then** that cell shows "—" with an explanation instead of an error or a wrong number.

---

### User Story 6 - Recognizable app icon (Priority: P3)

On the phone's home screen, app drawer and app switcher, the app shows its own icon and name instead of a
default placeholder.

**Why this priority**: Small effort, visible value, but it does not change what the app does.

**Independent Test**: Install the app on an Android phone and an iPhone and check the icon in each place.

**Acceptance Scenarios**:

1. **Given** the app is installed, **When** the user looks at the home screen, **Then** the app's own icon and the name "Stock Projections" appear.
2. **Given** an Android phone that shapes icons (round, squircle) or uses themed icons, **When** the icon is shown, **Then** it is not cropped and has a single-color version for themed icons.

---

### Edge Cases

- A position with only one TSR or one % sold step: charts still draw a single bar/point without errors.
- Very large and very small values in the same chart: axes stay readable and no bar is hidden; values are
  always available in the table.
- All values negative: the Projection chart shows bars below zero with the zero line visible.
- A position that is fully sold, or whose net expense is zero or below: charts show the same "fully
  sold" or "cost recovered / house money" state as the tables, not a broken chart.
- A catalog stock that is delisted or renamed, or whose link no longer works: the user can edit or replace
  the link; the app does not check links itself.
- A custom icon photo that is very large: it is shrunk to icon size when saved.
- Deleting a custom stock that is linked to positions: the positions keep their data and fall back to the
  placeholder icon after the user confirms.
- A custom formula that refers to a value removed in a later app update: the formula is flagged, the
  default is used for that formula, and the user is told.
- Sorting a list with positions whose inputs are invalid: they sort to the end and are marked "Needs
  attention".
- Dark mode band colors: each band keeps a distinct color and its text label in both modes.

## Requirements *(mandatory)*

### Functional Requirements

**Look and feel**

- **FR-001**: The app MUST use one consistent type scale (title, section heading, body, caption, numbers)
  across all screens; numbers in tables MUST use digits of equal width so columns line up.
- **FR-002**: Each action MUST be available in one obvious place per screen. In particular the analyses
  screen MUST NOT show "Edit position" twice, and the positions list MUST group less frequent actions
  (Duplicate, Delete) behind a menu or a swipe instead of three buttons on every row.
- **FR-003**: Screen changes, tab changes and expanding/collapsing content SHOULD use short animations
  (no longer than about 300 ms); animations MUST be reduced or turned off when the phone's reduce-motion
  setting is on, and MUST never delay showing results.
- **FR-004**: Users MUST be able to choose Light, Dark or "Match phone" appearance; the default is
  "Match phone"; the choice MUST persist between launches.
- **FR-005**: Text and band colors MUST meet a contrast ratio of at least 4.5:1 for body text in both
  appearances; band meaning MUST never rely on color alone.

**Sorting**

- **FR-010**: Users MUST be able to sort the positions list by name (A–Z, Z–A), date created, last
  updated, total shares and net expense (each ascending or descending).
- **FR-011**: The chosen positions-list sort MUST persist between launches; ties MUST be broken by name.
- **FR-012**: Users MUST be able to reverse the order of % sold rows and of TSR columns in analysis
  tables and charts.

**App icon**

- **FR-015**: The app MUST ship its own icon and display name on Android and iOS, including an Android
  adaptive icon (foreground, background, single-color version) that is not cropped by icon shapes.

**Charts**

- **FR-016**: Each analysis MUST offer a chart view next to its table view: Projection as a bar chart of
  net profit per TSR; Liquidation as a line or grouped bar chart per TSR; Classification and To Play as a
  color-coded grid or level gauge showing each cell's band.
- **FR-017**: Each position MUST show a summary chart (pie or donut) of its cost: recovered by recorded
  sales versus still at risk; when there are no sales, it shows the full cost at risk.
- **FR-018**: Tapping a chart element MUST show its exact value (and band, where applicable), matching
  the table to 2 decimals.
- **FR-019**: Charts MUST follow the chosen appearance, use the same band colors and labels as the
  tables, and give screen-reader users a text summary; the table view MUST remain available.
- **FR-020**: The user's last chosen view (table or chart) per analysis SHOULD be remembered.

**Stock catalog and live-chart links**

- **FR-021**: The app MUST include a built-in, offline catalog of well-known stocks, each with name,
  ticker, exchange, icon and a link to a live chart page. The catalog covers well-known stocks listed
  on US exchanges (for example NYSE and NASDAQ) and MUST hold at least 30 stocks. Philippine (PSE) and
  other stocks are added by the user as custom stocks (FR-026).
- **FR-022**: Users MUST be able to search the catalog by part of the ticker or name.
- **FR-023**: Users MUST be able to link a position to one stock (from the catalog or custom), change the
  link, or remove it.
- **FR-024**: Tapping "View live chart" MUST open the stock's link outside the app (phone browser or the
  website's app). The app MUST NOT download prices itself, and MUST state that the linked page is from a
  third party.
- **FR-025**: When the phone is offline, "View live chart" MUST explain that a connection is needed;
  nothing else in the app may depend on a connection.
- **FR-026**: Users MUST be able to add, edit and delete custom stocks with a name or ticker, a web
  link (validated as a well-formed web address), and an icon chosen from built-in symbols and colors or a
  photo from the phone.
- **FR-027**: Positions without a linked stock MUST show a placeholder icon generated from their name.
- **FR-028**: Custom stocks and icons MUST be stored only on the phone, like all other app data.

**Custom formulas**

- **FR-030**: Users MUST be able to replace the default calculation with their own, in two ways:
  (a) change the numbers in the rules: the Classification band thresholds (1, 1.5, 2.5), the To Play
  thresholds (0 and 350) and the % sold steps; and (b) write their own expression for any of the workbook
  formulas: GP, NP, RD, Realized, M and To Play x. Expressions use the named inputs TS, NE, AP, TSR, p
  (% sold) and the lot values, with arithmetic operators and parentheses. Adding new result columns is
  out of scope.
- **FR-030a**: Custom formulas MUST apply app-wide by default, and users MAY override them for a single
  position; a position-level override wins over the app-wide one.
- **FR-031**: A custom formula MUST be checked before it is saved (only known inputs and operators, valid
  syntax); an invalid formula MUST be rejected with a message, and the previous formula stays in use.
- **FR-032**: Users MUST be able to reset any custom formula to the workbook default in one action.
- **FR-033**: Every screen showing a result calculated with a custom formula MUST show a "Custom formula"
  marker and let the user see the formula in use, as already required for default formulas.
- **FR-034**: Each saved formula MUST carry a version, and each displayed result MUST be traceable to the
  formula and version that produced it. Default workbook formulas MUST NOT change when a user saves a
  custom one.
- **FR-035**: A result that cannot be calculated (for example a division by zero) MUST be shown as "—"
  with a reason, never as a wrong number or a crash.

**Carry-over**

- **FR-040**: All existing behavior from `specs/001-stock-projection-app` MUST keep working, and with the
  default formulas the results MUST still match the workbook reference values exactly.
- **FR-041**: Existing saved positions MUST be kept unchanged when the app is updated to this version.

### Key Entities

- **Appearance setting**: Light, Dark or Match phone; one per app.
- **Sort preference**: field and direction for the positions list; one per app.
- **View preference**: table or chart, per analysis.
- **Catalog stock** (built-in, read-only): name, ticker, exchange, icon, live-chart link.
- **Custom stock** (user-made): name/ticker, link, icon (built-in symbol + color, or a photo); may be
  linked to many positions.
- **Stock link on a position**: optional reference from a Position to one catalog or custom stock.
- **Custom formula**: which result it replaces (or adds), the expression or values, a version, the date
  saved; app-wide, or overridden for one position (FR-030a).
- **Position** (from 001): gains an optional stock link, a created date and a last-updated date.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With default formulas, 100% of results in tables and charts match the workbook reference
  values to 2 decimal places.
- **SC-002**: A user can go from the positions list to the chart of any analysis in 3 taps or fewer.
- **SC-003**: A user can find a catalog stock and open its live chart in under 15 seconds.
- **SC-004**: A user can add a custom stock with a custom icon in under 1 minute.
- **SC-005**: Switching between Light and Dark updates every screen within 1 second, and all body text
  meets 4.5:1 contrast in both.
- **SC-006**: Results and charts refresh within 1 second of any input or formula change.
- **SC-007**: No screen shows the same action in two places (checked on every screen).
- **SC-008**: 100% of saved positions from the previous version are present and unchanged after updating.
- **SC-009**: Every app feature except "View live chart" works with the phone in airplane mode.

## Assumptions

- "Live graph" means a third-party website's chart opened outside the app; the app itself stays offline
  and does not fetch prices (consistent with the 001 decision to ship without live prices).
- Catalog icons: company logos are included only where their use in a personal app is allowed; otherwise
  the entry uses a clean letter badge in the company's color, so the list is never bland.
- Animations are subtle polish ("if pwede"); they are dropped wherever they would slow the app or hurt
  readability.
- Data sorting applies to the positions list and the order of analysis rows/columns; sorting individual
  table values (for example by net profit) is not needed because rows follow TSR and % sold order.
- The font change uses a clear, free-to-use font family that covers the characters the app displays.
- The pie/donut summary uses data the app already has (net expense and recorded sales); it does not need
  market prices.
- The app remains a personal, single-user app with no login; app-store publishing is still out of scope.
- The catalog's live-chart links point to one free, widely used chart website for US stocks; the user
  can change any link.
- Custom formulas apply app-wide unless overridden per position, because most users with their own
  method use it for every stock.
- Custom formulas use a small, safe formula language over the app's named inputs (for example TS, NE,
  AP, TSR, p); they cannot run code or reach outside the app.
