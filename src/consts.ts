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

export const NAV_LINKS = [
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "Blog", href: "/blog" },
] as const;

export const FOOTER_LINKS = {
  product: [
    { label: "Features", href: "/features" },
    { label: "Pricing", href: "/pricing" },
    { label: "Waitlist", href: "/waitlist" },
  ],
  company: [{ label: "Blog", href: "/blog" }],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookies", href: "/cookies" },
  ],
} as const;

export interface PricingTier {
  name: string;
  price: string;
  period: string;
  description: string;
  cta: string;
  featured: boolean;
  features: string[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    name: "Starter",
    price: "\u00a349",
    period: "/month",
    description: "For sole practitioners getting organised.",
    cta: "Get Early Access",
    featured: false,
    features: [
      "Up to 50 clients",
      "Compliance calendar",
      "Client portal",
      "Email support",
      "Xero integration",
      "Basic reporting",
    ],
  },
  {
    name: "Professional",
    price: "\u00a399",
    period: "/month",
    description: "For growing firms that need AI-powered automation.",
    cta: "Get Early Access",
    featured: true,
    features: [
      "Up to 250 clients",
      "Everything in Starter",
      "AI compliance agents",
      "Client lifecycle automation",
      "Sage & Xero integration",
      "Team collaboration",
      "Advanced reporting",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For multi-office firms with bespoke requirements.",
    cta: "Contact Us",
    featured: false,
    features: [
      "Unlimited clients",
      "Everything in Professional",
      "Custom AI agent workflows",
      "White-label client portal",
      "Dedicated account manager",
      "SLA & uptime guarantee",
      "API access",
      "On-premise option",
    ],
  },
] as const;
