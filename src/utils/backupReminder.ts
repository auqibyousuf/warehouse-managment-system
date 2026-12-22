/** How many whole days ago the last backup was, or null if there has never been one. */
export const daysSinceBackup = (
  lastBackupAt: string | undefined,
  now: Date = new Date(),
): number | null => {
  if (!lastBackupAt) return null;
  const then = Date.parse(lastBackupAt);
  if (Number.isNaN(then)) return null;
  return Math.max(0, Math.floor((now.getTime() - then) / 86400000));
};

export const BACKUP_EVERY_DAYS = 7;

/** A backup is due when there is data to lose and the last one is missing or a week old. */
export const backupDue = (
  hasData: boolean,
  lastBackupAt: string | undefined,
  now: Date = new Date(),
): boolean => {
  if (!hasData) return false;
  const days = daysSinceBackup(lastBackupAt, now);
  return days === null || days >= BACKUP_EVERY_DAYS;
};
