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

const rsi = defineCollection({
  loader: glob({ pattern: "*/index.mdx", base: "./src/content/rsi" }),
  schema: z.object({
    track: z.enum(["bringup", "optimize", "arena"]),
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
    date: z.string(),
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
