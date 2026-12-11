import { z } from "zod";

/**
 * Shared between the React island and the /api/waitlist function so the
 * client and server can never disagree about what a valid submission is.
 * The server re-validates regardless — client-side checks are a courtesy
 * to the user, not a control.
 */

export const INTENTS = ["demo", "waitlist"] as const;
export type Intent = (typeof INTENTS)[number];

export const FIRM_SIZES = ["1", "2-5", "6-20", "21-50", "50+"] as const;

/** Minimum time a genuine human takes to fill three fields. */
export const MIN_FILL_MS = 3_000;
/** Beyond this the timestamp is stale (tab left open, or a replayed value). */
export const MAX_FILL_MS = 2 * 60 * 60 * 1000;

// "Up to 5" is the free band, so it is split from 6–25 (owner, 11 December 2026).
export const CLIENT_COUNTS = ["Up to 5", "6–25", "26–100", "101–250", "More than 250"] as const;

export const PM_TOOLS = [
  "None yet (spreadsheets and email)",
  "Karbon",
  "TaxDome",
  "Engager",
  "Pixie",
  "IRIS (Senta or Elements)",
  "Xero Practice Manager",
  "Sodium",
  "Other",
] as const;

/** How the firm runs its AML checks today (owner, 11 December 2026). */
export const AML_TOOLS = [
  "None yet (checks done by hand)",
  "Xama",
  "SmartSearch",
  "Credas",
  "Amiqus",
  "Other",
] as const;

export const FOUNDING_INTERESTS = [
  "Yes, tell me about a founding place",
  "Just keep me on the waitlist",
] as const;

export const MAIN_PROBLEMS = [
  "Chasing clients for documents and information",
  "Onboarding and AML checks",
  "Missed deadlines or losing track of work",
  "Too many separate tools",
  "Cost that rises with every user",
  "Something else",
] as const;

export const MAX_PROBLEMS = 2;
export const NOTE_MAX = 500;

/** The only values the server will store. Never taken from the browser as free text. */
export const SOURCES = ["website", "FAB27"] as const;
export type Source = (typeof SOURCES)[number];

const pick = <T extends readonly [string, ...string[]]>(values: T, message: string) =>
  z.enum(values, { errorMap: () => ({ message }) });

const waitlistObject = z.object({
  email: z.string().email("Please enter a valid email address"),
  firmName: z.string().trim().min(1, "Firm name is required").max(200),
  // errorMap rather than required_error: the latter only fires when the value
  // is missing, so a hand-crafted POST with a junk value would otherwise echo
  // Zod's raw "Invalid enum value..." text back to the visitor.
  firmSize: z.enum(FIRM_SIZES, {
    errorMap: () => ({ message: "Please select your firm size" }),
  }),
  intent: z.enum(INTENTS, {
    errorMap: () => ({ message: "Please choose how you'd like to get started" }),
  }),
  clientCount: pick(CLIENT_COUNTS, "Please select how many active clients you have"),
  pmTool: pick(PM_TOOLS, "Please select your main practice management tool"),
  pmToolOther: z.string().trim().max(100).optional().default(""),
  amlTool: pick(AML_TOOLS, "Please select how you run AML checks today"),
  foundingInterest: pick(FOUNDING_INTERESTS, "Please tell us if you'd like a founding place"),
  mainProblems: z
    .array(pick(MAIN_PROBLEMS, "Please choose from the list"))
    .max(MAX_PROBLEMS, `Please pick up to ${MAX_PROBLEMS}`)
    .optional()
    .default([]),
  mainProblemNote: z
    .string()
    .trim()
    .max(NOTE_MAX, `Please keep this to ${NOTE_MAX} characters or fewer`)
    .optional()
    .default(""),
  source: z.enum(SOURCES).optional().default("website"),
});

// Cross-field rules, applied to both the form schema and the wire schema.
function checkRules(
  d: Pick<z.infer<typeof waitlistObject>, "pmTool" | "pmToolOther" | "mainProblems">,
  ctx: z.RefinementCtx
) {
  if (d.pmTool === "Other" && d.pmToolOther.length === 0) {
    ctx.addIssue({ code: "custom", path: ["pmToolOther"], message: "Please tell us which tool" });
  }
  if (new Set(d.mainProblems).size !== d.mainProblems.length) {
    ctx.addIssue({ code: "custom", path: ["mainProblems"], message: "Please choose each option once" });
  }
}

export const waitlistSchema = waitlistObject.superRefine(checkRules);

export type WaitlistData = z.input<typeof waitlistSchema>;

/** What actually goes over the wire: the form data plus two bot signals. */
const waitlistWireObject = waitlistObject.extend({
  /**
   * Honeypot. Hidden from humans via CSS and aria-hidden; bots that fill
   * every field in the DOM will populate it. Must arrive empty.
   */
  "contact-reference": z.string().max(0).optional().default(""),
  /**
   * How long the form was on screen before submission, in ms, measured
   * entirely in the browser. Sent as an elapsed duration rather than an
   * absolute timestamp so a skewed device clock can't make a genuine
   * submission look instantaneous.
   */
  elapsedMs: z
    .number()
    .int()
    .nonnegative("Something went wrong timing your submission. Please refresh and try again.")
    .max(MAX_FILL_MS, "This page has been open a while. Please refresh and try again."),
});

export const waitlistSubmissionSchema = waitlistWireObject.superRefine(checkRules);

export type WaitlistSubmission = z.infer<typeof waitlistSubmissionSchema>;

/**
 * Step 1 of the /fab funnel: email and firm name only, sent the moment the
 * visitor taps "Book my demo", so a lead is not lost if they walk away before
 * the qualifying questions. It notifies the owner by email and adds nothing to
 * any Brevo list: consent is still recorded only by the double opt-in that the
 * full submission in step 2 sends.
 */
export const fabStartSubmissionSchema = z.object({
  stage: z.literal("start"),
  email: z.string().email("Please enter a valid email address"),
  firmName: z.string().trim().min(1, "Firm name is required").max(200),
  source: z.enum(SOURCES),
  "contact-reference": z.string().max(0).optional().default(""),
  elapsedMs: z
    .number()
    .int()
    .nonnegative("Something went wrong timing your submission. Please refresh and try again.")
    .max(MAX_FILL_MS, "This page has been open a while. Please refresh and try again."),
});

export type FabStartSubmission = z.infer<typeof fabStartSubmissionSchema>;

export const INTENT_COPY: Record<
  Intent,
  { label: string; description: string }
> = {
  demo: {
    label: "Show me a demo",
    description:
      "A 20-minute walkthrough with our team, tailored to how your firm works.",
  },
  waitlist: {
    label: "Just keep me posted",
    description:
      "We'll email you when early access opens. No call, no pressure.",
  },
};
