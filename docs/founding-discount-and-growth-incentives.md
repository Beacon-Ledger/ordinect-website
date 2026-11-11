# Founding discount, band names and growth incentives

**Date:** 4 November 2026
**Decisions taken:** base + bands + taper; sit between parity and premium; retire functional tiers but keep the names as band labels; publish the client definition.
**Update, 9 November 2026:** items 6, 7 and 8 in §6 are now decided and written into the beta terms (`docs/commercial/beta-terms.md`, amended 9 Nov 2026). §3 and §4 are kept as the reasoning; where they say "current terms" they mean the terms before that amendment.
**Open and addressed here:** how to structure the founding/beta discount so it does not become a cost or an admin burden, and what — if anything — should encourage firms up the bands.

---

## 1. The structure, made concrete

You have chosen base + bands + taper. The way to get all three without cliff edges is the one you already use professionally every day: **marginal bands, like income tax.**

A firm does not jump to a new price when it crosses a threshold. Each additional client is charged at the rate for the band it falls in, and the rate falls as volume rises.

### The schedule — confirmed 11 November 2026

| Band | Name | Rate | Running cost at the top of the band |
|---|---|---|---|
| 1–5 clients | **Free** | £0 | £0 |
| Base (up to 25) | **Starter** | £29/month | £29 |
| 26–100 | **Growth** | 65p per client | £77.75 |
| 101–250 | **Practice** | 30p per client | £122.75 |
| 251–500 | **Firm** | 22p per client | £177.75 |
| 501–1,000 | **Scale** | 15p per client | £252.75 |
| 1,001+ | **Enterprise** | 10p per client | talk to us |

All bands: **unlimited users, every feature, no setup fee.**

### What it looks like to a buyer

| Clients | Monthly | Per client | Sodium | TaxDome (new) |
|---|---|---|---|---|
| 25 | £29 | £1.16 | £25 | ~£93 |
| 100 | £77.75 | 78p | ~£45 | ~£93 |
| 250 | £122.75 | **49p** | £89 | ~£159 |
| 500 | £177.75 | 36p | — | ~£307 |
| 1,000 | £252.75 | 25p | — | ~£560 |

*TaxDome column corrected 11 Nov 2026 from its published terms for firms joining from 2 Nov: $1,500 a year for up to 150 active clients (charged even below 150), $4,125 at 400 and $9,000 at 1,000; annual billing only. Converted at about $1.34 to the pound; 250 and 500 are interpolated between the published points.*

This lands where you asked: **above parity, well below premium.** Near-parity with Sodium at the bottom of the funnel where price decides the trial, about 38% above at 250 clients where the compliance depth is the argument, and comfortably under TaxDome throughout.

From 100 clients upward the unit price is under TaxDome's own "less than a dollar per client" headline — so you can use their framing and beat it.

