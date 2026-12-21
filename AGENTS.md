# AGENTS.md

Guidelines for autonomous agents and contributors working in `kernml.org`.

## Stack & Commands

Static site built with Astro 7, MDX, React 19 Islands, and KaTeX (`site: https://kernml.org`, `trailingSlash: "never"`).

```bash
pnpm install
pnpm dev           # Local dev server (http://localhost:4321)
pnpm lint          # ESLint check
pnpm format:check  # Prettier format check (run pnpm format to fix)
pnpm check         # Astro + TypeScript check (must exit with 0 errors, 0 warnings, 0 hints)
pnpm build         # Production static build into dist/
pnpm preview       # Preview production dist/ locally
```

## Architecture & Editorial Invariants

- **Four-pillar topology**: Top-level navigation is fixed to `Philosophy` (`/`), `RSI` (`/rsi`), `Blog` (`/blog`), and `Docs` (`/docs`), with `src/pages/404.astro` serving static error responses (excluded from `sitemap`). Engine manuals live on dedicated subdomains (`kern.kernml.org`, `edge.kernml.org`, `omni.kernml.org`); do not duplicate full runtime docs in this repository.
- **Visual discipline**: Warm archival paper palette (`#FAF8F4` light / `#141311` dark), anti-SaaS restraint (no neon gradients, glow badges, or hype copy). Keep UI chrome strictly monochrome ink; reserve color for data visualizations, trajectory swimlanes, and sub-engine README domain marks. Never hardcode hex/rgba values inside React components—reference CSS tokens in `src/styles/editorial.css`.
- **Typography & layout spines**: `Inter` for UI/headings/tables, `Source Serif 4` for long-form prose and `KernML` wordmark, `Roboto Mono` for code/architecture/metrics. Respect the width hierarchy in `src/styles/editorial.css` (`--col-prose: 700px`, `--col-catalog: 880px`, `--col-wide: 968px`, `--col-shell: 1040px`).
- **Brand mark**: Dual-Tone Roofline staircase on an integer `16×16` grid (`M0 0h16v3H8v5H3v8H0V0Z` upper roof `#A8A296` / `#68635A`; `M16 16H5v-6h5V5h6v11Z` lower climb `#161514` / `#F0EDE6`). Sub-engine README lockups under `public/brand/` use lowercase `Roboto Mono` with domain inks: `kern` Cobalt (`#254E8A` / `#7CA7EC`), `kern-edge` Pine (`#1E6F50` / `#5AC897`), `kern-omni` Vermilion (`#B2462B` / `#EC886B`).
- **Scope & privacy boundaries**: Never publish unreleased internal projects, local machine paths, personal usernames, or private debugging notes into tracked files or generated timelines.

## Content & Code Conventions

- **Clarity & conciseness**: Keep code, prose, and documentation logically structured, direct, and free of filler or redundant abstractions. Remove dead code, unused props, and obsolete branches instead of keeping compatibility leftovers.
- **Self-contained comments**: Every comment must explain the local contract or non-obvious invariant in plain, concise English. Do not reference chat history, transient tickets, or unrelated files.
- **Prose & inline-code discipline**: Write direct engineering prose structured around physical constraints, structural trade-offs (including falsified hypotheses), and verified results—avoid run-on metric dumps and AI-report phrasing. Keep `summary` to one crisp sentence (~18–28 words) without repeating stat strips. Reserve backticks strictly for literal code symbols, CLI flags, filenames, config keys, and commit SHAs; write plain numbers, units, percentages, durations, model names, and competitor names in normal prose (including inside figure footnotes).
- **Data visualization & roofline honesty**: Wrap interactive charts in `<figure className="data-sheet">` using CSS tokens only (zero hex/rgba). Pair hardware rooflines with `%SOL` convergence views and explicitly explain every sub-85% operator by its physical ceiling (random gather wall, SM occupancy cap, block-scaling limit, paged indirection). Prefer direct comparison matrices or grouped bars over unlabeled normalized dot-strips when peer gaps or missing submissions matter.
- **Blog posts & per-post figures**: Posts live at `src/content/blog/<slug>.mdx` with short, readable kebab-case slugs aligned with the title, following `src/content/blog/TEMPLATE.md` (`title`, `summary`, strict `YYYY-MM-DD` `date`, optional `links` and `draft`; `readingTime` is auto-computed and posts have no category taxonomy). Keep `##`/`###` headings plain text without inline LaTeX for clean TOC rendering, and place article-specific React figures in `src/components/blog/<slug>/*.tsx` mirrored 1:1 with the post slug.
- **RSI runs & honest accounting**: Each RSI record lives in its own folder under `src/content/rsi/<slug>/` (`index.mdx` + Zod-validated `trace.json`, strict `YYYY-MM-DD` start date), following `src/content/rsi/TEMPLATE.md`. Report `totalSec` strictly as physical wall-clock (never summed parallel worker agent-time), track token cost via non-cached tokens (`uncachedInput + output`), disclose autonomy explicitly (`one-shot` vs phase/gate unlocks), and never ship `(upcoming)` UI stubs before real data exists.
- **Cross-page consistency & verification**: When renaming slugs or updating headline results, sync all references across `src/pages/index.astro`, `src/content/rsi/*/index.mdx`, and `src/content/blog/*.mdx`. Always run `pnpm lint`, `pnpm format:check`, `pnpm check`, and `pnpm build` after changes, and visually inspect light/dark themes plus desktop (`1360px+`) and mobile (`375px`) viewports for zero overflow, clipping, or SVG label collision.

## Git Commit Rules

- Use a **single-line Conventional Commit message** only: `<type>(<scope>): <concise summary>` (e.g. `feat(blog): add rtx 4090 roofline post`, `fix(rsi): align edge-schema v1 badge`, `chore(brand): update dual-tone logo assets`).
- **No commit body**: Never include multi-line descriptions, bullet lists, or blank-line paragraphs.
- **No trailers**: Never include `Co-Authored-By:`, `Signed-off-by:`, or tool/agent attribution lines.
