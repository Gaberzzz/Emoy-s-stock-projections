# Contract: Calculation Engine v1.1 (delta from 001)

Base contract: [001 calc-engine](../../001-stock-projection-app/contracts/calc-engine.md). Only changes are
listed.

## Version

`CALC_VERSION = "1.1.0"` (MINOR: custom formula support and new trace / failure outputs; defaults and
band rules unchanged).

## Input additions

```ts
interface CalcInput {
  // …001 fields…
  formulas?: EffectiveProfile; // omitted → DEFAULT profile
}
interface EffectiveProfile {
  source: 'default' | 'app' | 'position';
  revision: number;                       // 0 for default
  expressions: Record<FormulaKey, string>;// full set, defaults filled in
  classThresholds: { costRecovered: number; profitLocked: number; overLiquidation: number };
  breakevenFloor: number;
}
```

`resolveProfile(appProfile, positionOverride)` builds it (per-key fallback to defaults).

## Output changes

```ts
type Num = number | null;                      // null = could not be calculated
interface CalcFailure { reason: 'DIV_ZERO' | 'NOT_FINITE' | 'NEEDS_AP' }

interface CalcResult {
  // …001 fields…
  formula: { calcVersion: string; source: 'default' | 'app' | 'position'; revision: number;
             customKeys: FormulaKey[] };
  projection: { tsr; grossProfit: Num; netProfit: Num; rateDiffPosition: Num; rateDiffPerLot: Num[];
                failures?: Partial<Record<'GP'|'NP'|'RD', CalcFailure>> }[];
  liquidation:    Cell<Num>[][];
  classification: Cell<{ m: Num; band: ClassBand | null; failure?: CalcFailure }>[][];
  toPlay:         Cell<{ x: Num; band: PlayBand | null; failure?: CalcFailure }>[][];
  costSplit: { grossCost: number; recovered: number; atRisk: number; houseMoneyProfit: number };
}
```

With the default profile every `Num` is a number (never null) for statuses ACTIVE / HOUSE_MONEY, except
where 001 already returned null (house-money M, position RD).

## New / changed functions

| Function | Change |
|----------|--------|
| `calculate(input)` | Compiles the effective profile once, evaluates per cell; band functions take thresholds from the profile |
| `classify(m, thresholds)` / `playBand(x, floor, profitZone)` | Thresholds are parameters (defaults = 001 values) |
| `resolveProfile(app, override)` | New |
| `orderForDisplay(result, { reverseSteps, reverseTsrs })` | New pure view transform; does not change values |

## Reference tests

1. Workbook fixture with no `formulas` input → identical to 001 (SC-001).
2. Workbook fixture with `formulas` = defaults written as an *app* profile → same values, `source: 'app'`.
3. Custom `NP = GP - NE - 20` on the example → NP for 4.53 = 2,710.00; RD/Liquidation unchanged.
4. Custom `M = p * TSR / (AP - 1.80)` on the example → every M cell `DIV_ZERO`, bands `null`.
5. Class thresholds `1, 2, 3` → 30 % @ 6.53 (M 1.09) stays COST_RECOVERED; 50 % @ 6.53 (M 1.81) becomes COST_RECOVERED.
