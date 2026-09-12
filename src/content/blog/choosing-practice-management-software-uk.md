---
title: "Practice management software is not one product category"
description: "UK firms shopping for practice management are comparing at least five different kinds of product against each other. Here is how to tell them apart, and the four questions that actually separate them."
pubDate: 2026-09-12
author: "Ordinect Team"
draft: true
---

Ask five vendors for a demo of their practice management software and you will get five demos of different products. One will show you a workflow board. One will show you accounts production and a CT600. One will show you a document filing system that reads your email. One will show you a client portal. One will show you engagement letters and a payment link.

All five are sold as practice management. Only some of them overlap.

This is the first thing to sort out, because a shortlist that mixes categories cannot be scored. You end up comparing a product that files to Companies House against a product that chases clients for their bank statements, and the spreadsheet tells you nothing.

## The five things sold as "practice management"

| What it actually is | How to recognise it |
|---|---|
| **Full compliance suite** with practice management attached | Accounts production, tax filing and a job list in one licence |
| **Practice management only** | Jobs, workflow, time, sometimes email. No accounts production, no filing |
| **Document and email management** that grew into workflow | Sold on getting email out of Outlook and into the client record |
| **Client portal and request chasing** | Sold on document collection, e-signatures and automated reminders |
| **Proposals and engagement letters** | Sold on winning the client and getting paid, not on doing the work |

A firm can run three of these at once without duplication. Plenty do. The mistake is assuming that because two products both appear when you search "practice management software UK", buying one means you do not need the other.

Before comparing anything, write down which of those five you are actually short of. If the answer is "the job list is in a spreadsheet", you want category two, and a compliance suite will be an expensive way to solve it. If the answer is "we file fine but nobody knows what stage anything is at", the same. If the answer is "clients ignore us until February", you want category four and no amount of workflow will fix it.

## The integration question that actually separates products

Every vendor in this market says "Companies House integration". It is close to meaningless as a differentiator, because Companies House publishes a free public API and connecting to it is a weekend of work.

Two follow-up questions do separate products.

**Does it sync, or did it import once?** A product can honestly claim Companies House integration while pulling company data at onboarding and never looking again. What you need is the year end and the filing dates updating on their own and driving the work list. Ask to see what happens when a client changes their accounting reference date.

**Does it talk to HMRC?** This is the hard one, and it is where the market thins out dramatically. Agent services integration — 64-8 authorisations, self assessment statuses, MTD submission state — is genuinely difficult to build and is rare. When we checked the vendor pages of the fourteen products UK firms most commonly shortlist, three advertised HMRC 64-8 agent authorisation inside onboarding. Companies House integration was near universal.

That gap is the clearest dividing line between products built for the UK and products built elsewhere and sold here. An overseas platform can reach Companies House as easily as anyone. It cannot reach your agent account without building for a tax system it does not otherwise serve.

## Four more questions worth asking before a demo

**Where does the data physically sit?** ICAEW's guidance on client files tells firms to establish where cloud data is held geographically, because UK GDPR restricts transfers outside the UK without equivalent protection. This is the worst-documented thing in the entire market. Of the products we checked, four made a clear statement about UK hosting. The rest said they were GDPR compliant, which is a different claim answering a different question. If it matters to you, it has to be asked directly and got in writing.

**Which ledgers, specifically?** Not "integrates with all major accounting software". Names. Xero is universal. Sage and QuickBooks are common. FreeAgent is the one most often missing, which matters disproportionately because it is UK-only and has a loyal base among the smallest clients. Entry-tier Sage and QuickBooks have no purchase ledger, which breaks some data-capture tools regardless of what the integration page claims.

**What does the portal do when the client ignores it?** Portal presence is a weak criterion because every product has one. Client adoption is the real variable, and it is consistently the most painful part of these systems in practice. Ask what happens on day four when the documents have not arrived: does someone have to notice, or does the system chase? Can a client reply by email and have it land in the right place, or is it portal-or-nothing? A portal nobody logs into is a filing cabinet.

**Does the reporting depend on timesheets?** Capacity planning, WIP and client profitability usually run on time data. If your firm has abandoned timesheets, or fills them in on the last Friday of the month from memory, those reports will be confidently wrong. Decide whether you are buying the reporting before you pay for it.

## Ask who owns the product, and what happens when they raise the price

This market has consolidated hard. Senta was acquired and later withdrawn from sale to new customers, its users moved into a larger suite. AccountancyManager was acquired and rebranded. Silverfin was acquired. Engager was acquired. Several of the vendors on your shortlist are owned by a group that also owns two others.

Consolidation is not automatically bad. But it changes the questions you should be asking, and none of them are about features:

- Is there a cap on annual price increases written into the contract, or only in the sales conversation?
- If the product is discontinued or merged into another, what is the migration commitment?
- How long do you keep read-only access to your historic data after you leave, and is that in the contract? Firms have found that a verbal promise of a year's access does not survive the migration.
- What is the data export format, and have you seen a real export file?

Ask these before the discount is agreed. They are much harder to raise afterwards.

## Two regulatory dates to check any vendor claim against

**Companies House accounts filing changes in April 2028, not April 2027.** The original date was April 2027; it was paused in January 2026 and reconfirmed for April 2028 in June 2026. From that date all UK registered companies must file accounts in iXBRL using commercial software, and web and paper filing closes for accounts. Small companies and micro-entities will have to file a profit and loss account, with an option to opt out of publishing it on the public register. A lot of published guidance still says 2027, so it is a useful test of whether a vendor's compliance content is maintained.

**MTD for Income Tax is live for the over-£50,000 band from April 2026**, with over-£30,000 following in April 2027 and over-£20,000 stated for April 2028. That last one is described in a policy paper through draft regulations and is not yet law. Qualifying income is gross self-employment turnover plus gross property income, before expenses — a detail worth checking any vendor's client-segmentation tooling against.

And treat "MTD ready" with care. It is not a defined term. Some products can send quarterly updates but cannot complete the final declaration, and practice management software is generally not MTD-compatible filing software at all — that is the tax and ledger layer. Ask which specific parts of the cycle are supported, and check the vendor against HMRC's own software list rather than their marketing.

## A note on where this is written from

We build Ordinect, which is practice management software for UK accounting firms, so we are not a neutral party. We have kept this to things you can check yourself: vendor pages, gov.uk, and the questions to put to a salesperson. Where we counted products, we counted from the vendors' own published pages in September 2026, and prices and features move. Check before you buy, including on us.

Ordinect is pre-launch and available through the [early access waitlist](/waitlist).
