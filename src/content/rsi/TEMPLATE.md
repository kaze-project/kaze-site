# RSI Run Submission Template

Every RSI experiment record on `kernml.org/rsi` is a **self-contained directory** under `src/content/rsi/<slug>/` containing exactly two files:

```text
src/content/rsi/<slug>/
  index.mdx     # Frontmatter (single source of truth) + concise 3-section Markdown report
  trace.json    # Machine-readable trajectory & optional efficiency telemetry (Zod-validated)
```

No other files need to be edited. `/rsi` (Observatory + Experiment Records), `/rsi/<slug>`, and `sitemap.xml` discover every valid folder automatically.

---

## 1. Frontmatter Contract (`index.mdx`)

```yaml
---
track: "bringup" # "bringup" | "optimize" | "arena"
title: "Model + Draft Bring-Up on Hardware"
shortLabel: "Model · Hardware" # <= 30 chars for single-row target switcher pill
repo: "pegainfer-project/kern-<model>"
repoLabel: "kern-<model>"
runtime: "kern 0.5.0 · Schema v7" # or "kern-edge v0.1 · edge-schema v1"
targetModel: "Exact model, precision, and drafter"
hardware: "Full hardware topology string"
hardwareShort: "Compact header hardware string"
agent: "Model Name · Harness"
autonomy: "one-shot" # e.g. "one-shot" or "2 phases · 1 gate unlock"
date: "YYYY-MM-DD" # or same-month span "YYYY-MM-DD → DD"
headlineMetric: "97.65% GSM8K" # or "5.45× (+445%)"
secondaryMetric: "Compact supporting metric · duration"
summary: "One to two crisp sentences summarizing scope and verified result."
stats: # Exactly 3 headline stat cells rendered above the trajectory player
  - value: "5h 20m"
    label: "Wall-clock breakdown"
  - value: "97.65%"
    label: "Primary verification score"
  - value: "2.31M"
    label: "Token / commit efficiency readout"
blogPost: # Optional follow-up engineering post
  title: "Post Title"
  href: "/blog/<slug>"
---
```

---

## 2. Standardized Markdown Body (`index.mdx`)

Keep each run report concise (~40–80 lines), scannable in 60 seconds, and strictly limited to verifiable facts. Use Booktabs Markdown tables (`| ... |`) and plain `##` headings (no inline LaTeX in headings).

### `track: "bringup"` — 3 Required Sections

1. `## Target & architecture` — 1–2 paragraphs explaining model/memory layout, runtime contract exercised, and runtime LoC touched, plus a compact key-value specification table.
2. `## Verification & compiled artifacts` — Two tables: **Verification gate ledger** (`Gate | Verification Scope | Measured Evidence`) and **Compiled modules** (`Module | Target | Footprint | Implementation & Verification Notes`).
3. `## Caveats & next steps` — 2–3 bullets covering baseline limitations and links to follow-up optimization runs or blog posts.

### `track: "optimize"` — 3 Required Sections

1. `## Workload & optimization contract` — Target workload (`serve.toml` / `KERN_TRACE`), calibrated hardware ceilings, anti-drift KL bounds, and regression guards.
2. `## Landed iterations & measured gains` — Two tables: **Landed commits by lane** (`# | Lane | Commit | Delta | Metric | Change`) and **Before / after end-to-end results** (`Scenario / Metric | Baseline | Optimized | Speedup`).
3. `## Caveats & remaining headroom` — Honest trade-offs, falsified hypotheses, and physical limits reached.

### `track: "arena"` — 3 Required Sections

1. `## Rules & frozen environment` — Locked commit, hardware, time/token budget, and oracle command.
2. `## Leaderboard & diff summary` — Comparative table across competing `(Agent Model × Harness)` pairs.
3. `## Comparative observations` — Concise failure-mode and convergence takeaways.

---

## 3. Trajectory & Telemetry Contract (`trace.json`)

Validated strictly at build time by `src/data/rsi/contract.ts`. All colors **must** use CSS tokens (`var(--data-green)`, `var(--data-navy)`, `var(--data-teal)`, `var(--data-amber)`, `var(--data-slate)`, `var(--data-rust)`). Never embed hardcoded hex/rgba colors, absolute local paths, personal usernames, or unreleased repo names.

### Shared `efficiency` Block (Left = Wall-Clock, Right = Non-Cached Tokens)

- `totalSec`: **always end-to-end physical wall-clock seconds** (Span) for both single-agent `bringup` and multi-agent `optimize`.
- Multi-agent optional context: `agentSec` (cumulative coordinator + worker agent-time), `wallBreakdown` (e.g. `"1h 13m Step-0 + 11h 29m loop + 42m sign-off"`), `unitYieldLabel` (e.g. `"1.30M / landing"`), and `rejectedCount`.
- `telemetry`: `{ sessions?, turns, rawToolCalls, failedTools?, gpuLockWaitSec?, uncachedInputM, cacheReadM, outputK, cacheHitPct }`
- `categories`: physical wall-clock slices for the left donut chart (sum = 100% of `totalSec`). For single-GPU `optimize`, partition wall-clock into 3 mutually exclusive physical states: `GPU · Landing Gate`, `GPU · Local Bench & Evals`, and `LLM Think, CPU & Gaps`.
- `segments`: ranked by **non-cached tokens (`uncachedK + outputK`)** in the right column (`label`, `category`, `color?`, `seconds`, `pct`, `tools`, `turns`, `uncachedK`, `outputK`, `note`, `isSubagent?`).

### `track: "bringup"` Fields

- `durationSec`, `durationLabel`, `activeSplitLabel`, `workloadSpec`, `headlineVerdict`, `headlineUnit`, `sparkline` (`0..1`)
- `loggedActions`, `laneCounts: { read, edit, run, profile }`
- `phases`: `{ startSec, endSec, title }[]`
- `milestones`: `{ idx, tSec, timeLabel, gate, metric, detail }[]`
- `events`: `{ t, d, lane, cmd, sub?, subRole? }[]` (sanitized relative commands/summaries)
- `efficiency`: required

### `track: "optimize"` Fields

- `durationSec`, `durationLabel`, `activeSplitLabel`, `workloadSpec`, `headlineVerdict`, `headlineUnit`, `sparkline` (`0..1`)
- `metricLabel`, `metricUnit` (`"tok/s" | "ms" | "%"`) , `direction` (`"up" | "down"`), `baselineValue`, `finalValue`, `baselineLabel`
- `lanes`: 3–5 parallel worker swimlanes `{ id, label, color }[]`
- `phases?`: optional phase spans (e.g., Phase 1 Bit-Exact vs Phase 2 Tiered-KL)
- `points`: `{ t, durSec?, lane, origLane?, status: "landed" | "rejected" | "probe", value, deltaPct, stepIdx?, commit?, title, guardNote? }[]` (`durSec` draws wall-clock gate duration bars on the `gpu · gate` swimlane)
- `efficiency?`: optional (rendered automatically when present)

### `track: "arena"` Fields

- `durationSec`, `durationLabel`, `activeSplitLabel`, `workloadSpec`, `headlineVerdict`, `headlineUnit`, `metricLabel`, `metricUnit`, `direction`, `sparkline`
- `competitors`: `{ id, label, agent, color, finalValue, nonCachedM, wallSec, status, curve: { t, value }[] }[]`

---

## 4. Verification Before Commit

```bash
pnpm lint
pnpm format:check
pnpm check
pnpm build
```
