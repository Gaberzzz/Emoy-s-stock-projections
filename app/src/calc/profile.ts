/**
 * Which formulas a calculation uses (002 contracts/calc-engine-v1.1.md, research R11).
 */
import {
  DEFAULT_BREAKEVEN_FLOOR,
  DEFAULT_CLASS_THRESHOLDS,
  FORMULA_KEYS,
  type ClassThresholds,
  type FormulaKey,
  type FormulaProfile,
} from '../domain/types';
import { DEFAULT_FORMULAS } from './formula/defaults';
import { isDefaultFormula } from './formula/evaluate';

export type FormulaSource = 'default' | 'app' | 'position';

export interface EffectiveProfile {
  source: FormulaSource;
  /** 0 for the defaults. */
  revision: number;
  /** All six formulas, defaults filled in. */
  expressions: Record<FormulaKey, string>;
  classThresholds: ClassThresholds;
  breakevenFloor: number;
}

export const DEFAULT_PROFILE: EffectiveProfile = {
  source: 'default',
  revision: 0,
  expressions: { ...DEFAULT_FORMULAS },
  classThresholds: { ...DEFAULT_CLASS_THRESHOLDS },
  breakevenFloor: DEFAULT_BREAKEVEN_FLOOR,
};

/**
 * `override ?? app ?? defaults` (002 data-model.md "Effective formula profile"): a position's
 * override replaces the app profile for that position; a formula missing from the profile that
 * wins falls back to the workbook default.
 */
export function resolveProfile(
  app: FormulaProfile | null | undefined,
  override: FormulaProfile | null | undefined,
): EffectiveProfile {
  const winner = override ?? app;
  if (!winner) return DEFAULT_PROFILE;
  return {
    source: override ? 'position' : 'app',
    revision: winner.revision,
    expressions: { ...DEFAULT_FORMULAS, ...winner.expressions },
    classThresholds: { ...winner.classThresholds },
    breakevenFloor: winner.breakevenFloor,
  };
}

/** Formulas that differ from the workbook. */
export function customKeys(profile: EffectiveProfile): FormulaKey[] {
  return FORMULA_KEYS.filter((k) => !isDefaultFormula(k, profile.expressions[k]));
}

/** True when anything (a formula or a band limit) differs from the workbook. */
export function isCustomized(profile: EffectiveProfile): boolean {
  const t = profile.classThresholds;
  const d = DEFAULT_CLASS_THRESHOLDS;
  return (
    customKeys(profile).length > 0 ||
    t.costRecovered !== d.costRecovered ||
    t.profitLocked !== d.profitLocked ||
    t.overLiquidation !== d.overLiquidation ||
    profile.breakevenFloor !== DEFAULT_BREAKEVEN_FLOOR
  );
}
