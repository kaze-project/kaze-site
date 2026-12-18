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

- **Four-pillar topology**: Top-level navigation is fixed to `Philosophy` (`/`), `RSI` (`/rsi`), `Blog` (`/blog`), and `Docs` (`/docs`), with `src/pages/404.astro` serving static error responses (excluded from `sitemap`). Engine manuals live on dedicated subdomains (`kern.kernml.org`, `omni.kernml.org`, `edge.kernml.org`); do not duplicate full runtime docs in this repository.
- **Visual discipline**: Warm archival paper palette (`#FAF8F4` light / `#141311` dark), anti-SaaS restraint (no neon gradients, glow badges, or hype copy). Keep UI chrome strictly monochrome ink; reserve color for data visualizations, trajectory swimlanes, and sub-engine README domain marks. Never hardcode hex/rgba values inside React components—reference CSS tokens in `src/styles/editorial.css`.
- **Typography & layout spines**: `Inter` for UI/headings/tables, `Source Serif 4` for long-form prose and `KernML` wordmark, `Roboto Mono` for code/architecture/metrics. Respect the width hierarchy in `src/styles/editorial.css` (`--col-prose: 700px`, `--col-catalog: 880px`, `--col-wide: 968px`, `--col-shell: 1040px`).
- **Brand mark**: Dual-Tone Roofline staircase on an integer `16×16` grid (`M0 0h16v3H8v5H3v8H0V0Z` upper roof `#A8A296` / `#68635A`; `M16 16H5v-6h5V5h6v11Z` lower climb `#161514` / `#F0EDE6`). Sub-engine README lockups under `public/brand/` use lowercase `Roboto Mono` with domain inks: `kern` Cobalt (`#254E8A` / `#7CA7EC`), `kern-omni` Vermilion (`#B2462B` / `#EC886B`), `kern-edge` Pine (`#1E6F50` / `#5AC897`).
- **Scope & privacy boundaries**: Never publish unreleased internal projects, local machine paths, personal usernames, or private debugging notes into tracked files or generated timelines.

## Content & Code Conventions

- **Clarity & conciseness**: Keep code, prose, and documentation logically structured, direct, and free of filler or redundant abstractions. Remove dead code, unused props, and obsolete branches instead of keeping compatibility leftovers.
- **Self-contained comments**: Every comment must explain the local contract or non-obvious invariant in plain, concise English. Do not reference chat history, transient tickets, or unrelated files.
- **Blog frontmatter & headings**: Posts in `src/content/blog/*.mdx` must satisfy `src/content.config.ts` (`category` enum: `Architecture | Optimization | Multimodal`). Keep titles concise and thesis-driven (place detailed metrics in `subtitle`/`summary`), and keep `##`/`###` headings plain text without inline LaTeX so the right-hand TOC renders cleanly.
- **RSI run template**: Each RSI record lives in its own folder under `src/content/rsi/<slug>/` (`index.mdx` + Zod-validated `trace.json`). Follow `src/content/rsi/TEMPLATE.md` when adding Bring-Up, Optimize, or Arena runs; `/rsi` and `/rsi/<slug>` discover folders automatically.
- **Verification**: Always run `pnpm lint`, `pnpm format:check`, `pnpm check`, and `pnpm build` after changes. For layout, theme, or SVG edits, inspect both light/dark themes and desktop (`1360px+`) / mobile (`375px`) viewports for zero overflow or label overlap.

## Git Commit Rules

- Use a **single-line Conventional Commit message** only: `<type>(<scope>): <concise summary>` (e.g. `feat(blog): add rtx 4090 roofline post`, `fix(rsi): align edge-schema v1 badge`, `chore(brand): update dual-tone logo assets`).
- **No commit body**: Never include multi-line descriptions, bullet lists, or blank-line paragraphs.
- **No trailers**: Never include `Co-Authored-By:`, `Signed-off-by:`, or tool/agent attribution lines.
