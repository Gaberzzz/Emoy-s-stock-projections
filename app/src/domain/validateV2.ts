/**
 * Validation of the schemaVersion 2 fields (002 data-model.md: Preferences.*, CustomStock.*,
 * StockIcon.*, StockRef.*, FormulaProfile.*, AppData.catalogLinkOverrides).
 */
import {
  FORMULA_KEYS,
  LIMITS,
  type ClassThresholds,
  type CustomStock,
  type FormulaKey,
} from './types';
import { validateUrl } from './url';

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isStr = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const oneOf = <T extends string>(v: unknown, values: readonly T[]): v is T =>
  isStr(v) && (values as readonly string[]).includes(v);

export const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;
const JPEG_DATA_URI = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
export const EXPRESSION_MAX = 200;

export function validateCustomStockName(name: string): string | null {
  const t = name.trim();
  if (t.length === 0) return 'Enter a name.';
  if (t.length > LIMITS.customStockNameMax)
    return `Use up to ${LIMITS.customStockNameMax} characters.`;
  return null;
}

export function validateTicker(ticker: string | undefined): string | null {
  if (ticker === undefined) return null;
  const t = ticker.trim();
  if (t.length === 0) return null;
  if (t.length > LIMITS.customTickerMax) return `Use up to ${LIMITS.customTickerMax} characters.`;
  if (!/^[A-Za-z0-9.\-:]+$/.test(t)) return 'Use letters, numbers, dots or dashes.';
  return null;
}

export function iconProblem(icon: unknown): string | null {
  if (!isObj(icon)) return 'missing icon';
  switch (icon.kind) {
    case 'monogram':
      if (!isStr(icon.text) || icon.text.trim().length < 1 || icon.text.length > LIMITS.monogramMax)
        return 'invalid monogram text';
      return isStr(icon.color) && HEX_COLOR.test(icon.color) ? null : 'invalid icon color';
    case 'symbol':
      if (!isStr(icon.name) || icon.name.length === 0) return 'invalid symbol';
      return isStr(icon.color) && HEX_COLOR.test(icon.color) ? null : 'invalid icon color';
    case 'photo':
      if (!isStr(icon.dataUri) || !JPEG_DATA_URI.test(icon.dataUri)) return 'invalid photo';
      // base64 → bytes ≈ length × 3/4.
      return icon.dataUri.length * 0.75 > LIMITS.photoIconBytesMax ? 'photo too large' : null;
    default:
      return 'unknown icon kind';
  }
}

export function customStockProblem(s: unknown): string | null {
  if (!isObj(s)) return 'not an object';
  if (!isStr(s.id) || s.id === '') return 'missing id';
  if (!isStr(s.name) || validateCustomStockName(s.name)) return 'invalid name';
  if (s.ticker !== undefined && (!isStr(s.ticker) || validateTicker(s.ticker)))
    return 'invalid ticker';
  if (!isStr(s.url) || validateUrl(s.url)) return 'invalid url';
  const ip = iconProblem(s.icon);
  if (ip) return ip;
  if (!isStr(s.createdAt) || !isStr(s.updatedAt)) return 'missing timestamps';
  return null;
}

/** Returns a message if the thresholds are not strictly increasing and above zero. */
export function validateClassThresholds(t: ClassThresholds): string | null {
  const values = [t.costRecovered, t.profitLocked, t.overLiquidation];
  if (!values.every((v) => isNum(v) && v > 0)) return 'Each band limit must be above 0.';
  if (!(t.costRecovered < t.profitLocked && t.profitLocked < t.overLiquidation))
    return 'Band limits must go up: Cost Recovered < Profit Locked < Over Liquidation.';
  return null;
}

/**
 * Structural check of a stored formula profile. `checkExpression` lets the formula language
 * (002 contracts/formula-language.md) reject expressions it cannot compile.
 */
export function formulaProfileProblem(
  p: unknown,
  checkExpression: (key: FormulaKey, source: string) => string | null = (_k, src) =>
    src.trim().length === 0 || src.length > EXPRESSION_MAX ? 'invalid expression' : null,
): string | null {
  if (p === null) return null;
  if (!isObj(p)) return 'not an object';
  if (!isObj(p.expressions)) return 'invalid expressions';
  for (const [k, v] of Object.entries(p.expressions)) {
    if (!oneOf(k, FORMULA_KEYS)) return `unknown formula ${k}`;
    if (!isStr(v)) return `invalid expression for ${k}`;
    const err = checkExpression(k, v);
    if (err) return `invalid expression for ${k}`;
  }
  const t = p.classThresholds;
  if (!isObj(t)) return 'invalid classThresholds';
  if (validateClassThresholds(t as unknown as ClassThresholds)) return 'invalid classThresholds';
  if (!isNum(p.breakevenFloor)) return 'invalid breakevenFloor';
  if (!isNum(p.revision) || !Number.isInteger(p.revision) || p.revision < 1)
    return 'invalid revision';
  if (!isStr(p.updatedAt)) return 'invalid updatedAt';
  return null;
}

const SORT_FIELDS = ['name', 'createdAt', 'updatedAt', 'totalShares', 'netExpense'] as const;
const ANALYSES = ['projection', 'liquidation', 'classification', 'toPlay'] as const;

export function preferencesProblem(p: unknown): string | null {
  if (!isObj(p)) return 'missing preferences';
  if (!oneOf(p.appearance, ['system', 'light', 'dark'] as const)) return 'invalid appearance';
  const s = p.positionSort;
  if (!isObj(s) || !oneOf(s.field, SORT_FIELDS) || !oneOf(s.dir, ['asc', 'desc'] as const))
    return 'invalid positionSort';
  const v = p.analysisView;
  if (!isObj(v) || !ANALYSES.every((k) => oneOf(v[k], ['table', 'chart'] as const)))
    return 'invalid analysisView';
  if (typeof p.reverseSteps !== 'boolean' || typeof p.reverseTsrs !== 'boolean')
    return 'invalid reverse settings';
  return null;
}

export function stockRefProblem(ref: unknown, customStocks: readonly CustomStock[]): string | null {
  if (ref === null) return null;
  if (!isObj(ref)) return 'invalid stockRef';
  if (ref.kind === 'catalog') return isStr(ref.ticker) && ref.ticker ? null : 'invalid stockRef';
  if (ref.kind === 'custom') {
    if (!isStr(ref.id)) return 'invalid stockRef';
    return customStocks.some((c) => c.id === ref.id) ? null : 'stockRef to a missing stock';
  }
  return 'invalid stockRef';
}

/**
 * Catalog link overrides: values must be valid links. `isCatalogTicker` narrows keys to the
 * built-in catalog (002 US3).
 */
export function linkOverridesProblem(
  o: unknown,
  isCatalogTicker: (ticker: string) => boolean = (t) => t.length > 0,
): string | null {
  if (!isObj(o)) return 'invalid catalogLinkOverrides';
  for (const [k, v] of Object.entries(o)) {
    if (!isCatalogTicker(k)) return `unknown ticker ${k}`;
    if (!isStr(v) || validateUrl(v)) return `invalid link for ${k}`;
  }
  return null;
}
