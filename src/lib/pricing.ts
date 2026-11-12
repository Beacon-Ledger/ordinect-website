import type { PricingBand } from "../consts";

/** Largest client count the calculator prices; 1,001+ is "talk to us". */
export const CALCULATOR_MAX = 1000;
export const CALCULATOR_DEFAULT = 25;

/**
 * The slider is a position, not a client count. A linear 1–1,000 track gave the
 * 10–150 range — where `docs/pricing-page-copy.md` §4.1 says the target buyer
 * sits — only 14% of its travel. Squaring the position doubles that to 28.7%
 * and puts the whole 1–150 range in the left 39%, while leaving the rest usable
 * for the larger firms the band table still has to sell. (#71)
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

/** Total divided by client count, in (fractional) pence. */
export function unitPricePence(bands: readonly PricingBand[], clients: number): number {
  const n = Math.floor(clients);
  return n < 1 ? 0 : monthlyTotalPence(bands, n) / n;
}

/** £29, £77.75 — whole pounds drop the pence. */
export function formatPounds(pence: number): string {
  const pounds = pence / 100;
  return "£" + (Number.isInteger(pounds) ? String(pounds) : pounds.toFixed(2));
}

/** 49p under a pound, £1.16 above; rounded to the nearest penny. */
export function formatUnit(pence: number): string {
  const rounded = Math.round(pence);
  return rounded < 100 ? `${rounded}p` : formatPounds(rounded);
}

export function formatRange(band: PricingBand): string {
  if (band.to === null) return `${band.from.toLocaleString("en-GB")}+`;
  return `${band.from.toLocaleString("en-GB")}–${band.to.toLocaleString("en-GB")}`;
}

/**
 * The average per client across a band, as a range — "£4.83 → £1.16".
 *
 * An average belongs to a client count, not to a band: inside Growth it runs
 * from £1.14 at 26 clients to 78p at 100. That is why this is a range and not a
 * figure, and why it is computed from the schedule rather than written down.
 * The averages are continuous across every boundary except 5→6, which is
 * visible proof the model has no cliff edges.
 */
/**
 * What a firm in this band actually pays each month, as a range — "£29.65 →
 * £77.75". Computed from the schedule, never written down: the figures move
 * the moment a rate in PRICING_BANDS does.
 *
 * This replaced the marginal rate, which a cell reading "65p per client, per
 * month" beside a band of 26–100 clients was read as the whole monthly bill.
 * Owner decision, 12 November 2026. Note what that costs: the page now names
 * only two of the marginal rates, 65p and 30p, in the taper line under the
 * table. 22p, 15p and 10p appear nowhere on it. (#71)
 */
export function totalRangeFor(bands: readonly PricingBand[], band: PricingBand): string {
  if (band.kind === "flat" && band.pence === 0) return "Free";
  // No top to the open-ended band, so no range to quote.
  if (band.to === null) return "Get in touch";
  const low = monthlyTotalPence(bands, band.from);
  const high = monthlyTotalPence(bands, band.to);
  // A flat band costs the same at both ends; "£29 → £29" reads as a fault.
  return low === high ? formatPounds(low) : `${formatPounds(low)} → ${formatPounds(high)}`;
}

export function averageRangeFor(bands: readonly PricingBand[], band: PricingBand): string {
  // Nothing to average while the band is free.
  if (band.kind === "flat" && band.pence === 0) return "—";
  // The open-ended band has no top to average to, and its price cell already
  // reads "Get in touch" — repeating that in both columns reads as a mistake.
  if (band.to === null) return "—";
  const low = monthlyTotalPence(bands, band.from) / band.from;
  const high = monthlyTotalPence(bands, band.to) / band.to;
  return `${formatUnit(low)} → ${formatUnit(high)}`;
}
