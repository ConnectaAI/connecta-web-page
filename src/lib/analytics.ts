// The public GA4 measurement ID is optional. Don't load third-party code
// or queue events in development and unconfigured deployments.
const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
const enabled = import.meta.env.PROD && /^G-[A-Z0-9]+$/.test(measurementId ?? '');

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

function gtag(..._args: unknown[]) {
  // gtag.js consumes the arguments object, not an array of parameters.
  (window.dataLayer ??= []).push(arguments);
}

export function initAnalytics() {
  if (!enabled) return;

  gtag('js', new Date());
  gtag('config', measurementId);
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.appendChild(script);
}

export function trackLead(demo: boolean) {
  if (!enabled) return;
  gtag('event', 'generate_lead', { form_type: demo ? 'demo' : 'contact' });
}
