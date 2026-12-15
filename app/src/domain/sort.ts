/**
 * Positions-list sort (002 FR-010, FR-011, research R7). Pure: never changes the stored order.
 */
import { safeCalculate } from './helpers';
import type { Position, Preferences } from './types';

export type PositionSort = Preferences['positionSort'];

export const SORT_OPTIONS: {
  field: PositionSort['field'];
  dir: PositionSort['dir'];
  label: string;
}[] = [
  { field: 'updatedAt', dir: 'desc', label: 'Last updated, newest first' },
  { field: 'createdAt', dir: 'desc', label: 'Date created, newest first' },
  { field: 'createdAt', dir: 'asc', label: 'Date created, oldest first' },
  { field: 'name', dir: 'asc', label: 'Name, A to Z' },
  { field: 'name', dir: 'desc', label: 'Name, Z to A' },
  { field: 'netExpense', dir: 'desc', label: 'Net expense, high to low' },
  { field: 'netExpense', dir: 'asc', label: 'Net expense, low to high' },
  { field: 'totalShares', dir: 'desc', label: 'Total shares, high to low' },
  { field: 'totalShares', dir: 'asc', label: 'Total shares, low to high' },
];

export function sortLabel(sort: PositionSort): string {
  return (
    SORT_OPTIONS.find((o) => o.field === sort.field && o.dir === sort.dir)?.label ??
    `${sort.field} ${sort.dir}`
  );
}

const byName = (a: Position, b: Position) =>
  a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }) ||
  (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Sorted copy; ties break by name then id; positions whose inputs are invalid go last. */
export function sortPositions(positions: readonly Position[], sort: PositionSort): Position[] {
  const sign = sort.dir === 'asc' ? 1 : -1;
  const keyed = positions.map((p) => {
    let key: number | string | null;
    switch (sort.field) {
      case 'name':
        key = null;
        break;
      case 'createdAt':
      case 'updatedAt':
        key = p[sort.field];
        break;
      default: {
        const r = safeCalculate(p).result;
        key = r ? r[sort.field] : null;
      }
    }
    const invalid = sort.field !== 'name' && key === null;
    return { p, key, invalid };
  });
  keyed.sort((a, b) => {
    if (a.invalid !== b.invalid) return a.invalid ? 1 : -1;
    if (sort.field === 'name') return sign * byName(a.p, b.p) || 0;
    if (a.key !== null && b.key !== null && a.key !== b.key) return sign * (a.key < b.key ? -1 : 1);
    return byName(a.p, b.p);
  });
  return keyed.map((k) => k.p);
}
