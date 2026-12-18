import type { APIRoute } from "astro";
import {
  MIN_FILL_MS,
  fabStartSubmissionSchema,
  waitlistSubmissionSchema,
  type Intent,
} from "@/lib/waitlist";

// Runs as a Vercel function. Everything else on the site stays prerendered.
export const prerender = false;

const BREVO_DOI_ENDPOINT = "https://api.brevo.com/v3/contacts/doubleOptinConfirmation";

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/**
 * Bots get the same 200 a human does. Telling a scraper which signal caught
 * it just tells it what to fix, and a silent accept costs us nothing.
 */
function silentlyAccept() {
  return json({ ok: true }, 200);
}

interface BrevoConfig {
  apiKey: string;
  templateId: number;
  redirectionUrl: string;
  listIds: Record<Intent, number>;
}

function readConfig(env: Record<string, string | undefined>): BrevoConfig {
  const required = (name: string): string => {
    const value = env[name];
    if (!value) throw new Error(`Missing environment variable: ${name}`);
    return value;
  };

  const asNumber = (name: string): number => {
    const raw = required(name);
    const parsed = Number(raw);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      throw new Error(`Environment variable ${name} must be a positive integer`);
    }
    return parsed;
  };

  return {
    apiKey: required("BREVO_API_KEY"),
    templateId: asNumber("BREVO_DOI_TEMPLATE_ID"),
    redirectionUrl: required("BREVO_DOI_REDIRECT_URL"),
    listIds: {
      demo: asNumber("BREVO_LIST_ID_DEMO"),
      waitlist: asNumber("BREVO_LIST_ID_WAITLIST"),
    },
  };
}

export const POST: APIRoute = async ({ request }) => {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, message: "Malformed request." }, 400);
  }

  if (
    typeof payload === "object" &&
    payload !== null &&
    (payload as { stage?: unknown }).stage === "start"
  ) {
    return handleFabStart(payload);
  }

  const parsed = waitlistSubmissionSchema.safeParse(payload);
  if (!parsed.success) {
    // A populated honeypot fails max(0) and lands here too — but so does a
    // genuine validation slip, so only the honeypot gets the silent treatment.
    const honeypotTripped = parsed.error.issues.some(
      (issue) => issue.path[0] === "contact-reference"
    );
    if (honeypotTripped) return silentlyAccept();

    return json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Please check your details.",
      },
      400
    );
  }

  const {
    email,
    firmName,
    firmSize,
    intent,
    elapsedMs,
    clientCount,
    pmTool,
    pmToolOther,
    amlTool,
    foundingInterest,
    mainProblems,
    mainProblemNote,
    source,
  } = parsed.data;

  // Submission-timing check. elapsedMs is measured client-side, so a determined
  // bot can forge it — this filters naive form-fillers, nothing more. Real
  // abuse protection would need server-issued tokens or a challenge.
  //
  // The upper bound is enforced by the schema, which returns a "please refresh"
  // message rather than accepting silently: a stale value catches no bots (one
  // would simply send a fresh number) and silently dropping it would tell a real
  // visitor to check an inbox that never receives anything.
  if (elapsedMs < MIN_FILL_MS) {
    return silentlyAccept();
  }

  let config: BrevoConfig;
  try {
    config = readConfig(import.meta.env as unknown as Record<string, string | undefined>);
  } catch (err) {
    console.error("[waitlist] configuration error:", err);
    return json(
      { ok: false, message: "We couldn't process that right now. Please try again shortly." },
      500
    );
  }

  try {
    const response = await fetch(BREVO_DOI_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "api-key": config.apiKey,
      },
      body: JSON.stringify({
        email,
        // Brevo sends the confirmation email and only adds the contact to
        // these lists once the recipient clicks through. That click is our
        // record of consent — we never write to a list directly.
        includeListIds: [config.listIds[intent]],
        templateId: config.templateId,
        redirectionUrl: config.redirectionUrl,
        attributes: {
          FIRM_NAME: firmName,
          FIRM_SIZE: firmSize,
          INTENT: intent,
          CLIENT_COUNT: clientCount,
          PM_TOOL: pmTool,
          PM_TOOL_OTHER: pmTool === "Other" ? pmToolOther : "",
          AML_TOOL: amlTool,
          FOUNDING_INTEREST: foundingInterest,
          MAIN_PROBLEMS: mainProblems.join("; "),
          MAIN_PROBLEM_NOTE: mainProblemNote,
          SOURCE: source,
        },
      }),
    });

    // DOI returns 201 with an empty body on success.
    if (response.status === 201 || response.ok) {
      // Copy every completed sign-up to the owner's inbox. Best effort: the
      // sign-up has already succeeded, so a failed email never reaches the visitor.
      await notifyOwner(
        `New Ordinect ${intent === "demo" ? "demo request" : "waitlist sign-up"}: ${firmName}`,
        `<p>A firm has completed the ${escapeHtml(source)} sign-up form. They will be added ` +
          `to the Brevo list once they click the confirmation email.</p>` +
          `<table cellpadding="4">` +
          [
            ["Firm", firmName],
            ["Email", email],
            ["Wants", intent === "demo" ? "A demo" : "To be kept posted"],
            ["Firm size", firmSize],
            ["Active clients", clientCount],
            ["Current tool", pmTool === "Other" ? `Other: ${pmToolOther}` : pmTool],
            ["AML checks", amlTool],
            ["Founding place", foundingInterest],
            ["Wants fixed", mainProblems.join("; ") || "(not given)"],
            ["Note", mainProblemNote || "(none)"],
            ["Source", source],
          ]
            .map(([k, v]) => `<tr><td><strong>${k}</strong></td><td>${escapeHtml(String(v))}</td></tr>`)
            .join("") +
          `</table>`,
        email
      );
      return json({ ok: true }, 200);
    }

    const body = await response.json().catch(() => null);

    // Already confirmed on this list. Nothing to do, and telling the visitor
    // "you're already registered" leaks who is on the list to anyone probing.
    if (body?.code === "duplicate_parameter") {
      return json({ ok: true }, 200);
    }

    console.error("[waitlist] Brevo rejected submission:", response.status, body);
    return json(
      { ok: false, message: "We couldn't process that right now. Please try again shortly." },
      502
    );
  } catch (err) {
    console.error("[waitlist] Brevo request failed:", err);
    return json(
      { ok: false, message: "We couldn't reach our email provider. Please try again shortly." },
      502
    );
  }
};

