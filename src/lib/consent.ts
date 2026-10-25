export type ConsentState = {
  v: 1;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  ts: string;
};

const COOKIE_NAME = "ordinect_consent";
const EVENT_NAME = "ordinect:consent-change";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

function parse(raw: string): ConsentState | null {
  try {
    const value = JSON.parse(raw);
    if (value?.v !== 1) return null;
    return {
      v: 1,
      necessary: true,
      analytics: value.analytics === true,
      marketing: value.marketing === true,
      ts: typeof value.ts === "string" ? value.ts : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function getConsent(): ConsentState | null {
  if (typeof document === "undefined") return null;
  const entry = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${COOKIE_NAME}=`));
  if (!entry) return null;
  return parse(decodeURIComponent(entry.slice(COOKIE_NAME.length + 1)));
}

export function setConsent(partial: Partial<ConsentState>): void {
  const current = getConsent();
  const next: ConsentState = {
    v: 1,
    necessary: true,
    analytics: partial.analytics ?? current?.analytics ?? false,
    marketing: partial.marketing ?? current?.marketing ?? false,
    ts: new Date().toISOString(),
  };
  const secure = import.meta.env.PROD ? "; Secure" : "";
  document.cookie =
    `${COOKIE_NAME}=${encodeURIComponent(JSON.stringify(next))}` +
    `; Path=/; Max-Age=${MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
}

export function onConsentChange(
  fn: (state: ConsentState) => void,
): () => void {
  const handler = (event: Event) => fn((event as CustomEvent<ConsentState>).detail);
  window.addEventListener(EVENT_NAME, handler);
  return () => window.removeEventListener(EVENT_NAME, handler);
}

// True when a category that was on has been switched off.
export function isRevoke(
  before: ConsentState | null,
  after: ConsentState,
): boolean {
  return (
    (before?.analytics === true && !after.analytics) ||
    (before?.marketing === true && !after.marketing)
  );
}
