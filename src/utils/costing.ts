import type { Expense, ProductionBatch, SaleInvoice } from '../types';

/**
 * One set of rules for what things cost, used by batches, invoices, the dashboard and the
 * calculator so a number never differs between screens.
 *
 * - A batch's cost is its materials and packaging plus every expense attached to it.
 * - A product's unit cost is the weighted average over all its finished (confirmed) batches.
 * - Cost of goods sold is units sold times the unit cost, locked in when the invoice is made.
 * - Expenses attached to a finished batch are part of that batch's cost; every other expense is an
 *   operating expense. Nothing is counted twice.
 */

/** Expenses that belong to a finished batch (and so count as batch cost). */
export const isBatchCost = (expense: Expense, batches: ProductionBatch[]): boolean =>
  !!expense.batchId && batches.some((b) => b.id === expense.batchId && b.status === 'confirmed');

export const attachedCost = (batchId: string, expenses: Expense[]): number =>
  expenses.filter((e) => e.batchId === batchId).reduce((sum, e) => sum + e.amount, 0);

export const batchTotalCost = (batch: ProductionBatch, expenses: Expense[]): number =>
  batch.directBatchCost + attachedCost(batch.id, expenses);

/** Weighted average cost of one unit of a product; 0 when it has no finished batch yet. */
export const productUnitCost = (
  productId: string,
  batches: ProductionBatch[],
  expenses: Expense[],
): number => {
  const done = batches.filter(
    (b) => b.productId === productId && b.status === 'confirmed' && b.unitsPacked > 0,
  );
  const units = done.reduce((sum, b) => sum + b.unitsPacked, 0);
  if (units === 0) return 0;
  const cost = done.reduce((sum, b) => sum + batchTotalCost(b, expenses), 0);
  return cost / units;
};

/** Cost of goods sold for a set of invoices. */
export const costOfGoodsSold = (
  invoices: SaleInvoice[],
  batches: ProductionBatch[],
  expenses: Expense[],
): number =>
  invoices.reduce((sum, inv) => {
    const qty = inv.quantity || inv.bagQuantity || 0;
    const unitCost = inv.unitCostAtSale ?? productUnitCost(inv.productId, batches, expenses);
    return sum + qty * unitCost;
  }, 0);

/** Expenses that are not part of any finished batch's cost. */
export const operatingExpenses = (expenses: Expense[], batches: ProductionBatch[]): number =>
  expenses.filter((e) => !isBatchCost(e, batches)).reduce((sum, e) => sum + e.amount, 0);

/** Total cost of the batches in a set (materials, packaging and attached expenses). */
export const productionCost = (batches: ProductionBatch[], expenses: Expense[]): number =>
  batches.reduce((sum, b) => sum + batchTotalCost(b, expenses), 0);
