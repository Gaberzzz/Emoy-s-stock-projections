import { DEFAULT_FORMULAS } from '../defaults';
import {
  ALWAYS_FAILS,
  checkForSave,
  compile,
  describe as describeFormula,
  evaluate,
  isDefaultFormula,
  type Compiled,
} from '../evaluate';
import type { FormulaKey } from '../../../domain/types';

const c = (key: FormulaKey, src: string): Compiled => {
  const r = compile(key, src);
  if (!r.ok) throw new Error(r.error.message);
  return r.formula;
};

describe('formula evaluator', () => {
  const vars = { TS: 1000, NE: 1800, AP: 1.8, TSR: 4.53, p: 0.3, GP: 4530, REALIZED: 1359 };

  it('evaluates the defaults on the workbook example', () => {
    expect(evaluate(c('GP', DEFAULT_FORMULAS.GP), vars)).toEqual({ ok: true, value: 1000 * 4.53 });
    expect(evaluate(c('NP', DEFAULT_FORMULAS.NP), vars)).toEqual({ ok: true, value: 4530 - 1800 });
    const m = evaluate(c('M', DEFAULT_FORMULAS.M), vars);
    expect(m.ok && m.value).toBeCloseTo((0.3 * 4.53) / 1.8, 12);
  });

  it('evaluates functions', () => {
    expect(evaluate(c('GP', 'min(TS, 5, 7)'), vars)).toEqual({ ok: true, value: 5 });
    expect(evaluate(c('GP', 'max(-TS, 2)'), vars)).toEqual({ ok: true, value: 2 });
    expect(evaluate(c('GP', 'abs(0 - TS)'), vars)).toEqual({ ok: true, value: 1000 });
    expect(evaluate(c('GP', 'round2(1.005 * 1000) / 1000'), vars).ok).toBe(true);
    expect(evaluate(c('GP', 'round2(TSR / 3)'), vars)).toEqual({ ok: true, value: 1.51 });
  });

  it('reports division by zero', () => {
    expect(evaluate(c('M', 'p * TSR / (AP - 1.80)'), vars)).toEqual({
      ok: false,
      reason: 'DIV_ZERO',
    });
  });

  it('reports a result that is not finite', () => {
    const huge = { ...vars, TS: 1e308 };
    expect(evaluate(c('GP', 'TS * TS'), huge)).toEqual({ ok: false, reason: 'NOT_FINITE' });
  });

  it('reports NEEDS_AP when the average price is undefined', () => {
    expect(evaluate(c('M', DEFAULT_FORMULAS.M), { ...vars, AP: null })).toEqual({
      ok: false,
      reason: 'NEEDS_AP',
    });
    expect(evaluate(c('M', 'p * TSR'), { ...vars, AP: null })).toEqual({
      ok: true,
      value: 0.3 * 4.53,
    });
  });

  it('passes on the reason a dependency failed', () => {
    expect(evaluate(c('NP', 'GP - NE'), { ...vars, GP: null }, { GP: 'DIV_ZERO' })).toEqual({
      ok: false,
      reason: 'DIV_ZERO',
    });
  });

  it('describes formulas in a normal form', () => {
    expect(describeFormula(c('NP', ' gp-ne -20 '))).toBe('GP - NE - 20');
    expect(isDefaultFormula('NP', 'gp - NE')).toBe(true);
    expect(isDefaultFormula('NP', 'GP - NE - 20')).toBe(false);
  });
});

describe('checkForSave', () => {
  it('accepts every default', () => {
    for (const [k, src] of Object.entries(DEFAULT_FORMULAS))
      expect(checkForSave(k as FormulaKey, src).ok).toBe(true);
  });

  it('refuses a formula that always fails', () => {
    expect(checkForSave('M', 'p * TSR / 0')).toEqual({
      ok: false,
      error: { message: ALWAYS_FAILS, position: 0 },
    });
    expect(checkForSave('GP', 'TS / (TS - TS)').ok).toBe(false);
  });

  it('accepts a formula that fails only on the workbook example', () => {
    expect(checkForSave('M', 'p * TSR / (AP - 1.80)').ok).toBe(true);
  });

  it('returns compile errors', () => {
    const r = checkForSave('GP', 'p * TSR');
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error.message).toBe("`p` can't be used in Gross Profit — it has no % sold.");
  });
});
