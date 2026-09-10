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

const compare = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    competitor: z.string(),
    pubDate: z.coerce.date(),
    ogImage: z.string().optional(),
  }),
});

const resources = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    type: z.enum(["guide", "checklist", "template", "whitepaper"]),
    ogImage: z.string().optional(),
  }),
});

export const collections = { blog, compare, resources };
