import type { PricingBand } from "../consts";

/** Largest client count the calculator prices; 1,001+ is "talk to us". */
export const CALCULATOR_MAX = 1000;
export const CALCULATOR_DEFAULT = 25;

/**
 * The slider is a position, not a client count. A linear 1–1,000 track gave the
 * 10–150 range — where `docs/pricing-page-copy.md` §4.1 says the target buyer
 * sits — only 14% of its travel. Squaring the position doubles that to 28.7%
 * and puts the whole 1–150 range in the left 39%, while leaving the rest usable
 * for the larger firms the page still has to sell. (#71)
 *
 * `clients` is the state, not `position`: the number input must round-trip an
 * exact value, and a position cannot represent every count near the top.
 */
export const SLIDER_RESOLUTION = 1000;

export function clientsFromPosition(position: number): number {
  const p = Math.min(1, Math.max(0, position / SLIDER_RESOLUTION));
  return Math.min(CALCULATOR_MAX, Math.max(1, Math.round(CALCULATOR_MAX * p * p)));
}

export function positionFromClients(clients: number): number {
  const n = Math.min(CALCULATOR_MAX, Math.max(1, clients));
  return Math.round(SLIDER_RESOLUTION * Math.sqrt(n / CALCULATOR_MAX));
}

/** Clamp a typed client count into the range the calculator prices. */
export function clampClients(value: number): number {
  if (!Number.isFinite(value)) return CALCULATOR_DEFAULT;
  return Math.min(CALCULATOR_MAX, Math.max(1, Math.floor(value)));
}

/** The band a given client count falls in. */
export function bandFor(bands: readonly PricingBand[], clients: number): PricingBand {
  const n = Math.max(1, Math.floor(clients));
  return (
    bands.find((b) => n >= b.from && (b.to === null || n <= b.to)) ??
    bands[bands.length - 1]
  );
}

/**
 * Monthly total in pence. Marginal: each client is charged at the rate of the
 * band it falls in; the whole count is never repriced at the top band's rate.
 */
export function monthlyTotalPence(bands: readonly PricingBand[], clients: number): number {
  const n = Math.max(0, Math.floor(clients));
  let total = 0;
  for (const b of bands) {
    if (n < b.from) break;
    if (b.kind === "flat") {
      total += b.pence;
    } else {
      const top = b.to === null ? n : Math.min(n, b.to);
      total += (top - b.from + 1) * b.pence;
    }
  }
  return total;
}

/**
 * £246, £93 — the monthly total as a whole pound, for the calculator readout.
 *
 * Rounded UP, never to nearest: the figure is a quote, and a quote that reads
 * £92 against a real bill of £92.75 understates a price. Rounding up means the
 * number on screen is never less than what the firm is actually charged. The
 * £29 base band divides exactly, so the smallest firms see no rounding at all.
 * Owner decision, 12 November 2026.
 */
export function formatWholePounds(pence: number): string {
  return "£" + Math.ceil(pence / 100).toLocaleString("en-GB");
}
