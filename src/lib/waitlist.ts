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

export const waitlistSchema = z.object({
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
});

export type WaitlistData = z.infer<typeof waitlistSchema>;

/** What actually goes over the wire: the form data plus two bot signals. */
export const waitlistSubmissionSchema = waitlistSchema.extend({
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

export type WaitlistSubmission = z.infer<typeof waitlistSubmissionSchema>;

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
