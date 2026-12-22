import { calculateProfit } from '../profitCalculator';

const base = {
  materials: [
    { name: 'A', quantity: 100, unit: 'kg', rate: 10 },
    { name: 'B', quantity: 50, unit: 'kg', rate: 20 },
  ],
  packagingPerUnit: 5,
  otherCosts: [{ label: 'Labour', amount: 300 }],
  units: 100,
  packSize: 2,
  price: 40,
  targetProfitPct: 25,
};

describe('profit calculator', () => {
  it('adds materials, packaging and other costs', () => {
    const r = calculateProfit(base);
    expect(r.breakdown.materialsCost).toBe(2000);
    expect(r.breakdown.packagingCost).toBe(500);
    expect(r.breakdown.totalCost).toBe(2800);
    expect(r.breakdown.costPerUnit).toBe(28);
  });

  it('gives profit and margin at the entered price', () => {
    const r = calculateProfit(base);
    expect(r.breakdown.sales?.salesValue).toBe(4000);
    expect(r.breakdown.sales?.gain).toBe(1200);
    expect(r.breakdown.sales?.marginPct).toBe(30);
  });

  it('finds the break-even price and the price for a wanted profit', () => {
    const r = calculateProfit(base);
    expect(r.breakEvenPrice).toBe(28);
    expect(r.suggestedPrice).toBeCloseTo(37.33, 2);
    expect(r.profitPerUnitAtSuggested).toBeCloseTo(9.33, 2);
  });

  it('is safe with no output', () => {
    const r = calculateProfit({ ...base, units: 0 });
    expect(r.suggestedPrice).toBe(0);
    expect(r.breakdown.sales).toBeNull();
  });
});
