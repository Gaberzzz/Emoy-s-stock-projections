import reference from '../__fixtures__/workbook-reference.json';
import { calculate } from '../calculate';
import { DEFAULT_FORMULAS } from '../formula/defaults';
import { DEFAULT_PROFILE, resolveProfile, type EffectiveProfile } from '../profile';
import type { CalcInput } from '../types';
import { DEFAULT_CLASS_THRESHOLDS, type FormulaProfile } from '../../domain/types';

const input = reference.input as CalcInput;
const expected = reference.expected;
const profile = (over: Partial<FormulaProfile> = {}): FormulaProfile => ({
  expressions: {},
  classThresholds: { ...DEFAULT_CLASS_THRESHOLDS },
  breakevenFloor: 0,
  revision: 1,
  updatedAt: '2026-12-15T00:00:00.000Z',
  ...over,
});

describe('calc engine v1.1 reference tests (contracts/calc-engine-v1.1.md)', () => {
  it('1. no formulas → default trace', () => {
    const r = calculate(input);
    expect(r.calcVersion).toBe('1.1.0');
    expect(r.formula).toMatchObject({ source: 'default', revision: 0, customKeys: [] });
  });

  it('2. defaults written as an app profile give the same values, source app', () => {
    const app = resolveProfile(
      profile({ expressions: { ...DEFAULT_FORMULAS }, revision: 3 }),
      null,
    );
    const a = calculate(input);
    const b = calculate({ ...input, formulas: app });
    expect(b.formula).toMatchObject({ source: 'app', revision: 3, customKeys: [] });
    expect(b.projection).toEqual(a.projection);
    expect(b.liquidation).toEqual(a.liquidation);
    expect(b.classification).toEqual(a.classification);
    expect(b.toPlay).toEqual(a.toPlay);
  });

  it('3. NP = GP - NE - 20 → NP @ 4.53 is 2,710.00; RD and liquidation unchanged', () => {
    const r = calculate({
      ...input,
      formulas: resolveProfile(profile({ expressions: { NP: 'GP - NE - 20' } }), null),
    });
    expect(r.projection[0]!.netProfit).toBeCloseTo(2710, 10);
    expect(r.formula.customKeys).toEqual(['NP']);
    r.projection.forEach((row, i) => {
      expect(row.grossProfit).toBeCloseTo(expected.grossProfit[i]!, 10);
      expect(row.rateDiffPosition).toBeCloseTo(expected.rateDiffFirstLot[i]!, 10);
    });
    expect(r.liquidation.map((row) => row.map((c) => c.value))).toEqual(expected.liquidation);
  });

  it('4. M = p * TSR / (AP - 1.80) → every M cell DIV_ZERO, bands null', () => {
    const r = calculate({
      ...input,
      formulas: resolveProfile(profile({ expressions: { M: 'p * TSR / (AP - 1.80)' } }), null),
    });
    for (const row of r.classification)
      for (const c of row)
        expect(c.value).toEqual({ m: null, band: null, failure: { reason: 'DIV_ZERO' } });
    expect(r.toPlay[0]![0]!.value.x).not.toBeNull();
  });

  it('5. class thresholds 1 / 2 / 3', () => {
    const r = calculate({
      ...input,
      formulas: resolveProfile(
        profile({ classThresholds: { costRecovered: 1, profitLocked: 2, overLiquidation: 3 } }),
        null,
      ),
    });
    const at653 = (step: number) => r.classification[input.soldSteps.indexOf(step)]![1]!.value;
    expect(at653(0.3).band).toBe('COST_RECOVERED'); // M 1.09
    expect(at653(0.5).band).toBe('COST_RECOVERED'); // M 1.81, PROFIT_LOCKED with defaults
    expect(calculate(input).classification[4]![1]!.value.band).toBe('PROFIT_LOCKED');
  });

  it('records why a value failed and passes GP failures on to NP', () => {
    const r = calculate({
      ...input,
      formulas: resolveProfile(profile({ expressions: { GP: 'TS / (TSR - 4.53)' } }), null),
    });
    expect(r.projection[0]).toMatchObject({
      grossProfit: null,
      netProfit: null,
      failures: { GP: { reason: 'DIV_ZERO' }, NP: { reason: 'DIV_ZERO' } },
    });
    expect(r.projection[1]!.grossProfit).toBeCloseTo(1000 / 2, 10);
  });

  it('uses the break-even floor for To Play', () => {
    const r = calculate({
      ...input,
      formulas: resolveProfile(profile({ breakevenFloor: -500 }), null),
    });
    // 10 % @ 12.53: x = 1253 - 1800 = -547 → still a gap; 20 % @ 6.53: 1306 - 1800 = -494 → breakeven.
    expect(r.toPlay[0]![4]!.value.band).toBe('CAPITAL_GAP');
    expect(r.toPlay[1]![1]!.value.band).toBe('BREAKEVEN');
    expect(calculate(input).toPlay[1]![1]!.value.band).toBe('CAPITAL_GAP');
  });

  it('house money: M and position RD are absent without counting as failures', () => {
    const r = calculate({ ...input, sales: [{ shares: 500, price: 4 }] });
    expect(r.status).toBe('HOUSE_MONEY');
    expect(r.classification[0]![0]!.value).toEqual({ m: null, band: null });
    expect(r.projection[0]!.rateDiffPosition).toBeNull();
    expect(r.projection[0]!.failures).toBeUndefined();
  });
});

describe('resolveProfile', () => {
  const app = profile({ expressions: { NP: 'GP - NE - 20', M: 'p * TSR' }, revision: 2 });
  const pos = profile({
    expressions: { NP: 'GP - NE - 50' },
    classThresholds: { costRecovered: 1, profitLocked: 2, overLiquidation: 3 },
    revision: 7,
  });

  it('defaults when nothing is set', () => {
    expect(resolveProfile(null, null)).toBe(DEFAULT_PROFILE);
  });

  it('uses the app profile, filling missing formulas with defaults', () => {
    const r: EffectiveProfile = resolveProfile(app, null);
    expect(r).toMatchObject({ source: 'app', revision: 2 });
    expect(r.expressions).toEqual({ ...DEFAULT_FORMULAS, NP: 'GP - NE - 20', M: 'p * TSR' });
  });

  it('lets a position override replace the app profile; its missing formulas are defaults', () => {
    const r = resolveProfile(app, pos);
    expect(r).toMatchObject({ source: 'position', revision: 7 });
    expect(r.expressions.NP).toBe('GP - NE - 50');
    expect(r.expressions.M).toBe(DEFAULT_FORMULAS.M);
    expect(r.expressions.GP).toBe(DEFAULT_FORMULAS.GP);
    expect(r.classThresholds.profitLocked).toBe(2);
  });
});
