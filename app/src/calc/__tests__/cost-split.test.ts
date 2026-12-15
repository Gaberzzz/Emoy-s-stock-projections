import { calculate } from '../calculate';
import type { CalcInput } from '../types';

const base = (over: Partial<CalcInput>): CalcInput => ({
  lots: [],
  sales: [],
  targetSellRates: [4.53],
  soldSteps: [0.5],
  profitZoneThreshold: 350,
  ...over,
});

describe('costSplit (002 contracts/calc-engine-v1.1.md, data-model.md "Cost split")', () => {
  it('KEEL with no sales: all of the cost is at risk', () => {
    const r = calculate(base({ lots: [{ shares: 1000, averagePrice: 1.8 }] }));
    expect(r.costSplit).toEqual({
      grossCost: 1800,
      recovered: 0,
      atRisk: 1800,
      houseMoneyProfit: 0,
    });
  });

  it('recovery-point example: 543.60 recovered, 135.20 still at risk', () => {
    const r = calculate(
      base({
        lots: [
          { shares: 100, averagePrice: 3.53 },
          { shares: 181, averagePrice: 1.8 },
        ],
        sales: [{ shares: 120, price: 4.53 }],
      }),
    );
    expect(r.costSplit.grossCost).toBeCloseTo(678.8, 6);
    expect(r.costSplit.recovered).toBeCloseTo(543.6, 6);
    expect(r.costSplit.atRisk).toBeCloseTo(135.2, 6);
    expect(r.costSplit.houseMoneyProfit).toBe(0);
  });

  it('house money: recovered is capped at the cost and the rest is profit', () => {
    const r = calculate(
      base({
        lots: [{ shares: 100, averagePrice: 1 }],
        sales: [{ shares: 50, price: 3 }],
      }),
    );
    expect(r.status).toBe('HOUSE_MONEY');
    expect(r.costSplit).toEqual({
      grossCost: 100,
      recovered: 100,
      atRisk: 0,
      houseMoneyProfit: 50,
    });
  });

  it('empty position: all zeros', () => {
    expect(calculate(base({})).costSplit).toEqual({
      grossCost: 0,
      recovered: 0,
      atRisk: 0,
      houseMoneyProfit: 0,
    });
  });
});
