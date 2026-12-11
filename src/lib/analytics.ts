// Sends an event to Google Analytics, but only if the visitor has granted
// analytics consent. `window.gtag` is defined by src/components/Analytics.astro
// only after that consent, so with no consent this does nothing at all.
//
// Never pass personal data (names, emails, firm names) as event parameters.
export function trackEvent(name: string, params: Record<string, string> = {}): void {
  if (typeof window === "undefined") return;
  const gtag = (window as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag === "function") gtag("event", name, params);
}
