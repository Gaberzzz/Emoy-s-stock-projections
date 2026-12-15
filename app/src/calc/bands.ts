import {
  DEFAULT_BREAKEVEN_FLOOR,
  DEFAULT_CLASS_THRESHOLDS,
  type ClassThresholds,
} from '../domain/types';
import { round2 } from '../format/format';
import type { ClassBand, PlayBand } from './types';

/** Classification bands from the workbook legend, decided on M rounded to 2 dp. */
export const CLASS_THRESHOLDS: Readonly<ClassThresholds> = DEFAULT_CLASS_THRESHOLDS;

export function classify(m: number, t: ClassThresholds = CLASS_THRESHOLDS): ClassBand {
  const r = round2(m);
  if (r < t.costRecovered) return 'PARTIAL_RECOVERY';
  if (r < t.profitLocked) return 'COST_RECOVERED';
  if (r < t.overLiquidation) return 'PROFIT_LOCKED';
  return 'OVER_LIQUIDATION';
}

/**
 * To Play bands: x < floor Capital Gap; floor ≤ x < threshold Breakeven; x ≥ threshold Profit
 * Zone. The floor is 0 in the workbook.
 */
export function playBand(
  x: number,
  floorOrThreshold: number,
  profitZoneThreshold?: number,
): PlayBand {
  // playBand(x, threshold) keeps the 001 signature; playBand(x, floor, threshold) is v1.1.
  const floor = profitZoneThreshold === undefined ? DEFAULT_BREAKEVEN_FLOOR : floorOrThreshold;
  const zone = profitZoneThreshold === undefined ? floorOrThreshold : profitZoneThreshold;
  const r = round2(x);
  if (r < round2(floor)) return 'CAPITAL_GAP';
  if (r < round2(zone)) return 'BREAKEVEN';
  return 'PROFIT_ZONE';
}
