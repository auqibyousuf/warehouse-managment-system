import type { Expense, ProductionBatch, SaleInvoice } from '../../types';
import {
  batchTotalCost,
  costOfGoodsSold,
  isBatchCost,
  operatingExpenses,
  productUnitCost,
} from '../costing';

const batch = (over: Partial<ProductionBatch>): ProductionBatch =>
  ({
    id: 'b1',
    productId: 'p1',
    status: 'confirmed',
    unitsPacked: 100,
    directBatchCost: 1000,
    ...over,
  }) as ProductionBatch;
const expense = (over: Partial<Expense>): Expense =>
  ({ id: 'e1', amount: 100, ...over }) as Expense;
const invoice = (over: Partial<SaleInvoice>): SaleInvoice =>
  ({ id: 'i1', productId: 'p1', quantity: 10, ...over }) as SaleInvoice;

describe('costing', () => {
  it('adds attached expenses to the batch cost', () => {
    expect(batchTotalCost(batch({}), [expense({ batchId: 'b1', amount: 200 })])).toBe(1200);
    expect(batchTotalCost(batch({}), [expense({ amount: 200 })])).toBe(1000);
  });

  it('averages a product over all its finished batches, weighted by units', () => {
    const b = [
      batch({ id: 'b1', unitsPacked: 100, directBatchCost: 1000 }),
      batch({ id: 'b2', unitsPacked: 300, directBatchCost: 4200 }),
      batch({ id: 'b3', status: 'reversed', unitsPacked: 999, directBatchCost: 1 }),
      batch({ id: 'b4', productId: 'p2', unitsPacked: 10, directBatchCost: 10 }),
    ];
    expect(productUnitCost('p1', b, [])).toBe(13);
    expect(productUnitCost('none', b, [])).toBe(0);
  });

  it('uses the cost locked in at sale, else the current average', () => {
    const b = [batch({})];
    expect(costOfGoodsSold([invoice({ unitCostAtSale: 8 })], b, [])).toBe(80);
    expect(costOfGoodsSold([invoice({})], b, [])).toBe(100);
  });

  it('never counts an expense twice', () => {
    const b = [batch({}), batch({ id: 'b2', status: 'in_progress' })];
    const attached = expense({ id: 'e1', batchId: 'b1', amount: 300 });
    const toRunning = expense({ id: 'e2', batchId: 'b2', amount: 50 });
    const general = expense({ id: 'e3', amount: 70 });
    expect(isBatchCost(attached, b)).toBe(true);
    expect(isBatchCost(toRunning, b)).toBe(false);
    expect(operatingExpenses([attached, toRunning, general], b)).toBe(120);
  });
});
