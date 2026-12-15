import { examplePosition } from '../../domain/examples';
import { appDataOf, DEFAULT_CLASS_THRESHOLDS, type AppData } from '../../domain/types';
import { appDataProblem } from '../../domain/validatePosition';
import { reducer, type FormulaDraft } from '../reducer';

const NOW = '2026-12-15T10:00:00.000Z';
const LATER = '2026-12-16T10:00:00.000Z';
const base = (): AppData => appDataOf([examplePosition({ id: 'p1', now: NOW })]);
const draft = (over: Partial<FormulaDraft> = {}): FormulaDraft => ({
  expressions: { NP: 'GP - NE - 20' },
  classThresholds: { ...DEFAULT_CLASS_THRESHOLDS },
  breakevenFloor: 0,
  ...over,
});

describe('formula profiles in the reducer (002 US5)', () => {
  it('saves an app profile with revision 1, then 2', () => {
    let s = reducer(base(), {
      type: 'saveFormulas',
      scope: { kind: 'app' },
      now: NOW,
      draft: draft(),
    });
    expect(s.formulaProfile).toEqual({
      expressions: { NP: 'GP - NE - 20' },
      classThresholds: DEFAULT_CLASS_THRESHOLDS,
      breakevenFloor: 0,
      revision: 1,
      updatedAt: NOW,
    });
    s = reducer(s, { type: 'saveFormulas', scope: { kind: 'app' }, now: LATER, draft: draft() });
    expect(s.formulaProfile).toMatchObject({ revision: 2, updatedAt: LATER });
    expect(appDataProblem(s, 2)).toBeNull();
  });

  it('keeps only formulas that differ from the workbook', () => {
    const s = reducer(base(), {
      type: 'saveFormulas',
      scope: { kind: 'app' },
      now: NOW,
      draft: draft({ expressions: { GP: ' ts*tsr ', NP: 'GP - NE - 20', M: 'p * TSR / AP' } }),
    });
    expect(s.formulaProfile!.expressions).toEqual({ NP: 'GP - NE - 20' });
  });

  it('saves a position override and bumps its revision', () => {
    let s = reducer(base(), {
      type: 'saveFormulas',
      scope: { kind: 'position', positionId: 'p1' },
      now: LATER,
      draft: draft(),
    });
    expect(s.positions[0]!.formulaOverride).toMatchObject({ revision: 1, updatedAt: LATER });
    expect(s.positions[0]!.updatedAt).toBe(LATER);
    expect(s.formulaProfile).toBeNull();
    s = reducer(s, {
      type: 'saveFormulas',
      scope: { kind: 'position', positionId: 'p1' },
      now: LATER,
      draft: draft(),
    });
    expect(s.positions[0]!.formulaOverride!.revision).toBe(2);
  });

  it.each([
    ['an unknown name', draft({ expressions: { NP: 'GP - XYZ' } })],
    ['a name the formula cannot use', draft({ expressions: { GP: 'TS * p' } })],
    ['a formula that always fails', draft({ expressions: { M: 'p * TSR / 0' } })],
    [
      'band limits that do not go up',
      draft({ classThresholds: { costRecovered: 2, profitLocked: 1.5, overLiquidation: 2.5 } }),
    ],
    [
      'a band limit of 0',
      draft({ classThresholds: { costRecovered: 0, profitLocked: 1.5, overLiquidation: 2.5 } }),
    ],
    ['a floor that is not a number', draft({ breakevenFloor: Number.NaN })],
  ])('refuses %s and leaves state unchanged', (_why, d) => {
    const s0 = base();
    expect(reducer(s0, { type: 'saveFormulas', scope: { kind: 'app' }, now: NOW, draft: d })).toBe(
      s0,
    );
    expect(
      reducer(s0, {
        type: 'saveFormulas',
        scope: { kind: 'position', positionId: 'p1' },
        now: NOW,
        draft: d,
      }),
    ).toBe(s0);
  });

  it('reset clears the app profile or the position override', () => {
    let s = reducer(base(), {
      type: 'saveFormulas',
      scope: { kind: 'app' },
      now: NOW,
      draft: draft(),
    });
    s = reducer(s, {
      type: 'saveFormulas',
      scope: { kind: 'position', positionId: 'p1' },
      now: NOW,
      draft: draft(),
    });
    s = reducer(s, {
      type: 'resetFormulas',
      scope: { kind: 'position', positionId: 'p1' },
      now: LATER,
    });
    expect(s.positions[0]!.formulaOverride).toBeNull();
    expect(s.formulaProfile).not.toBeNull();
    s = reducer(s, { type: 'resetFormulas', scope: { kind: 'app' }, now: LATER });
    expect(s.formulaProfile).toBeNull();
    expect(reducer(s, { type: 'resetFormulas', scope: { kind: 'app' }, now: LATER })).toBe(s);
  });

  it('rejects stored data whose formulas no longer compile', () => {
    const d = base();
    d.formulaProfile = {
      expressions: { NP: 'GP - ' },
      classThresholds: { ...DEFAULT_CLASS_THRESHOLDS },
      breakevenFloor: 0,
      revision: 1,
      updatedAt: NOW,
    };
    expect(appDataProblem(d, 2)).toMatch(/expression/);
  });
});
