import test from "node:test";
import assert from "node:assert/strict";
import { PRICING_BANDS } from "../src/consts.ts";
import { monthlyTotalPence, unitPricePence } from "../src/lib/pricing.ts";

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

const units = [
  [25, 116],
  [100, 77.75],
  [250, 49.1],
  [500, 35.55],
  [1000, 25.275],
];
for (const [clients, pence] of units) {
  test(`unit price at ${clients} clients`, () => {
    assert.ok(Math.abs(unitPricePence(PRICING_BANDS, clients) - pence) < 1e-9);
  });
}

test("no cliff edge: one more client never costs more than the top rate", () => {
  for (let n = 1; n < 1000; n++) {
    const step = monthlyTotalPence(PRICING_BANDS, n + 1) - monthlyTotalPence(PRICING_BANDS, n);
    assert.ok(step >= 0 && step <= 2900);
  }
});
