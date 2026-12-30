import { useEffect } from 'react';
import type { AnalyticsClient } from './types';

export function useScreenTracking(
  analytics: AnalyticsClient,
  screenName: string,
  enabled: boolean = true
): void {
  useEffect(() => {
    if (!enabled) return;
    analytics.trackEvent('screen_view', {
      screen_name: screenName,
      page_title: screenName.toUpperCase(),
      page_path: `/${screenName}`,
    });
  }, [analytics, screenName, enabled]);
}
