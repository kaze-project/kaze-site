<p align="left">
  <img src="public/brand/kaze-logo-dark.svg#gh-dark-mode-only" height="44" alt="kaze" />
  <img src="public/brand/kaze-logo-light.svg#gh-light-mode-only" height="44" alt="kaze" />
</p>

**Rethinking Inference Solutions in the Agent Era.**

Official website for [kaze-project.org](https://kaze-project.org) ([kaze-project](https://github.com/kaze-project)): architecture overview, interactive RSI trajectory observatory, engineering blog, and runtime manual router. Built as a static site with Astro 7, MDX, React 19 Islands, and KaTeX.

## Site Topology

| Pillar       | Route   | Scope                                                                                                                    |
| :----------- | :------ | :----------------------------------------------------------------------------------------------------------------------- |
| **Overview** | `/`     | Interactive agent-loop architecture, flat manifest contract, and shipped model packages                                  |
| **RSI**      | `/rsi`  | `Runs` trajectories (bring-up and roofline optimization) and `Arena` model comparisons, with wall-clock/token accounting |
| **Blog**     | `/blog` | Engineering posts on roofline optimization, edge memory hierarchies, and autonomous systems                              |
| **Docs**     | `/docs` | Runtime directory routing to dedicated subdomain manuals (`kaze`, `kaze-edge`, `kaze-omni`)                              |

## Repository Layout

- `src/pages/` — Top-level routes (`/`, `/rsi`, `/rsi/arena`, `/rsi/arena/<slug>`, `/blog`, `/docs`), custom `404`, and dynamic run/post templates
- `src/content/blog/` — MDX blog posts (`<slug>.mdx`) and frontmatter contract (`TEMPLATE.md`) validated by `src/content.config.ts`
- `src/content/rsi/` — Self-contained RSI run records (`<slug>/{index.mdx,trace.json}`) and submission contract (`TEMPLATE.md`)
- `src/components/overview/` — Interactive overview figures on dual-mode graph paper
- `src/components/blog/<slug>/` — Article-specific graph-paper React figures mirrored 1:1 with post slugs
- `src/components/rsi/` — Interactive trajectory players, orthogonal wall-clock/token efficiency sheet, Runs/Arena mode switch, synchronized arena trajectory player, and build/serving comparison sheets
- `src/data/rsi/` — Strict Zod trace and arena contracts, eager loader, typed arena match/dataset definitions, and generated timeline data
- `src/utils/` — ISO date formatting and auto reading-time estimator
- `src/layouts/` & `src/styles/` — Shared chrome (`BaseLayout`, `EssayLayout`, `RsiRunLayout`) and `editorial.css`
- `public/` — Web icon pack (`favicon.*`, PWA icons, `site.webmanifest`), OG social card, `robots.txt`, and local README lockups copied from `kaze-project/kaze-brand` (`public/brand/`)

## Local Development

```bash
pnpm install
pnpm dev           # http://localhost:4321
pnpm lint          # ESLint check
pnpm format:check  # Prettier format check
pnpm check         # Astro + TypeScript static check
pnpm build         # Static output to dist/
pnpm preview       # Serve built output locally
```

## Deployment (Cloudflare Pages)

| Setting                | Value                    |
| :--------------------- | :----------------------- |
| Repository             | `kaze-project/kaze-site` |
| Build command          | `pnpm build`             |
| Build output directory | `dist`                   |
| Custom domain          | `kaze-project.org`       |

## License

Apache-2.0
