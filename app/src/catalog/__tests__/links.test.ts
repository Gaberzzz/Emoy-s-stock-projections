import type { CustomStock } from '../../domain/types';
import { resolveStock, URL_ERROR, validateUrl } from '../links';
import { monogramColor, monogramFor } from '../monogram';
import { searchCatalog } from '../search';

const custom = (over: Partial<CustomStock> = {}): CustomStock => ({
  id: 'c1',
  name: 'Keel Holdings',
  ticker: 'KEEL',
  url: 'https://example.com/keel',
  icon: { kind: 'symbol', name: 'rocket', color: '#1F5FAD' },
  createdAt: '2026-12-15T00:00:00.000Z',
  updatedAt: '2026-12-15T00:00:00.000Z',
  ...over,
});

describe('validateUrl', () => {
  it.each(['https://x.com/a', 'http://example.org', '  https://www.tradingview.com/x/  '])(
    'accepts %s',
    (u) => expect(validateUrl(u)).toBeNull(),
  );
  it.each([
    'javascript:alert(1)',
    'ftp://a.com',
    'intent://scan/#Intent;scheme=x;end',
    'file:///etc/passwd',
    'https://',
    'https://localhost',
    'notaurl',
    '',
    `https://a.com/${'x'.repeat(500)}`,
  ])('rejects %s', (u) => expect(validateUrl(u)).toBe(URL_ERROR));
});

describe('searchCatalog', () => {
  it('finds Apple for "app", first', () => {
    expect(searchCatalog('app', [])[0]).toMatchObject({
      source: 'catalog',
      stock: { ticker: 'AAPL' },
    });
  });
  it('finds Coca-Cola for "coca"', () => {
    expect(searchCatalog('coca', []).map((h) => h.stock.name)).toContain('Coca-Cola');
    expect(searchCatalog('COCA', [])[0]).toMatchObject({ stock: { ticker: 'KO' } });
  });
  it('puts an exact ticker match first', () => {
    expect(searchCatalog('ma', [])[0]).toMatchObject({ stock: { ticker: 'MA' } });
  });
  it('lists custom stocks after catalog matches', () => {
    const hits = searchCatalog('k', [custom()]);
    expect(hits.at(-1)).toMatchObject({ source: 'custom', stock: { id: 'c1' } });
    expect(hits.slice(0, -1).every((h) => h.source === 'catalog')).toBe(true);
  });
  it('lists everything for an empty query', () => {
    expect(searchCatalog('  ', [custom()]).length).toBeGreaterThanOrEqual(31);
  });
  it('returns nothing for no match', () => {
    expect(searchCatalog('zzzzqq', [custom()])).toEqual([]);
  });
});

describe('monogramFor', () => {
  it('uses the first letters of up to two words', () => {
    expect(monogramFor('Keel Holdings').text).toBe('KH');
    expect(monogramFor('KEEL').text).toBe('KE');
    expect(monogramFor('  ').text).toBe('?');
  });
  it('picks the same color for the same name', () => {
    expect(monogramColor('Keel')).toBe(monogramColor('keel'));
    expect(monogramFor('Keel').color).toMatch(/^#[0-9A-F]{6}$/i);
  });
});

describe('resolveStock', () => {
  const data = { customStocks: [custom()], catalogLinkOverrides: { KO: 'https://example.com/ko' } };
  it('resolves a catalog stock with its override', () => {
    expect(resolveStock(data, { kind: 'catalog', ticker: 'KO' })).toMatchObject({
      source: 'catalog',
      name: 'Coca-Cola',
      url: 'https://example.com/ko',
      icon: { kind: 'monogram', text: 'KO' },
    });
    expect(resolveStock(data, { kind: 'catalog', ticker: 'AAPL' })?.url).toBe(
      'https://www.tradingview.com/symbols/NASDAQ-AAPL/',
    );
  });
  it('resolves a custom stock', () => {
    expect(resolveStock(data, { kind: 'custom', id: 'c1' })).toMatchObject({
      source: 'custom',
      name: 'Keel Holdings',
      url: 'https://example.com/keel',
    });
  });
  it('returns null when unset or missing', () => {
    expect(resolveStock(data, null)).toBeNull();
    expect(resolveStock(data, { kind: 'custom', id: 'gone' })).toBeNull();
    expect(resolveStock(data, { kind: 'catalog', ticker: 'NOPE' })).toBeNull();
  });
});
