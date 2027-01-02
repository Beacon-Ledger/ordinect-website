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
    ├── consts.ts             # site name, nav links, footer links, PRICING_BANDS
    │                         # (the single band schedule — see Pricing Model below)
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
    │   ├── FeatureBlock.astro   # icon (Lucide) + headline + description,
    │   │                        # plus an optional `status` prop (see
    │   │                        # Capability status below)
    │   ├── StatusBadge.astro    # inline "Coming soon" pill for a single
    │   │                        # capability — not ComingSoon.astro, which is
    │   │                        # a whole-page placeholder
    │   ├── PricingCalculator.tsx   # React island: client-count slider, marginal
    │   │                            # bands, monthly total in whole pounds.
    │   │                            # PricingBandTable.astro was deleted 12 Nov
    │   │                            # 2026 (#78) — do not reinstate it without
    │   │                            # a new owner decision
    │   ├── WaitlistCTA.astro    # section wrapping the form island
    │   └── WaitlistForm.tsx     # React island (client:load) — Zod + react-hook-form
    │                            # submits to Brevo API
    ├── content/
    │   ├── config.ts            # collections: blog (Zod schemas)
    │   ├── blog/                # 3 example MDX posts
    │   └── resources/aml-health-check.mdx  # one example lead magnet
    └── pages/
        ├── index.astro                 # /
        ├── features.astro              # /features
        ├── pricing.astro               # /pricing
        ├── why-per-client.astro        # /why-per-client  (the pricing story)
        ├── about.astro                 # /about
        ├── waitlist.astro              # /waitlist  (primary conversion page)
        ├── waitlist/confirmed.astro    # /waitlist/confirmed  (noindex)
        ├── resources.astro             # /resources (lead-magnet listing + gate)
        ├── contact.astro               # /contact
        ├── privacy.astro               # /privacy
        ├── terms.astro                 # /terms
        ├── cookies.astro               # /cookies  (consent preferences)
        ├── dpa.astro                   # /dpa  (data processing addendum)
        ├── accessibility.astro         # /accessibility  (WCAG 2.2 AA statement)
        ├── security.astro              # /security  (responsible disclosure)
        ├── changelog.astro             # /changelog (deferred; see Phase 3)
        ├── 404.astro                   # custom 404
        ├── blog/index.astro            # /blog
        ├── blog/[...slug].astro        # /blog/:slug  (renders blog collection)
        └── [...path].md.ts             # markdown twin for every public page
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

## Pricing Model

Ordinect is priced **per active client, not per user**. This supersedes the
Starter / Professional / Enterprise tier grid described in Phase 1, which was
built for a product shape that no longer exists.

**The specification lives in `docs/`, and those documents are the authority for
every figure. Nothing in this plan restates a rate, and no agent may derive,
infer or invent one.**

