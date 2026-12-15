import { calculate } from '../calculate';
import { resolveProfile } from '../profile';
import { DEFAULT_CLASS_THRESHOLDS } from '../../domain/types';

/** SC-006: a large position with all six custom formulas recalculates well under 1 s. */
describe('performance (002 SC-006)', () => {
  const input = {
    lots: Array.from({ length: 10 }, (_, i) => ({ shares: 100 + i * 10, averagePrice: 1 + i / 10 })),
    sales: [{ shares: 50, price: 2.5 }],
    targetSellRates: Array.from({ length: 20 }, (_, i) => 2 + i * 0.5),
    soldSteps: Array.from({ length: 10 }, (_, i) => (i + 1) / 10),
    profitZoneThreshold: 350,
    formulas: resolveProfile(
      {
        expressions: {
          GP: 'TS * TSR * 0.99',
          NP: 'GP - NE - 20',
          RD: 'round2(TSR - AP)',
          REALIZED: 'TS * p * TSR - 5',
          M: 'max(p * TSR / AP, 0)',
          X: 'REALIZED - NE * 1.01',
        },
        classThresholds: { ...DEFAULT_CLASS_THRESHOLDS },
        breakevenFloor: 0,
        revision: 1,
        updatedAt: '2026-12-15T00:00:00.000Z',
      },
      null,
    ),
  };

  it('20 TSRs × 10 steps × 6 custom formulas: 100 recalculations in under 1 s', () => {
    calculate(input); // warm the compile cache like a second render would
    const start = Date.now();
    for (let i = 0; i < 100; i++) calculate(input);
    const perCalc = (Date.now() - start) / 100;
    expect(perCalc).toBeLessThan(10);
    const r = calculate(input);
    expect(r.classification).toHaveLength(10);
    expect(r.classification[0]).toHaveLength(20);
    expect(r.formula.customKeys).toHaveLength(6);
  });
});
