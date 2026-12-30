import { createContext, useContext } from 'react';
import type { AppKitConfig, FeatureKey, FeatureRegistryConfig, ResolvedAppKit } from './types';

const ALL_FEATURE_KEYS: FeatureKey[] = [
  'theme',
  'darkMode',
  'audio',
  'avatar',
  'profiles',
  'i18n',
  'parentalGate',
  'analytics',
];

function resolveFeatures(
  input?: Partial<Record<FeatureKey, boolean | { enabled: boolean }>>
): FeatureRegistryConfig {
  const result = {} as FeatureRegistryConfig;
  for (const key of ALL_FEATURE_KEYS) {
    const raw = input?.[key];
    if (typeof raw === 'boolean') {
      result[key] = { enabled: raw };
    } else if (raw && typeof raw === 'object') {
      result[key] = { enabled: raw.enabled };
    } else {
      result[key] = { enabled: true };
    }
  }
  return result;
}

export function defineAppKit(config: AppKitConfig): ResolvedAppKit {
  const features = resolveFeatures(config.features);
  return {
    appId: config.appId,
    appName: config.appName,
    features,
    isEnabled(feature: FeatureKey) {
      return features[feature].enabled;
    },
    storageKey(suffix: string) {
      return `${config.appId}:${suffix}`;
    },
  };
}

const DEFAULT_APP_KIT = defineAppKit({
  appId: 'app',
  appName: 'App',
});

export const AppKitContext = createContext<ResolvedAppKit>(DEFAULT_APP_KIT);

export function useAppKit(): ResolvedAppKit {
  return useContext(AppKitContext);
}

export function useFeatureEnabled(feature: FeatureKey): boolean {
  const kit = useContext(AppKitContext);
  return kit.isEnabled(feature);
}
