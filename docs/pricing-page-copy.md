# Pricing page and the "why per client" story — copy and build spec

**Date:** 4 November 2026
**For:** `/pricing` and `/why-per-client` on ordinect.com
**Source of the model:** `docs/pricing-strategy.md`
**Status:** draft copy. One factual correction and one owner decision before publishing — §3 and §5. **Updated 11 November 2026:** §8 adds the beta-state copy for `/waitlist` and `/pricing`.

---

## 1. Why this story works

Most pricing pages argue. This one recounts. It is a real thing that happened to a real firm, the firm is the one building the product, and the conclusion follows from the facts rather than from a claim.

It also does something a feature list cannot: it explains **why Ordinect is priced the way it is**, which pre-empts the only awkward question on the page — why Ordinect costs more than Sodium or Engager at the same client count.

Three beats:

1. I was a two-person firm with three clients and I could not afford the software.
2. The reason was structural, not greedy — two structures, both of which punish a small firm.
3. So Ordinect is built the other way round, and here is what that costs.

---

## 2. One correction before this is published

Your account has **Pixie at roughly £102 a month, with a second user taking it over £200.**

Pixie does not charge per user. Capterra's listing states plainly: *"Priced to scale with your business and the number of clients you manage… No per-user pricing."* The independent 2026 UK comparison puts it at ~£102/month under 250 clients, unlimited team members.

So the second user would have been free. **The barrier with Pixie was not seats — it was the floor.** ~£102 a month whether you have three clients or two hundred and fifty.

**This makes the story better, not worse,** because it gives you two distinct villains instead of one:

| Barrier | Who | What it does to a three-client firm |
|---|---|---|
| **Per-seat pricing** | TaxDome (then), Karbon | You pay again to add a person, so a two-person firm with three clients pays twice for almost nothing |
| **A high floor** | Pixie | Priced per client, but starts around £100 — so three clients cost the same as two hundred |

Engager cleared both: priced per client, **and** it starts low. That is why it was the only one that worked.

And it sets up Ordinect's own answer as the logical conclusion rather than a giveaway: **per client, unlimited users, and a floor low enough that a three-client practice pays nothing at all.**

Publishing the uncorrected version is a specific risk for you: you are an accountant, the claim is checkable in about thirty seconds, and Pixie would be entitled to correct you in public.

---

## 3. Draft copy — `/why-per-client`

> ### Why we charge per client, not per person
>
> When I started Beacon & Ledger I had three clients and a colleague working with me offshore. That is the whole firm. Two people, three clients.
>
> I went looking for practice management software and kept hitting the same wall.
>
> **TaxDome** charged per seat, annually, paid up front. Adding my colleague meant buying a second licence for a year, in advance, to serve three clients.
>
> **Karbon** charged per user too. Adding him meant paying again every month. For three clients.
>
> **Pixie** does not charge per user, but its starting price felt far too high for a firm our size. Three clients, and we would have paid like a much bigger practice.
>
> **Engager** got the pricing right. Priced by the number of clients I looked after, with my colleague included at no extra cost. I just didn't enjoy using it day to day.
>
> Since then **TaxDome has moved to per-client pricing too**, with the whole team included. They were right to. It tells you the model was the problem, not me.
>
> ### What that taught us
>
> Two things make software unaffordable for a small firm, and they are different problems.
>
> **Charging per person** taxes you for having colleagues. The moment you bring someone in — an apprentice, a bookkeeper, someone offshore — your bill goes up before you have won a single client. It is backwards: the people are how you serve clients, not what you are buying.
>
> **A high starting price** taxes you for being small. Some tools price per client and still start at a hundred pounds a month, which means a three-client practice subsidises the firms with three hundred.
>
> Ordinect was never going to be either of those.
>
> ### How Ordinect is priced
>
> **Per client. Unlimited users. One product — everybody gets every feature. ID checks cost extra.**
>
> Add your apprentice, your bookkeeper, your offshore colleague, your co-director. It costs nothing. Grow your client base and the price grows with it, gently — the more clients you look after, the less each one costs.
>
> Start free. Up to five clients, free, with no card.
>
> ### We are not the cheapest, and here is why
>
> At the same number of clients you will find cheaper. We charge a little more because of what is underneath: the AML risk assessment, the customer due diligence gate that will not let a client go live until the checks are done, evidence that cannot be edited after the fact — not by your staff, and not by us — and a compliance file you can hand a regulator in one click.
>
> Most tools bolt compliance on. It is the first thing we built.
>
> If that is not what you need, you should buy the cheaper one. We would rather tell you that now.
>
> ### ID checks cost extra, and you choose who runs them
>
> The ID checks you run on clients for AML are not included in the monthly price. Each one costs real money, so we do not hide it in the subscription and hope you are an average firm.
>
> **Bring your own key.** Already have an account with a provider? Connect it. You keep your own contract and your own rates, and we never touch the billing. You pay them for each check, not us.
>
> **Or use ours.** No contract to negotiate, no minimum commitment. You pay us per check, on top of the monthly price, and you can see exactly what you have spent and on which client.
>
> The price per check depends on the provider you choose. We are adding providers over time. You are never locked to one, and you are never locked to us.

