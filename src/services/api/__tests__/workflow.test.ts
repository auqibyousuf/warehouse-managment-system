/**
 * End-to-end audit of the business logic, run from a brand-new empty business exactly the way a
 * person would use the app. After every step the books must still balance.
 */
import { clearDatabase, exportDatabase, getDB, importDatabase } from '../mockDatabase';
import { customerService } from '../customerService';
import { dashboardService } from '../dashboardService';
import { expenseService } from '../expenseService';
import { inventoryService } from '../inventoryService';
import { productionService } from '../productionService';
import { salesService } from '../salesService';

const today = new Date().toISOString().split('T')[0];
const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(0.01);

/** Every rule that must hold after any operation. */
const checkBooks = () => {
  const db = getDB();

  // 1. Stock level = everything that came in minus everything that went out.
  for (const item of [...db.ingredients, ...db.products]) {
    const level =
      'currentStock' in item
        ? item.currentStock
        : (item.currentStockUnits ?? item.currentStockBags ?? 0);
    const moved = db.movements
      .filter((m) => m.itemId === item.id)
      .reduce((sum, m) => sum + (m.direction === 'in' ? m.quantity : -m.quantity), 0);
    near(level, moved);
    expect(level).toBeGreaterThanOrEqual(-0.0001);
  }

  // 2. A customer owes exactly what their live invoices say.
  for (const c of db.customers) {
    const owed = db.invoices
      .filter((i) => i.customerId === c.id && i.paymentStatus !== 'cancelled')
      .reduce((sum, i) => sum + i.balanceDue, 0);
    near(c.outstandingBalance, owed);
  }

  // 3. A supplier is owed exactly what their bills say.
  for (const s of db.suppliers) {
    const owed = db.purchases
      .filter((p) => p.supplierId === s.id)
      .reduce((n, p) => n + p.balanceDue, 0);
    near(s.balanceDue, owed);
  }

  // 4. Every invoice adds up.
  for (const i of db.invoices) {
    near(i.totalAmount, i.subtotal - (i.discount || 0));
    near(
      i.balanceDue,
      i.paymentStatus === 'cancelled' ? i.balanceDue : i.totalAmount - i.amountPaid,
    );
  }

  // 5. Every finished batch adds up.
  for (const b of db.batches.filter((x) => x.status === 'confirmed')) {
    near(
      b.ingredientCost,
      b.itemsConsumed.reduce((n, l) => n + l.lineCost, 0),
    );
    near(b.directBatchCost, b.ingredientCost + b.packagingCost);
  }

  // 6. No broken numbers anywhere.
  expect(JSON.stringify(db)).not.toMatch(/NaN|Infinity/);
};

describe('money is kept to whole paise', () => {
  it('marks 3 x 33.33 paid as 99.99 as fully paid, with no leftover fraction', async () => {
    clearDatabase();
    const cust = await customerService.createCustomer({
      name: 'A',
      phone: '9999999999',
      address: 'x',
    });
    const run = await (async () => {
      const ing = await inventoryService.createIngredient({
        name: 'I',
        unit: 'kg',
        unitCost: 1,
        initialStock: 100,
      });
      const setup = await productionService.createSetup({
        name: 'R',
        productName: 'P',
        recipeItems: [{ ingredientId: ing.id, targetQuantity: 10 }],
      });
      const b = await productionService.startBatchRun({
        setupId: setup.id,
        date: today,
        actualItems: [{ ingredientId: ing.id, actualQuantity: 10 }],
      });
      await productionService.completeBatchRun(b.id, { unitsPacked: 10, unitSize: 1 });
      return setup;
    })();
    const inv = await salesService.createInvoice({
      customerId: cust.id,
      productId: run.productId,
      quantity: 3,
      unitPrice: 33.33,
      amountPaidNow: 99.99,
      date: today,
    });
    expect(inv.totalAmount).toBe(99.99);
    expect(inv.balanceDue).toBe(0);
    expect(inv.paymentStatus).toBe('paid');
    expect(getDB().customers[0].outstandingBalance).toBe(0);
    checkBooks();
  });
});

