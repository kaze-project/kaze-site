import { BRINGUP_TIMELINES } from "./bringupTimelines";

export type ExperimentKind = "optimize" | "bringup";

export interface ExperimentCatalogEntry {
  slug: string;
  runId?: string;
  kind: ExperimentKind;
  kindLabel: string;
  title: string;
  targetModel: string;
  hardware: string;
  hostOrStack: string;
  agents: string;
  date: string;
  headlineMetric: string;
  secondaryMetric: string;
  summary: string;
  sparkline: number[]; // normalized 0..1 authentic step progression from verified milestones/deploys
}

function bringupSparkline(id: string): number[] {
  const found = BRINGUP_TIMELINES.find((r) => r.id === id);
  return found ? found.sparkline : [0, 1];
}

export const EXPERIMENT_CATALOG: ExperimentCatalogEntry[] = [
  {
    slug: "qwen4-35b-rtx4090-edge-bringup",
    runId: "qwen4-35b-rtx4090-edge",
    kind: "bringup",
    kindLabel: "Bring-Up",
    title: "Qwen4-35B-A3B + DFlash2 5-Tier Heterogeneous Bring-Up",
    targetModel: "Qwen4-35B-A3B-NVFP4 + DFlash2 (VRAM + DRAM + NVMe)",
    hardware: "RTX 4090 24 GB + AVX-512 + 1 TB DRAM + NVMe",
    hostOrStack: "kern-edge runtime (edge-schema v1)",
    agents: "Gemini 4 Neon · Antigravity",
    date: "2026-12-11",
    headlineMetric: "97.65% GSM8K",
    secondaryMetric: "93.3 tok/s (2.13× real) · AL 5.96 · 5h 20m",
    summary:
      "Single-session autonomous bring-up fitting 42.7 GiB of Qwen4-35B-A3B-NVFP4 + PLE + DFlash2 weights across 5 memory tiers on one 24 GB RTX 4090: 97.65% full 1,319-item GSM8K, bit-exact L1 & anchor, 93.3 tok/s real decode (146.0 tok/s warm ABBA).",
    sparkline: bringupSparkline("qwen4-35b-rtx4090-edge"),
  },
  {
    slug: "qwen4-35b-gb10-bringup",
    runId: "qwen4-35b-gb10",
    kind: "bringup",
    kindLabel: "Bring-Up",
    title: "Qwen4-35B-A3B-NVFP4 + DFlash2 Speculative Bring-Up",
    targetModel: "Qwen4-35B-A3B-NVFP4 + 5L DFlash2 (block=8)",
    hardware: "1× NVIDIA GB10 (DGX Spark, sm_121a)",
    hostOrStack: "kern runtime (Schema v7)",
    agents: "Gemini 4 Neon · Antigravity",
    date: "2026-12-09 → 10",
    headlineMetric: "99.5% GSM8K-200",
    secondaryMetric: "AL 5.73 · 7h 24m (~1h 37m coding)",
    summary:
      "Brought up Qwen4-35B-A3B-NVFP4 (4-stream Hyper-Connections, 128-shard FP8 PLE, 4× compressed QSA indexer, GDN) and its 8-token DFlash2 draft with bit-exact hybrid state rollback across nacc=1..8.",
    sparkline: bringupSparkline("qwen4-35b-gb10"),
  },
  {
    slug: "ling3-flash-gb10-bringup",
    runId: "ling3-flash-gb10",
    kind: "bringup",
    kindLabel: "Bring-Up",
    title: "Ling-3.0-Flash-FP4 (124B Hybrid MoE + MTP) Bring-Up",
    targetModel: "Ling-3.0-Flash-FP4 (124B / A5.1B + k=1 MTP)",
    hardware: "1× NVIDIA GB10 (DGX Spark, sm_121a)",
    hostOrStack: "kern runtime (Schema v7)",
    agents: "Gemini 4 Neon · Antigravity",
    date: "2026-12-01",
    headlineMetric: "94.31% GSM8K",
    secondaryMetric: "2h 48m (~33m coding & L0) · 124B + MTP",
    summary:
      "Unattended bring-up of a 124B/A5.1B Bailing V3 hybrid model (35× KDA + 7× Gated MLA + 512 MXFP4 experts + k=1 MTP) on consumer-Blackwell sm_121a: 94.31% strict (96.74% numeric) full 1,319-item GSM8K.",
    sparkline: bringupSparkline("ling3-flash-gb10"),
  },
  {
    slug: "qwen38-vllm-overnight",
    kind: "optimize",
    kindLabel: "Optimize",
    title: "Overnight Autonomous Loop on Live Coding Traffic",
    targetModel: "Qwen3.8-27B (BF16, 256k ctx)",
    hardware: "1× NVIDIA GB300 (SM103)",
    hostOrStack: "vLLM + kern forward pass",
    agents: "3 parallel Claude Code workers + 10-min cron orchestrator",
    date: "2026-09-25 → 26",
    headlineMetric: "+16.6% req/h vs vLLM",
    secondaryMetric: "−5.28% GPU-s · 63 measured runs · 0 flips",
    summary:
      "Three 3.5-hour rounds optimizing directly against each previous hour’s traced server shapes on one GB300: 210 worktree commits, 50 landed kernel commits, and 3 live deploys.",
    sparkline: [0.0, 0.43, 0.43, 0.77, 0.77, 1.0, 1.0],
  },
  {
    slug: "qwen38-dflash2-bringup",
    runId: "qwen38-dflash2-gb300",
    kind: "bringup",
    kindLabel: "Bring-Up",
    title: "Hybrid Model & Speculative Draft Bring-Up",
    targetModel: "Qwen3.8-27B + DFlash2 Draft",
    hardware: "1× NVIDIA GB300 (SM103)",
    hostOrStack: "Standalone kern runtime",
    agents: "1 coding agent",
    date: "2026-08-31",
    headlineMetric: "2h 18m to verified engine",
    secondaryMetric: "+49 runtime LoC · 1 human intervention",
    summary:
      "64-layer hybrid GDN linear-attention + GQA target model and its 6-program DFlash2 speculative draft brought up from two vLLM captures by one agent, surviving two node evictions.",
    sparkline: bringupSparkline("qwen38-dflash2-gb300"),
  },
];
