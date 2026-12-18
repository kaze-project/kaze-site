import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ pattern: ["**/*.{md,mdx}", "!TEMPLATE.md"], base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date format"),
    links: z
      .array(
        z.object({
          kind: z.enum(["repo", "weights", "trace"]),
          label: z.string(),
          href: z.string(),
        })
      )
      .optional(),
    draft: z.boolean().default(false),
  }),
});

const rsi = defineCollection({
  loader: glob({ pattern: "*/index.mdx", base: "./src/content/rsi" }),
  schema: z.object({
    track: z.enum(["bringup", "optimize"]),
    title: z.string(),
    shortLabel: z.string(),
    repo: z.string(),
    repoLabel: z.string(),
    runtime: z.string(),
    targetModel: z.string(),
    hardware: z.string(),
    hardwareShort: z.string(),
    agent: z.string(),
    autonomy: z.string().optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date format"),
    headlineMetric: z.string(),
    secondaryMetric: z.string(),
    summary: z.string(),
    stats: z
      .array(
        z.object({
          value: z.string(),
          label: z.string(),
        })
      )
      .length(3),
    blogPost: z
      .object({
        title: z.string(),
        href: z.string(),
      })
      .optional(),
  }),
});

export const collections = { blog, rsi };
