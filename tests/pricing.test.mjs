import test from "node:test";
import assert from "node:assert/strict";
import { PRICING_BANDS } from "../src/consts.ts";
import { formatWholePounds, monthlyTotalPence } from "../src/lib/pricing.ts";

// Expected values: docs/founding-discount-and-growth-incentives.md section 1.
const totals = [
  [5, 0],
  [25, 2900],
  [26, 2965],
  [100, 7775],
  [101, 7805],
  [250, 12275],
  [251, 12297],
  [500, 17775],
  [501, 17790],
  [1000, 25275],
];
for (const [clients, pence] of totals) {
  test(`monthly total at ${clients} clients`, () => {
    assert.equal(monthlyTotalPence(PRICING_BANDS, clients), pence);
  });
}

// `unitPricePence` was deleted with the band table (#78): the page no longer
// shows an average per client, so there is nothing left to assert about one.
// What the page does show is a whole-pound monthly total, rounded UP so a quote
// can never read below the real bill. These are the figures on screen.
const quotes = [
  [1, "\u00a30"],
  [5, "\u00a30"],
  [6, "\u00a329"],
  [25, "\u00a329"],
  [26, "\u00a330"],
  [100, "\u00a378"],
  [150, "\u00a393"],
  [958, "\u00a3247"],
  [1000, "\u00a3253"],
];
for (const [clients, shown] of quotes) {
  test(`calculator reads ${shown} at ${clients} clients`, () => {
    assert.equal(formatWholePounds(monthlyTotalPence(PRICING_BANDS, clients)), shown);
  });
}

test("the quote is never less than the real bill", () => {
  for (let n = 1; n <= 1000; n++) {
    const pence = monthlyTotalPence(PRICING_BANDS, n);
    const shown = Number(formatWholePounds(pence).replace(/[\u00a3,]/g, "")) * 100;
    assert.ok(shown >= pence, `${n} clients: shown ${shown} < actual ${pence}`);
  }
});

test("no cliff edge: one more client never costs more than the top rate", () => {
  for (let n = 1; n < 1000; n++) {
    const step = monthlyTotalPence(PRICING_BANDS, n + 1) - monthlyTotalPence(PRICING_BANDS, n);
    assert.ok(step >= 0 && step <= 2900);
  }
});
