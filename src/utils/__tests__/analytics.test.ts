import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { initializeGA, trackEvent } from '../analytics';

// 1. Mock Browser Environment in Node.js
const mockLocalStorage = {
  store: {} as Record<string, string>,
  getItem(key: string) {
    return this.store[key] || null;
  },
  setItem(key: string, value: string) {
    this.store[key] = value.toString();
  },
  clear() {
    this.store = {};
  },
};

const mockDocument = {
  elements: {} as Record<string, any>,
  head: {
    appendChild(element: any) {
      mockDocument.elements[element.id] = element;
    },
  },
  getElementById(id: string) {
    return this.elements[id] || null;
  },
  createElement(type: string) {
    return {
      type,
      id: '',
      async: false,
      src: '',
      remove() {
        delete mockDocument.elements[this.id];
      },
    };
  },
};

// Bind mocks to globals
globalThis.window = {
  dataLayer: [] as any[],
  gtag: undefined as any,
} as any;

globalThis.document = mockDocument as any;
globalThis.localStorage = mockLocalStorage as any;

describe('Google Analytics Utility Wrapper', () => {
  let originalFetch: any;

  beforeEach(() => {
    // Save original properties
    originalFetch = globalThis.fetch;

    // Reset DOM script tags and elements
    mockDocument.elements = {};

    // Reset window fields
    globalThis.window.dataLayer = [];
    globalThis.window.gtag = undefined;

    // Reset localStorage
    mockLocalStorage.clear();

    // Mock fetch
    globalThis.fetch = vi.fn().mockImplementation(() => Promise.resolve({ ok: true } as Response));
  });

  afterEach(() => {
    // Restore originals
    globalThis.fetch = originalFetch;
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('should NOT initialize GA if consent is not granted (undecided)', () => {
    mockLocalStorage.setItem('type-quest:v1', JSON.stringify({ schemaVersion: 1, analyticsConsent: 'undecided' }));
    
    initializeGA();
    
    const script = mockDocument.getElementById('google-tag-manager');
    expect(script).toBeNull();
  });

  it('should NOT initialize GA if consent is denied', () => {
    mockLocalStorage.setItem('type-quest:v1', JSON.stringify({ schemaVersion: 1, analyticsConsent: 'denied' }));
    
    initializeGA();
    
    const script = mockDocument.getElementById('google-tag-manager');
    expect(script).toBeNull();
  });

  it('should initialize GA and append gtag script tag to DOM if consent is granted', () => {
    mockLocalStorage.setItem('type-quest:v1', JSON.stringify({ schemaVersion: 1, analyticsConsent: 'granted' }));
    
    initializeGA();
    
    const script = mockDocument.getElementById('google-tag-manager') as any;
    expect(script).not.toBeNull();
    expect(script.src).toContain('https://www.googletagmanager.com/gtag/js?id=G-FEN7WMYT66');
    expect(globalThis.window.gtag).toBeDefined();
  });

  it('should NOT track events if consent is not granted', () => {
    mockLocalStorage.setItem('type-quest:v1', JSON.stringify({ schemaVersion: 1, analyticsConsent: 'denied' }));
    globalThis.window.gtag = vi.fn();

    trackEvent('test_event', { foo: 'bar' });

    expect(globalThis.window.gtag).not.toHaveBeenCalled();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('should track events via window.gtag and POST request when consent is granted', () => {
    vi.stubEnv('VITE_GA_API_KEY', 'test-api-secret');
    mockLocalStorage.setItem('type-quest:v1', JSON.stringify({ schemaVersion: 1, analyticsConsent: 'granted' }));
    
    // Setup mocked window.gtag
    const mockGtag = vi.fn();
    globalThis.window.gtag = mockGtag;

    trackEvent('test_event', { foo: 'bar' });

    expect(mockGtag).toHaveBeenCalledWith('event', 'test_event', { foo: 'bar' });
    expect(globalThis.fetch).toHaveBeenCalled();
    
    // Verify client ID persistence
    const savedClientId = mockLocalStorage.getItem('typequest_ga_client_id');
    expect(savedClientId).toBeDefined();
    expect(savedClientId?.length).toBeGreaterThan(0);
  });
});
