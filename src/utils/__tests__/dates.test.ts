import { addDaysToKey, localDateKey, monthKey, todayKey } from '../dates';

describe('dates', () => {
  afterAll(() => {
    jest.useRealTimers();
  });

  it('uses the local day, so 1:30 am in India is still that day, not yesterday', () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-22T20:00:00Z')); // 01:30 on 23 Dec in India
    expect(todayKey()).toBe('2026-12-23');
    // Tests run in India time (jest.global-setup.js); there the old UTC-based date was a day behind.
    expect(new Date().toISOString().split('T')[0]).toBe('2026-12-22');
  });

  it('keeps month and day arithmetic on calendar days', () => {
    expect(localDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(monthKey(new Date(2026, 11, 31))).toBe('2026-12');
    expect(addDaysToKey('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDaysToKey('2026-03-01', -1)).toBe('2026-02-28');
  });
});
