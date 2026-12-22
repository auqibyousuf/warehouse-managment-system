import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { exportDatabase, markBackupDone } from '../services/api/mockDatabase';
import { saveBackupFile } from '../utils/backupFile';
import { useAppStore } from '../stores/useAppStore';

/** Save a backup file and remember when, so Home can remind you when one is due. */
export const useBackup = () => {
  const queryClient = useQueryClient();
  const setBannerAlert = useAppStore((s) => s.setBannerAlert);

  return useCallback(async () => {
    try {
      await saveBackupFile(exportDatabase());
      markBackupDone();
      queryClient.invalidateQueries({ queryKey: ['factory', 'settings'] });
      setBannerAlert({
        title: 'Backup ready',
        message: 'Keep the file somewhere safe. You can restore it from Settings.',
        variant: 'success',
      });
    } catch (err: any) {
      setBannerAlert({ title: 'Backup failed', message: err.message, variant: 'danger' });
    }
  }, [queryClient, setBannerAlert]);
};
