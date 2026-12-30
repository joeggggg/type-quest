import { appAnalytics } from '../config/appKit';

export function initializeGA(): void {
  appAnalytics.initialize();
}

export function trackEvent(name: string, params: Record<string, unknown> = {}): void {
  appAnalytics.trackEvent(name, params);
}