**Confirmed by the owner, 11 November 2026 (website #53): these are the launch rates.** This replaces the earlier plan to wait for measured cost-to-serve (website #48). AML is charged separately, so an extra client costs Ordinect pennies; the real cost is support time, which the £29 base covers. The founding discount is 30% of the firm's price under this schedule at the band it is in when pricing launches (`docs/commercial/beta-terms.md`).

---

## 2. Band names — yes, with one guardrail

Naming the bands is worth doing. "You're on Growth" is easier to say than "you're in the 26-to-100 band", it gives sales and support a shared vocabulary, and it gives a firm something to feel they have moved up to.

**The guardrail: a band name must never mean a difference in what you get.**

The moment "Growth" implies features that "Starter" lacks, you have rebuilt tiers and undone the simplicity that made the model worth choosing. Names describe size, nothing else.

Three implementation rules:

| Rule | Why |
|---|---|
| **Derive the band, never store it** | Store the client count. Compute the name. A stored band is a second source of truth that drifts the moment a client is archived |
| **Keep band names out of the permissions layer** | `features_json` and `check_feature_access()` must not read the band. Retire `subscription_tier` as a functional field, or the gating creeps back by accident |
| **Say "everything is included" on the pricing page, beside the names** | Pre-empts the obvious assumption that named bands mean different products |

---

## 3. The founding discount — the problem you sensed is real

The beta terms *as they stood on 4 November* were **30% off list, for life, capped at the first 10 public firms**, earned by delivering a case study and monthly feedback. **Superseded 9 Nov 2026** — the terms now carry D + F below, capped at the first 10 firms (the five invited firms hold five of the places). See `docs/commercial/beta-terms.md`.

**Under tiered pricing that was a bounded promise. Under per-client pricing it is not.** The discount now scales with the firm's growth, forever:

| Founding firm | 30% for life costs you |
|---|---|
| Joins at 20 clients, stays small | ~£8.70/month. Trivial |
| Joins at 20 clients, grows to 500 | **£53/month, indefinitely** |
| Ten firms averaging 300 clients | **~£450/month in perpetuity** |

The firms you most want to succeed are the ones the discount costs most. That is the wrong incentive to carry on your own P&L.

### Options

| # | Option | Cost to you | Admin | Feel to the firm |
|---|---|---|---|---|
| **A** | 30% for life *(current terms)* | Unbounded — grows with them | Lowest: set once | Excellent |
| **B** | 30% for 24 months, then list | Bounded, predictable | Low | Good, but a cliff at month 24 is a churn event |
| **C** | Stepped: 30% / 20% / 10% / list | Bounded, tapers | Medium — three billing changes per firm | Good, softer landing |
| **D** | **Frozen cash discount** — 30% of their price *at the band they joined in*, as a fixed £ amount, for life | **Capped in absolute terms** | Lowest: set once, never changes | Excellent — still "for life" |
| **E** | 12 months free, then full list | Finite and clear | Lowest | Generous now, nothing later |
| **F** | **Lifetime price-rise immunity** — no discount, but their rates never rise | Near zero, and you control it | None | Feels valuable, costs little |

### Recommendation: D + F — **decided 9 Nov 2026**

**A fixed cash discount frozen at the band they joined, plus immunity from future price rises.**

A firm that joins at £29/month keeps £8.70/month off, forever. If they grow to 500 clients they still get £8.70 off — meaningful to them at the start, immaterial to you at scale. You keep the words "for life", which is what makes a founding offer feel like one, and you cap the liability in pounds rather than percent.

Layering F on top costs almost nothing today — you set the prices — and it is the benefit a founding firm will actually value in three years.

**What this avoids:** B's cliff, C's three-times-per-firm billing admin, and A's open-ended exposure to your customers' success.

---

## 4. Two operational traps in the current beta terms

### 4.1 "Earned, not granted" will cost you more in chasing than it returns

The terms make the discount contingent on a named case study and monthly feedback. Enforcing that across five to ten firms means monthly chasing, a judgement call on whether someone has complied, and an awkward conversation when they have not — by one person with a full-time job elsewhere.

**Better: grant the discount unconditionally, and attach the case study to a separate, additional benefit** — an extra credit allowance, a co-marketing slot, first access to a new module. Then a firm that does not deliver simply does not get the extra, and nobody has to withdraw anything.

Withdrawal is the expensive outcome. Design it out.

**Decided 9 Nov 2026:** the discount and price-rise immunity are granted unconditionally, and the case-study bonus is **early access to new modules** (built as US-BT-002).

### 4.2 The "soft landing" promise cannot be honoured under per-client pricing

The terms say a firm that declines to pay **"drops to a free tier — it does not lose access."**

That worked when free meant the full product. It does not work when free means **five clients**. A beta firm with eighty clients cannot land on a five-client tier.

Three ways to resolve it, in order of preference:

| Option | What it means |
|---|---|
| **Read-only plus full export, indefinitely** | They keep access to everything they put in and can get it out at any time, but cannot add or change. Honest, cheap, and consistent with the data-portability stance in the trust copy |
| Free up to their current client count, frozen | Generous, and an unbounded liability of exactly the kind §3 is trying to avoid |
| 90 days of full access, then read-only | A compromise; adds a date to track |

**Decided 9 Nov 2026: read-only plus export, and the beta terms are reworded** (built as US-BT-004, with the export carried by #302). The original recommendation:

**Recommendation: read-only plus export, and reword the beta terms now** — before a firm signs under a promise that cannot be kept. The sentence in the trust copy already does the heavy lifting: *"whether you stay or go, you can export everything you've put in."*

---

## 5. Incentives to move up the bands — reframing the question

A firm does not win clients because its software vendor gave it a badge. Client growth comes from their business development, not your loyalty scheme. So an incentive designed to *cause* growth will mostly be theatre.

**But two adjacent problems are real and worth solving:**

1. **Per-client pricing creates a disincentive to be honest.** A firm near a band edge has a reason to leave clients archived, delay adding them, or not record a small one. That is the behaviour to design against — and it matters doubly for you, because an unrecorded client is a client outside the compliance system.
2. **Growth should feel earned, not extracted.** When the bill rises because the firm succeeded, that moment can feel like a penalty or like a milestone. Which one it feels like is entirely down to how you handle it.

Fix those two and you get the loyalty you were reaching for, without pretending to drive growth you do not drive.

### The strongest idea: certify compliance quality, not size

**"Ordinect Certified Practice"** — awarded automatically when a firm's compliance posture is clean: every active client has complete CDD, risk assessments are current, no overdue reviews, no unresolved monitoring alerts.

Why this is the right one:

| | |
|---|---|
| **On-brand** | It rewards the thing you are actually selling. A size badge rewards the thing you are charging for, which reads as self-serving |
| **Genuinely valuable** | A firm can show it to prospects and reference it with their supervisory body. That is worth something real, unlike a tier badge |
| **Uncopyable** | Sodium cannot offer it — their AML is a Xama wrapper. It requires your compliance engine |
| **Drives the right behaviour** | It rewards recording clients properly and keeping them current — the exact opposite of the under-reporting risk |
| **Zero admin** | Computed from data you already hold. No scheme to run |
| **Marketing asset both ways** | A directory of certified practices is a page that ranks, and a badge their website carries that links back to you |

This is the one I would build. The others are supporting mechanics.

### Supporting mechanics, in order of value

| Idea | What it does | Cost / admin |
|---|---|---|
| **Directory listing for certified firms** | You already plan to help businesses find accountants through the channel. Make certification the entry requirement. It drives *their* client growth, which drives your revenue — the only genuinely aligned growth incentive on this list | Build once, runs itself |
| **First month at the old rate when they cross a band** | Removes the sting from the step. Cheap, automatic, and turns a bill increase into a courtesy | Trivial |
| **Price held for 12 months from signup** | Grow freely, reviewed at renewal. Removes the under-reporting incentive entirely for the first year. Pixie reviews on a cycle for the same reason | Set once |
| **Referral credits** | Refer another firm, get credit. Targets *your* growth rather than theirs — better return than any badge | Moderate; needs tracking |
| **Milestone recognition** | A note when they pass 50, 100, 250 clients. Not a discount — an acknowledgement. Pair it with the case-study ask, when they are feeling good about the business | Automatic email |
| **Quarterly practice review at the larger bands** | A genuine conversation about their practice, drawing on B&L's consultancy. Wanted by growing firms, and a natural route into consultancy revenue | **Real time cost — your scarcest resource.** Only at the top bands, and only if you want it |

### What not to do

| Don't | Why |
|---|---|
| Gate features by band | Undoes the decision you just took, and the guardrail in §2 |
| Badge firms by spend — "Platinum Partner" | Transparently self-serving. Accountants will read it as what it is |
| Build anything requiring manual administration | You are one person with a day job. An incentive scheme that needs running is a liability, not an asset |
| Discount for growth | You already do: the taper. Say that out loud instead — *"your 250th client costs 30p; your 20th cost £1.16"* |

---

## 6. What is now decided

| # | Decision | Status |
|---|---|---|
| 1 | Marginal bands with a base and a taper | **Decided** — §1 |
| 2 | Between parity and premium | **Decided** — ~38% above Sodium at 250 clients |
| 3 | Band names kept, functional tiers retired | **Decided** — with the §2 guardrail |
| 4 | Publish the client definition | **Decided** |
| 5 | AML metered separately, BYO key or ours | **Decided** |
| 6 | Founding discount | **Decided 9 Nov 2026: D + F** — frozen cash discount plus price-rise immunity |
| 7 | Case study as a condition of the discount | **Decided 9 Nov 2026: removed** — the case study earns early access to new modules instead |
| 8 | Beta soft-landing promise | **Decided 9 Nov 2026: read-only plus full export, indefinitely** |
| 9 | Growth incentive | **Proposed: Ordinect Certified Practice**, plus directory listing |

Items 6 to 8 are in the amended beta terms, `docs/commercial/beta-terms.md` (9 Nov 2026). Item 9 is still a proposal and does not touch the terms.