---

## 4. `/pricing` — build spec

**Retire the tier grid.** `PricingTable.astro` was built for Starter / Growth / Scale. Those tiers no longer exist as products.

### 4.1 The entry price must be the first thing seen

> *Owner note, 4 Nov: "I want to make sure all the bands are displayed, so a visitor isn't thinking I have to fork out £119 just to get on the platform."*

Correct, and it is the single biggest risk on this page. A calculator on its own **hides the floor**. A visitor sees a slider at whatever it defaults to, and if that default is 250 clients they read £122.75 and leave — when the honest answer for them was free, or £29.

The target buyer is a sole practitioner or a 2–10 staff firm. Most of them have between 10 and 150 clients. The page must be built for that visitor, not for the 500-client firm.

*Amended 12 November 2026 (owner decision, website #78).* The band table is removed from the page, which reverses the "all the bands are displayed" half of the note above. **The floor is still visible before any control is operated** — the headline states "Free up to 5 clients. £29 a month up to 25", and the calculator defaults to 25 clients, so it opens on £29 rather than on a large number. What the removal gives up is the full ladder visible at once: a visitor can no longer see the whole taper without moving the slider. That was the trade the owner chose; the rule that survives is **the entry price is stated in words above the control**, not "every band is tabulated".

### 4.2 Page order — non-negotiable

| # | Element | Why |
|---|---|---|
| 1 | **Headline: "Free up to 5 clients. £29 a month up to 25. Unlimited users on every plan."** | The three facts that decide whether a small firm keeps reading. Before any slider |
| 2 | **Calculator** | Answers "what would *I* pay". It sits directly under the headline, which is what now carries the entry price |
| 3 | **The taper line** | One sentence under the control, naming two band rates. Since the table went, this is the only place a marginal rate appears on the page |
| 4 | ID checks block | §3. *Owner decision, 31 December 2026:* ID checks are extra, not part of the monthly price, and the page says so beside the headline, the calculator and the feature claims, not only here |
| 5 | What counts as a client | §4.4 |

*Amended 12 November 2026 (owner decision, website #78).* Row 2 was **the full band table, ascending — free first**, with the calculator below it. Both the table and its reason ("every band visible at once, so nobody has to operate a control to discover the entry price") are retired; see §4.1 for what replaces that guarantee. Do not reinstate a band table on this page without a new owner decision.

### 4.3 Calculator rules

*Corrected 11 November 2026: the taper line said the 20th client cost £1.16, which is the average at 25 clients; the 20th costs nothing extra. See `docs/decisions/pr/claude-issue-776-pricing-taper-line.md`.*

| Rule | Why |
|---|---|
| **Default the slider to 25 clients, never higher** | The default *is* the perceived price. Set it where the modal visitor sits |
| **Output one number: the monthly total, in whole pounds** | Owner decision, 12 November 2026 (website #78). The average-per-client readout was removed with the band table, so the control shows no pence at all |
| **Round the total UP, never to nearest** | The readout is a quote. "£92" against a real bill of £92.75 understates a price; rounded up the figure on screen is never below what the firm is charged. The £29 base band divides exactly, so every firm up to 25 clients sees no rounding |
| **Name the band in prose under the figure** | "You are in the Growth band." With no table, this is the only thing that tells a visitor the bands exist |
| **No "most popular" badge on a middle band** | That is a tier-page convention designed to push buyers upward. It contradicts the positioning and this page's whole argument |
| **Show the taper explicitly** | One line under the control: *"Each client is charged at the rate for the band it falls in. Your 250th client costs 30p. Your 26th cost 65p."* Both are band rates, so the line is true as stated. The "like income tax" simile it used to carry was removed on 12 November 2026 (owner decision, website #74). Since the table went this line is the only place a marginal rate appears on the page, and 22p, 15p and 10p appear nowhere on it |

### 4.4 Everything else on the page

| Element | Spec |
|---|---|
| **Unlimited users** | On the page in full size, not a footnote. It is the one thing the whole market has just converged on |
| **One feature set** | No comparison matrix — a matrix implies tiers. A short "everything included, every band" list |
| **Band names** | Labels only. Never implying a feature difference (see `founding-discount-and-growth-incentives.md` §2) |
| **No setup fee** | State it. Competitors charge them |
| **What counts as a client** | Publish the definition. Neither Pixie nor Engager will |

**Copy for the client definition box:**

> **What counts as a client?** An active client. Not archived ones. Not prospects — run as many fact-finds as you like, you only pay when they sign. And a limited company with four directors and two shareholders is one client, not seven.

## 5. Naming competitors — DECIDED: option B (4 Nov)

The story is strongest with them named. But published prices go stale, and you are an accounting brand — a wrong figure costs more credibility than the comparison wins.

| Option | For | Against |
|---|---|---|
| **A. Name them with prices, dated** | Most persuasive. Specific and checkable | Needs reviewing quarterly or it becomes wrong |
| **B. Name them, describe the structures, no figures** | Ages well. Still specific about the thing that matters | Less visceral |
| **C. Structures only, no names** | Zero risk | Reads evasive, and loses the SEO value |

**Decided: B on `/why-per-client`** — competitors named, structures described, no figures. A dated `/compare/*` page carrying figures remains available later if wanted. The story names the companies and the structures; the figures live where they can carry "checked November 2026" and be updated on a schedule. That is roughly how Sodium does it, and `competitive/trust-and-scope-copy.md` already notes their approach is free to copy: praise the competitor, attack only the structure.

Two rules whichever you pick:

1. **Attack the structure, never the company.** Karbon is a good product with a pricing model that does not suit a two-person firm. Say that.
2. **Keep the TaxDome concession in.** Acknowledging that a competitor fixed the problem is what makes the rest of the page believable. Removing it would be the single biggest mistake available here.

---

## 6. Status

| # | Item | Status |
|---|---|---|
| 1 | Pixie correction (§2) | **Approved 4 Nov** — the floor, not seats, was the barrier |
| 2 | Naming competitors | **Decided: option B** — named, structures described, no figures |
| 3 | Karbon £59 | **Confirmed** — Business, monthly, inc VAT, at the time of use. Not published under B, so the historical caveat does not matter |
| 4 | Band schedule | **Decided**, and the **rates confirmed 11 Nov 2026** (website #53) — see `founding-discount-and-growth-incentives.md` §1 |
| 5 | Entry price visible before any slider | **Decided 4 Nov** — §4.1–4.2 |
| 6 | Build the calculator, retire `PricingTable.astro` | Website agent pipeline — see §7 |
| 7 | Beta-state copy for `/waitlist` and `/pricing` | **Agreed 9 Nov** — §8, from the amended beta terms |
| 8 | §3 figures removed, story aligned with `/about` | **12 Nov** — Karbon and Pixie figures and the TaxDome dollar quote removed (option B). Engager no longer "the only one that worked": the owner did not enjoy using it. Matches `docs/about-page-copy.md` §3. Clears the caution on website #30 |
| 9 | Band table removed from `/pricing` | **Decided 12 Nov** (website #78) — the calculator takes its place, and the headline carries the entry price. Reverses part of the 4 Nov note in §4.1; see the amendment there |
| 10 | Calculator shows one figure, whole pounds, rounded up | **Decided 12 Nov** (website #78) — §4.3 |
| 11 | "like income tax" removed from the page | **Decided 12 Nov** (website #74) — the simile stays in `founding-discount-and-growth-incentives.md` §1, which explains the model internally, but is off the public page |
| 8 | §3 figures removed, story aligned with `/about` | **12 Nov** — Karbon and Pixie figures and the TaxDome dollar quote removed (option B). Engager no longer "the only one that worked": the owner did not enjoy using it. Matches `docs/about-page-copy.md` §3. Clears the caution on #30 |

---

## 7. What "build the calculator, retire PricingTable" meant

Two halves of one job on the marketing site, not the app:

**`PricingCalculator`** — the slider: a visitor sets their client count and sees their monthly price. ~~and per-client unit price~~ — the unit price was removed on 12 November 2026; see §4.3. Spec in §4.3.

**`PricingTable.astro`** — the existing component in the website plan, a three-column grid of Starter / Growth / Scale with a feature-comparison matrix. It was built for a tiered product that no longer exists. "Retire" means delete it.

**If a calculator already exists on the site**, then the build work is smaller than the plan implies, and what remains is:

1. Check its band logic matches the marginal schedule — each client charged at its own band's rate, not the whole count repriced at the top band's rate. The second is the common implementation and it produces cliff edges
2. ~~Make it output the **per-client unit price** as well as the monthly total~~ — **superseded 12 November 2026.** It was built, then removed with the band table. The control outputs the monthly total alone, in whole pounds (§4.3)
3. Set its default to 25 clients
4. ~~Add the full band table **above** it (§4.2)~~ — **superseded 12 November 2026.** The table was built and then removed. Do not add one back without a new owner decision (§4.1, §4.2)
5. Remove the tier grid

*This section records what was asked for on 6 November and is kept as the audit trail. Where it is struck through, §4.2 and §4.3 are what to build.*

Worth telling me what the existing calculator does and I will write the delta rather than a rebuild.

---

## 8. Beta state — what the site says before pricing launches

**Added 11 November 2026**, from `docs/commercial/beta-terms.md` (amended 9 Nov). Until PRD-20 can charge (Phase 10), every firm using Ordinect is in the beta, so the site has to say what the beta is. These are agreed terms, not proposals. Nothing here is a rate.

**Where it goes:** `/waitlist`, replacing its current "Founding member pricing" block, and a short beta block on `/pricing` above the band table. The rates themselves are confirmed (website #53, 11 Nov 2026): `/pricing` shows the band table and calculator from `founding-discount-and-growth-incentives.md` §1, headed as the prices from launch, beneath the beta block.

### Copy

> **Free during the beta.** Every feature, unlimited users, no card. ID checks cost extra, during the beta too.
>
> **Ten founding places.** Founding firms keep a fixed discount for life — 30% of their price when pricing begins, locked in pounds — and their prices never go up.
>
> **No surprises when pricing starts.** You get at least 60 days' notice in writing. If you decide not to pay, you keep read-only access to everything you put in, for as long as you like. You never lose your data.

### Rules

| Rule | Why |
|---|---|
| **No date for the public beta** | Owner decision, 9 Nov: FAB (10–11 March 2027) opens the waitlist and the founding places, not the public beta. The build gates in CLAUDE.md decide when the beta opens, and they carry no date |
| **"Export everything" is added only once export exists** | CLAUDE.md (#302) forbids advertising a full export until it ships. When it does, the third paragraph gains: *"…and can export all of it at any time."* |
| **No count of places remaining** | Five of the ten are held for invited beta firms. A live count needs maintaining; publish one only if the owner supplies it |
| **The case-study bonus is not advertised** | Early access is offered in the beta agreement, not used as a selling point |
| **Remove "lowest price, guaranteed for life" and "white-glove setup and migration" from the current `/waitlist`** | The first misstates the offer: it is a fixed discount plus no price rises, not a guaranteed lowest price. No decision supports the second. Both fall under the website's "no invented claims" rule |
