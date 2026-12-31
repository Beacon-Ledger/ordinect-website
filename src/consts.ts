export const SITE = {
  name: "ordinect",
  title: "ordinect — AI-native practice management for UK accounting firms",
  description:
    "Compliance automation, client lifecycle management, and AI agents — built for UK accountants. Get early access.",
  url: "https://ordinect.com",
  ogImage: "/og-default.png",
  /**
   * Token from Search Console's "HTML tag" verification method — the value of
   * the content attribute only, not the whole tag. Leave empty and no meta is
   * emitted; Google keeps the property verified once it has been checked, so
   * this stays set afterwards.
   */
  googleSiteVerification: "",
} as const;

/**
 * Google Calendar booking page for the /fab demo and practice health check
 * (one 50-minute call). Owner supplied, 11 December 2026.
 */
export const FAB_BOOKING_URL = "https://calendar.app.google/NoxrekisSbRh3ZRt7";

export const NAV_LINKS = [
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "Blog", href: "/blog" },
] as const;

export const FOOTER_LINKS = {
  product: [
    { label: "Features", href: "/features" },
    { label: "Pricing", href: "/pricing" },
    { label: "Compare", href: "/compare" },
    { label: "Waitlist", href: "/waitlist" },
  ],
  company: [
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blog" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookies", href: "/cookies" },
  ],
} as const;

/**
 * The band schedule: the single source of every price on the site. Read by
 * PricingCalculator.tsx — and, since #78, by nothing else: StructuredData.astro
 * no longer publishes a rate per band.
 * Rates are from docs/founding-discount-and-growth-incentives.md section 1
 * (confirmed 11 November 2026, #53). All money is whole pence.
 *
 * Marginal, like income tax: each client is charged at its own band's rate.
 * Band names are labels for size only and never imply a feature difference.
 *
 * kind "flat": the band costs `pence` in total once the firm reaches it.
 * kind "per-client": every client in the band costs `pence`.
 * `to: null` is open-ended.
 */
export interface PricingBand {
  name: string;
  from: number;
  to: number | null;
  kind: "flat" | "per-client";
  pence: number;
}

export const PRICING_BANDS: readonly PricingBand[] = [
  { name: "Free", from: 1, to: 5, kind: "flat", pence: 0 },
  { name: "Starter", from: 6, to: 25, kind: "flat", pence: 2900 },
  { name: "Growth", from: 26, to: 100, kind: "per-client", pence: 65 },
  { name: "Practice", from: 101, to: 250, kind: "per-client", pence: 30 },
  { name: "Firm", from: 251, to: 500, kind: "per-client", pence: 22 },
  { name: "Scale", from: 501, to: 1000, kind: "per-client", pence: 15 },
  { name: "Enterprise", from: 1001, to: null, kind: "per-client", pence: 10 },
];
