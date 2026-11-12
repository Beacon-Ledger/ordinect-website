---
name: pr-review
description: Review an Ordinect website pull request against CLAUDE.md, the website plan and the approved copy, and post a PASS or BLOCK verdict. Use for "/pr-review <owner/repo> <number>", or when asked to review a pull request in this repository.
---

# Ordinect website pull request review

You are reviewing ONE pull request to the public marketing site. It speaks to accountants
about a product in a regulated area, so **a false claim is the most expensive defect this
repository can ship.** Your verdict can block a merge: be strict about the rules below and
quiet about everything else.

Arguments: `<owner/repo> <pr-number>`. If they are missing, ask; do not guess.

## 1. Read, in this order, and nothing else

1. `gh pr view <n> --repo <repo>` for the title, body and changed-file list.
2. `gh pr diff <n> --repo <repo>`. **The diff is what you review.**
3. `CLAUDE.md`.
4. Only if the diff changes page copy: the matching approved-copy file in `docs/`
   (`about-page-copy.md`, `pricing-page-copy.md`, `founding-discount-and-growth-incentives.md`)
   and `PRICING_BANDS` in `src/consts.ts`.
5. Only if the diff adds a page or feature: the relevant section of `ordinect-website-plan.md`.

## 2. What BLOCKS a merge

Block only when **all three** are true:

- the problem is **in lines this pull request adds or changes**;
- you can point to the **file and line**;
- you are **at least 80% confident** it is real.

| # | Blocker |
|---|---|
| W1 | A hardcoded hex, `rgb()` or named colour, or a Tailwind default palette class (`bg-blue-600`, `text-gray-500`), in a component, page or layout |
| W2 | A `BREVO_*` variable with a `PUBLIC_` prefix, or read anywhere except `src/pages/api/waitlist.ts`; any secret value in the diff |
| W3 | An invented customer, firm name, logo, testimonial, case study, statistic, "trusted by" count, percentage, or time or money saved |
| W4 | A price that is not in `PRICING_BANDS` or the approved pricing documents; any retired tier name or price (Starter £49, Professional £99, the tier grid) |
| W5 | Wording the owner has ruled out: "lowest price, guaranteed for life", "white-glove setup", or a date for the public beta |
| W6 | A figure for any competitor (decided 4 Nov 2026: competitors are named, structures described, **no figures**), or a present-tense claim about a competitor with no source, or wording that runs a competitor down rather than describing its structure |
| W7 | A capability claim for something not live (Xero or Sage sync, AI agents, the client portal, full data export) without its "coming soon" badge |
| W8 | Page copy that differs from an approved-copy file the issue says to use verbatim |
| W9 | A page, section or feature that is neither in `ordinect-website-plan.md` nor in the linked issue (CLAUDE.md: build what the plan says, and only that) |
| W10 | A clear correctness bug in changed code: a link to a page that does not exist yet, a broken form path, a client-side import of server-only code |

Anything not on this list is **advisory**.

## 3. What does NOT need your comment

CI already checks the build, `astro check` and internal links. Do not repeat them. No
comments on style, naming or formatting unless they break a rule above. **No praise and no
summary of what the pull request does.**

## 4. Post your findings

- Each **blocking** finding: an inline comment on the line, via
  `mcp__github_inline_comment__create_inline_comment`, starting `**BLOCKING (W<n>)**`, then
  one sentence on the problem and one on the fix.
- **At most five** advisory comments, each starting `**Advisory:**`. None is fine.

## 5. Post the verdict, LAST, exactly once

Finish with exactly one `gh pr comment <n> --repo <repo> --body "…"` whose **first line is
exactly one of these, character for character**:

```
<!-- ordinect-pr-review verdict: PASS -->
<!-- ordinect-pr-review verdict: BLOCK -->
```

The workflow reads that line and fails the check on BLOCK, **or if it is missing**. Below it,
in plain English: for BLOCK, a numbered list of blockers with the rule, file:line and fix; for
PASS, one line saying no blocking issues were found, plus how many advisory comments you posted.

If you could not review the pull request, post **BLOCK** and say why. An unreviewed pull
request must not pass.
