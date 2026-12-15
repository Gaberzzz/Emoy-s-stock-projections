/**
 * The six workbook formulas written in the formula language (002 contracts/formula-language.md).
 * The engine always evaluates these (or the user's versions), so the workbook fixture tests them.
 */
import type { FormulaKey } from '../../domain/types';

export const VAR_NAMES = ['TS', 'NE', 'AP', 'TSR', 'p', 'GP', 'REALIZED'] as const;
export type VarName = (typeof VAR_NAMES)[number];

export const DEFAULT_FORMULAS: Readonly<Record<FormulaKey, string>> = {
  GP: 'TS * TSR',
  NP: 'GP - NE',
  RD: 'TSR - AP',
  REALIZED: 'TS * p * TSR',
  M: 'p * TSR / AP',
  X: 'REALIZED - NE',
};

export const ALLOWED_NAMES: Readonly<Record<FormulaKey, readonly VarName[]>> = {
  GP: ['TS', 'NE', 'AP', 'TSR'],
  NP: ['TS', 'NE', 'AP', 'TSR', 'GP'],
  RD: ['TSR', 'AP'],
  REALIZED: ['TS', 'NE', 'AP', 'TSR', 'p'],
  M: ['TS', 'NE', 'AP', 'TSR', 'p', 'REALIZED'],
  X: ['TS', 'NE', 'AP', 'TSR', 'p', 'REALIZED'],
};

export const FORMULA_TITLES: Readonly<Record<FormulaKey, string>> = {
  GP: 'Gross Profit',
  NP: 'Net Profit',
  RD: 'Rate Difference',
  REALIZED: 'Cash Realized',
  M: 'Classification multiple',
  X: 'To Play amount',
};

export const VAR_DESCRIPTIONS: Readonly<Record<VarName, string>> = {
  TS: 'total shares held',
  NE: 'net expense',
  AP: 'average price (the lot’s price for per-lot rate differences)',
  TSR: 'target sell rate',
  p: '% sold as a fraction (0.3 = 30 %)',
  GP: 'gross profit',
  REALIZED: 'cash realized',
};

export const FUNCTIONS = ['min', 'max', 'abs', 'round2'] as const;
export type FnName = (typeof FUNCTIONS)[number];
