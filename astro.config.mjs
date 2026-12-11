import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://ordinect.com",
  // Pages stay prerendered at build time. Only routes that opt out with
  // `export const prerender = false` (i.e. /api/waitlist) become functions.
  output: "static",
  // /go is the permanent link printed on the roller banner's QR code. It is
  // repointed per event by changing this one destination; the printed code
  // never changes. 302 so browsers don't cache the old target.
  // Current target: FAB 2027 (10–11 March 2027).
  redirects: {
    "/go": { status: 302, destination: "/fab?utm_source=fab27&utm_medium=banner" },
  },
  adapter: vercel(),
  integrations: [
    react(),
    mdx(),
    sitemap({
      // Pages that carry noindex must not also be advertised in the sitemap —
      // submitting a URL while telling Google not to index it is a
      // contradiction that shows up as a coverage error in Search Console.
      // /fab is matched exactly, so a future /fabric page is not dropped too.
      filter: (page) =>
        !page.includes("/waitlist/confirmed") && page !== "https://ordinect.com/fab/",
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