| Document | What it governs |
|---|---|
| `docs/pricing-page-copy.md` §4 | The `/pricing` build spec — page order, calculator rules, the client definition |
| `docs/pricing-page-copy.md` §3 | Copy for `/why-per-client`. **Caution cleared 12 November 2026 (#75):** the Karbon and Pixie figures and the TaxDome dollar quote are removed, so §3 now matches the option B decision in §5 and the account in `docs/about-page-copy.md` §3. Usable as it stands. See #30 |
| `docs/founding-discount-and-growth-incentives.md` §1 | The band schedule: ranges, band names, rates |
| `docs/founding-discount-and-growth-incentives.md` §2 | The band-naming guardrail |

### What the model is

- **Marginal bands, like income tax.** Each client is charged at the rate for
  the band it falls in. The whole count is **never** repriced at the top band's
  rate. The whole-count implementation is the common one and it produces cliff
  edges, so it is a defect, not a variant.
- **Band names are labels for size only.** A band name must never imply a
  difference in what a firm gets. Every feature is included in every band.
- **ID checks cost extra** (owner, 31 December 2026). They are never part of the
  monthly price, and firms pay for them during the free beta too.
  The price per check depends on the provider the firm chooses (owner,
  2 January 2027); never publish one single price. Any "every
  feature" claim about price on `/pricing`, `/why-per-client` or `/fab` says
  so next to it.
- **Unlimited users on every band.** No per-seat charge, no setup fee.
- **One feature set.** No comparison matrix anywhere on `/pricing` — a matrix
  implies tiers. No "most popular" badge on a middle band.

### One schedule, three readers

The band schedule is defined **once**, as `PRICING_BANDS` in `src/consts.ts`,
and read by every surface that states a price:

1. `PricingCalculator.tsx` — the slider

   It is the only one left. `StructuredData.astro` used to emit an `Offer` per
   band from `PRICING_BANDS`; since #78 it emits a single `AggregateOffer` with
   `lowPrice: 0` and no per-band rate, because **the markup may not publish a
   price the page does not show.** Apply that rule to any new surface.

A second copy of the figures is a second source of truth and will drift. Any
issue that implies otherwise is wrong.

### Retiring the tier grid

`PricingTable.astro` is deleted, not adapted. Retiring it is not one change:
the retired £49 / £99 figures are published on **four** surfaces, and all four
move together or the site contradicts itself.

| Surface | What it carries now |
|---|---|
| `src/components/PricingTable.astro` | The three-column grid and feature matrix |
| `src/components/StructuredData.astro` | JSON-LD `Offer` markup built from `PRICING_TIERS` |
| `public/llms.txt` | "Starter — £49", "Professional — £99", "the three tiers above" |
| `src/pages/pricing.astro` | Meta description naming the three tiers, plus an annual-billing offer |

The annual-billing line ("2 months free") appears on the page but in no
specification. It is not carried forward unless the owner confirms it.

### Owner gate before `/pricing` ships — cleared 11 November 2026

The owner confirmed the rates in `docs/founding-discount-and-growth-incentives.md`
§1 as the launch price list (#53, 11 Nov 2026). They replace the earlier plan to
wait for measured cost-to-serve (#48). An agent still takes every figure from
that section and nowhere else.

Two further decisions on #53:

- **One pull request.** #28, #29 and #31 ship together, built from #28: it
  defines `PRICING_BANDS`, adds the band table and calculator (the table was
  later removed, #78), and retires
  `PricingTable.astro`, the `PRICING_TIERS` JSON-LD, the `public/llms.txt`
  prices and the `pricing.astro` meta description in the same change.
- **What the page says while Ordinect is in beta.** The beta block from
  `docs/pricing-page-copy.md` §8 sits above the calculator, under the heading
  "Prices from launch". (It sat above the band table until the table was
  removed on 12 November 2026, #78.) Nothing on the page says or implies that a
  firm is charged today.

---

## Competitor comparison pages — deferred

`/compare/karbon` and the Phase 3 compare pages are **not in scope**, and the
`compare` content collection, the `[...competitor].astro` route and the
`/compare` placeholder have been removed. Owner decision, 6 November 2026
(#46):

> "I don't want to put our figures that could quickly become outdated. We need
> to see how others have done this before we do it."

The objection is maintenance, not the page. `docs/pricing-page-copy.md` §5
reserves `/compare/*` as the one place competitor figures may be published,
dated and "updated on a schedule" — but no schedule, owner or mechanism exists,
so a comparison page is honest the day it ships and silently wrong months
later. For a brand selling compliance software to accountants, that is the
expensive kind of wrong.

**#49 is the gate:** how comparable firms structure and maintain these pages,
and what Ordinect's mechanism would be. #7 is parked behind it. Dropping
comparison pages permanently is a legitimate outcome of that research.

Competitors are still named on `/why-per-client`, where §5 decided option B —
named, structures described, **no figures**. That page carries the argument
without the maintenance burden. Do not re-add a compare page, route or
collection from an issue body; this section is newer than those issues.

---

## Service pages — dropped

`/accounting` and `/advisory` are **not built and are out of scope.** Owner
decision, 6 November 2026 (#5, #6, both closed):

> "I don't want to talk about these services, they don't relate to the product.
> I just want to be able to show that we have workspaces for compliance part of
> the practice and another workspace for things like advisory."

The plan's "Service pages (accounting, advisory)" deliverable was ambiguous and
read two ways for a month: Ordinect capabilities, or Beacon & Ledger's own
service lines. Neither was wanted. What was wanted is **one product
capability** — a firm can run separate workspaces for different parts of its
practice — and that belongs on `/features`, not on two pages of its own.

**#51 specifies it**, with the capability's behaviour sourced to the platform's
migrations. The site does not describe B&L's service lines; Ordinect is the
product and the site sells the product. `/about` (#4) states the corporate
relationship and nothing more.

Do not re-add `accounting.astro` or `advisory.astro` from an issue body; this
section is newer than those issues.

---

## Capability status — "coming soon" is a claim too

Ordinect is pre-launch. `public/llms.txt` says so sitewide, but the HTML pages state individual
capabilities in the present tense, so each one reads as built. Three are not: **Xero and Sage
two-way sync, AI agents, and the branded client portal** (owner, 11 Nov 2026 — see #56).

The rule:

- A capability that is not live carries a visible status next to the claim, rendered by
  `src/components/StatusBadge.astro`. One component, one string — never a per-page literal.
- `FeatureBlock.astro` takes an optional `status` prop. Called without it, it must render exactly
  as before, so unbadged blocks are untouched.
- **Only the owner decides what is live.** No agent may add, remove or move a status badge on its
  own reading of the product or of the platform repository. Code existing in
  `Beacon-Ledger/ordinect-platform` does not mean the capability is available to a beta customer.
  This is the "No invented claims" rule in CLAUDE.md applied in the other direction: inventing
  availability is the same fault as inventing a price.
- Badging some capabilities makes every unbadged one an implicit claim of availability. So the
  status list is owner-maintained and reviewed whenever a capability ships.
- `StructuredData.astro`'s `featureList` is a machine-readable claim to search engines and LLM
  crawlers. Schema.org has no "coming soon" qualifier for a `featureList` entry: either omit the
  entry or qualify it in its own text. **Do not invent schema vocabulary.** The `Offer` nodes'
  `availability: PreOrder` is the correct product-level signal and stays.

Blog posts that discuss portals, Xero or Sage as market commentary about other vendors are not
Ordinect capability claims and carry no badge.

---

## Integrations

### Waitlist / Email Collection — Brevo

- `WaitlistForm.tsx` submits to Brevo API (contacts endpoint)
- Brevo handles: double opt-in confirmation, welcome email, list segmentation
- Waitlist subscribers go to a dedicated Brevo list (separate from B&L newsletter)
- Resource downloads email-gated via Brevo (enter email → added to list → download link)

### Qualifying questions on the waitlist form — owner decision, 11 November 2026

The same form is used on `/waitlist` and `/fab`, so every lead is qualified the
same way. It keeps its current fields (email, firm name, firm size, intent) and
adds four questions. Questions 1–3 are required; question 4 is optional.

| # | Question | Answers | Brevo attribute |
|---|---|---|---|
| 1 | How many active clients does your practice have? | Up to 5 · 6–25 · 26–100 · 101–250 · More than 250 | `CLIENT_COUNT` |
| 2 | What is your main practice management tool today? | None yet (spreadsheets and email) · Karbon · TaxDome · Engager · Pixie · IRIS (Senta or Elements) · Xero Practice Manager · Sodium · Other, with a short text box | `PM_TOOL`, `PM_TOOL_OTHER` |
| 2b | How do you run your AML checks today? | None yet (checks done by hand) · Xama · SmartSearch · Credas · Amiqus · Other | `AML_TOOL` |
| 3 | Would you like one of the founding places? | Yes, tell me about a founding place · Just keep me on the waitlist | `FOUNDING_INTEREST` |
| 4 | What would you most like your practice software to fix? Pick up to two. | Chasing clients for documents and information · Onboarding and AML checks · Missed deadlines or losing track of work · Too many separate tools · Cost that rises with every user · Something else. Plus an optional "Anything else?" box, up to 500 characters | `MAIN_PROBLEMS`, `MAIN_PROBLEM_NOTE` |

- **The AML question (2b) is required** (owner, 11 December 2026), so it is
  known which firms already use Xama, which Ordinect links to.
- **Up to 5 is its own answer** (owner, 11 December 2026), so a firm in the free
  band can be told apart from a paying one. It was "Up to 25" until then.
- Every signup also carries `SOURCE`: `website` by default, `FAB27` from `/fab`.
  The server accepts only those values; it never stores a source the browser
  made up.
- Signups go to the **existing waitlist list**. FAB leads are told apart by
  `SOURCE`, not by a separate list.
- The answers are what the visitor told us. Nothing on the site may turn them
  into a claim (for example "most firms tell us…") without the owner's say-so.

### `/fab` — FAB 2027 sign-up page — owner decision, 11 November 2026

FAB runs 10–11 March 2027 at the NEC, Birmingham. The page is where the QR code
on Ordinect's printed cards and brochure lands.

- **Hidden.** Not in the navigation or footer, `noindex`, and excluded from the
  sitemap, like `/waitlist/confirmed`.
- **The offer:** join the waitlist and apply for one of the founding places.
  The copy comes from `docs/pricing-page-copy.md` §8 and follows its rules: no
  public beta date, no count of places left, and no export claim until
  platform #302 ships.
- **The form** is the waitlist form above, sending `SOURCE = FAB27`.
- **The QR code** encodes `https://ordinect.com/fab?utm_source=fab27&utm_medium=qr`.
  It is generated by a script in the repo, not drawn by hand, and committed as
  print-ready SVG and PNG files so the cards and brochure use the same one.

### `/fab` funnel — owner decision, 11 December 2026

Refines the `/fab` section above. Everything there still holds (hidden page,
§8 copy and rules, `SOURCE = FAB27`, the QR code) except where this says otherwise.

- **Three steps, one page.** (1) Email and firm name only, with "Book my demo"
  (and "Just keep me posted" for no call). (2) The shared waitlist form's
  qualifying questions, the same ones `/waitlist` asks, so every lead is still
  qualified the same way. (3) A button to the owner's Google Calendar booking
  page, `https://calendar.app.google/NoxrekisSbRh3ZRt7`, for one 50-minute call:
  a 20-minute demo, then the practice health check.
- **Step 1 is sent straight away** to `/api/waitlist` with `stage: "start"`. It
  emails the owner (`BREVO_NOTIFY_TO`, from `BREVO_NOTIFY_SENDER`) so a lead
  survives a visitor who walks off before step 2. It writes to no Brevo list;
  consent is still taken only by the double opt-in that step 2 sends.
- **Every completed sign-up is copied to the owner's inbox** (owner decision, 11 December 2026), on `/waitlist` and `/fab` alike: one email with all the answers, reply-to the visitor, sent by `notifyOwner` in `/api/waitlist` after Brevo accepts the double opt-in. It never fails the sign-up.
- **Welcome.** "Thanks for scanning. You're early." and a short note from the
  owner with his photo (the headshot from beaconledger.com).
- **Perks, for FAB visitors only:** founding-place applications made from
  `/fab` are answered within 48 hours, and a free 30-minute practice health
  check (onboarding, AML and workflow) on the same call as the demo.
- **Title and description:** "FAB 2027 — join the Ordinect waitlist" /
  "Join the Ordinect waitlist from FAB 2027. Free during the beta, every
  feature, unlimited users."
### `/go` — the banner's permanent link — owner decision, 11 December 2026

- The roller banner is reused at every event, so its QR code encodes
  `https://ordinect.com/go`, never an event page. `/go` is a 302 redirect set in
  `astro.config.mjs`; repointing it for the next event is a one-line change and
  needs no reprint.
- Each target carries the event in its UTM tags (`utm_medium=banner`), so banner
  scans are told apart from the cards' `utm_medium=qr` in GA4.
- Current target: `/fab?utm_source=fab27&utm_medium=banner`.
- The QR files for the banner (`print/go-qr.*`) and the cards (`print/fab27-qr.*`)
  are generated by `npm run qr` and checked by `npm test`.

### Analytics

- New GA4 property for ordinect.com (separate from B&L's G-MKD80GW8T9)
- Tracking snippet in `BaseLayout.astro`, gated on consent (see Compliance & Consent below)
- Key events: `waitlist_signup`, `resource_download`, `pricing_view`, `cta_click`,
  `outbound_link`, and 25/50/75/100 scroll milestones on long pages
- Consent-gated session replay via Microsoft Clarity (free, GDPR-friendly),
  form inputs masked

### Compliance & Consent

The site collects email addresses, loads GA4, and may later load Clarity. Each
of those sets non-essential cookies or ingests personal data, so a consent
layer is required under the ICO's current UK GDPR enforcement line.

- `ConsentBanner.astro` — lightweight, inline (not a modal), with equal visual
  weight on **Accept all**, **Reject all** and **Preferences**. No non-essential
  script runs before a decision is recorded.
- Three categories: *Strictly Necessary* (always on), *Analytics* (default off),
  *Marketing* (default off, reserved for later).
- Decision stored in a first-party cookie, 12-month expiry.
- `/cookies` — preferences page listing every cookie set and giving the visitor
  a way to change their decision.
- `/dpa` — data processing addendum template for firms that ask for one as
  part of procurement; linked from `/terms` and `/privacy`.

### Deployment

- Vercel (Astro native adapter)
- Auto-deploy from GitHub on push to main
- Domain: ordinect.com (confirm ownership + DNS setup)

---

## Non-functional Standards

A marketing site is also a performance and accessibility promise. Firms that
need the compliance product also notice when a vendor's own front door scores
poorly on Core Web Vitals or fails the keyboard test.

### Core Web Vitals targets

| Metric | Target | Measured on |
|---|---|---|
| LCP | < 1.5 s | Mobile, 4G throttling |
| INP | < 100 ms | Mobile, 4G throttling |
| CLS | < 0.05 | Mobile, 4G throttling |
| TTFB | < 500 ms | Vercel edge, UK region |

Enforced through a Lighthouse CI step added to `verify.yml`. Thresholds:
Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95. A pull
request that regresses any of these fails CI.

### Accessibility — WCAG 2.2 AA

- `axe-core` run in CI against the built pages; zero violations on `main`.
- Keyboard-only navigation works end-to-end on every page.
- Visible focus states on every interactive element.
- Form errors announced to assistive tech (`aria-live` or equivalent).
- Skip-to-content link at the top of every page.
- `/accessibility` — public conformance statement, known issues, contact route.

### UK locale signals

Ordinect is UK-only; search engines must know that so UK buyers rank us
correctly and we are not diluted by irrelevant global traffic.

- `<html lang="en-GB">` (currently `en` — fix in Phase 2.5).
- `hreflang="en-GB"` self-reference tag, even without alternates.
- UK postal address in footer; Companies House number in footer linking to the
  public register entry.
- UK English spelling throughout content (organisation, specialise, programme).

### Security disclosure

- `/.well-known/security.txt` — contact, policy URL, expiry 12 months out.
- `/security` — responsible disclosure policy page, linked from the footer.

---

## LLM & AI Retrievability

`public/llms.txt` already lists the pages an AI assistant should consult.
Beyond that, every retrieval-friendly page should also exist as plain markdown
so an LLM can quote and cite it exactly, without parsing HTML scaffolding.

- Every public page accessible at `[url].md` returning the same content as
  clean markdown. Served by a prerendered endpoint; no analytics or navigation
  chrome.
- Each HTML page carries `<link rel="alternate" type="text/markdown" href="[url].md">`.
- `public/llms-full.txt` — a concatenated markdown of all key pages, built at
  build time, suitable for a single-shot LLM context load.
- Content format: every major page opens with a one-paragraph TL;DR that
  stands alone as an answer. FAQ sections written as Question → Answer pairs
  where each answer is a complete sentence that can be quoted on its own.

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
- [ ] Pricing page (per-client bands — superseded, see Pricing Model below)
- [ ] Privacy + Terms pages
- [ ] Custom 404
- [ ] Deployed to Vercel

### Phase 2 — Content (Weeks 2-3)
Add content marketing infrastructure and first posts.

| Page | Priority |
|---|---|
| `/about` | P1 |
| `/blog` + 2 posts | P1 |
| `/resources` + 1 lead magnet | P1 |

Deliverables:
- [ ] MDX content collections configured
- [ ] Blog listing + post template
- [ ] Resource gating via Brevo
- [ ] Workspaces capability described on `/features` (#51)
- [ ] About page

### Phase 2.5 — Operational Foundations (Weeks 3-4)
Make the live site compliant, performant, accessible and retrievable before
driving traffic to it. Can run in parallel with Phase 2 content work.

| Deliverable | Priority |
|---|---|
| Cookie consent banner + `/cookies` preferences page | P0 |
| GA4 + Clarity loaded only after consent | P0 |
| `<html lang="en-GB">` + hreflang + UK locale footer fields | P0 |
| Lighthouse CI step in `verify.yml` with thresholds | P0 |
| `axe-core` accessibility step in `verify.yml` | P0 |
| `/accessibility` conformance statement page | P1 |
| `/dpa` data processing addendum page | P1 |
| `/contact` page (email, response-time expectation, Companies House number) | P1 |
| `/.well-known/security.txt` + `/security` policy page | P1 |
| Markdown twins: every public page available at `[url].md` | P1 |
| `public/llms-full.txt` generated at build | P2 |
| Internal-linking audit (every page carries primary + secondary CTA, no orphans) | P2 |

### Phase 3 — Growth (Ongoing)
Iterate based on traffic and conversion data. Each bullet becomes its own
`ready-for-dev` issue when triggered — none of these ship on launch day.

- [ ] Dynamic OG images per page type (serverless `@vercel/og` route)
- [ ] More blog posts (SEO-targeted; brief maintained in a backlog issue)
- [ ] More lead magnets published to `/resources`
- [ ] Edge-based A/B testing (Vercel Edge Config) — first test: home hero
      headline variants, tracked through the GA4 custom-event layer
- [ ] `/changelog` goes live once there is real product progress to report
- [ ] Testimonials / case studies — only when real firms give consent; placeholders
      forbidden per CLAUDE.md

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
