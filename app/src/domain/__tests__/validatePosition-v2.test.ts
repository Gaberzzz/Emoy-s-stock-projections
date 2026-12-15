import { examplePosition } from '../examples';
import {
  SCHEMA_VERSION,
  appDataOf,
  type AppData,
  type CustomStock,
  type FormulaProfile,
} from '../types';
import { appDataProblem } from '../validatePosition';

const NOW = '2026-12-15T10:00:00.000Z';
const stock = (over: Partial<CustomStock> = {}): CustomStock => ({
  id: 'c1',
  name: 'Jollibee',
  ticker: 'JFC',
  url: 'https://www.tradingview.com/symbols/PSE-JFC/',
  icon: { kind: 'monogram', text: 'JFC', color: '#C8102E' },
  createdAt: NOW,
  updatedAt: NOW,
  ...over,
});
const profile = (over: Partial<FormulaProfile> = {}): FormulaProfile => ({
  expressions: { NP: 'GP - NE - 20' },
  classThresholds: { costRecovered: 1, profitLocked: 1.5, overLiquidation: 2.5 },
  breakevenFloor: 0,
  revision: 1,
  updatedAt: NOW,
  ...over,
});
const base = (extra: Partial<AppData> = {}) =>
  appDataOf([examplePosition({ id: 'p1', now: NOW })], extra);
const problem = (d: unknown) => appDataProblem(d, SCHEMA_VERSION);

describe('appDataProblem — v2 fields (002 data-model.md)', () => {
  it('accepts a full valid v2 document', () => {
    const p = { ...examplePosition({ id: 'p1', now: NOW }) };
    const d = appDataOf(
      [
        { ...p, stockRef: { kind: 'custom', id: 'c1' }, formulaOverride: profile() },
        { ...p, id: 'p2', stockRef: { kind: 'catalog', ticker: 'AAPL' } },
      ],
      {
        customStocks: [stock()],
        catalogLinkOverrides: { AAPL: 'https://example.com/aapl' },
        formulaProfile: profile({ revision: 3 }),
      },
    );
    expect(problem(d)).toBeNull();
  });

  it.each([
    ['preferences missing (AppData.preferences)', { preferences: undefined }],
    [
      'unknown appearance (Preferences.appearance)',
      { preferences: { ...base().preferences, appearance: 'sepia' } },
    ],
    [
      'unknown sort field (Preferences.positionSort)',
      { preferences: { ...base().preferences, positionSort: { field: 'price', dir: 'asc' } } },
    ],
    [
      'unknown sort direction (Preferences.positionSort)',
      { preferences: { ...base().preferences, positionSort: { field: 'name', dir: 'up' } } },
    ],
    [
      'bad analysis view (Preferences.analysisView)',
      {
        preferences: {
          ...base().preferences,
          analysisView: { ...base().preferences.analysisView, toPlay: 'pie' },
        },
      },
    ],
    [
      'non-boolean reverseSteps (Preferences.reverseSteps)',
      { preferences: { ...base().preferences, reverseSteps: 'yes' } },
    ],
    [
      'non-boolean reverseTsrs (Preferences.reverseTsrs)',
      { preferences: { ...base().preferences, reverseTsrs: 1 } },
    ],
    ['customStocks not a list (AppData.customStocks)', { customStocks: {} }],
    [
      'too many custom stocks (AppData.customStocks)',
      { customStocks: Array.from({ length: 101 }, (_, i) => stock({ id: `c${i}` })) },
    ],
    ['duplicate custom stock ids', { customStocks: [stock(), stock()] }],
    ['empty custom stock name (CustomStock.name)', { customStocks: [stock({ name: '  ' })] }],
    ['custom stock name too long', { customStocks: [stock({ name: 'x'.repeat(41) })] }],
    ['ticker too long (CustomStock.ticker)', { customStocks: [stock({ ticker: 'ABCDEFGHIJK' })] }],
    [
      'javascript: link (CustomStock.url)',
      { customStocks: [stock({ url: 'javascript:alert(1)' })] },
    ],
    [
      'monogram too long (StockIcon.text)',
      { customStocks: [stock({ icon: { kind: 'monogram', text: 'ABCDE', color: '#000000' } })] },
    ],
    [
      'bad icon color (StockIcon.color)',
      { customStocks: [stock({ icon: { kind: 'symbol', name: 'star', color: 'red' } })] },
    ],
    [
      'photo that is not a JPEG data URI (StockIcon.dataUri)',
      { customStocks: [stock({ icon: { kind: 'photo', dataUri: 'https://x.com/a.png' } })] },
    ],
    [
      'link override that is not a web address (AppData.catalogLinkOverrides)',
      { catalogLinkOverrides: { AAPL: 'file:///etc/passwd' } },
    ],
    [
      'thresholds not increasing (FormulaProfile.classThresholds)',
      {
        formulaProfile: profile({
          classThresholds: { costRecovered: 1, profitLocked: 1, overLiquidation: 2.5 },
        }),
      },
    ],
    [
      'threshold not above zero (FormulaProfile.classThresholds)',
      {
        formulaProfile: profile({
          classThresholds: { costRecovered: 0, profitLocked: 1.5, overLiquidation: 2.5 },
        }),
      },
    ],
    ['revision 0 (FormulaProfile.revision)', { formulaProfile: profile({ revision: 0 }) }],
    [
      'unknown formula key (FormulaProfile.expressions)',
      { formulaProfile: profile({ expressions: { ZZ: 'TS' } as never }) },
    ],
  ])('rejects %s', (_label, extra) => {
    expect(problem({ ...base(), ...extra })).not.toBeNull();
  });

  it('rejects a stockRef to a missing custom stock (StockRef.id)', () => {
    const d = base();
    d.positions[0]!.stockRef = { kind: 'custom', id: 'nope' };
    expect(problem(d)).toMatch(/stockRef/);
  });

  it('rejects a malformed stockRef (Position.stockRef)', () => {
    const d = base();
    (d.positions[0] as unknown as { stockRef: unknown }).stockRef = { kind: 'catalog' };
    expect(problem(d)).toMatch(/stockRef/);
  });

  it('rejects an invalid per-position profile (Position.formulaOverride)', () => {
    const d = base();
    d.positions[0]!.formulaOverride = profile({ revision: -1 });
    expect(problem(d)).toMatch(/formulaOverride/);
  });
});
