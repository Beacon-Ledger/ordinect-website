# Ordinect Marketing Website — Build Plan

**Status:** Approved by Board (27 June 2026)
**Owner:** CTO (scaffold + build), CMO (copy + Brevo integration), COO (legal pages)
**Domain:** ordinect.com (TBC — confirm ownership)
**Deploy:** Vercel

---

## Architecture Decision

Self-contained sibling project at `website/` with its own `package.json`, isolated from
the SPA build. Not a formal monorepo. Design system tokens copied verbatim from
`src/app/globals.css`. Fonts loaded via `@fontsource` (DM Sans + JetBrains Mono) —
the app's system font stack is untouched.

**Framework:** Astro (static-first, React islands for interactive forms)
**Why Astro:** SEO-critical marketing site needs SSG. React islands give interactivity
only where needed (waitlist form). No full SPA bundle shipped to visitors.

---

## File Structure

```
website/
├── package.json              # astro, @astrojs/react, @astrojs/mdx, @astrojs/sitemap,
│                             # @tailwindcss/vite, tailwindcss v4, react, zod,
│                             # react-hook-form, @hookform/resolvers, lucide-react,
│                             # @fontsource-variable/{dm-sans,jetbrains-mono}
├── astro.config.mjs          # site: 'https://ordinect.com'; integrations: react, mdx,
│                             # sitemap; vite.plugins: tailwindcss()
├── tsconfig.json             # extends astro/tsconfigs/strict; @/* -> ./src/*
├── public/
│   ├── robots.txt            # Allow all; Sitemap: https://ordinect.com/sitemap-index.xml
│   └── og-default.png        # placeholder OG image
└── src/
    ├── styles/global.css     # @import "tailwindcss"; :root tokens (copied from app
    │                         # globals.css); @theme inline mapping; @fontsource imports;
    │                         # --font-sans: DM Sans, --font-mono: JetBrains Mono
    ├── consts.ts             # site name, nav links, footer links, pricing tiers
    ├── layouts/
    │   ├── BaseLayout.astro      # <html>, <head> with SEO/OG, fonts, analytics,
    │   │                         # Header + Footer + <slot/>
    │   └── BlogPostLayout.astro  # article wrapper + WaitlistCTA at end
    ├── components/
    │   ├── Seo.astro            # title, description, canonical, OG/Twitter tags (props)
    │   ├── Header.astro         # logo + nav + "Get Early Access" accent button
    │   ├── Footer.astro         # sitemap links, social placeholders,
    │   │                        # "Powered by Beacon & Ledger"
    │   ├── Button.astro         # token-styled primary/ghost/secondary variants
    │   ├── Section.astro        # consistent vertical rhythm wrapper
    │   ├── FeatureBlock.astro   # icon (Lucide) + headline + description
    │   ├── PricingTable.astro   # tier grid + comparison
    │   ├── WaitlistCTA.astro    # section wrapping the form island
    │   └── WaitlistForm.tsx     # React island (client:load) — Zod + react-hook-form
    │                            # submits to Brevo API
    ├── content/
    │   ├── config.ts            # collections: blog, compare, resources (Zod schemas)
    │   ├── blog/                # 3 example MDX posts
    │   ├── compare/karbon.mdx   # first competitor comparison (start with one)
    │   └── resources/aml-health-check.mdx  # one example lead magnet
    └── pages/
        ├── index.astro                 # /
        ├── accounting.astro            # /accounting
        ├── advisory.astro              # /advisory
        ├── features.astro              # /features
        ├── pricing.astro               # /pricing
        ├── about.astro                 # /about
        ├── waitlist.astro              # /waitlist  (primary conversion page)
        ├── resources.astro             # /resources (lead-magnet listing + gate)
        ├── privacy.astro               # /privacy
        ├── terms.astro                 # /terms
        ├── 404.astro                   # custom 404
        ├── blog/index.astro            # /blog
        ├── blog/[...slug].astro        # /blog/:slug  (renders blog collection)
        └── compare/[...competitor].astro  # /compare/:competitor
```

---

## Design System

Tokens copied verbatim from `src/app/globals.css`:

