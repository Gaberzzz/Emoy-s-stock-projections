/**
 * Stored entities. Field rules: specs/001-stock-projection-app/data-model.md, extended by
 * specs/002-app-polish-visuals/data-model.md (schemaVersion 2).
 */

export const SCHEMA_VERSION = 2;

export const DEFAULT_SOLD_STEPS: readonly number[] = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8];
export const DEFAULT_PROFIT_ZONE_THRESHOLD = 350;

export const LIMITS = {
  nameMax: 40,
  capitalNoteMax: 80,
  saleNoteMax: 80,
  lotsMax: 50,
  targetSellRatesMax: 20,
  decimalsMax: 4,
  customStocksMax: 100,
  customStockNameMax: 40,
  customTickerMax: 10,
  urlMax: 500,
  monogramMax: 4,
  photoIconBytesMax: 30 * 1024,
} as const;

/** A purchase. */
export interface Lot {
  id: string;
  shares: number;
  averagePrice: number;
}

/** A recorded actual sale (recovery point). */
export interface Sale {
  id: string;
  shares: number;
  price: number;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  note?: string;
}

/** A temporary, unsaved sale used only to preview its effect. */
export type WhatIfSale = Omit<Sale, 'id'>;

/** One stock being analysed. */
export interface Position {
  id: string;
  name: string;
  capitalNote?: string;
  lots: Lot[];
  /** Unique, > 0, sorted ascending. */
  targetSellRates: number[];
  /** Fractions in (0, 1], unique, sorted ascending. */
  soldSteps: number[];
  profitZoneThreshold: number;
  sales: Sale[];
  createdAt: string;
  updatedAt: string;
  /** Optional link to a catalog or custom stock (002). */
  stockRef: StockRef | null;
  /** Custom formulas for this position only; wins over the app-wide profile (002). */
  formulaOverride: FormulaProfile | null;
}

/** A position's link to a built-in catalog stock or to one of the user's own stocks. */
export type StockRef = { kind: 'catalog'; ticker: string } | { kind: 'custom'; id: string };

/** How a stock is drawn: letters, a built-in symbol, or a small photo. */
export type StockIcon =
  | { kind: 'monogram'; text: string; color: string }
  | { kind: 'symbol'; name: string; color: string }
  | { kind: 'photo'; dataUri: string };

/** A stock the user added by hand. */
export interface CustomStock {
  id: string;
  name: string;
  ticker?: string;
  url: string;
  icon: StockIcon;
  createdAt: string;
  updatedAt: string;
}

export type FormulaKey = 'GP' | 'NP' | 'RD' | 'REALIZED' | 'M' | 'X';
export const FORMULA_KEYS: readonly FormulaKey[] = ['GP', 'NP', 'RD', 'REALIZED', 'M', 'X'];

export interface ClassThresholds {
  costRecovered: number;
  profitLocked: number;
  overLiquidation: number;
}

export const DEFAULT_CLASS_THRESHOLDS: ClassThresholds = {
  costRecovered: 1,
  profitLocked: 1.5,
  overLiquidation: 2.5,
};
export const DEFAULT_BREAKEVEN_FLOOR = 0;

/** User-edited formulas and band limits. Only expressions that differ from the default are kept. */
export interface FormulaProfile {
  expressions: Partial<Record<FormulaKey, string>>;
  classThresholds: ClassThresholds;
  breakevenFloor: number;
  /** ≥ 1; +1 on every save. */
  revision: number;
  updatedAt: string;
}

export type Appearance = 'system' | 'light' | 'dark';
export type SortField = 'name' | 'createdAt' | 'updatedAt' | 'totalShares' | 'netExpense';
export type SortDir = 'asc' | 'desc';
export type AnalysisKey = 'projection' | 'liquidation' | 'classification' | 'toPlay';
export type AnalysisView = 'table' | 'chart';

export interface Preferences {
  appearance: Appearance;
  positionSort: { field: SortField; dir: SortDir };
  analysisView: Record<AnalysisKey, AnalysisView>;
  reverseSteps: boolean;
  reverseTsrs: boolean;
}

export const DEFAULT_PREFERENCES: Preferences = {
  appearance: 'system',
  positionSort: { field: 'updatedAt', dir: 'desc' },
  analysisView: {
    projection: 'table',
    liquidation: 'table',
    classification: 'table',
    toPlay: 'table',
  },
  reverseSteps: false,
  reverseTsrs: false,
};

export interface AppData {
  schemaVersion: number;
  positions: Position[];
  preferences: Preferences;
  customStocks: CustomStock[];
  /** Replacement live-chart links for catalog stocks, keyed by ticker. */
  catalogLinkOverrides: Record<string, string>;
  /** App-wide custom formulas; null = the workbook defaults. */
  formulaProfile: FormulaProfile | null;
}

export function defaultPreferences(): Preferences {
  return JSON.parse(JSON.stringify(DEFAULT_PREFERENCES)) as Preferences;
}

export function emptyAppData(): AppData {
  return {
    schemaVersion: SCHEMA_VERSION,
    positions: [],
    preferences: defaultPreferences(),
    customStocks: [],
    catalogLinkOverrides: {},
    formulaProfile: null,
  };
}

/** An otherwise-empty AppData holding the given positions (tests and examples). */
export function appDataOf(positions: Position[], extra: Partial<AppData> = {}): AppData {
  return { ...emptyAppData(), positions, ...extra };
}
