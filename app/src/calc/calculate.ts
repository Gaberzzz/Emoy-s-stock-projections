/**
 * The calculation engine. Formulas: spec.md Overview; contract: contracts/calc-engine.md.
 *   TS = Σ shares − Σ sold         NE = Σ shares × AP − Σ sold × price
 *   GP = TS × TSR                  NP = GP − NE            RD = TSR − AP
 *   Realized = TS × p × TSR        M = p × TSR / (NE / TS) x = Realized − NE
 */
import { FORMULA_KEYS, type FormulaKey } from '../domain/types';
import { classify, playBand } from './bands';
import { compile, evaluate, type Compiled, type EvalResult, type Vars } from './formula/evaluate';
import { customKeys, DEFAULT_PROFILE, type EffectiveProfile } from './profile';
import {
  CalcInputError,
  type CalcFailure,
  type CalcInput,
  type CalcResult,
  type CalcStatus,
  type Num,
} from './types';
import { validate } from './validate';
import { CALC_VERSION } from './version';

const EPS = 1e-9;

function compileProfile(profile: EffectiveProfile): Record<FormulaKey, Compiled> {
  const out = {} as Record<FormulaKey, Compiled>;
  for (const key of FORMULA_KEYS) {
    const c = compile(key, profile.expressions[key]);
    if (!c.ok) throw new CalcInputError({ field: `formulas.${key}`, message: c.error.message });
    out[key] = c.formula;
  }
  return out;
}

const num = (r: EvalResult): Num => (r.ok ? r.value : null);
const fail = (r: EvalResult): CalcFailure | undefined => (r.ok ? undefined : { reason: r.reason });

export function calculate(input: CalcInput): CalcResult {
  const issue = validate(input)[0];
  if (issue) throw new CalcInputError(issue);

  let totalShares = 0;
  let netExpense = 0;
  for (const lot of input.lots) {
    totalShares += lot.shares;
    netExpense += lot.shares * lot.averagePrice;
  }
  const grossCost = netExpense;
  const salesProceeds = input.sales.reduce((sum, s) => sum + s.shares * s.price, 0);
  input.sales.forEach((sale, i) => {
    if (sale.shares > totalShares + EPS) {
      throw new CalcInputError({
        field: `sales[${i}].shares`,
        message: 'This sale sells more shares than are held at that point.',
      });
    }
    totalShares -= sale.shares;
    netExpense -= sale.shares * sale.price;
  });
  if (Math.abs(totalShares) < EPS) totalShares = 0;

  const profile = input.formulas ?? DEFAULT_PROFILE;
  const f = compileProfile(profile);

  const status: CalcStatus =
    input.lots.length === 0
      ? 'EMPTY'
      : totalShares === 0
        ? 'FULLY_SOLD'
        : netExpense <= EPS
          ? 'HOUSE_MONEY'
          : 'ACTIVE';

  const result: CalcResult = {
    calcVersion: CALC_VERSION,
    status,
    totalShares,
    netExpense: status === 'EMPTY' ? 0 : netExpense,
    weightedAp: null,
    projection: [],
    liquidation: [],
    classification: [],
    toPlay: [],
    costSplit: {
      grossCost,
      recovered: Math.min(salesProceeds, grossCost),
      atRisk: Math.max(grossCost - salesProceeds, 0),
      houseMoneyProfit: Math.max(salesProceeds - grossCost, 0),
    },
    formula: {
      calcVersion: CALC_VERSION,
      source: profile.source,
      revision: profile.revision,
      customKeys: customKeys(profile),
      classThresholds: { ...profile.classThresholds },
      breakevenFloor: profile.breakevenFloor,
    },
  };
  if (status === 'EMPTY' || status === 'FULLY_SOLD') return result;

  const weightedAp = status === 'ACTIVE' ? netExpense / totalShares : null;
  const { targetSellRates: tsrs, soldSteps: steps, profitZoneThreshold } = input;

  result.weightedAp = weightedAp;
  const base: Vars = { TS: totalShares, NE: netExpense, AP: weightedAp };
  const { classThresholds, breakevenFloor } = profile;

  // Evaluation order (contracts/formula-language.md): GP → NP; RD; REALIZED → M, X.
  result.projection = tsrs.map((tsr) => {
    const vars: Vars = { ...base, TSR: tsr };
    const gp = evaluate(f.GP, vars);
    const np = evaluate(f.NP, { ...vars, GP: num(gp) }, gp.ok ? {} : { GP: gp.reason });
    const rd = evaluate(f.RD, vars);
    const failures: NonNullable<CalcResult['projection'][number]['failures']> = {};
    if (!gp.ok) failures.GP = { reason: gp.reason };
    if (!np.ok) failures.NP = { reason: np.reason };
    // 001: the position RD is simply absent in house money; that is not a formula failure.
    if (!rd.ok && !(rd.reason === 'NEEDS_AP' && weightedAp === null))
      failures.RD = { reason: rd.reason };
    return {
      tsr,
      grossProfit: num(gp),
      netProfit: num(np),
      rateDiffPosition: num(rd),
      rateDiffPerLot: input.lots.map((lot) =>
        num(evaluate(f.RD, { ...vars, AP: lot.averagePrice })),
      ),
      ...(Object.keys(failures).length > 0 ? { failures } : {}),
    };
  });

  const liquidationFailures: Record<string, CalcFailure> = {};
  const cells = steps.map((step, i) =>
    tsrs.map((tsr, j) => {
      const vars: Vars = { ...base, TSR: tsr, p: step };
      const realized = evaluate(f.REALIZED, vars);
      if (!realized.ok) liquidationFailures[`${i},${j}`] = { reason: realized.reason };
      const after: Vars = { ...vars, REALIZED: num(realized) };
      const dep = realized.ok ? {} : { REALIZED: realized.reason };
      return { step, tsr, realized, m: evaluate(f.M, after, dep), x: evaluate(f.X, after, dep) };
    }),
  );
  result.liquidation = cells.map((row) =>
    row.map(({ step, tsr, realized }) => ({ step, tsr, value: num(realized) })),
  );
  if (Object.keys(liquidationFailures).length > 0) result.liquidationFailures = liquidationFailures;
  result.classification = cells.map((row) =>
    row.map(({ step, tsr, m }) => {
      // 001: in house money there is no M at all (no average price); not a formula failure.
      const failure =
        !m.ok && !(m.reason === 'NEEDS_AP' && weightedAp === null) ? fail(m) : undefined;
      return {
        step,
        tsr,
        value: {
          m: num(m),
          band: m.ok ? classify(m.value, classThresholds) : null,
          ...(failure ? { failure } : {}),
        },
      };
    }),
  );
  result.toPlay = cells.map((row) =>
    row.map(({ step, tsr, x }) => ({
      step,
      tsr,
      value: {
        x: num(x),
        band: x.ok ? playBand(x.value, breakevenFloor, profitZoneThreshold) : null,
        ...(x.ok ? {} : { failure: { reason: x.reason } }),
      },
    })),
  );
  return result;
}
