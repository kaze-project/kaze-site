import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    date: z.string(),
    category: z.enum(["Architecture", "Optimization", "Multimodal"]),
    summary: z.string(),
    readingTime: z.string(),
    artifact: z.string().optional(),
    repo: z.string().optional(),
  }),
});

export const collections = { blog };
