// In-memory stand-in for expo-sqlite/kv-store so service tests never touch native storage.
jest.mock('expo-sqlite/kv-store', () => {
  const data = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItemSync: (k: string) => data.get(k) ?? null,
      setItemSync: (k: string, v: string) => void data.set(k, v),
      removeItemSync: (k: string) => data.delete(k),
    },
  };
});

// Service tests run against a sample business; the app itself starts empty.
import { setSeedForTests, resetDB } from './src/services/api/mockDatabase';
import { sampleDatabase } from './src/services/api/__fixtures__/sampleDatabase';

setSeedForTests(sampleDatabase);
resetDB();
