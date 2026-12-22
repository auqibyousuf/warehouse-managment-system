/**
 * A stock alert level is optional. 0 means "no alert", so a new item with nothing in stock yet is
 * not shown as running low. Once a level is set, stock at or below it is low.
 */
export const isLowStock = (stock: number, alertLevel: number): boolean =>
  alertLevel > 0 && stock <= alertLevel;
