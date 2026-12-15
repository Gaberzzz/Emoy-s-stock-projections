import { calculate } from '../calculate';
import { orderForDisplay } from '../view';

const result = calculate({
  lots: [{ shares: 100, averagePrice: 5 }],
  sales: [],
  targetSellRates: [6, 8, 10],
  soldSteps: [0.3, 0.6, 1],
  profitZoneThreshold: 1000,
});

describe('orderForDisplay (002 FR-012)', () => {
  it('returns the result unchanged with no reversal', () => {
    expect(orderForDisplay(result, { reverseSteps: false, reverseTsrs: false })).toBe(result);
  });

  it('reverses % sold rows of every table', () => {
    const r = orderForDisplay(result, { reverseSteps: true, reverseTsrs: false });
    for (const k of ['liquidation', 'classification', 'toPlay'] as const) {
      expect(r[k].map((row) => row[0]!.step)).toEqual([1, 0.6, 0.3]);
      expect(r[k][0]).toEqual(result[k][2]);
    }
    expect(r.projection).toEqual(result.projection);
  });

  it('reverses TSR columns of every table and the projection', () => {
    const r = orderForDisplay(result, { reverseSteps: false, reverseTsrs: true });
    expect(r.projection.map((p) => p.tsr)).toEqual([10, 8, 6]);
    for (const k of ['liquidation', 'classification', 'toPlay'] as const) {
      expect(r[k][0]!.map((c) => c.tsr)).toEqual([10, 8, 6]);
      expect(r[k][1]![2]).toEqual(result[k][1]![0]);
    }
  });

  it('keeps the totals and leaves the engine output alone', () => {
    const before = JSON.stringify(result);
    const r = orderForDisplay(result, { reverseSteps: true, reverseTsrs: true });
    expect(r.netExpense).toBe(result.netExpense);
    expect(r.costSplit).toEqual(result.costSplit);
    expect(JSON.stringify(result)).toBe(before);
  });
});