describe('buying without a supplier', () => {
  it('lets a cash purchase go through, but only if paid in full', async () => {
    clearDatabase();
    const item = await inventoryService.createIngredient({ name: 'Salt', unit: 'kg', unitCost: 0 });
    await inventoryService.recordPurchase({
      itemId: item.id,
      quantity: 10,
      unitPrice: 5,
      amountPaid: 50,
      date: today,
    });
    expect(getDB().ingredients.find((i) => i.id === item.id)!.currentStock).toBe(10);
    const before = JSON.stringify(getDB());
    await expect(
      inventoryService.recordPurchase({
        itemId: item.id,
        quantity: 10,
        unitPrice: 5,
        amountPaid: 20,
        date: today,
      }),
    ).rejects.toThrow('supplier');
    expect(JSON.stringify(getDB())).toBe(before);
    checkBooks();
  });
});

describe('weighted average cost', () => {
  it('moves the cost fairly when the same item is bought at a different price', async () => {
    clearDatabase();
    const item = await inventoryService.createIngredient({ name: 'Oil', unit: 'L', unitCost: 0 });
    const sup = await inventoryService.createSupplier({ name: 'S', phone: '9999999999' });
    await inventoryService.recordPurchase({
      supplierId: sup.id,
      itemId: item.id,
      quantity: 100,
      unitPrice: 10,
      amountPaid: 1000,
      date: today,
    });
    await inventoryService.recordPurchase({
      supplierId: sup.id,
      itemId: item.id,
      quantity: 300,
      unitPrice: 20,
      amountPaid: 6000,
      date: today,
    });
    const now = getDB().ingredients.find((i) => i.id === item.id)!;
    expect(now.currentStock).toBe(400);
    near(now.unitCost, 17.5); // (100x10 + 300x20) / 400
  });
});

