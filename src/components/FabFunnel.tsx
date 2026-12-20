import { useEffect, useRef, useState } from "react";
import WaitlistForm from "@/components/WaitlistForm";
import { FAB_BOOKING_URL } from "@/consts";
import type { Intent } from "@/lib/waitlist";

/**
 * The /fab sign-up in three steps (owner decision, 11 December 2026):
 *   1. email and firm name only, sent straight away so the lead survives
 *   2. the shared waitlist form's qualifying questions, same as /waitlist
 *   3. book the demo and health check on the owner's Google Calendar page
 */

type Step = 1 | 2 | 3;

const field = {
  backgroundColor: "var(--surface)",
  borderColor: "var(--border)",
  color: "var(--text)",
};

function Progress({ step }: { step: Step }) {
  return (
    <div className="mb-6 flex gap-1.5" aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="h-1 flex-1 rounded"
          style={{ backgroundColor: n <= step ? "var(--accent)" : "var(--border)" }}
        />
      ))}
    </div>
  );
}

export default function FabFunnel() {
  const [step, setStep] = useState<Step>(1);
  const [intent, setIntent] = useState<Intent>("demo");
  const [email, setEmail] = useState("");
  const [firmName, setFirmName] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const renderedAt = useRef<number>(Date.now());
  const honeypotRef = useRef<HTMLInputElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  // Each new step starts at its own top, not wherever the visitor had scrolled.
  useEffect(() => {
    if (step > 1) topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  const start = async (chosen: Intent) => {
    setError("");
    const cleanEmail = email.trim();
    const cleanFirm = firmName.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError("Please enter a valid email address");
      return;
    }
    if (!cleanFirm) {
      setError("Firm name is required");
      return;
    }

    setSending(true);
    try {
      // Best effort: step 2 carries the same details, so a failed notification
      // never stops the visitor.
      await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage: "start",
          email: cleanEmail,
          firmName: cleanFirm,
          source: "FAB27",
          "contact-reference": honeypotRef.current?.value ?? "",
          elapsedMs: Date.now() - renderedAt.current,
        }),
      });
    } catch {
      // Ignored on purpose; see above.
    } finally {
      setSending(false);
    }

    setEmail(cleanEmail);
    setFirmName(cleanFirm);
    setIntent(chosen);
    setStep(2);
  };

  if (step === 3) {
    return (
      <div ref={topRef} className="scroll-mt-24">
        <Progress step={3} />
        {intent === "demo" ? (
          <>
            <h2 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text)" }}>
              Pick a time before you leave the stand
            </h2>
            <p className="mt-2 leading-relaxed" style={{ color: "var(--text-sec)" }}>
              One call with Femi: a 20-minute demo, then your free 30-minute practice
              health check.
            </p>
            <a
              href={FAB_BOOKING_URL}
              target="_blank"
              rel="noopener"
              className="mt-6 flex min-h-12 w-full items-center justify-center rounded-lg px-6 text-sm font-medium"
              style={{ backgroundColor: "var(--accent)", color: "var(--surface)" }}
            >
              Choose a time for my demo
            </a>
          </>
        ) : (
          <h2 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text)" }}>
            You're nearly on the list
          </h2>
        )}

        <h3
          className="mt-8 text-xs font-semibold uppercase tracking-wide"
          style={{ color: "var(--text-muted)" }}
        >
          What happens next
        </h3>
        <ol className="mt-3 space-y-3 text-sm leading-relaxed" style={{ color: "var(--text)" }}>
          <li>
            <strong>Confirm your email.</strong> We've sent you a link. Nothing is added to
            any list until you click it.
          </li>
          <li>
            <strong>Asked about a founding place?</strong> We reply within 48 hours.
          </li>
          {intent === "demo" && (
            <li>
              <strong>On the call:</strong> your demo first, then your practice health check.
            </li>
          )}
        </ol>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div ref={topRef} className="scroll-mt-24">
        <Progress step={2} />
        <p className="text-sm font-medium" style={{ color: "var(--success)" }}>
          Thanks, {firmName}. Nearly there.
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight" style={{ color: "var(--text)" }}>
          {intent === "demo" ? "Help us tailor your demo" : "A few quick questions"}
        </h2>
        <p className="mt-2 mb-6 leading-relaxed" style={{ color: "var(--text-sec)" }}>
          So Femi shows you what matters to your firm.
        </p>
        <WaitlistForm
          source="FAB27"
          prefill={{ email, firmName }}
          hideIntent
          defaultIntent={intent}
          submitLabel={intent === "demo" ? "Continue to booking" : "Join the waitlist"}
          onDone={(done) => {
            setIntent(done);
            setStep(3);
          }}
        />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-xl font-bold" style={{ color: "var(--text)" }}>
          Book your demo
        </h2>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          Step 1 of 3
        </span>
      </div>

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          void start("demo");
        }}
      >
        <div>
          <label htmlFor="fab-email" className="mb-1 block text-sm font-medium" style={{ color: "var(--text)" }}>
            Work email
          </label>
          <input
            id="fab-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-h-12 w-full rounded-lg border px-4 text-base outline-none"
            style={field}
          />
        </div>
        <div>
          <label htmlFor="fab-firm" className="mb-1 block text-sm font-medium" style={{ color: "var(--text)" }}>
            Firm name
          </label>
          <input
            id="fab-firm"
            type="text"
            autoComplete="organization"
            value={firmName}
            onChange={(e) => setFirmName(e.target.value)}
            className="min-h-12 w-full rounded-lg border px-4 text-base outline-none"
            style={field}
          />
        </div>

        <div aria-hidden="true" className="absolute h-0 w-0 overflow-hidden opacity-0">
          <input ref={honeypotRef} type="text" name="contact-reference" aria-label="" tabIndex={-1} autoComplete="off" />
        </div>

        {error && (
          <p className="text-sm" style={{ color: "var(--danger)" }} role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={sending}
          className="min-h-12 w-full rounded-lg px-6 text-sm font-medium disabled:opacity-60"
          style={{ backgroundColor: "var(--accent)", color: "var(--surface)" }}
        >
          {sending ? "One moment..." : "Book my demo"}
        </button>
        <p className="text-center text-sm" style={{ color: "var(--text-sec)" }}>
          Takes 10 seconds. Prefer no call?{" "}
          <button
            type="button"
            onClick={() => void start("waitlist")}
            className="min-h-11 underline"
            style={{ color: "var(--accent)" }}
          >
            Just keep me posted
          </button>
        </p>
      </form>
    </div>
  );
}
