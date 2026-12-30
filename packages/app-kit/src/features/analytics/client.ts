import type { AnalyticsClient, AnalyticsConfig } from './types';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function createAnalytics(config: AnalyticsConfig): AnalyticsClient {
  const {
    measurementId,
    apiSecret = '',
    clientIdStorageKey = 'appkit_ga_client_id',
    getConsent,
    enabled = true,
  } = config;

  function initialize(): void {
    if (!enabled || typeof window === 'undefined' || typeof document === 'undefined') return;
    if (getConsent() !== 'granted') return;
    if (document.getElementById('google-tag-manager')) return;

    const script = document.createElement('script');
    script.id = 'google-tag-manager';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };

    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      send_page_view: false,
      cookie_flags: 'SameSite=None;Secure',
    });
  }

  function trackEvent(name: string, params: Record<string, unknown> = {}): void {
    if (!enabled || typeof window === 'undefined') return;
    if (getConsent() !== 'granted') return;

    if (window.gtag) {
      window.gtag('event', name, params);
    }

    const resolvedSecret = typeof apiSecret === 'function' ? apiSecret() : apiSecret;
    if (resolvedSecret && typeof fetch === 'function') {
      let clientId =
        typeof localStorage !== 'undefined' ? localStorage.getItem(clientIdStorageKey) : null;
      if (!clientId) {
        clientId =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : Math.random().toString(36).slice(2, 11);
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(clientIdStorageKey, clientId);
        }
      }

      const payload = {
        client_id: clientId,
        events: [{ name, params }],
      };

      fetch(
        `https://www.google-analytics.com/mp/collect?measurement_id=${measurementId}&api_secret=${resolvedSecret}`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      ).catch((err) => {
        console.warn('[app-kit/analytics] GA4 Measurement Protocol delivery failed', err);
      });
    }
  }

  return {
    initialize,
    trackEvent,
  };
}