describe('a new business, start to finish', () => {
  let ids: { flour: string; sugar: string; bag: string; supplier: string; customer: string };

  beforeAll(() => clearDatabase());

  it('starts empty and balanced', () => {
    expect(getDB().ingredients).toHaveLength(0);
    checkBooks();
  });

  it('buys materials from a supplier, part paid', async () => {
    const flour = await inventoryService.createIngredient({
      name: 'Flour',
      unit: 'kg',
      unitCost: 30,
    });
    const sugar = await inventoryService.createIngredient({
      name: 'Sugar',
      unit: 'kg',
      unitCost: 50,
    });
    const bag = await inventoryService.createIngredient({
      name: 'Bag',
      category: 'packaging',
      unit: 'pcs',
      unitCost: 5,
    });
    const supplier = await inventoryService.createSupplier({ name: 'Summit', phone: '9999999999' });
    await inventoryService.recordPurchase({
      supplierId: supplier.id,
      itemId: flour.id,
      quantity: 1000,
      unitPrice: 28,
      amountPaid: 10000,
      date: today,
    });
    await inventoryService.recordPurchase({
      supplierId: supplier.id,
      itemId: sugar.id,
      quantity: 400,
      unitPrice: 52,
      amountPaid: 20800,
      date: today,
    });
    await inventoryService.recordPurchase({
      supplierId: supplier.id,
      itemId: bag.id,
      quantity: 500,
      unitPrice: 4,
      amountPaid: 0,
      date: today,
    });
    const customer = await customerService.createCustomer({
      name: 'Northwind',
      phone: '8888888888',
      address: 'Market St',
      creditLimit: 50000,
    });
    ids = {
      flour: flour.id,
      sugar: sugar.id,
      bag: bag.id,
      supplier: supplier.id,
      customer: customer.id,
    };

    const s = getDB().suppliers.find((x) => x.id === supplier.id)!;
    near(s.balanceDue, 28000 - 10000 + 0 + 2000); // flour 18000 due + sugar 0 + bags 2000
    near(getDB().ingredients.find((i) => i.id === flour.id)!.currentStock, 1000);
    checkBooks();
  });

  let batchId = '';
  let productId = '';
  it('makes a batch: materials go in, output and costs come out', async () => {
    const setup = await productionService.createSetup({
      name: 'Blend',
      productName: 'Blend 10kg',
      outputUnit: 'bags',
      unitSize: 10,
      baseUnit: 'kg',
      recipeItems: [
        { ingredientId: ids.flour, targetQuantity: 300 },
        { ingredientId: ids.sugar, targetQuantity: 100 },
      ],
    });
    productId = setup.productId;
    const run = await productionService.startBatchRun({
      setupId: setup.id,
      date: today,
      actualItems: [
        { ingredientId: ids.flour, actualQuantity: 300 },
        { ingredientId: ids.sugar, actualQuantity: 100 },
      ],
    });
    batchId = run.id;
    checkBooks();
    const done = await productionService.completeBatchRun(run.id, {
      unitsPacked: 40,
      unitSize: 10,
      extraCosts: [{ category: 'labour', amount: 800 }],
    });
    expect(done.status).toBe('confirmed');
    near(done.ingredientCost, 300 * 28 + 100 * 52);
    near(done.packagingCost, 40 * 4);
    near(done.directBatchCost, 13600 + 160);
    expect(getDB().products.find((p) => p.id === productId)!.currentStockUnits).toBe(40);
    near(getDB().ingredients.find((i) => i.id === ids.bag)!.currentStock, 460);
    checkBooks();
  });

  it('sells, takes payment, and profit matches the cost of what was sold', async () => {
    await productionService.updateBatch(batchId, {}); // a no-op edit must not change anything
    await inventoryService.updateProduct(productId, {
      name: 'Blend 10kg',
      sellingPricePerUnit: 500,
    });
    const inv = await salesService.createInvoice({
      customerId: ids.customer,
      productId,
      quantity: 10,
      unitPrice: 500,
      discount: 100,
      amountPaidNow: 2000,
      paymentMethod: 'upi',
      date: today,
    });
    near(inv.totalAmount, 4900);
    near(inv.balanceDue, 2900);
    // unit cost = (13760 + 800 labour) / 40 = 364
    near(inv.unitCostAtSale ?? 0, 364);
    await salesService.recordPayment({
      customerId: ids.customer,
      invoiceId: inv.id,
      amount: 1000,
      paymentMethod: 'cash',
      date: today,
    });
    near(getDB().customers.find((c) => c.id === ids.customer)!.outstandingBalance, 1900);
    checkBooks();

    await expenseService.createExpense({
      category: 'electricity',
      amount: 700,
      description: 'Power',
      date: today,
    });
    const m = await dashboardService.getMetrics('all_time');
    near(m.financial.salesRevenue, 4900);
    near(m.financial.costOfGoodsSold, 10 * 364);
    // the 800 labour belongs to the batch; only the 700 power bill is a running expense
    near(m.financial.operatingExpenses, 700);
    near(m.financial.estimatedOperatingProfit, 4900 - 3640 - 700);
    near(m.financial.productionCost, 13760 + 800);
    near(m.sales.outstandingDues, 1900);
  });

  it('refuses things that would break the books, and leaves everything untouched', async () => {
    const before = JSON.stringify(getDB());
    await expect(
      salesService.createInvoice({
        customerId: ids.customer,
        productId,
        quantity: 999,
        unitPrice: 1,
        amountPaidNow: 0,
        date: today,
      }),
    ).rejects.toThrow();
    await expect(
      inventoryService.recordUsage({ itemId: ids.flour, quantity: 99999, kind: 'usage' }),
    ).rejects.toThrow();
    await expect(productionService.updateBatch(batchId, { unitsPacked: 1 })).rejects.toThrow(); // 10 already sold
    await expect(productionService.deleteBatch(batchId)).rejects.toThrow(); // output was sold
    expect(JSON.stringify(getDB())).toBe(before);
  });

  it('cancelling an invoice puts stock and the customer balance back', async () => {
    const inv = getDB().invoices[0];
    await salesService.cancelInvoice(inv.id, 'test');
    expect(getDB().products.find((p) => p.id === productId)!.currentStockUnits).toBe(40);
    near(getDB().customers.find((c) => c.id === ids.customer)!.outstandingBalance, 0);
    checkBooks();
    const m = await dashboardService.getMetrics('all_time');
    near(m.financial.salesRevenue, 0);
    near(m.financial.costOfGoodsSold, 0);
  });

  it('deleting the batch returns the materials and its costs', async () => {
    await productionService.deleteBatch(batchId);
    near(getDB().ingredients.find((i) => i.id === ids.flour)!.currentStock, 1000);
    expect(getDB().expenses.filter((e) => e.batchId)).toHaveLength(0);
    checkBooks();
  });

  it('a backup restores the same books', async () => {
    const file = exportDatabase();
    clearDatabase();
    importDatabase(file);
    expect(getDB().customers).toHaveLength(1);
    checkBooks();
  });
});