- `--bg: #F7F7F6` (page background)
- `--accent: #1A3CFF` (primary CTA, the "o" in "ordinect")
- `--accent-hover: #1530CC`
- `--text: #1A1A18`
- `--text-sec: #6B6B65`
- `--border: #E4E4E0`
- Status colours: success, warning, danger, info, gold
- Full token list in `docs/design-system.md`

**Fonts:**
- UI: DM Sans Variable (`@fontsource-variable/dm-sans`)
- Code/data: JetBrains Mono Variable (`@fontsource-variable/jetbrains-mono`)
- Loaded via @fontsource (self-hosted, no Google Fonts GDPR issues)

**Icons:** Lucide React (consistent with app)

---

## Integrations

### Waitlist / Email Collection — Brevo

- `WaitlistForm.tsx` submits to Brevo API (contacts endpoint)
- Brevo handles: double opt-in confirmation, welcome email, list segmentation
- Waitlist subscribers go to a dedicated Brevo list (separate from B&L newsletter)
- Resource downloads email-gated via Brevo (enter email → added to list → download link)

### Analytics

- New GA4 property for ordinect.com (separate from B&L's G-MKD80GW8T9)
- Tracking snippet in `BaseLayout.astro`
- Key events: waitlist_signup, resource_download, pricing_view

### Deployment

- Vercel (Astro native adapter)
- Auto-deploy from GitHub on push to main
- Domain: ordinect.com (confirm ownership + DNS setup)

---

## Shipping Phases

### Phase 1 — MVP (Week 1)
Ship the minimum viable marketing site.

| Page | Priority |
|---|---|
| `/` (home) | P0 |
| `/features` | P0 |
| `/pricing` | P0 |
| `/waitlist` | P0 |
| `/privacy` | P0 |
| `/terms` | P0 |
| `/404` | P0 |

Deliverables:
- [ ] Astro project scaffolded with design tokens
- [ ] BaseLayout with SEO component + analytics
- [ ] Header + Footer components
- [ ] WaitlistForm.tsx with Brevo integration
- [ ] Home page with hero, features overview, social proof placeholder, CTA
- [ ] Features page with detailed feature blocks
- [ ] Pricing page with tier comparison
- [ ] Privacy + Terms pages
- [ ] Custom 404
- [ ] Deployed to Vercel

### Phase 2 — Content (Weeks 2-3)
Add content marketing infrastructure and first posts.

| Page | Priority |
|---|---|
| `/about` | P1 |
| `/accounting` | P1 |
| `/advisory` | P1 |
| `/blog` + 2 posts | P1 |
| `/compare/karbon` | P1 |
| `/resources` + 1 lead magnet | P1 |

Deliverables:
- [ ] MDX content collections configured
- [ ] Blog listing + post template
- [ ] First competitor comparison (Karbon)
- [ ] Resource gating via Brevo
- [ ] Service pages (accounting, advisory)
- [ ] About page

### Phase 3 — Growth (Ongoing)
Iterate based on traffic and conversion data.

- [ ] Dynamic OG images per page type
- [ ] Additional compare pages (Pixie, Senta, TaxCalc)
- [ ] More blog posts (SEO-targeted)
- [ ] More lead magnets
- [ ] A/B test waitlist CTA copy
- [ ] Testimonials / case studies (when we have clients)

---

## Open Questions for Board

1. **Do we own ordinect.com?** Need to confirm domain registration and DNS control.
2. **Brevo API key** — do we have an active Brevo account? Need API key for waitlist integration.
3. **GA4 property** — shall CTO create a new GA4 property for ordinect.com, or does one exist?

---

## Delegation

| Task | Owner | Notes |
|---|---|---|
| Scaffold Astro project + design tokens + layouts + components | CTO | Phase 1 MVP |
| Waitlist copy, feature descriptions, pricing copy | CMO | Feed to CTO for page builds |
| Brevo waitlist integration (API wiring) | CTO | CMO provides list/segment config |
| Privacy policy + Terms of service drafts | COO | UK GDPR compliant |
| Visual QA + design consistency review | UX Designer | After Phase 1 build |
| GA4 property setup | CTO | New property, not B&L's |
| Domain + Vercel deployment | CTO | Pending board confirmation on domain |
