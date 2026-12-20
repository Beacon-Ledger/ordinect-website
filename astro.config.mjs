import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";
import { readdirSync, readFileSync } from "node:fs";

/**
 * Sitemap <lastmod> for blog posts, read from each post's own frontmatter
 * (updatedDate, else pubDate). Only dates a post actually states are used:
 * pages with no recorded date get no lastmod rather than a guessed one, because
 * Google stops trusting a sitemap whose lastmod values are not accurate.
 */
function blogLastmod() {
  const dir = new URL("./src/content/blog/", import.meta.url);
  const dates = new Map();
  for (const file of readdirSync(dir)) {
    const match = file.match(/^(.+)\.mdx?$/);
    if (!match) continue;
    const head = readFileSync(new URL(file, dir), "utf8").split(/^---$/m)[1] ?? "";
    const field = (name) => head.match(new RegExp(`^${name}:\\s*["']?([0-9-]+)`, "m"))?.[1];
    const date = field("updatedDate") ?? field("pubDate");
    if (date) dates.set(`/blog/${match[1]}/`, new Date(date));
  }
  return dates;
}
const lastmodByPath = blogLastmod();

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
      serialize(item) {
        const date = lastmodByPath.get(new URL(item.url).pathname);
        if (date) item.lastmod = date.toISOString();
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
