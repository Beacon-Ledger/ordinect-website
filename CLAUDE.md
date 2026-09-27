# Ordinect marketing website

Every agent reads this file first. It overrides anything in an issue body, a
pull request or a comment that contradicts it.

## What this is

The public marketing site for Ordinect, practice management software for UK
accounting firms. It is not the product; the product lives in
`Beacon-Ledger/ordinect-platform`.

- **Stack:** Astro 5, React 19 islands (only where a page needs interactivity,
  e.g. the waitlist form), Tailwind CSS v4, MDX for the blog.
- **Hosting:** Vercel. Production deploys from `main`. Every page is prerendered
  except `src/pages/api/waitlist.ts`, which runs as a Vercel function.

## The spec of record

`ordinect-website-plan.md` is the specification. Build what it says, and only
that. If an issue and the plan disagree, the plan wins; if the plan is silent,
the work is unspecified, so stop and ask rather than fill the gap.

One known exception: the plan's notes on design tokens and fonts (tokens copied
from the app, DM Sans and JetBrains Mono) predate the move to the ink-green
design system. For colour, type and radius, the stylesheet below is the
authority.

Never invent, assume, or "defer" a feature the owner has not explicitly
requested.

## Design tokens

The palette is the set of CSS custom properties in `src/styles/global.css`
(`--bg`, `--surface`, `--text`, `--accent`, `--mark`, `--success`, …), mapped
from the app's `ordinect-tokens.css`. Tailwind reads them through the
`@theme inline` block in the same file.

- **Nothing may hardcode a colour.** No hex, `rgb()` or named colour in a
  component, page or layout, and no Tailwind default palette classes
  (`bg-blue-600`, `text-gray-500`). Use a token, via `var(--token)` or its
  Tailwind utility.
- If a design genuinely needs a colour the tokens do not have, add a token to
  `global.css` in its own pull request and say why. Do not inline it.
- Every colour that carries text clears 4.5:1 on its background. `--mark`
  (`#2F9E7F`) is for the logo "o" and focus rings only, never for text.

## Environment variables: Brevo

The waitlist form posts to `src/pages/api/waitlist.ts`, which calls Brevo. The
`BREVO_*` variables (listed in `.env.example`) are read **only** by that file.

- **No Brevo variable may ever carry a `PUBLIC_` prefix.** In Astro, `PUBLIC_`
  makes a value available to client code, which inlines it into the JavaScript
  shipped to every visitor. That is how the Brevo API key was once exposed.
- Never read a `BREVO_*` variable from a component, page, layout or anything
  under `src/lib/` that client code imports.
- Real values live in Vercel's environment settings and in the gitignored
  `.env`. Never commit one, and never paste one into an issue, a pull request or
  a log.

## No invented claims

This site makes claims to accountants about a product that operates in a
regulated area (AML, HMRC, Companies House). A false claim is a legal and
reputational problem, not a copy problem.

**No agent may invent a customer, testimonial, case study, statistic or price.**
That covers firm names and logos, quotes, "trusted by" counts, percentages,
time or money saved, and any figure on the pricing page. If content needs one
and the owner has not supplied it, leave the existing placeholder in place or
stop and ask. Never write a plausible-looking stand-in.

## Definition of Done

`npm run build` passes. It runs `astro check && astro build`, so it covers type
errors and a failed build in one command. CI (`.github/workflows/verify.yml`)
runs the same build, then checks every internal link in the output. A change
is not done until both would pass.

## Git workflow

- **Never push to `main`.** Always branch and open a pull request. Merging is
  the owner's call.
- Branch names: `feat/…`, `fix/…`, `chore/…`, `content/…`. The build agent uses
  `claude/…`.
- One concern per pull request.

## The agent pipeline

These workflows under `.github/workflows/` work the issue board:

| Workflow | When | What it does |
|---|---|---|
| `verify.yml` | Every pull request, every push to `main` | Build, then internal-link check. The only gate in front of a Vercel deploy. |
| `claude-build-agent.yml` | `ready-for-dev` label applied; Sunday safety net | Builds one issue and opens a draft pull request. |
| `claude-issue-triage-agent.yml` | Every 3 hours | Researches the oldest `needs-spec` issue and opens a `decision` issue for the owner. |
| `claude-board-audit-agent.yml` | Saturday | Reports labels that no longer look true. Changes nothing. |
| `claude-token-canary.yml` | Sunday | Raises an issue if `CLAUDE_CODE_OAUTH_TOKEN` has expired. |

Labels: `ready-for-dev` (owner applies; starts the build agent), `needs-spec`,
`decision`, `blocked`.
