declare global {
  interface Window {
    dataLayer: any[];
    gtag?: (...args: any[]) => void;
  }
}

const MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-FEN7WMYT66';
const API_KEY = import.meta.env.VITE_GA_API_KEY || '';

function getAnalyticsConsent(): 'granted' | 'denied' | 'undecided' {
  if (typeof window === 'undefined') return 'undecided';
  try {
    const raw = localStorage.getItem('type-quest:v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.analyticsConsent) {
        return parsed.analyticsConsent;
      }
    }
  } catch (e) {
    // fall through
  }
  return 'undecided';
}

/**
 * Dynamically injects the GTag scripts into the document head if parental consent is granted.
 */
export function initializeGA() {
  if (typeof window === 'undefined') return;

  const consent = getAnalyticsConsent();
  if (consent !== 'granted') {
    return;
  }

  // Check if GTag is already loaded
  if (document.getElementById('google-tag-manager')) {
    return;
  }

  // Create main GTag script element
  const script = document.createElement('script');
  script.id = 'google-tag-manager';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.appendChild(script);

  // Initialize window dataLayer & gtag function
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };

  // Run initial GTag configuration
  window.gtag('js', new Date());
  window.gtag('config', MEASUREMENT_ID, {
    send_page_view: false, // Prevent automatic page_view to allow manual screen tracking
    cookie_flags: 'SameSite=None;Secure',
  });
}

/**
 * Sends a custom analytics event to Google Analytics via standard client-side gtag
 * and server-equivalent GA4 Measurement Protocol post.
 * 
 * @param name The name of the event (e.g. 'screen_view', 'profile_create')
 * @param params Additional metadata properties (names, values)
 */
export function trackEvent(name: string, params: Record<string, any> = {}) {
  if (typeof window === 'undefined') return;

  const consent = getAnalyticsConsent();
  if (consent !== 'granted') {
    return;
  }

  // 1. Log event via GTag client API
  if (window.gtag) {
    window.gtag('event', name, params);
  }

  // 2. Log event via GA4 Measurement Protocol (HTTP Post API)
  if (API_KEY) {
    let clientId = localStorage.getItem('typequest_ga_client_id');
    if (!clientId) {
      clientId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substr(2, 9);
      localStorage.setItem('typequest_ga_client_id', clientId);
    }

    const payload = {
      client_id: clientId,
      events: [
        {
          name: name,
          params: params,
        },
      ],
    };

    fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${MEASUREMENT_ID}&api_secret=${API_KEY}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }).catch((err) => {
      // Fail silently to respect kids experience and safety
      console.warn('GA4 Measurement Protocol delivery failed', err);
    });
  }
}
