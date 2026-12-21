# AGENTS.md

Guidelines for autonomous agents and contributors working in `kaze-site`.

## Stack & Commands

Static site built with Astro 7, MDX, React 19 Islands, and KaTeX (`site: https://kaze-project.org`, `trailingSlash: "never"`).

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

- **Four-pillar topology**: Top-level navigation is fixed to `Overview` (`/`), `RSI` (`/rsi`), `Blog` (`/blog`), and `Docs` (`/docs`), with `src/pages/404.astro` serving static error responses (excluded from `sitemap`). Engine manuals live on dedicated subdomains (`core.kaze-project.org`, `edge.kaze-project.org`, `omni.kaze-project.org`); do not duplicate full runtime docs in this repository.
- **Visual discipline**: Aligned with `kaze-brand` dual-mode tokens—cool mist drafting paper (`#F8FBFB` light) and deep midnight blueprint (`#050E24` dark), anti-SaaS restraint (no neon gradients, glow badges, or hype copy). Keep UI chrome strictly monochrome ink; reserve color for data visualizations, trajectory swimlanes, and the canonical Kaze / sub-engine marks. Never hardcode hex/rgba values inside React components—reference CSS tokens in `src/styles/editorial.css`.
- **Typography & layout spines**: `Inter` for UI/headings/tables and lowercase `kaze` wordmark, `Source Serif 4` for long-form prose, `JetBrains Mono` for code/architecture/metrics. Respect the width hierarchy in `src/styles/editorial.css` (`--col-prose: 700px`, `--col-catalog: 880px`, `--col-wide: 968px`, `--col-shell: 1040px`).
- **Brand mark**: Canonical `kaze-brand` `64×64` compass-arc laminar wind wave + 45° two-facet Vesica Piscis leaf (`src/components/KazeMark.astro`, centered via `translate(1 0.75)`; layer full leaf underneath upper half to eliminate anti-aliasing seams). Triad palettes in `editorial.css` (upstream source of truth: `kaze-project/kaze-brand`): `kaze` Mint Jade (`163°`, `#0B1F4B`/`#10A394`/`#0B7A70` light · `#72F2CE`/`#ECFFFA`/`#9AFCE1` dark), `kaze-edge` Glacier Blue (`198°`, `#1E40AF`/`#0991D4`/`#0369A1` light · `#38BDF8`/`#F0F9FF`/`#BAE6FD` dark), `kaze-omni` Warm Vermilion (`11°`, `#9A3412`/`#EA580C`/`#C2410C` light · `#F26444`/`#FFF4EB`/`#FDBA8C` dark).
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
