import { batchBreakdown, BatchBreakdown, BreakdownLine } from './batchEstimates';

export interface ProfitCalcInput {
  materials: BreakdownLine[];
  /** Packaging cost for one pack. */
  packagingPerUnit: number;
  otherCosts: { label: string; amount: number }[];
  /** Packs made in the whole batch. */
  units: number;
  packSize: number;
  /** Selling price of one pack. */
  price: number;
  /** The profit the person wants, as a share of the selling price (0 to 99). */
  targetProfitPct: number;
}

export interface ProfitCalcResult {
  breakdown: BatchBreakdown;
  /** Selling price at which the batch makes no profit and no loss. */
  breakEvenPrice: number;
  /** Selling price that gives the wanted profit percentage. */
  suggestedPrice: number;
  /** Profit on one pack at the suggested price. */
  profitPerUnitAtSuggested: number;
}

/** Everything the profit calculator shows, from the same rules the batch screens use. */
export const calculateProfit = (input: ProfitCalcInput): ProfitCalcResult => {
  const units = input.units > 0 ? input.units : 0;
  const breakdown = batchBreakdown({
    lines: input.materials,
    packagingCost: input.packagingPerUnit * units,
    otherCosts: input.otherCosts,
    units,
    packSize: input.packSize,
    price: input.price,
  });
  const target = Math.min(Math.max(input.targetProfitPct, 0), 99);
  const suggestedPrice = units > 0 ? breakdown.costPerUnit / (1 - target / 100) : 0;
  return {
    breakdown,
    breakEvenPrice: breakdown.costPerUnit,
    suggestedPrice,
    profitPerUnitAtSuggested: suggestedPrice - breakdown.costPerUnit,
  };
};
