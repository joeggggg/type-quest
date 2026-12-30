export type FeatureKey =
  | 'theme'
  | 'darkMode'
  | 'audio'
  | 'avatar'
  | 'profiles'
  | 'i18n'
  | 'parentalGate'
  | 'analytics';

export interface FeatureToggleConfig {
  enabled: boolean;
}

export interface FeatureRegistryConfig {
  theme: FeatureToggleConfig;
  darkMode: FeatureToggleConfig;
  audio: FeatureToggleConfig;
  avatar: FeatureToggleConfig;
  profiles: FeatureToggleConfig;
  i18n: FeatureToggleConfig;
  parentalGate: FeatureToggleConfig;
  analytics: FeatureToggleConfig;
}

export interface AppKitConfig {
  /** Unique identifier used to namespace localStorage keys (e.g. "type-quest") */
  appId: string;
  /** Human-readable product name used in privacy/storage notices */
  appName: string;
  /** Enable or disable individual features across the product */
  features?: Partial<Record<FeatureKey, boolean | FeatureToggleConfig>>;
}

export interface ResolvedAppKit {
  appId: string;
  appName: string;
  features: FeatureRegistryConfig;
  isEnabled: (feature: FeatureKey) => boolean;
  storageKey: (suffix: string) => string;
}
