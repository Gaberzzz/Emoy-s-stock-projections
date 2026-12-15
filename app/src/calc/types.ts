import type { ClassThresholds, FormulaKey } from '../domain/types';
import type { FailureReason } from './formula/evaluate';
import type { EffectiveProfile, FormulaSource } from './profile';

/**
 * Calculation engine contract: specs/001-stock-projection-app/contracts/calc-engine.md
 */

export interface CalcInput {
  lots: { shares: number; averagePrice: number }[];
  /** Already in applied order. */
  sales: { shares: number; price: number }[];
  targetSellRates: number[];
  soldSteps: number[];
  profitZoneThreshold: number;
  /** The formulas to use (002); omitted → the workbook defaults. */
  formulas?: EffectiveProfile;
}

export type ClassBand =
  'PARTIAL_RECOVERY' | 'COST_RECOVERED' | 'PROFIT_LOCKED' | 'OVER_LIQUIDATION';
export type PlayBand = 'CAPITAL_GAP' | 'BREAKEVEN' | 'PROFIT_ZONE';
export type CalcStatus = 'EMPTY' | 'ACTIVE' | 'HOUSE_MONEY' | 'FULLY_SOLD';

export interface Cell<T> {
  step: number;
  tsr: number;
  value: T;
}

/** A calculated value; null when it could not be worked out (see the failure next to it). */
export type Num = number | null;

export interface CalcFailure {
  reason: FailureReason;
}

export interface ProjectionRow {
  tsr: number;
  grossProfit: Num;
  netProfit: Num;
  rateDiffPosition: Num;
  rateDiffPerLot: Num[];
  failures?: Partial<Record<'GP' | 'NP' | 'RD', CalcFailure>>;
}

/** Which formulas produced a result, so every number traces to a version (002 FR-033). */
export interface FormulaTrace {
  calcVersion: string;
  source: FormulaSource;
  revision: number;
  customKeys: FormulaKey[];
  classThresholds: ClassThresholds;
  breakevenFloor: number;
}

/** How the position's purchase cost splits (002 data-model.md "Cost split"). */
export interface CostSplit {
  /** Σ lot shares × lot price. */
  grossCost: number;
  /** Sale proceeds, capped at the cost. */
  recovered: number;
  /** max(NE, 0). */
  atRisk: number;
  /** max(−NE, 0): sale proceeds beyond the cost. */
  houseMoneyProfit: number;
}

export interface CalcResult {
  calcVersion: string;
  status: CalcStatus;
  totalShares: number;
  netExpense: number;
  weightedAp: number | null;
  projection: ProjectionRow[];
  liquidation: Cell<Num>[][];
  /** Why a liquidation cell is null, keyed "row,col". */
  liquidationFailures?: Record<string, CalcFailure>;
  classification: Cell<{ m: Num; band: ClassBand | null; failure?: CalcFailure }>[][];
  toPlay: Cell<{ x: Num; band: PlayBand | null; failure?: CalcFailure }>[][];
  costSplit: CostSplit;
  formula: FormulaTrace;
}

export interface ValidationIssue {
  /** Dotted path of the offending field, e.g. "lots[0].shares". */
  field: string;
  message: string;
}

export class CalcInputError extends Error {
  readonly issue: ValidationIssue;

  constructor(issue: ValidationIssue) {
    super(`${issue.field}: ${issue.message}`);
    this.name = 'CalcInputError';
    this.issue = issue;
  }
}
