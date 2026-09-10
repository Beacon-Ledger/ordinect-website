import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import {
  INTENTS,
  INTENT_COPY,
  waitlistSchema,
  type Intent,
  type WaitlistData,
} from "@/lib/waitlist";

type FormStatus = "idle" | "submitting" | "success" | "error";

const FIRM_SIZE_OPTIONS: { value: string; label: string }[] = [
  { value: "1", label: "Solo practitioner" },
  { value: "2-5", label: "2-5 people" },
  { value: "6-20", label: "6-20 people" },
  { value: "21-50", label: "21-50 people" },
  { value: "50+", label: "50+ people" },
];

const fieldStyle = (hasError: boolean) => ({
  backgroundColor: "var(--surface)",
  borderColor: hasError ? "var(--danger)" : "var(--border)",
  color: "var(--text)",
});

export default function WaitlistForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmedIntent, setConfirmedIntent] = useState<Intent>("demo");

  // Captured when the island hydrates, so the server can tell a considered
  // submission from an instant one. Not a security control — see /api/waitlist.
  const renderedAt = useRef<number>(Date.now());

  // The honeypot is deliberately outside react-hook-form: RHF only collects
  // fields it registered, so reading the DOM node directly is what makes a
  // bot's input visible to us at all.
  const honeypotRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<WaitlistData>({
    resolver: zodResolver(waitlistSchema),
    // The funnel is demo-led, so the demo path is what a visitor gets by default.
    defaultValues: { intent: "demo" },
  });

  const selectedIntent = watch("intent");

  const onSubmit = async (data: WaitlistData) => {
    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          company: honeypotRef.current?.value ?? "",
          elapsedMs: Date.now() - renderedAt.current,
        }),
      });

      const body = await response.json().catch(() => null);

      if (!response.ok || !body?.ok) {
        throw new Error(body?.message ?? "Something went wrong. Please try again.");
      }

      setConfirmedIntent(data.intent);
      setStatus("success");
      reset({ intent: data.intent });
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    }
  };

  if (status === "success") {
    return (
      <div
        className="mx-auto max-w-md rounded-xl border p-8 text-center"
        style={{
          backgroundColor: "var(--success-soft)",
          borderColor: "var(--success)",
        }}
        role="status"
      >
        <h3 className="text-lg font-semibold" style={{ color: "var(--text)" }}>
          One more step — check your inbox
        </h3>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-sec)" }}>
          We've sent you a confirmation email. Click the link inside to confirm
          {confirmedIntent === "demo"
            ? " and we'll be in touch to arrange your demo."
            : " and we'll let you know when early access opens."}
        </p>
        <p className="mt-3 text-xs" style={{ color: "var(--text-muted)" }}>
          Nothing arrives until you confirm — that's how we keep our list clean
          and your consent on record.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-md space-y-5">
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium" style={{ color: "var(--text)" }}>
          How would you like to start?
        </legend>

        {INTENTS.map((intent) => {
          const isSelected = selectedIntent === intent;
          const isPrimary = intent === "demo";
          return (
            <label
              key={intent}
              className="flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors"
              style={{
                backgroundColor: isSelected ? "var(--accent-soft)" : "var(--surface)",
                borderColor: isSelected ? "var(--accent)" : "var(--border)",
              }}
            >
              <input
                type="radio"
                value={intent}
                {...register("intent")}
                className="mt-1 h-4 w-4 shrink-0"
                style={{ accentColor: "var(--accent)" }}
              />
              <span>
                <span
                  className="block text-sm font-medium"
                  style={{ color: "var(--text)" }}
                >
                  {INTENT_COPY[intent].label}
                  {isPrimary && (
                    <span
                      className="ml-2 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                      style={{
                        backgroundColor: "var(--accent)",
                        color: "#FFFFFF",
                      }}
                    >
                      Recommended
                    </span>
                  )}
                </span>
                <span
                  className="mt-1 block text-xs leading-relaxed"
                  style={{ color: "var(--text-sec)" }}
                >
                  {INTENT_COPY[intent].description}
                </span>
              </span>
            </label>
          );
        })}

        {errors.intent && (
          <p className="text-xs" style={{ color: "var(--danger)" }}>
            {errors.intent.message}
          </p>
        )}
      </fieldset>

      <div>
        <input
          type="email"
          autoComplete="email"
          placeholder="Work email"
          aria-label="Work email"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
          className="w-full rounded-lg border px-4 py-3 text-sm outline-none transition-colors"
          style={fieldStyle(Boolean(errors.email))}
        />
        {errors.email && (
          <p className="mt-1 text-xs" style={{ color: "var(--danger)" }}>
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <input
          type="text"
          autoComplete="organization"
          placeholder="Firm name"
          aria-label="Firm name"
          aria-invalid={Boolean(errors.firmName)}
          {...register("firmName")}
          className="w-full rounded-lg border px-4 py-3 text-sm outline-none transition-colors"
          style={fieldStyle(Boolean(errors.firmName))}
        />
        {errors.firmName && (
          <p className="mt-1 text-xs" style={{ color: "var(--danger)" }}>
            {errors.firmName.message}
          </p>
        )}
      </div>

      <div>
        <select
          {...register("firmSize")}
          aria-label="Firm size"
          aria-invalid={Boolean(errors.firmSize)}
          className="w-full rounded-lg border px-4 py-3 text-sm outline-none transition-colors"
          style={fieldStyle(Boolean(errors.firmSize))}
          defaultValue=""
        >
          <option value="" disabled>
            Firm size
          </option>
          {FIRM_SIZE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.firmSize && (
          <p className="mt-1 text-xs" style={{ color: "var(--danger)" }}>
            {errors.firmSize.message}
          </p>
        )}
      </div>

      {/*
        Honeypot. Hidden from people and assistive tech; bots that fill every
        input in the DOM give themselves away. Never remove the aria-hidden or
        tabIndex — a screen reader reaching this field would fail the form.
      */}
      <div aria-hidden="true" className="absolute h-0 w-0 overflow-hidden opacity-0">
        <label htmlFor="company">Company (leave this field empty)</label>
        <input
          id="company"
          ref={honeypotRef}
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {status === "error" && (
        <p className="text-sm" style={{ color: "var(--danger)" }} role="alert">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="w-full rounded-lg px-6 py-3 text-sm font-medium text-white transition-colors disabled:opacity-60"
        style={{ backgroundColor: "var(--accent)" }}
      >
        {status === "submitting"
          ? "Submitting..."
          : selectedIntent === "waitlist"
            ? "Join the waitlist"
            : "Book my demo"}
      </button>

      <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
        We'll email you to confirm before adding you to anything. No spam,
        unsubscribe any time. See our{" "}
        <a href="/privacy" className="underline" style={{ color: "var(--text-sec)" }}>
          privacy policy
        </a>
        .
      </p>
    </form>
  );
}
