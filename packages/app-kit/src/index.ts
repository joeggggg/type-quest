// Core feature registry & safe storage
export type {
  FeatureKey,
  FeatureToggleConfig,
  FeatureRegistryConfig,
  AppKitConfig,
  ResolvedAppKit,
} from './core/types';
export {
  defineAppKit,
  useAppKit,
  useFeatureEnabled,
} from './core/registry';
export { AppKitProvider } from './core/context';
export type { AppKitProviderProps } from './core/context';
export {
  createSafeStorage,
  readRawStorage,
  writeRawStorage,
} from './core/storage';
export type { SafeStorageOptions, SafeStorageAdapter } from './core/storage';

// Re-export feature modules
export * from './features/theme';
export * from './features/audio';
export * from './features/avatar';
export * from './features/profiles';
export * from './features/i18n';
export * from './features/parental-gate';
export * from './features/analytics';
export * from './features/ui';
