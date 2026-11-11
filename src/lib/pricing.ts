import type { PricingBand } from "../consts";

/** Largest client count the calculator prices; 1,001+ is "talk to us". */
export const CALCULATOR_MAX = 1000;
export const CALCULATOR_DEFAULT = 25;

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

/** Cost of the nth client alone, in pence (per-client bands only). */
export function formatRate(band: PricingBand): string {
  return band.kind === "flat" ? formatPounds(band.pence) : formatUnit(band.pence);
}

export function formatRange(band: PricingBand): string {
  if (band.to === null) return `${band.from.toLocaleString("en-GB")}+`;
  return `${band.from.toLocaleString("en-GB")}–${band.to.toLocaleString("en-GB")}`;
}
