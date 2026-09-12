import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE } from "@/consts";
import type { APIContext } from "astro";

export async function GET(context: APIContext) {
  // Drafts are excluded here for the same reason they are excluded from the
  // build: a feed reader would pick one up the moment it was committed.
  const posts = (await getCollection("blog", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  return rss({
    title: "Ordinect blog",
    description:
      "Practical guidance on choosing practice management software, UK compliance, and running a modern accounting firm.",
    site: context.site ?? SITE.url,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/blog/${post.slug}/`,
    })),
    customData: "<language>en-gb</language>",
  });
}
