/**
 * Display order for analysis tables and charts (002 FR-012). The engine's output order and
 * values are untouched; this only reverses % sold rows and/or TSR columns for viewing.
 */
import type { CalcResult } from './types';

export interface DisplayOrder {
  reverseSteps: boolean;
  reverseTsrs: boolean;
}

export function orderForDisplay(result: CalcResult, order: DisplayOrder): CalcResult {
  const { reverseSteps, reverseTsrs } = order;
  if (!reverseSteps && !reverseTsrs) return result;
  const grid = <T>(g: T[][]): T[][] => {
    const rows = reverseSteps ? [...g].reverse() : g;
    return reverseTsrs ? rows.map((r) => [...r].reverse()) : rows;
  };
  return {
    ...result,
    projection: reverseTsrs ? [...result.projection].reverse() : result.projection,
    liquidation: grid(result.liquidation),
    classification: grid(result.classification),
    toPlay: grid(result.toPlay),
  };
}
