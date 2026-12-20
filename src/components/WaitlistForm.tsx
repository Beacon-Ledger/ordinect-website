import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import {
  INTENTS,
  INTENT_COPY,
  CLIENT_COUNTS,
  PM_TOOLS,
  AML_TOOLS,
  FOUNDING_INTERESTS,
  MAIN_PROBLEMS,
  MAX_PROBLEMS,
  NOTE_MAX,
  waitlistSchema,
  type Source,
  type Intent,
  type WaitlistData,
} from "@/lib/waitlist";
import { trackEvent } from "@/lib/analytics";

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

interface WaitlistFormProps {
  source?: Source;
  /**
   * Email and firm name already collected by an earlier step (the /fab funnel).
   * When set, those two fields are not shown again and their values are sent
   * as given.
   */
  prefill?: { email: string; firmName: string };
  /** Hide the intent choice; defaultIntent is sent. */
  hideIntent?: boolean;
  /** The intent selected at first. Defaults to demo. */
  defaultIntent?: Intent;
  /** Called after a successful submission in place of the built-in success panel. */
  onDone?: (intent: Intent) => void;
  /** Replaces the submit button's label. */
  submitLabel?: string;
}

export default function WaitlistForm({
  source = "website",
  prefill,
  hideIntent = false,
  defaultIntent = "demo",
  onDone,
  submitLabel,
}: WaitlistFormProps) {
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
    setValue,
    formState: { errors },
    reset,
  } = useForm<WaitlistData>({
    resolver: zodResolver(waitlistSchema),
    // The funnel is demo-led, so the demo path is what a visitor gets by default.
    defaultValues: {
      intent: defaultIntent,
      mainProblems: [],
      pmToolOther: "",
      mainProblemNote: "",
      ...(prefill ?? {}),
    },
  });

  const selectedIntent = watch("intent");
  const selectedTool = watch("pmTool");
  const selectedProblems = watch("mainProblems") ?? [];

  const onSubmit = async (data: WaitlistData) => {
    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          source,
          "contact-reference": honeypotRef.current?.value ?? "",
          elapsedMs: Date.now() - renderedAt.current,
        }),
      });

      const body = await response.json().catch(() => null);

      if (!response.ok || !body?.ok) {
        throw new Error(body?.message ?? "Something went wrong. Please try again.");
      }

      // Key event from the plan. Only fires when analytics consent is granted.
      // Sent before the onDone hand-off so /fab sign-ups (form_source FAB27)
      // are counted as well as /waitlist ones.
      trackEvent("waitlist_signup", { intent: data.intent, form_source: source });

      if (onDone) {
        setStatus("idle");
        onDone(data.intent);
        return;
      }

      setConfirmedIntent(data.intent);
      setStatus("success");
      reset({ intent: data.intent, mainProblems: [], pmToolOther: "", mainProblemNote: "" });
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
      {!hideIntent && (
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
      )}

      {!prefill && (
      <>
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
      </>
      )}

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


      <div>
        <label htmlFor="clientCount" className="mb-1 block text-sm font-medium" style={{ color: "var(--text)" }}>
          How many active clients does your practice have?
        </label>
        <select
          id="clientCount"
          {...register("clientCount")}
          aria-invalid={Boolean(errors.clientCount)}
          className="min-h-11 w-full rounded-lg border px-4 py-3 text-sm outline-none transition-colors"
          style={fieldStyle(Boolean(errors.clientCount))}
          defaultValue=""
        >
          <option value="" disabled>Select one</option>
          {CLIENT_COUNTS.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        {errors.clientCount && (
          <p className="mt-1 text-xs" style={{ color: "var(--danger)" }}>{errors.clientCount.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="pmTool" className="mb-1 block text-sm font-medium" style={{ color: "var(--text)" }}>
          What is your main practice management tool today?
        </label>
        <select
          id="pmTool"
          {...register("pmTool")}
          aria-invalid={Boolean(errors.pmTool)}
          className="min-h-11 w-full rounded-lg border px-4 py-3 text-sm outline-none transition-colors"
          style={fieldStyle(Boolean(errors.pmTool))}
          defaultValue=""
        >
          <option value="" disabled>Select one</option>
          {PM_TOOLS.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        {errors.pmTool && (
          <p className="mt-1 text-xs" style={{ color: "var(--danger)" }}>{errors.pmTool.message}</p>
        )}
        {selectedTool === "Other" && (
          <div className="mt-3">
            <label htmlFor="pmToolOther" className="mb-1 block text-sm" style={{ color: "var(--text)" }}>
              Which tool?
            </label>
            <input
              id="pmToolOther"
              type="text"
              maxLength={100}
              {...register("pmToolOther")}
              aria-invalid={Boolean(errors.pmToolOther)}
              className="min-h-11 w-full rounded-lg border px-4 py-3 text-sm outline-none transition-colors"
              style={fieldStyle(Boolean(errors.pmToolOther))}
            />
            {errors.pmToolOther && (
              <p className="mt-1 text-xs" style={{ color: "var(--danger)" }}>{errors.pmToolOther.message}</p>
            )}
          </div>
        )}
      </div>

      <div>
        <label htmlFor="amlTool" className="mb-1 block text-sm font-medium" style={{ color: "var(--text)" }}>
          How do you run your AML checks today?
        </label>
        <select
          id="amlTool"
          {...register("amlTool")}
          aria-invalid={Boolean(errors.amlTool)}
          className="min-h-11 w-full rounded-lg border px-4 py-3 text-sm outline-none transition-colors"
          style={fieldStyle(Boolean(errors.amlTool))}
          defaultValue=""
        >
          <option value="" disabled>Select one</option>
          {AML_TOOLS.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        {errors.amlTool && (
          <p className="mt-1 text-xs" style={{ color: "var(--danger)" }}>{errors.amlTool.message}</p>
        )}
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium" style={{ color: "var(--text)" }}>
          Would you like one of the founding places?
        </legend>
        {FOUNDING_INTERESTS.map((o) => (
          <label key={o} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm" style={{ color: "var(--text)" }}>
            <input
              type="radio"
              value={o}
              {...register("foundingInterest")}
              className="h-5 w-5 shrink-0"
              style={{ accentColor: "var(--accent)" }}
            />
            {o}
          </label>
        ))}
        {errors.foundingInterest && (
          <p className="text-xs" style={{ color: "var(--danger)" }}>{errors.foundingInterest.message}</p>
        )}
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium" style={{ color: "var(--text)" }}>
          What would you most like your practice software to fix? Pick up to two. (Optional)
        </legend>
        {MAIN_PROBLEMS.map((o) => {
          const checked = selectedProblems.includes(o);
          const atLimit = selectedProblems.length >= MAX_PROBLEMS && !checked;
          return (
            <label
              key={o}
              className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"
              style={{ color: atLimit ? "var(--text-muted)" : "var(--text)" }}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={atLimit}
                onChange={() =>
                  setValue(
                    "mainProblems",
                    checked ? selectedProblems.filter((p) => p !== o) : [...selectedProblems, o],
                    { shouldValidate: true }
                  )
                }
                className="h-5 w-5 shrink-0"
                style={{ accentColor: "var(--accent)" }}
              />
              {o}
            </label>
          );
        })}
        {errors.mainProblems && (
          <p className="text-xs" style={{ color: "var(--danger)" }}>
            {errors.mainProblems.message ?? "Please check your choices"}
          </p>
        )}
        <div className="pt-2">
          <label htmlFor="mainProblemNote" className="mb-1 block text-sm" style={{ color: "var(--text)" }}>
            Anything else? (Optional, up to {NOTE_MAX} characters)
          </label>
          <textarea
            id="mainProblemNote"
            rows={3}
            maxLength={NOTE_MAX}
            {...register("mainProblemNote")}
            aria-invalid={Boolean(errors.mainProblemNote)}
            className="w-full rounded-lg border px-4 py-3 text-sm outline-none transition-colors"
            style={fieldStyle(Boolean(errors.mainProblemNote))}
          />
          {errors.mainProblemNote && (
            <p className="mt-1 text-xs" style={{ color: "var(--danger)" }}>{errors.mainProblemNote.message}</p>
          )}
        </div>
      </fieldset>

      {/*
        Honeypot. Hidden from people and assistive tech; bots that fill every
        input in the DOM give themselves away. Never remove the aria-hidden or
        tabIndex — a screen reader reaching this field would fail the form.
      */}
      <div aria-hidden="true" className="absolute h-0 w-0 overflow-hidden opacity-0">
        <input
          id="contact-reference"
          ref={honeypotRef}
          type="text"
          name="contact-reference"
          aria-label=""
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
          : submitLabel
            ? submitLabel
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
