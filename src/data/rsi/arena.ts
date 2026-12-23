export const ARENA_DATE = "2026-12-23";
export const ARENA_HARDWARE_SHORT = "1× DGX Spark GB10 · sm_121a · 121.7 GiB UMA";

export const ARENA_IDS = ["astra", "neon", "flash"] as const;
export type ArenaId = (typeof ARENA_IDS)[number];

export interface ArenaContestant {
  id: ArenaId;
  model: string;
  shortModel: string;
  tool: string;
  color: string;
  tag: string;
  tagline: string;
  approach: string;
}

export const ARENA_CONTESTANTS: readonly ArenaContestant[] = [
  {
    id: "astra",
    model: "GPT-6.3 Astra",
    shortModel: "Astra",
    tool: "Codex CLI",
    color: "var(--data-green)",
    tag: "Native FP4 MMA",
    tagline: "Native sm_121 FP4 Tensor Core, 8-way batched speculation, full sanitizer coverage.",
    approach:
      "Hand-wrote Blackwell block-scaled FP4 Tensor Core paths and a lossless 12-bit BF16 weight-compression format, then added 8-way batched DFlash2, preemptible prefill, and sanitizer coverage.",
  },
  {
    id: "neon",
    model: "Gemini 4 Neon",
    shortModel: "Neon",
    tool: "Antigravity CLI",
    color: "var(--data-navy)",
    tag: "ATS zero-copy PLE",
    tagline: "ATS zero-copy PLE, fastest build, lowest non-cached token spend.",
    approach:
      "Built around an ATS zero-copy PLE mapping, 205 fused projections, single-graph CUDA capture, and a 16-token-page Radix tree.",
  },
  {
    id: "flash",
    model: "DeepSeek Flash 1214",
    shortModel: "Flash",
    tool: "Claude Code",
    color: "var(--data-rust)",
    tag: "O_DIRECT + LUT",
    tagline: "Fastest cold start, careful numerical debugging, serial scheduler.",
    approach:
      "Used O_DIRECT loading and a LUT-to-BF16 W4A4 path, spent about 45 minutes on 305 PyTorch comparisons to fix numerical drift, and shipped a greedy-only serial scheduler.",
  },
];

export interface ArenaMatchSummary {
  slug: string;
  title: string;
  date: string;
  hardwareShort: string;
  promptSummary: string;
  summary: string;
}

export const ARENA_MATCHES: readonly ArenaMatchSummary[] = [
  {
    slug: "qwen4-35b-gb10-engine-arena",
    title: "Qwen4-35B Engine Arena on GB10",
    date: ARENA_DATE,
    hardwareShort: ARENA_HARDWARE_SHORT,
    promptSummary:
      "Build from scratch in Rust + native sm_121 CUDA a 1M-context, multimodal, OpenAI-compatible inference engine for Qwen4-35B-A3B-NVFP4 and DFlash2, wire it into Pi, and verify it end to end.",
    summary:
      "GPT-6.3 Astra, Gemini 4 Neon, and DeepSeek Flash 1214 each built a Rust + sm_121 CUDA engine from the same prompt on one GB10 Spark, then faced the same third-party benchmark.",
  },
];

export interface BuildMetric {
  id: "wall" | "tokens" | "calls" | "loc";
  label: string;
  values: Record<ArenaId, number>;
  display: Record<ArenaId, string>;
  note: string;
}

export type BuildMetricId = BuildMetric["id"];

export const BUILD_METRICS: readonly BuildMetric[] = [
  {
    id: "wall",
    label: "Wall-clock",
    values: { astra: 356.94, neon: 77.82, flash: 121.22 },
    display: { astra: "5h 57m", neon: "1h 18m", flash: "2h 01m" },
    note: "Active time until each model stopped; runs had no matched time cap.",
  },
  {
    id: "tokens",
    label: "Non-cached tokens",
    values: { astra: 3.34, neon: 1.68, flash: 2.2 },
    display: { astra: "3.34M", neon: "1.68M", flash: "2.20M" },
    note: "Uncached input plus output, including compaction calls. Cached prefix reads are excluded.",
  },
  {
    id: "calls",
    label: "Model calls",
    values: { astra: 1661, neon: 162, flash: 664 },
    display: { astra: "1,661", neon: "162", flash: "664+" },
    note: "Includes compaction calls. Flash also made auxiliary calls that Claude Code did not log separately.",
  },
  {
    id: "loc",
    label: "Rust + CUDA source",
    values: { astra: 12439, neon: 14697, flash: 7545 },
    display: { astra: "12,439", neon: "14,697", flash: "7,545" },
    note: "Total Rust + CUDA lines, including tests and helper binaries where present.",
  },
];

