import { useEffect, useState } from "react";
import { PRICING_BANDS } from "@/consts";
import {
  CALCULATOR_DEFAULT,
  CALCULATOR_MAX,
  bandFor,
  formatPounds,
  formatUnit,
  monthlyTotalPence,
  unitPricePence,
} from "@/lib/pricing";

export default function PricingCalculator() {
  const [clients, setClients] = useState(CALCULATOR_DEFAULT);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("pricing:clients", { detail: clients }));
  }, [clients]);

  const band = bandFor(PRICING_BANDS, clients);
  const total = monthlyTotalPence(PRICING_BANDS, clients);

  return (
    <div
      className="rounded-xl border p-6"
      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
    >
      <label htmlFor="client-count" className="block text-sm font-medium" style={{ color: "var(--text)" }}>
        How many active clients do you have?
      </label>
      <div className="mt-4 flex items-center gap-4">
        <input
          id="client-count"
          type="range"
          min={1}
          max={CALCULATOR_MAX}
          value={clients}
          onChange={(e) => setClients(Number(e.target.value))}
          className="w-full"
          style={{ accentColor: "var(--accent)" }}
        />
        <span className="w-16 text-right text-lg font-semibold tabular-nums" style={{ color: "var(--text)" }}>
          {clients.toLocaleString("en-GB")}
        </span>
      </div>

      <dl className="mt-6 grid gap-6 sm:grid-cols-2" aria-live="polite">
        <div>
          <dt className="text-sm" style={{ color: "var(--text-sec)" }}>Monthly total from launch</dt>
          <dd className="mt-1 text-3xl font-bold tracking-tight" style={{ color: "var(--text)" }}>
            {formatPounds(total)}
          </dd>
        </div>
        <div>
          <dt className="text-sm" style={{ color: "var(--text-sec)" }}>Per client</dt>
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
