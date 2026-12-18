# Blog Post Contract

Every post on `kernml.org/blog` is a single file at `src/content/blog/<slug>.mdx`. `/blog`, `/blog/<slug>`, and `sitemap.xml` discover published posts automatically—no route files need to be edited.

---

## 1. Frontmatter (3 Required + 2 Optional)

```yaml
---
title: "Concise Thesis-Driven Headline"
summary: "One crisp sentence (~18–28 words) serving as list teaser, article deck, and OG description."
date: "YYYY-MM-DD"
links: # Optional provenance strip below header (grouped automatically by kind)
  - kind: "repo" # "repo" | "weights" | "trace"
    label: "pegainfer-project/kern-<target>"
    href: "https://github.com/pegainfer-project/kern-<target>"
  - kind: "trace"
    label: "bring-up"
    href: "/rsi/<run-slug>"
draft: false # Optional (default false); true excludes the post from build and sitemap
---
```

- **Derived automatically**: `readingTime` is computed at build time from the MDX body (`src/utils/readingTime.ts`). Do not specify it manually.
- **No category taxonomy**: Posts are sorted reverse-chronologically by `date` (`YYYY-MM-DD`).

---

## 2. Editorial & Technical Invariants

- **Body structure is free-form**: Follow the technical argument rather than a fixed outline. Focus on physical constraints, structural trade-offs, falsified hypotheses, and verified hardware results—leave CLI flags and API reference to subdomain manuals (`kern`, `omni`, `edge`).
- **Typography & inline code restraint**: Reserve backticks strictly for literal code symbols, CLI flags, filenames, and kernel/config identifiers (`manifest.json`, `--chunk 4096`, `q8_0_b128`). Write numbers, units, speeds, ratios, model names, and competitor names in plain prose rather than inline code pills.
- **Plain headings for TOC**: Keep `##` and `###` headings plain text without inline LaTeX so the right-hand table of contents renders cleanly.
- **Visual discipline**: Article-specific interactive figures live in `src/components/blog/<slug>/*.tsx` (1:1 mirrored with the post slug), wrap in `<figure className="data-sheet">`, reference only CSS variables from `src/styles/editorial.css` (zero hardcoded hex/rgba), and avoid inline `<code>` boxes in figure footnotes.
- **Privacy**: Never include local machine paths, personal usernames, or unreleased repository names.

---

## 3. Verification Before Commit

```bash
pnpm lint
pnpm format:check
pnpm check
pnpm build
```
