import { examplePosition } from '../../domain/examples';
import { appDataOf, emptyAppData } from '../../domain/types';
import { reducer } from '../reducer';

const T0 = '2026-12-01T00:00:00.000Z';
const T1 = '2026-12-15T10:00:00.000Z';

describe('setPreference (002 data-model.md Preferences.*)', () => {
  it('sets appearance (Preferences.appearance)', () => {
    const s = reducer(emptyAppData(), {
      type: 'setPreference',
      patch: { appearance: 'dark' },
    });
    expect(s.preferences.appearance).toBe('dark');
  });

  it('sets the positions sort (Preferences.positionSort)', () => {
    const s = reducer(emptyAppData(), {
      type: 'setPreference',
      patch: { positionSort: { field: 'netExpense', dir: 'asc' } },
    });
    expect(s.preferences.positionSort).toEqual({ field: 'netExpense', dir: 'asc' });
  });

  it('merges one analysis view without touching the others (Preferences.analysisView)', () => {
    const s = reducer(emptyAppData(), {
      type: 'setPreference',
      patch: { analysisView: { toPlay: 'chart' } },
    });
    expect(s.preferences.analysisView).toEqual({
      projection: 'table',
      liquidation: 'table',
      classification: 'table',
      toPlay: 'chart',
    });
  });

  it('sets reverse rows / columns (Preferences.reverseSteps, Preferences.reverseTsrs)', () => {
    const s = reducer(emptyAppData(), {
      type: 'setPreference',
      patch: { reverseSteps: true, reverseTsrs: true },
    });
    expect(s.preferences.reverseSteps).toBe(true);
    expect(s.preferences.reverseTsrs).toBe(true);
  });

  it('ignores invalid values', () => {
    const before = emptyAppData();
    const s = reducer(before, {
      type: 'setPreference',
      patch: { appearance: 'sepia' as never },
    });
    expect(s).toBe(before);
  });
});

describe('Position.updatedAt changes on every input edit (Position.createdAt/updatedAt)', () => {
  const start = () => appDataOf([examplePosition({ id: 'p1', now: T0 })]);

  it.each([
    ['rename', { type: 'updatePosition', id: 'p1', now: T1, patch: { name: 'KEL' } }],
    [
      'add lot',
      {
        type: 'addLot',
        positionId: 'p1',
        now: T1,
        lot: { id: 'l2', shares: 5, averagePrice: 2 },
      },
    ],
    ['remove lot', { type: 'removeLot', positionId: 'p1', now: T1, lotId: 'p1-lot-1' }],
    [
      'add sale',
      {
        type: 'addSale',
        positionId: 'p1',
        now: T1,
        sale: { id: 's1', shares: 10, price: 5, date: '2026-12-15' },
      },
    ],
  ] as const)('%s', (_label, action) => {
    const s = reducer(start(), action as never);
    expect(s.positions[0]!.updatedAt).toBe(T1);
    expect(s.positions[0]!.createdAt).toBe(T0);
  });
});
