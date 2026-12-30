export interface SafeStorageOptions<T> {
  key: string;
  schemaVersion?: number;
  fallback: T;
  migrate?: (raw: Record<string, unknown>) => T | null;
}

export interface SafeStorageAdapter<T> {
  load: () => T;
  save: (value: T) => void;
  clear: () => void;
  isAvailable: () => boolean;
}

/**
 * Safe localStorage wrapper with schema validation and graceful in-memory fallback.
 * Prevents crashes in private browsing, quota-full, or SSR/Node test environments.
 */
export function createSafeStorage<T extends Record<string, unknown>>(
  options: SafeStorageOptions<T>
): SafeStorageAdapter<T> {
  const { key, schemaVersion = 1, fallback, migrate } = options;
  let storageAvailable = true;
  let memoryCache: T = fallback;

  return {
    load(): T {
      if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
        return memoryCache;
      }
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;

        const parsed = JSON.parse(raw) as Record<string, unknown>;
        if (!parsed || typeof parsed !== 'object') return fallback;

        if (parsed.schemaVersion === schemaVersion) {
          const merged = { ...fallback, ...parsed } as T;
          memoryCache = merged;
          return merged;
        }

        if (migrate) {
          const migrated = migrate(parsed);
          if (migrated) {
            memoryCache = migrated;
            return migrated;
          }
        }
      } catch (err) {
        console.warn(`[app-kit] Storage "${key}" corrupt or unavailable. Using fallback.`, err);
        storageAvailable = false;
      }
      return fallback;
    },

    save(value: T): void {
      memoryCache = value;
      if (!storageAvailable || typeof window === 'undefined' || typeof localStorage === 'undefined') {
        return;
      }
      try {
        const payload = {
          schemaVersion,
          ...value,
        };
        localStorage.setItem(key, JSON.stringify(payload));
      } catch (err) {
        console.error(`[app-kit] Failed writing storage "${key}". Falling back to memory.`, err);
        storageAvailable = false;
      }
    },

    clear(): void {
      memoryCache = fallback;
      if (!storageAvailable || typeof window === 'undefined' || typeof localStorage === 'undefined') {
        return;
      }
      try {
        localStorage.removeItem(key);
      } catch (err) {
        console.error(`[app-kit] Failed clearing storage "${key}".`, err);
      }
    },

    isAvailable(): boolean {
      return storageAvailable;
    },
  };
}

export function readRawStorage(key: string): string | null {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeRawStorage(key: string, value: string): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage write failure gracefully
  }
}
