import { randomUUID } from 'expo-crypto';
import { calculate } from '../calc/calculate';
import { resolveProfile } from '../calc/profile';
import { applySale, orderSales } from '../calc/sales';
import { CalcInputError, type CalcInput, type CalcResult } from '../calc/types';
import type { FormulaProfile, Position, WhatIfSale } from './types';

export function newId(): string {
  return randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

/** Today's local date as YYYY-MM-DD. */
export function todayIsoDate(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** `appProfile` is AppData.formulaProfile; the position's own override wins over it. */
export function toCalcInput(
  position: Position,
  whatIf?: WhatIfSale,
  appProfile: FormulaProfile | null = null,
): CalcInput {
  const input: CalcInput = {
    lots: position.lots.map((l) => ({ shares: l.shares, averagePrice: l.averagePrice })),
    sales: orderSales(position.sales).map((s) => ({ shares: s.shares, price: s.price })),
    targetSellRates: position.targetSellRates,
    soldSteps: position.soldSteps,
    profitZoneThreshold: position.profitZoneThreshold,
    formulas: resolveProfile(appProfile, position.formulaOverride),
  };
  return whatIf ? applySale(input, whatIf) : input;
}

export type CalcOutcome = { result: CalcResult; error: null } | { result: null; error: string };

/** Never throws: invalid input becomes a user-facing message. */
export function safeCalculate(
  position: Position,
  whatIf?: WhatIfSale,
  appProfile: FormulaProfile | null = null,
): CalcOutcome {
  try {
    return { result: calculate(toCalcInput(position, whatIf, appProfile)), error: null };
  } catch (e) {
    if (e instanceof CalcInputError) return { result: null, error: e.issue.message };
    throw e;
  }
}