const BREVO_EMAIL_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Email the owner (BREVO_NOTIFY_TO, from BREVO_NOTIFY_SENDER) through Brevo's
 * transactional endpoint, with reply-to set to the visitor. Never throws and
 * never fails a request: problems are logged.
 */
async function notifyOwner(subject: string, htmlContent: string, replyTo: string): Promise<void> {
  const env = import.meta.env as unknown as Record<string, string | undefined>;
  const apiKey = env.BREVO_API_KEY;
  const notifyTo = env.BREVO_NOTIFY_TO;
  const sender = env.BREVO_NOTIFY_SENDER;
  if (!apiKey || !notifyTo || !sender) {
    console.error("[waitlist] owner notification not configured (BREVO_NOTIFY_TO / BREVO_NOTIFY_SENDER)");
    return;
  }
  try {
    const response = await fetch(BREVO_EMAIL_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        sender: { email: sender, name: "Ordinect website" },
        to: [{ email: notifyTo }],
        replyTo: { email: replyTo },
        subject: subject.slice(0, 150),
        htmlContent,
      }),
    });
    if (!response.ok) {
      const body = await response.text().catch(() => "");
      console.error("[waitlist] owner notification rejected:", response.status, body);
    }
  } catch (err) {
    console.error("[waitlist] owner notification failed:", err);
  }
}

/**
 * Step 1 of the /fab funnel. Emails the owner the visitor's email and firm
 * name so the lead survives even if they never finish step 2. Writes to no
 * list and sends nothing to the visitor: their consent is still taken only by
 * the double opt-in that step 2 sends.
 *
 * Failures are logged and the visitor is still let through to step 2, which
 * carries the same details; a notification problem must not stop a sign-up.
 */
async function handleFabStart(payload: unknown): Promise<Response> {
  const parsed = fabStartSubmissionSchema.safeParse(payload);
  if (!parsed.success) {
    const honeypotTripped = parsed.error.issues.some(
      (issue) => issue.path[0] === "contact-reference"
    );
    if (honeypotTripped) return silentlyAccept();
    return json(
      { ok: false, message: parsed.error.issues[0]?.message ?? "Please check your details." },
      400
    );
  }

  const { email, firmName, source, elapsedMs } = parsed.data;
  if (elapsedMs < MIN_FILL_MS) return silentlyAccept();

  await notifyOwner(
    `New ${source} lead: ${firmName}`,
    `<p>Someone tapped "Book my demo" on /fab.</p>` +
      `<p><strong>Firm:</strong> ${escapeHtml(firmName)}<br>` +
      `<strong>Email:</strong> ${escapeHtml(email)}<br>` +
      `<strong>Source:</strong> ${escapeHtml(source)}</p>` +
      `<p>If they finish step 2 you will get a second email with their answers. ` +
      `If not, this email is the only record.</p>`,
    email
  );

  return json({ ok: true }, 200);
}

// Anything that isn't a POST gets a clear answer rather than a stack trace.
export const ALL: APIRoute = () =>
  json({ ok: false, message: "Method not allowed." }, 405);
