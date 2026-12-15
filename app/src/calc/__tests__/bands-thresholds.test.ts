import { classify, playBand } from '../bands';

describe('band thresholds as parameters (002 FR-031)', () => {
  it('default thresholds give the 001 results', () => {
    expect(classify(0.99)).toBe('PARTIAL_RECOVERY');
    expect(classify(1.09, { costRecovered: 1, profitLocked: 1.5, overLiquidation: 2.5 })).toBe(
      'COST_RECOVERED',
    );
    expect(classify(1.81)).toBe('PROFIT_LOCKED');
    expect(classify(2.5)).toBe('OVER_LIQUIDATION');
  });

  it('thresholds 1 / 2 / 3 move 50 % @ 6.53 (M 1.81) to Cost Recovered', () => {
    const t = { costRecovered: 1, profitLocked: 2, overLiquidation: 3 };
    expect(classify(1.81, t)).toBe('COST_RECOVERED');
    expect(classify(2.5, t)).toBe('PROFIT_LOCKED');
    expect(classify(3, t)).toBe('OVER_LIQUIDATION');
  });

  it('playBand(x, floor, profitZone) uses the floor; the 001 form keeps floor 0', () => {
    expect(playBand(-10, 0, 350)).toBe('CAPITAL_GAP');
    expect(playBand(-10, -20, 350)).toBe('BREAKEVEN');
    expect(playBand(-10, 350)).toBe('CAPITAL_GAP');
    expect(playBand(350, -20, 350)).toBe('PROFIT_ZONE');
  });
});
