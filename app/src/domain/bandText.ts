import { formatMoney } from '../format/format';
import type { ClassBand, PlayBand } from '../calc/types';
import { DEFAULT_BREAKEVEN_FLOOR, DEFAULT_CLASS_THRESHOLDS, type ClassThresholds } from './types';

/** Band limits in effect (002 FR-031); defaults are the workbook's. */
export interface BandLimits {
  classThresholds: ClassThresholds;
  breakevenFloor: number;
}

const DEFAULT_LIMITS: BandLimits = {
  classThresholds: DEFAULT_CLASS_THRESHOLDS,
  breakevenFloor: DEFAULT_BREAKEVEN_FLOOR,
};

/** 1 → "1", 1.5 → "1.5", 2.25 → "2.25". */
const n = (v: number) => String(Math.round(v * 100) / 100);

export const CLASS_BANDS: ClassBand[] = [
  'PARTIAL_RECOVERY',
  'COST_RECOVERED',
  'PROFIT_LOCKED',
  'OVER_LIQUIDATION',
];
export const PLAY_BANDS: PlayBand[] = ['CAPITAL_GAP', 'BREAKEVEN', 'PROFIT_ZONE'];

export const BAND_LABEL: Record<ClassBand | PlayBand, string> = {
  PARTIAL_RECOVERY: 'Partial Recovery',
  COST_RECOVERED: 'Cost Recovered',
  PROFIT_LOCKED: 'Profit Locked',
  OVER_LIQUIDATION: 'Over Liquidation',
  CAPITAL_GAP: 'Capital Gap',
  BREAKEVEN: 'Breakeven',
  PROFIT_ZONE: 'Profit Zone',
};

/** Plain-language rule for each band (FR-008, US2 scenario 4). */
export function bandRule(
  band: ClassBand | PlayBand,
  profitZoneThreshold = 350,
  limits: BandLimits = DEFAULT_LIMITS,
): string {
  const t = formatMoney(profitZoneThreshold);
  const a = n(limits.classThresholds.costRecovered);
  const b = n(limits.classThresholds.profitLocked);
  const c = n(limits.classThresholds.overLiquidation);
  const floor = limits.breakevenFloor;
  const f = floor === 0 ? '0' : formatMoney(floor);
  switch (band) {
    case 'PARTIAL_RECOVERY':
      return a === '1'
        ? 'M < 1: this sale brings back less than what you paid in total (net expense).'
        : `M < ${a}: this sale brings back less than ${a}× what you paid in total (net expense).`;
    case 'COST_RECOVERED':
      return a === '1'
        ? `1 ≤ M < ${b}: this sale brings back everything you paid, and up to ${b}× it.`
        : `${a} ≤ M < ${b}: this sale brings back ${a}× to ${b}× what you paid.`;
    case 'PROFIT_LOCKED':
      return `${b} ≤ M < ${c}: this sale brings back ${b}× to ${c}× what you paid.`;
    case 'OVER_LIQUIDATION':
      return `M ≥ ${c}: this sale brings back ${c}× or more of what you paid — you may be selling more than needed.`;
    case 'CAPITAL_GAP':
      return floor === 0
        ? 'x < 0: after this sale you still have not got back your full net expense.'
        : `x < ${f}: after this sale you are further than ${f} from getting back your full net expense.`;
    case 'BREAKEVEN':
      return floor === 0
        ? `0 ≤ x < ${t}: you get your full net expense back, plus less than ${t}.`
        : `${f} ≤ x < ${t}: you are within ${f} of your full net expense, or ahead by less than ${t}.`;
    case 'PROFIT_ZONE':
      return `x ≥ ${t}: you get your full net expense back, plus ${t} or more.`;
  }
}
