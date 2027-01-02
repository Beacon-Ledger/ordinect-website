import { defineCollection, z } from "astro:content";

const blog = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author: z.string().default("Ordinect Team"),
    ogImage: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

/**
 * One file per competitor. The body is our own story; everything factual about
 * the vendor today sits in `charging` and `changes`, with the page it came from
 * in `sources`. `checked` is the day those pages were last read: change it only
 * after re-reading every source. No prices (see ordinect-website-plan.md).
 */
const compare = defineCollection({
  type: "content",
  schema: z.object({
    competitor: z.string(),
    description: z.string(),
    /** One line for the /compare index. */
    summary: z.string(),
    order: z.number(),
    checked: z.coerce.date(),
    charging: z.array(z.object({ label: z.string(), value: z.string() })).min(1),
    sources: z.array(z.object({ label: z.string(), url: z.string().url() })).min(1),
  }),
});

export const collections = { blog, compare };
