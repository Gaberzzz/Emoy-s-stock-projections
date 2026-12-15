import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_PREFERENCES, SCHEMA_VERSION } from '../../domain/types';
import { STORAGE_KEY, createRepository } from '../repository';

const NOW = '2026-12-15T10:00:00.000Z';
const repo = createRepository(AsyncStorage, () => NOW);

/** A schemaVersion 1 document exactly as the 001 app stored it. */
const v1 = {
  schemaVersion: 1,
  positions: [
    {
      id: 'p1',
      name: 'KEEL',
      capitalNote: 'Capital: USD 677',
      lots: [{ id: 'l1', shares: 1000, averagePrice: 1.8 }],
      targetSellRates: [4.53, 6.53, 8.53, 10.53, 12.53],
      soldSteps: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8],
      profitZoneThreshold: 350,
      sales: [],
      createdAt: '2026-11-27T10:00:00Z',
      updatedAt: '2026-11-27T10:00:00Z',
    },
    {
      id: 'p2',
      name: 'Recovery',
      lots: [
        { id: 'a', shares: 100, averagePrice: 3.53 },
        { id: 'b', shares: 181, averagePrice: 1.8 },
      ],
      targetSellRates: [4.53],
      soldSteps: [0.5],
      profitZoneThreshold: 200,
      sales: [{ id: 's1', shares: 120, price: 4.53, date: '2026-11-28', note: 'first' }],
      createdAt: '2026-11-28T10:00:00Z',
      updatedAt: '2026-11-29T10:00:00Z',
    },
  ],
};

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('Migration v1 → v2 (contracts/storage-schema-v2.md)', () => {
  it('keeps every v1 field and adds the v2 defaults', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(v1));
    const { data, recovered } = await repo.load();
    expect(recovered).toBe(false);
    expect(data.schemaVersion).toBe(SCHEMA_VERSION);
    expect(SCHEMA_VERSION).toBe(2);

    // data-model.md Position.stockRef, Position.formulaOverride default to null.
    expect(data.positions).toEqual(
      v1.positions.map((p) => ({ ...p, stockRef: null, formulaOverride: null })),
    );
    // data-model.md AppData.preferences, AppData.customStocks, AppData.catalogLinkOverrides,
    // AppData.formulaProfile.
    expect(data.preferences).toEqual(DEFAULT_PREFERENCES);
    expect(data.customStocks).toEqual([]);
    expect(data.catalogLinkOverrides).toEqual({});
    expect(data.formulaProfile).toBeNull();
  });

  it('defaults Preferences to Match phone, newest first, tables, no reversal', () => {
    expect(DEFAULT_PREFERENCES).toEqual({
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
    });
  });

  it('round-trips the migrated document unchanged', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(v1));
    const first = (await repo.load()).data;
    await repo.save(first);
    expect((await repo.load()).data).toEqual(first);
  });
});
