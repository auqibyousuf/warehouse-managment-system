import { isLowStock } from '../stockLevels';

describe('stock alert level', () => {
  it('is off at 0, so nothing is flagged until a level is set', () => {
    expect(isLowStock(0, 0)).toBe(false);
    expect(isLowStock(500, 0)).toBe(false);
  });

  it('flags stock at or below the level', () => {
    expect(isLowStock(50, 100)).toBe(true);
    expect(isLowStock(100, 100)).toBe(true);
    expect(isLowStock(101, 100)).toBe(false);
  });
});
