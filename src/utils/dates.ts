/**
 * Dates are kept as plain local calendar days ("2026-12-23"), the day the person sees on their
 * clock. Using the UTC day (toISOString) puts anything done between midnight and the morning in
 * India, and in any region ahead of UTC, on the previous day.
 */
export const localDateKey = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const todayKey = (): string => localDateKey(new Date());

/** The current month as "2026-12". */
export const monthKey = (d: Date = new Date()): string => localDateKey(d).slice(0, 7);

/** The day `days` after the given day key. */
export const addDaysToKey = (key: string, days: number): string => {
  const [y, m, d] = key.split('-').map(Number);
  return localDateKey(new Date(y, m - 1, d + days));
};
