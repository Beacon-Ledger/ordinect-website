import { useEffect, useState } from "react";
import { PRICING_BANDS } from "@/consts";
import {
  CALCULATOR_DEFAULT,
  CALCULATOR_MAX,
  SLIDER_RESOLUTION,
  bandFor,
  clampClients,
  clientsFromPosition,
  formatPounds,
  formatUnit,
  monthlyTotalPence,
  positionFromClients,
  unitPricePence,
} from "@/lib/pricing";

export default function PricingCalculator() {
  const [clients, setClients] = useState(CALCULATOR_DEFAULT);
  // What is in the box while it is being typed. "" and "4" are both valid
  // mid-edit states that must not be clamped to 1 under the person's cursor.
  const [typed, setTyped] = useState(String(CALCULATOR_DEFAULT));

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("pricing:clients", { detail: clients }));
  }, [clients]);

  const band = bandFor(PRICING_BANDS, clients);
  const total = monthlyTotalPence(PRICING_BANDS, clients);

  function commit(next: number) {
    setClients(next);
    setTyped(String(next));
  }

  return (
    <div
      className="rounded-xl border p-6"
      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
    >
      <label htmlFor="client-count" className="block text-sm font-medium" style={{ color: "var(--text)" }}>
        How many active clients do you have?
      </label>
      <div className="mt-4 flex items-center gap-4">
        {/*
          The slider carries a POSITION, not a client count — see
          clientsFromPosition in @/lib/pricing. aria-valuetext is therefore
          required: without it a screen reader announces the raw position,
          which means nothing. (#71)
        */}
        <input
          id="client-count"
          type="range"
          min={0}
          max={SLIDER_RESOLUTION}
          value={positionFromClients(clients)}
          onChange={(e) => commit(clientsFromPosition(Number(e.target.value)))}
          aria-valuetext={`${clients.toLocaleString("en-GB")} ${clients === 1 ? "client" : "clients"}`}
          className="w-full"
          style={{ accentColor: "var(--accent)" }}
        />
        <label htmlFor="client-count-exact" className="sr-only">
          Number of active clients
        </label>
        <input
          id="client-count-exact"
          type="number"
          inputMode="numeric"
          min={1}
          max={CALCULATOR_MAX}
          value={typed}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw.trim() === "") {
              // Mid-edit. Leave the box empty rather than snapping to 1 under
              // the cursor; onBlur settles it.
              setTyped(raw);
              return;
            }
            const next = clampClients(Number(raw));
            setClients(next);
            // Above the maximum, show the clamped number immediately. Letting
            // the box read "5000" beside the 1,000-client price would put a
            // count and a price on screen that do not correspond.
            setTyped(Number(raw) > CALCULATOR_MAX ? String(next) : raw);
          }}
          onBlur={() => commit(clampClients(Number(typed)))}
          className="w-20 rounded-lg border px-2 py-1 text-right text-lg font-semibold tabular-nums"
          style={{
            color: "var(--text)",
            backgroundColor: "var(--raised)",
            borderColor: "var(--border)",
          }}
        />
      </div>

      <dl className="mt-6 grid gap-6 sm:grid-cols-2" aria-live="polite">
        <div>
          <dt className="text-sm" style={{ color: "var(--text-sec)" }}>Monthly total from launch</dt>
          <dd className="mt-1 text-3xl font-bold tracking-tight" style={{ color: "var(--text)" }}>
            {formatPounds(total)}
          </dd>
        </div>
        <div>
          {/*
            This is the total divided by the client count, not the rate any one
            client is charged. Inside the £29 base band it moves (£4.83 at 6,
            £1.16 at 25) while the price does not, so the label has to say
            "average" or it contradicts the band table beside it. (#71)
          */}
          <dt className="text-sm" style={{ color: "var(--text-sec)" }}>Average per client</dt>
          <dd className="mt-1 text-3xl font-bold tracking-tight" style={{ color: "var(--text)" }}>
            {formatUnit(unitPricePence(PRICING_BANDS, clients))}
          </dd>
        </div>
      </dl>

      <p className="mt-4 text-sm" style={{ color: "var(--text-muted)" }}>
        You are in the {band.name} band. Every feature is included in every band. Prices exclude VAT.
        Over {CALCULATOR_MAX.toLocaleString("en-GB")} clients? <a href="/waitlist" style={{ color: "var(--accent)", textDecoration: "underline" }}>Join the waitlist and tell us</a>.
      </p>
    </div>
  );
}
