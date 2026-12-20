// Every committed print QR code must decode to exactly its URL, and must match
// a fresh regeneration, so a hand-edited or stale file cannot point somewhere
// else unnoticed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PNG } from "pngjs";
import jsQR from "jsqr";
import { CODES, render } from "../scripts/qr.mjs";

for (const { name, url } of CODES) {
  test(`print/${name}.png decodes to ${url}`, () => {
    const png = PNG.sync.read(readFileSync(`print/${name}.png`));
    assert.ok(png.width >= 1000, "PNG must be at least 1000px wide");
    const result = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
    assert.ok(result, "PNG did not decode as a QR code");
    assert.equal(result.data, url);
  });

  test(`print/${name}.svg and .png match a fresh regeneration`, async () => {
    const fresh = await render(url);
    assert.equal(readFileSync(`print/${name}.svg`, "utf8"), fresh.svg);
    assert.ok(readFileSync(`print/${name}.png`).equals(fresh.png));
  });
}
