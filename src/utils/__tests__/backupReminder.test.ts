import { backupDue, daysSinceBackup } from '../backupReminder';

const now = new Date('2026-12-22T10:00:00Z');

describe('backup reminder', () => {
  it('counts whole days since the last backup', () => {
    expect(daysSinceBackup('2026-12-15T09:00:00Z', now)).toBe(7);
    expect(daysSinceBackup('2026-12-22T09:00:00Z', now)).toBe(0);
    expect(daysSinceBackup(undefined, now)).toBeNull();
    expect(daysSinceBackup('not a date', now)).toBeNull();
  });

  it('asks for a backup only when there is data and the last one is old or missing', () => {
    expect(backupDue(false, undefined, now)).toBe(false);
    expect(backupDue(true, undefined, now)).toBe(true);
    expect(backupDue(true, '2026-12-20T00:00:00Z', now)).toBe(false);
    expect(backupDue(true, '2026-12-10T00:00:00Z', now)).toBe(true);
  });
});
