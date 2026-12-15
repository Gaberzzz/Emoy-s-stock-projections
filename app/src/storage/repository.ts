/**
 * On-device persistence: one versioned JSON document (contracts/storage-schema.md).
 * Nothing here talks to the network; data never leaves the device (FR-014).
 */
import { appDataProblem } from '../domain/validatePosition';
import { SCHEMA_VERSION, defaultPreferences, emptyAppData, type AppData } from '../domain/types';

export const STORAGE_KEY = 'emoy.appData';

/** The subset of AsyncStorage the repository needs. */
export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

/** Migrations keyed by the version they upgrade *from*. */
export type Migrations = Record<number, (raw: unknown) => unknown>;

export interface LoadResult {
  data: AppData;
  /** True when stored data could not be read; a copy was kept and the app starts empty. */
  recovered: boolean;
}

export interface Repository {
  load(): Promise<LoadResult>;
  save(data: AppData): Promise<void>;
}

/**
 * v1 → v2 (specs/002-app-polish-visuals/contracts/storage-schema-v2.md): adds preferences,
 * custom stocks, catalog link overrides and formula profiles, leaving every v1 field untouched.
 */
function migrateV1toV2(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null) return raw;
  const doc = raw as { positions?: unknown };
  const positions = Array.isArray(doc.positions)
    ? doc.positions.map((p: unknown) =>
        typeof p === 'object' && p !== null
          ? { ...(p as object), stockRef: null, formulaOverride: null }
          : p,
      )
    : doc.positions;
  return {
    ...doc,
    schemaVersion: 2,
    positions,
    preferences: defaultPreferences(),
    customStocks: [],
    catalogLinkOverrides: {},
    formulaProfile: null,
  };
}

/** Migrations keyed by the version they upgrade from. */
export const MIGRATIONS: Migrations = { 1: migrateV1toV2 };

function migrate(raw: unknown, migrations: Migrations): unknown {
  let current = raw;
  for (let guard = 0; guard < 100; guard++) {
    const v = (current as { schemaVersion?: unknown } | null)?.schemaVersion;
    if (typeof v !== 'number' || v >= SCHEMA_VERSION) return current;
    const step = migrations[v];
    if (!step) return current;
    current = step(current);
  }
  return current;
}

export function createRepository(
  store: KeyValueStore,
  now: () => string = () => new Date().toISOString(),
  migrations: Migrations = MIGRATIONS,
): Repository {
  async function keepCorruptCopy(raw: string): Promise<void> {
    await store.setItem(`${STORAGE_KEY}.corrupt-${now()}`, raw);
  }

  return {
    async load() {
      const raw = await store.getItem(STORAGE_KEY);
      if (raw === null) return { data: emptyAppData(), recovered: false };
      let parsed: unknown;
      try {
        parsed = migrate(JSON.parse(raw), migrations);
      } catch {
        await keepCorruptCopy(raw);
        return { data: emptyAppData(), recovered: true };
      }
      if (appDataProblem(parsed, SCHEMA_VERSION) !== null) {
        await keepCorruptCopy(raw);
        return { data: emptyAppData(), recovered: true };
      }
      return { data: parsed as AppData, recovered: false };
    },

    async save(data) {
      const problem = appDataProblem(data, SCHEMA_VERSION);
      if (problem) throw new Error(`Refusing to save invalid data: ${problem}`);
      await store.setItem(STORAGE_KEY, JSON.stringify(data));
    },
  };
}
