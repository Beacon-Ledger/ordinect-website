// Generates the print QR codes into print/. Run with `npm run qr`.
//
// Each code is plain black on white (a print RIP cannot resolve CSS
// variables), error-correction level Q so it still scans off fabric and glossy
// card, and a 4-module quiet zone. tests/qr.test.mjs checks that every
// committed file decodes to exactly its URL and matches a fresh regeneration.
import QRCode from "qrcode";
import { mkdirSync, writeFileSync } from "node:fs";

export const CODES = [
  // Printed cards and brochure at FAB 2027 (plan: "/fab — FAB 2027 sign-up page").
  { name: "fab27-qr", url: "https://ordinect.com/fab?utm_source=fab27&utm_medium=qr" },
  // Roller banner, reused at every event. /go is repointed per event in
  // astro.config.mjs, so this code never changes (plan: "/go").
  { name: "go-qr", url: "https://ordinect.com/go" },
];

const OPTIONS = {
  errorCorrectionLevel: "Q",
  margin: 4,
  color: { dark: "#000000", light: "#ffffff" },
};

export async function render(url) {
  const svg = await QRCode.toString(url, { ...OPTIONS, type: "svg" });
  const png = await QRCode.toBuffer(url, { ...OPTIONS, type: "png", width: 1200 });
  return { svg, png };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync("print", { recursive: true });
  for (const { name, url } of CODES) {
    const { svg, png } = await render(url);
    writeFileSync(`print/${name}.svg`, svg);
    writeFileSync(`print/${name}.png`, png);
    console.log(`print/${name}.svg and .png -> ${url}`);
  }
}