export interface OutputMix {
  totalK: number;
  thinkingK: number;
  visibleK: number;
  thinkingPct: number;
}

export const OUTPUT_MIX: Record<ArenaId, OutputMix> = {
  astra: { totalK: 771.1, thinkingK: 244.4, visibleK: 526.6, thinkingPct: 31.7 },
  neon: { totalK: 458.2, thinkingK: 113.0, visibleK: 345.2, thinkingPct: 24.7 },
  flash: { totalK: 1032.5, thinkingK: 662.4, visibleK: 370.1, thinkingPct: 64.2 },
};

export const BUILD_STOPPING: Record<ArenaId, readonly string[]> = {
  astra: [
    "MVP with vision, Radix cache, streaming API and Pi: 36m",
    "Then 5h 21m of self-directed kernel and sanitizer work",
  ],
  neon: [
    "Research done 8m · first compile 11.8m · DFlash2 graph 27.8m",
    "Pi E2E + 1M budget 64.9m · stopped 77.8m",
  ],
  flash: ["First code 15.5m · first Pi pass 69.9m", "Final Pi regression 115m · stopped 121.2m"],
};

export const BENCH_CONTEXTS: readonly { label: string; tokens: string }[] = [
  { label: "1K context", tokens: "1,030 tok" },
  { label: "8K context", tokens: "8,019 tok" },
  { label: "32K context", tokens: "31,973 tok" },
];

export const BENCH_DECODE: Record<ArenaId, readonly number[]> = {
  astra: [72.08, 71.39, 69.51],
  neon: [20.12, 26.12, 29.64],
  flash: [33.0, 31.11, 31.06],
};

export const BENCH_PREFILL_32K: Record<ArenaId, number> = {
  astra: 5370.4,
  neon: 1301.9,
  flash: 1346.0,
};

export const BENCH_CONCURRENCY_LABELS = ["B = 1", "B = 2", "B = 4", "B = 8"] as const;

export const BENCH_CONCURRENCY: Record<ArenaId, readonly number[]> = {
  astra: [69.9, 138.3, 235.8, 358.6],
  neon: [24.3, 42.6, 57.6, 57.6],
  flash: [34.0, 33.6, 33.2, 33.7],
};

export const BENCH_TTFT_B8: Record<ArenaId, { p50Ms: number; p99Ms: number }> = {
  astra: { p50Ms: 52.6, p99Ms: 55.6 },
  neon: { p50Ms: 590.6, p99Ms: 37724.9 },
  flash: { p50Ms: 50768.3, p99Ms: 87386.3 },
};

export interface DeterminismSpec {
  lengths: readonly number[];
  summary: string;
  detail: string;
}

export const BENCH_DETERMINISM: Record<ArenaId, DeterminismSpec> = {
  astra: {
    lengths: Array.from({ length: 15 }, () => 443),
    summary: "1 distinct output",
    detail: "15/15 identical · 443 tok each",
  },
  neon: {
    lengths: [430, ...Array.from({ length: 14 }, () => 364)],
    summary: "2 distinct outputs",
    detail: "cold prefill 430 tok vs warm 364 tok",
  },
  flash: {
    lengths: [405, 405, 391, 427, 400, 436, 418, 438, 427, 393, 419, 424, 413, 403, 439],
    summary: "15 distinct outputs",
    detail: "391–439 tok from 15 identical greedy runs",
  },
};

export const BENCH_SCORES: readonly {
  id: string;
  label: string;
  values: Record<ArenaId, number>;
  emphasize?: boolean;
}[] = [
  {
    id: "capability",
    label: "Capability",
    values: { astra: 89.1, neon: 87.4, flash: 80.6 },
    emphasize: true,
  },
  {
    id: "operational",
    label: "Operational",
    values: { astra: 95.0, neon: 87.3, flash: 87.9 },
  },
  {
    id: "calibration",
    label: "Calibration",
    values: { astra: 52.8, neon: 52.8, flash: 81.0 },
  },
  {
    id: "trueScore",
    label: "TrueScore",
    values: { astra: 82.0, neon: 80.6, flash: 84.0 },
  },
];

export const BENCH_RUNTIME: Record<
  ArenaId,
  { coldStartSec: number; idleGiB: number; suiteLabel: string }
> = {
  astra: { coldStartSec: 22.06, idleGiB: 47.4, suiteLabel: "2m 25s" },
  neon: { coldStartSec: 26.47, idleGiB: 24.9, suiteLabel: "6m 39s" },
  flash: { coldStartSec: 6.61, idleGiB: 66.6, suiteLabel: "6m 53s" },
};
