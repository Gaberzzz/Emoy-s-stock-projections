import { examplePosition } from '../examples';
import { newPosition } from '../position';
import { sortPositions } from '../sort';
import type { Position } from '../types';

/** A position with one lot, so NE = shares × price and TS = shares. */
function pos(
  id: string,
  name: string,
  shares: number,
  price: number,
  created: string,
  updated = created,
): Position {
  return {
    ...newPosition({ id, now: created, name }),
    lots: [{ id: `${id}-l`, shares, averagePrice: price }],
    createdAt: created,
    updatedAt: updated,
  };
}

const D = (n: number) => `2026-12-0${n}T00:00:00.000Z`;
const names = (ps: Position[]) => ps.map((p) => p.name);

describe('sortPositions (002 FR-010, FR-011)', () => {
  const keel = pos('a', 'KEEL', 100, 5, D(1), D(9)); // NE 500
  const abc = pos('b', 'ABC', 900, 2, D(2), D(3)); // NE 1,800
  const mbt = pos('c', 'MBT', 30, 3, D(3), D(5)); // NE 90
  const all = [keel, abc, mbt];

  it('name A–Z and Z–A', () => {
    expect(names(sortPositions(all, { field: 'name', dir: 'asc' }))).toEqual([
      'ABC',
      'KEEL',
      'MBT',
    ]);
    expect(names(sortPositions(all, { field: 'name', dir: 'desc' }))).toEqual([
      'MBT',
      'KEEL',
      'ABC',
    ]);
  });

  it('net expense high to low and low to high', () => {
    expect(names(sortPositions(all, { field: 'netExpense', dir: 'desc' }))).toEqual([
      'ABC',
      'KEEL',
      'MBT',
    ]);
    expect(names(sortPositions(all, { field: 'netExpense', dir: 'asc' }))).toEqual([
      'MBT',
      'KEEL',
      'ABC',
    ]);
  });

  it('total shares', () => {
    expect(names(sortPositions(all, { field: 'totalShares', dir: 'desc' }))).toEqual([
      'ABC',
      'KEEL',
      'MBT',
    ]);
    expect(names(sortPositions(all, { field: 'totalShares', dir: 'asc' }))).toEqual([
      'MBT',
      'KEEL',
      'ABC',
    ]);
  });

  it('created and updated dates', () => {
    expect(names(sortPositions(all, { field: 'createdAt', dir: 'asc' }))).toEqual([
      'KEEL',
      'ABC',
      'MBT',
    ]);
    expect(names(sortPositions(all, { field: 'createdAt', dir: 'desc' }))).toEqual([
      'MBT',
      'ABC',
      'KEEL',
    ]);
    expect(names(sortPositions(all, { field: 'updatedAt', dir: 'desc' }))).toEqual([
      'KEEL',
      'MBT',
      'ABC',
    ]);
  });

  it('breaks ties by name, then id', () => {
    const x = pos('z', 'beta', 10, 1, D(1));
    const y = pos('y', 'Alpha', 10, 1, D(1));
    const w = pos('x', 'alpha', 10, 1, D(1));
    expect(sortPositions([x, y, w], { field: 'netExpense', dir: 'desc' }).map((p) => p.id)).toEqual(
      ['x', 'y', 'z'],
    );
  });

  it('compares numbers inside names naturally', () => {
    const p2 = pos('1', 'Lot 2', 1, 1, D(1));
    const p10 = pos('2', 'Lot 10', 1, 1, D(1));
    expect(names(sortPositions([p10, p2], { field: 'name', dir: 'asc' }))).toEqual([
      'Lot 2',
      'Lot 10',
    ]);
  });

  it('puts positions with invalid inputs last in either direction', () => {
    const bad = pos('bad', 'AAA', -10, 1, D(1));
    expect(sortPositions([bad, ...all], { field: 'netExpense', dir: 'desc' }).at(-1)!.id).toBe(
      'bad',
    );
    expect(sortPositions([bad, ...all], { field: 'netExpense', dir: 'asc' }).at(-1)!.id).toBe(
      'bad',
    );
  });

  it('does not change the input', () => {
    const input = [...all];
    sortPositions(input, { field: 'name', dir: 'asc' });
    expect(input).toEqual(all);
    expect(examplePosition({ id: 'k', now: D(1) }).name).toBe('KEEL');
  });
});
