export type AnalyticsConsent = 'granted' | 'denied' | 'undecided';

export interface AnalyticsConfig {
  measurementId: string;
  apiSecret?: string | (() => string);
  clientIdStorageKey?: string;
  getConsent: () => AnalyticsConsent;
  enabled?: boolean;
}

export interface AnalyticsClient {
  initialize: () => void;
  trackEvent: (name: string, params?: Record<string, unknown>) => void;
}
