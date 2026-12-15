import { examplePosition } from '../../domain/examples';
import { appDataOf, type AppData, type CustomStock } from '../../domain/types';
import { reducer } from '../reducer';

const NOW = '2026-12-15T10:00:00.000Z';
const LATER = '2026-12-16T10:00:00.000Z';

const stock = (over: Partial<CustomStock> = {}): CustomStock => ({
  id: 'c1',
  name: ' Keel Holdings ',
  ticker: 'keel',
  url: 'https://example.com/keel',
  icon: { kind: 'monogram', text: 'KH', color: '#1F5FAD' },
  createdAt: NOW,
  updatedAt: NOW,
  ...over,
});

const base = (): AppData => appDataOf([examplePosition({ id: 'p1', now: NOW })]);

describe('custom stocks, stock links and link overrides (002 US3)', () => {
  it('adds a custom stock, tidying its fields', () => {
    const s = reducer(base(), { type: 'addCustomStock', stock: stock() });
    expect(s.customStocks).toEqual([{ ...stock(), name: 'Keel Holdings', ticker: 'KEEL' }]);
  });

  it('rejects an unsafe link or a bad name', () => {
    const d = base();
    expect(
      reducer(d, { type: 'addCustomStock', stock: stock({ url: 'javascript:alert(1)' }) }),
    ).toBe(d);
    expect(reducer(d, { type: 'addCustomStock', stock: stock({ name: '   ' }) })).toBe(d);
    expect(reducer(d, { type: 'addCustomStock', stock: stock({ ticker: 'BAD TICKER!' }) })).toBe(d);
  });

  it('edits a custom stock and keeps its creation time', () => {
    let s = reducer(base(), { type: 'addCustomStock', stock: stock() });
    s = reducer(s, {
      type: 'updateCustomStock',
      stock: stock({ name: 'Keel', ticker: '', createdAt: LATER, updatedAt: LATER }),
    });
    expect(s.customStocks[0]).toMatchObject({ name: 'Keel', createdAt: NOW, updatedAt: LATER });
    expect(s.customStocks[0]!.ticker).toBeUndefined();
  });

  it('deleting a custom stock clears positions that link to it', () => {
    let s = reducer(base(), { type: 'addCustomStock', stock: stock() });
    s = reducer(s, {
      type: 'setStockRef',
      positionId: 'p1',
      now: NOW,
      stockRef: { kind: 'custom', id: 'c1' },
    });
    expect(s.positions[0]!.stockRef).toEqual({ kind: 'custom', id: 'c1' });
    s = reducer(s, { type: 'removeCustomStock', id: 'c1', now: LATER });
    expect(s.customStocks).toEqual([]);
    expect(s.positions[0]!.stockRef).toBeNull();
    expect(s.positions[0]!.updatedAt).toBe(LATER);
  });

  it('sets and clears a catalog stock link', () => {
    let s = reducer(base(), {
      type: 'setStockRef',
      positionId: 'p1',
      now: LATER,
      stockRef: { kind: 'catalog', ticker: 'KO' },
    });
    expect(s.positions[0]!.stockRef).toEqual({ kind: 'catalog', ticker: 'KO' });
    s = reducer(s, { type: 'setStockRef', positionId: 'p1', now: LATER, stockRef: null });
    expect(s.positions[0]!.stockRef).toBeNull();
  });

  it('ignores links to unknown stocks', () => {
    const d = base();
    expect(
      reducer(d, {
        type: 'setStockRef',
        positionId: 'p1',
        now: NOW,
        stockRef: { kind: 'custom', id: 'x' },
      }),
    ).toBe(d);
    expect(
      reducer(d, {
        type: 'setStockRef',
        positionId: 'p1',
        now: NOW,
        stockRef: { kind: 'catalog', ticker: 'NOPE' },
      }),
    ).toBe(d);
  });

  it('sets and resets a catalog link override', () => {
    let s = reducer(base(), {
      type: 'setLinkOverride',
      ticker: 'KO',
      url: ' https://example.com/ko ',
    });
    expect(s.catalogLinkOverrides).toEqual({ KO: 'https://example.com/ko' });
    expect(reducer(s, { type: 'setLinkOverride', ticker: 'KO', url: 'ftp://x.com' })).toBe(s);
    expect(reducer(s, { type: 'setLinkOverride', ticker: 'NOPE', url: 'https://x.com' })).toBe(s);
    s = reducer(s, { type: 'setLinkOverride', ticker: 'KO', url: null });
    expect(s.catalogLinkOverrides).toEqual({});
  });
});
