<p align="left">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/kernml-logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="public/brand/kernml-logo-light.svg" />
    <img alt="KernML" src="public/brand/kernml-logo-light.svg" height="44" />
  </picture>
</p>

**Rethinking Inference Solutions in the Agent Era.**

Official website for [kernml.org](https://kernml.org) ([pegainfer-project](https://github.com/pegainfer-project)): design philosophy, interactive RSI trajectory observatory, engineering blog, and runtime manual router. Built as a static site with Astro 7, MDX, React 19 Islands, and KaTeX.

## Site Topology

| Pillar         | Route   | Scope                                                                                       |
| :------------- | :------ | :------------------------------------------------------------------------------------------ |
| **Philosophy** | `/`     | First-principles architecture, flat manifest contract, and shipped model packages           |
| **RSI**        | `/rsi`  | Interactive bring-up and overnight optimization trajectories with verified gate ledgers     |
| **Blog**       | `/blog` | Engineering posts on roofline optimization, edge memory hierarchies, and autonomous systems |
| **Docs**       | `/docs` | Runtime selection matrix routing to dedicated subdomain manuals (`kern`, `omni`, `edge`)    |

## Repository Layout

- `src/pages/` — Top-level routes (`/`, `/rsi`, `/blog`, `/docs`), custom `404`, and dynamic run/post templates
- `src/content/blog/` — MDX blog posts (`<slug>.mdx`) and frontmatter contract (`TEMPLATE.md`) validated by `src/content.config.ts`
- `src/content/rsi/` — Self-contained RSI run records (`<slug>/{index.mdx,trace.json}`) and submission contract (`TEMPLATE.md`)
- `src/components/{blog,rsi}/` — Interactive graph-paper React figures and trajectory players
- `src/data/rsi/contract.ts` — Strict Zod schemas and eager trace loader for all RSI tracks
- `src/layouts/` & `src/styles/` — Shared chrome (`BaseLayout`, `EssayLayout`, `RsiRunLayout`) and `editorial.css`
- `public/` — Favicons, OG social card, `robots.txt`, and adaptive light/dark brand lockups (`public/brand/`)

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

| Setting                | Value                          |
| :--------------------- | :----------------------------- |
| Repository             | `pegainfer-project/kernml.org` |
| Build command          | `pnpm build`                   |
| Build output directory | `dist`                         |
| Custom domain          | `kernml.org`                   |

## License

Apache-2.0
