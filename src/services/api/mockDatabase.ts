/**
 * BatchIQ - Mock Database
 * Relational memory store initialized with verified seed data and atomic transaction simulations.
 */

import {
  FactorySettings,
  Product,
  Ingredient,
  ProductionSetup,
  ProductionBatch,
  InventoryMovement,
  Supplier,
  Purchase,
  Customer,
  SaleInvoice,
  CustomerPayment,
  Expense,
} from '../../types';
import { createDeviceSnapshotStore } from '../storage/deviceStore';
import { DEFAULT_CURRENCY_SYMBOL } from '../../utils/money';
import { DB_SCHEMA_VERSION } from '../storage/schemaVersion';

export interface DatabaseState {
  settings: FactorySettings;
  products: Product[];
  ingredients: Ingredient[];
  setups: ProductionSetup[];
  batches: ProductionBatch[];
  movements: InventoryMovement[];
  suppliers: Supplier[];
  purchases: Purchase[];
  customers: Customer[];
  invoices: SaleInvoice[];
  payments: CustomerPayment[];
  expenses: Expense[];
}

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

/** Neutral starting settings. The business edits all of these in its profile. */
export const defaultSettings: FactorySettings = {
  factoryName: '',
  tagline: '',
  address: '',
  gstin: '',
  phone: '',
  email: '',
  bankName: '',
  accountNumber: '',
  ifscCode: '',
  termsAndConditions: '',
  currencySymbol: DEFAULT_CURRENCY_SYMBOL,
  defaultUnitName: 'units',
  defaultUnitSize: 1,
  defaultBaseUnit: 'kg',
  lowStockThresholdKg: 0,
  lowUnitsThreshold: 0,
  taxIdLabel: 'Tax ID',
  defaultBagWeightKg: 1,
  lowBagsThreshold: 0,
};

const COLLECTION_KEYS = [
  'products',
  'ingredients',
  'setups',
  'batches',
  'movements',
  'suppliers',
  'purchases',
  'customers',
  'invoices',
  'payments',
  'expenses',
] as const;

/** A brand-new business: default settings and no records. */
function emptyState(settings: FactorySettings = defaultSettings): DatabaseState {
  return {
    settings: clone(settings),
    products: [],
    ingredients: [],
    setups: [],
    batches: [],
    movements: [],
    suppliers: [],
    purchases: [],
    customers: [],
    invoices: [],
    payments: [],
    expenses: [],
  };
}

// What resetDB() restores. Empty in the app; tests swap in a sample business.
let seed: DatabaseState = emptyState();
export const setSeedForTests = (fixture: DatabaseState): void => {
  seed = clone(fixture);
};

const snapshots = createDeviceSnapshotStore<DatabaseState>();

// Active database: the saved snapshot when there is one, otherwise an empty business.
// Spreading over an empty state keeps collections added after an app update defined.
const saved = snapshots.load();
let db: DatabaseState = saved ? { ...emptyState(), ...saved } : emptyState();

/** Queue a save of the current state. Called after every completed API call. */
export const persistDB = (): void => snapshots.scheduleSave(() => db);

export const getDB = (): DatabaseState => db;

/** Remember that a backup was just saved. */
export const markBackupDone = (): void => {
  db.settings.lastBackupAt = new Date().toISOString();
  snapshots.saveNow(db);
};

/** Write now instead of waiting for the short delay, e.g. when the app goes to the background. */
export const flushDB = (): void => snapshots.saveNow(db);

/** Back to the starting state (also overwrites what is saved on the device). */
export const resetDB = (): void => {
  db = clone(seed);
  snapshots.saveNow(db);
};

/** Everything on this device as one JSON document, for a backup file. */
export const exportDatabase = (): string =>
  JSON.stringify({
    app: 'batchiq',
    version: DB_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: db,
  });

/** Replace everything with a backup made by exportDatabase. Throws a readable message if it is not one. */
export const importDatabase = (json: string): void => {
  let parsed: any;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('This file is not a BatchIQ backup.');
  }
  if (parsed?.app !== 'batchiq' || !parsed.data)
    throw new Error('This file is not a BatchIQ backup.');
  if (parsed.version !== DB_SCHEMA_VERSION) {
    throw new Error('This backup was made by a different version of BatchIQ.');
  }
  const data = parsed.data;
  if (
    typeof data !== 'object' ||
    data === null ||
    !data.settings ||
    typeof data.settings !== 'object' ||
    typeof data.settings.factoryName !== 'string' ||
    COLLECTION_KEYS.some((key) => !Array.isArray(data[key]))
  ) {
    throw new Error('This backup is incomplete.');
  }
  const sanitized = emptyState();
  for (const key of COLLECTION_KEYS) {
    (sanitized as unknown as Record<string, unknown>)[key] = data[key].filter(
      (item: unknown) => typeof item === 'object' && item !== null && !Array.isArray(item),
    );
  }
  sanitized.settings = { ...sanitized.settings, ...data.settings };
  db = sanitized;
  snapshots.saveNow(db);
};

/** Empty every record but keep the business settings, for starting real work. */
export const clearDatabase = (): void => {
  db = emptyState(db.settings);
  snapshots.saveNow(db);
};
