# Contract: Screens, Navigation & Where Actions Live

Rule (FR-002): each action appears in **one** place per screen. Changes from 001 in **bold**.

## Screens (native stack)

| Screen | Header actions | Body |
|--------|----------------|------|
| Positions list | **Sort** (sheet), **Settings** (gear) | Rows: **stock icon**, name, TS · NE. Tap → Analyses. **"⋯" menu: Edit, Duplicate, Delete.** New-position field. **"Add example (KEEL)" only when the list is empty** |
| Position editor | — | Name, capital note, **Stock (picker row → Stock picker)**, lots, TSRs, % steps, Profit Zone, **"Use custom formulas for this position" row → Formulas (position scope)**. "See analyses" button |
| Analyses | **Edit** (pencil), **Sales** (receipt) | **Summary card with cost donut and "View live chart" (if a stock is linked)**; tabs Projection / Liquidation / Classification / To Play with **Table ⇄ Chart toggle** and **reverse rows / columns**; **"Custom formula" marker** when used; disclaimer with Formulas link. Empty state: one "Add a lot" button |
| Sales & what-if | — | Unchanged (001) |
| **Settings** | — | Appearance (Match phone / Light / Dark), Formulas (app-wide), My stocks (custom), About (version, `CALC_VERSION`, catalog version) |
| **Formulas** (app or position scope) | **Reset to default** | Six expression fields with live validation and a preview on the current/example position; class thresholds; break-even floor; Save (disabled while invalid). Shows revision and last saved date |
| Formulas & legend (001 info screen) | — | Now shows the **effective** formulas for the position it was opened from, with source and revision |
| **Stock picker** | — | Search field; catalog list with badges; "My stocks" section; "Add your own stock"; "No stock" option |
| **Custom stock editor** | Delete (edit mode only) | Name, ticker, link (validated), icon: monogram / symbol + color / photo; preview of the badge |

## Transitions & motion

- Native stack transitions (platform default). Tab change: 150–200 ms cross-fade. Charts: bars/lines
  grow 250–300 ms on first show. Sorting: list `LayoutAnimation` ≤ 250 ms.
- Reduce motion on → all durations 0; no movement, values render immediately.

## Accessibility

- Every icon button has an accessibility label ("Edit position", "Sales and what-if", "Sort positions",
  "Settings", "More actions for KEEL").
- Every chart has a summary label (e.g. "Net profit by target sell rate: 4.53, 2,730.00; …") and each
  bar/cell its own label with the table's formatted value and band.
- Touch targets ≥ 44 × 44 pt.
