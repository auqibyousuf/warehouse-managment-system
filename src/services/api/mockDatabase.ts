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

export const initialDatabase: DatabaseState = {
  settings: {
    factoryName: 'My Business',
    tagline: '',
    address: '',
    gstin: '',
    phone: '',
    email: '',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    termsAndConditions: '',
    currencySymbol: '₹',
    defaultUnitName: 'bags',
    defaultUnitSize: 20,
    defaultBaseUnit: 'kg',
    lowStockThresholdKg: 400,
    lowUnitsThreshold: 50,
    taxIdLabel: 'Tax ID',
    defaultBagWeightKg: 20,
    lowBagsThreshold: 50,
  },

  products: [
    {
      id: 'prod-1',
      name: 'Ready Mix 20kg',
      outputUnit: 'bags',
      unitSize: 20,
      baseUnit: 'kg',
      sellingPricePerUnit: 520,
      currentStockUnits: 80,
      bagWeightKg: 20,
      sellingPricePerBag: 520,
      currentStockBags: 80,
      description: 'Pre-blended dry mix, packed in 20 kg bags.',
      isActive: true,
    },
  ],

  ingredients: [
    {
      id: 'ing-1',
      name: 'Wheat Flour',
      category: 'raw_material',
      unit: 'kg',
      unitCost: 14,
      currentStock: 2500,
      minThreshold: 500,
      isActive: true,
    },
    {
      id: 'ing-2',
      name: 'Sugar Syrup',
      category: 'raw_material',
      unit: 'kg',
      unitCost: 32,
      currentStock: 600,
      minThreshold: 200,
      isActive: true,
    },
    {
      id: 'ing-3',
      name: 'Salt & Seasoning Mix',
      category: 'raw_material',
      unit: 'kg',
      unitCost: 8,
      currentStock: 200,
      minThreshold: 50,
      isActive: true,
    },
    {
      id: 'ing-4',
      name: 'Empty Packing Bags (20 kg)',
      category: 'packaging',
      unit: 'pcs',
      unitCost: 18,
      currentStock: 400,
      minThreshold: 100,
      isActive: true,
    },
  ],

  setups: [
    {
      id: 'setup-1',
      name: 'Ready Mix, 20-Bag Batch',
      productId: 'prod-1',
      productName: 'Ready Mix 20kg',
      outputUnit: 'bags',
      unitSize: 20,
      baseUnit: 'kg',
      targetUnits: 20,
      bagWeightKg: 20,
      targetBags: 20,
      status: 'active',
      version: 1,
      effectiveDate: '2026-10-01',
      notes: 'Standard batch formulation for daily production run.',
      recipeItems: [
        {
          ingredientId: 'ing-1',
          ingredientName: 'Wheat Flour',
          targetQuantity: 300,
          unit: 'kg',
        },
        {
          ingredientId: 'ing-2',
          ingredientName: 'Sugar Syrup',
          targetQuantity: 80,
          unit: 'kg',
        },
        {
          ingredientId: 'ing-3',
          ingredientName: 'Salt & Seasoning Mix',
          targetQuantity: 20,
          unit: 'kg',
        },
      ],
    },
  ],

  batches: [],

  movements: [
    {
      id: 'mov-1',
      date: '2026-10-16',
      itemId: 'ing-1',
      itemName: 'Wheat Flour',
      itemType: 'raw_material',
      movementType: 'purchase',
      quantity: 2500,
      unit: 'kg',
      direction: 'in',
      referenceType: 'purchase',
      referenceId: 'pur-001',
      notes: 'Received bulk delivery from Summit Raw Materials Co.',
    },
    {
      id: 'mov-2',
      date: '2026-10-18',
      itemId: 'prod-1',
      itemName: 'Ready Mix 20kg',
      itemType: 'finished_feed',
      movementType: 'sale_dispatch',
      quantity: 20,
      unit: 'bags',
      direction: 'out',
      referenceType: 'sale',
      referenceId: 'inv-101',
      notes: 'Dispatched to Northwind Traders',
    },
  ],

  suppliers: [
    {
      id: 'sup-1',
      name: 'Summit Raw Materials Co.',
      phone: '+1 555 0100',
      balanceDue: 15000,
    },
  ],

  purchases: [
    {
      id: 'pur-001',
      purchaseNumber: 'PUR-2026-001',
      date: '2026-10-16',
      supplierId: 'sup-1',
      supplierName: 'Summit Raw Materials Co.',
      supplierPhone: '+1 555 0100',
      billNumber: 'BILL-8821',
      itemId: 'ing-1',
      itemName: 'Wheat Flour',
      quantity: 2500,
      unit: 'kg',
      unitPrice: 14,
      totalAmount: 35000,
      amountPaid: 20000,
      balanceDue: 15000,
      paymentStatus: 'partial',
      notes: 'Bulk truckload inward. Balance payable within 15 days.',
    },
  ],

  customers: [
    {
      id: 'cust-1',
      name: 'Northwind Traders',
      phone: '+1 555 0101',
      email: 'accounts@northwind.example.com',
      address: '14 Market Street, Springfield',
      gstin: 'TAX-0001234',
      creditLimit: 50000,
      totalPurchases: 10400,
      totalPaid: 5400,
      outstandingBalance: 5000,
      notes: 'Wholesale distributor. Credit cycle: 15 days.',
    },
    {
      id: 'cust-2',
      name: 'Greenfield Retail Co.',
      phone: '+1 555 0102',
      email: 'orders@greenfield.example.com',
      address: '108 Station Road, Springfield',
      gstin: 'TAX-0005678',
      creditLimit: 25000,
      totalPurchases: 0,
      totalPaid: 0,
      outstandingBalance: 0,
      notes: 'Direct retail buyer. Prompt bank payments.',
    },
  ],

  invoices: [
    {
      id: 'inv-101',
      invoiceNumber: 'INV-2026-001',
      date: '2026-10-18',
      customerId: 'cust-1',
      customerName: 'Northwind Traders',
      customerPhone: '+1 555 0101',
      customerAddress: '14 Market Street, Springfield',
      customerGstin: 'TAX-0001234',
      productId: 'prod-1',
      productName: 'Ready Mix 20kg',
      quantity: 20,
      outputUnit: 'bags',
      bagQuantity: 20,
      unitPrice: 520,
      subtotal: 10400,
      discount: 0,
      totalAmount: 10400,
      amountPaid: 5400,
      balanceDue: 5000,
      paymentStatus: 'partial',
      isCredit: true,
      notes: 'Dispatched via delivery van. Balance due in 15 days.',
    },
  ],

  payments: [
    {
      id: 'pay-001',
      paymentNumber: 'REC-2026-001',
      date: '2026-10-18',
      customerId: 'cust-1',
      customerName: 'Northwind Traders',
      invoiceId: 'inv-101',
      amount: 5400,
      paymentMethod: 'upi',
      notes: 'Advance UPI transfer at the time of loading.',
    },
  ],

  expenses: [],
};

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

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

/** A brand-new business: default settings, no records. The sample data is opt-in from Settings. */
function emptyState(settings: FactorySettings = initialDatabase.settings): DatabaseState {
  const empty = clone(initialDatabase);
  for (const key of COLLECTION_KEYS) (empty as any)[key] = [];
  return { ...empty, settings: clone(settings) };
}

const snapshots = createDeviceSnapshotStore<DatabaseState>();

// Active database: the saved snapshot when there is one, otherwise the demo seed.
// Spreading over the seed keeps newly added collections defined after an app update.
const saved = snapshots.load();
let db: DatabaseState = saved ? { ...clone(initialDatabase), ...saved } : emptyState();

/** Queue a save of the current state. Called after every completed API call. */
export const persistDB = (): void => snapshots.scheduleSave(() => db);

export const getDB = (): DatabaseState => db;

/** Back to the demo seed (also overwrites what is saved on the device). */
export const resetDB = (): void => {
  db = clone(initialDatabase);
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
  const sanitized = clone(initialDatabase);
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
