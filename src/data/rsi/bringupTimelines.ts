// Verified autonomous bring-up timelines and efficiency records.

export type SwimlaneKind = "read" | "edit" | "run" | "profile";

export interface SwimlaneEvent {
  t: number;          // seconds since bring-up start (t0)
  d: number;          // execution duration in seconds
  lane: SwimlaneKind;
  cmd: string;        // sanitized command or tool summary
  sub?: boolean;      // true if emitted by parallel subagent
  subRole?: string;   // optional subagent role label (e.g. "research")
}

export interface BringupPhaseSpan {
  startSec: number;
  endSec: number;
  title: string;
}

export interface BringupMilestone {
  idx: number;
  tSec: number;
  timeLabel: string;
  gate: string;
  metric: string;
  detail: string;
}

export interface EfficiencyCategory {
  label: string;
  seconds: number;
  pct: number;
  color: string;
}

export interface EfficiencySegment {
  label: string;
  category: string;
  seconds: number;
  pct: number;
  tools: number;
  turns: number;
  uncachedK: number;
  outputK: number;
  note: string;
  isSubagent?: boolean;
}


export interface BringupEfficiency {
  totalSec: number;
  hasTokenTelemetry: boolean;
  categories: EfficiencyCategory[];
  segments: EfficiencySegment[];
  nonCachedM: number;
  compactions: number;
}

export interface BringupRunRecord {
  id: string;
  slug: string;
  hasOwnPage?: boolean;
  shortLabel: string;
  title: string;
  repoLabel: string;
  runtime: string;
  targetModel: string;
  modelSpec: string;
  agentHarness: string;
  hardwareShort: string;
  date: string;
  startUtc: string;
  endUtc: string;
  durationSec: number;
  durationLabel: string;
  activeSplitLabel: string;
  headlineVerdict: string;
  headlineUnit: string;
  summary: string;
  sparkline: number[];
  telemetry: {
    turns: number;
    rawToolCalls: number;
    loggedActions: number;
    laneCounts: Record<SwimlaneKind, number>;
    uncachedInputM: number;
    cacheReadM: number;
    outputK: number;
    cacheHitPct: number;
    modulesSummary: string;
  };
  efficiency: BringupEfficiency;
  narrative: string[];
  caveats: string[];
  followUp?: { text: string; linkLabel: string; href: string };
  phases: BringupPhaseSpan[];
  milestones: BringupMilestone[];
  events: SwimlaneEvent[];
  gatesTable: { gate: string; command: string; result: string }[];
  kernelsTable: { module: string; target: string; loc: string; notes: string }[];
}

export const BRINGUP_TIMELINES: BringupRunRecord[] = [
  {
    "id": "qwen4-35b-rtx4090-edge",
    "slug": "qwen4-35b-rtx4090-edge-bringup",
    "shortLabel": "Qwen4-35B + DFlash2 · RTX 4090",
    "title": "Qwen4-35B-A3B + DFlash2 5-Tier Heterogeneous Bring-Up on RTX 4090",
    "repoLabel": "kern-edge-qwen4-35b",
    "runtime": "kern-edge v0.1 · edge-schema v1",
    "targetModel": "Qwen4-35B-A3B-NVFP4 + DFlash2 (VRAM + DRAM + NVMe)",
    "modelSpec": "42.7 GiB weights (incl. 19.07 GiB NVMe PLE) · 18.1 GiB VRAM (VMM cache + KV) · 16.9 GiB pinned DRAM (AVX-512) · 19.1 GiB O_DIRECT NVMe",
    "agentHarness": "Gemini 4 Neon · Antigravity",
    "hardwareShort": "RTX 4090 24 GB (sm_89) + AVX-512 CPU + NVMe",
    "date": "2026-12-11",
    "startUtc": "2026-12-11T18:34:27Z",
    "endUtc": "2026-12-11T23:54:23Z",
    "durationSec": 19196,
    "durationLabel": "5h 20m",
    "activeSplitLabel": "~1h 12m active coding (overlapped) · 4h 04m GSM8K (4 runs)",
    "headlineVerdict": "97.65%",
    "headlineUnit": "GSM8K (1,319) · 2.13× real (93.3 tok/s)",
    "summary": "Single-session autonomous bring-up fitting 42.7 GiB of Qwen4-35B-A3B-NVFP4 + PLE + DFlash2 weights across 5 memory tiers on one 24 GB RTX 4090: 97.65% full 1,319-item GSM8K, AL=5.96, 93.3 tok/s real decode (2.13×; 146.0 tok/s / 3.12× warm ABBA).",
    "sparkline": [
      0.0,
      0.143,
      0.286,
      0.429,
      0.429,
      0.571,
      0.571,
      0.571,
      0.571,
      0.571,
      0.571,
      0.571,
      0.571,
      0.571,
      0.714,
      0.857,
      0.857,
      0.857,
      0.857,
      0.857,
      1.0
    ],
    "telemetry": {
      "turns": 355,
      "rawToolCalls": 551,
      "loggedActions": 493,
      "laneCounts": {
        "read": 309,
        "edit": 59,
        "run": 112,
        "profile": 13
      },
      "uncachedInputM": 2.31,
      "cacheReadM": 90.96,
      "outputK": 540.7,
      "cacheHitPct": 97.5,
      "modulesSummary": "5 cubins + 1 AVX-512 .so · 0 spills · 19.07 GiB .kew PLE"
    },
    "efficiency": {
      "totalSec": 19196,
      "hasTokenTelemetry": true,
      "categories": [
        {
          "label": "GPU Evals (4× GSM8K & Anchor)",
          "seconds": 14680,
          "pct": 76.5,
          "color": "var(--data-teal)"
        },
        {
          "label": "Coding, Specs & Agent Think",
          "seconds": 3784,
          "pct": 19.7,
          "color": "var(--data-navy)"
        },
        {
          "label": "L0/L1 Tests, Build & Sanitizers",
          "seconds": 400,
          "pct": 2.1,
          "color": "var(--data-rust)"
        },
        {
          "label": "Calibrate, ABBA & Roofline",
          "seconds": 332,
          "pct": 1.7,
          "color": "var(--data-amber)"
        }
      ],
      "segments": [
        {
          "label": "Stage 1 Full GSM8K 1,319 (target)",
          "category": "evals",
          "seconds": 7981,
          "pct": 41.6,
          "tools": 8,
          "turns": 9,
          "uncachedK": 24.7,
          "outputK": 6.9,
          "note": "97.73% (1,289/1,319), 43.8 tok/s; Stage 2 coding overlapped on CPU"
        },
        {
          "label": "Stage 2 Full GSM8K 1,319 (DFlash2)",
          "category": "evals",
          "seconds": 4978,
          "pct": 25.9,
          "tools": 9,
          "turns": 10,
          "uncachedK": 33.9,
          "outputK": 11.5,
          "note": "97.65% (1,288/1,319), AL=5.96, 93.3 tok/s real (2.13×)"
        },
        {
          "label": "Host Calibrate, Specs & GPU/CPU L0",
          "category": "coding",
          "seconds": 1620,
          "pct": 8.4,
          "tools": 176,
          "turns": 70,
          "uncachedK": 626.8,
          "outputK": 185.8,
          "note": "5-tier calibration + 4 cubins + AVX-512 .so + 3 sanitizers"
        },
        {
          "label": "Stage 1 GSM8K-200, Anchor & Bench",
          "category": "evals",
          "seconds": 1540,
          "pct": 8.0,
          "tools": 125,
          "turns": 93,
          "uncachedK": 448.3,
          "outputK": 132.9,
          "note": "99.0% (198/200) + frozen anchor + overlapped DFlash2 authoring"
        },
        {
          "label": "4L Slice, NVMe PLE Pack & 40L L1",
          "category": "invariants",
          "seconds": 1472,
          "pct": 7.7,
          "tools": 120,
          "turns": 105,
          "uncachedK": 394.9,
          "outputK": 127.5,
          "note": "19.07 GiB .kew PLE pack (0.58 ms) + bit-exact 40L L1 (n_diff=0)"
        },
        {
          "label": "Stage 2 DFlash2 L0/L1, GSM8K-200 & ABBA",
          "category": "evals",
          "seconds": 1384,
          "pct": 7.2,
          "tools": 32,
          "turns": 30,
          "uncachedK": 318.3,
          "outputK": 17.6,
          "note": "18-entry drafter + 99.0% GSM8K-200 + 3.12× warm ABBA"
        },
        {
          "label": "Parallel Research Subagent (edge-schema v1 contracts)",
          "category": "coding",
          "seconds": 293,
          "pct": 1.5,
          "tools": 60,
          "turns": 23,
          "uncachedK": 411.7,
          "outputK": 31.3,
          "note": "Overlapped with main session during min 4–9 (0 failed tools)",
          "isSubagent": true
        },
        {
          "label": "Final Strict-Lint, Roofline & Commit",
          "category": "bench",
          "seconds": 221,
          "pct": 1.2,
          "tools": 21,
          "turns": 13,
          "uncachedK": 51.0,
          "outputK": 27.4,
          "note": "71-op 4-engine roofline sign-off & clean deliverables"
        }
      ],
      "nonCachedM": 2.85,
      "compactions": 2
    },
    "narrative": [
      "Fitting 42.7 GiB of Qwen4-35B-A3B-NVFP4 and DFlash2 weights onto a single 24 GB RTX 4090 exercises all five memory tiers of the edge-schema v1 contract: static VRAM for dense and draft weights, elastic VMM for the expert cache and paged KV, single-copy NUMA-local pinned DRAM for AVX-512 VNNI expert fallback over 64-byte cuStreamWaitValue64 doorbells, and 4096B-aligned O_DIRECT NVMe for Layer-1 PLE n-gram lookups (0.58 ms per gather).",
      "GPU and CPU MoE paths matched bit-exactly (0.00e+00 max diff) and cleared static SASS/SIMD audits (0 B spills) plus memcheck, synccheck, and racecheck with zero hazards. Whole-graph DFlash2 speculation raised real GSM8K decode throughput 2.13× from 43.78 to 93.27 tok/s (AL = 5.962) with lossless accuracy parity (97.73% → 97.65% across all 1,319 questions)."
    ],
    "caveats": [
      "Real streaming GSM8K decode (93.27 tok/s, 2.13×) incurs ~17–23 ms of cold-miss PCIe/CPU offload overhead relative to warm-cache thermal-prewarmed ABBA microbenchmarks (126.6 tok/s / 3.06× at 1K ctx; 146.0 tok/s / 3.12× at 4K ctx; 2.85× weighted score).",
      "Bring-up baseline uses scalar NVFP4 dequant loops on GPU (24.5–27.6% SOL under warm cache); the frozen anti-drift anchor covers 17 teacher-forced decode positions (11 prompt + 16 teacher tokens) on 1 prompt (max_kl_sym = 0.0)."
    ],
    "followUp": {
      "text": "Roofline optimization on the same frozen runtime later pushed single-stream live decode to 493.5 tok/s (758–822 tok/s on HumanEval, 627.8 tok/s on GSM8K-1319, and 408.3 tok/s at 512K) inside 22.45 GiB VRAM.",
      "linkLabel": "Read Beating the RTX 4090 24 GB Cliff",
      "href": "/blog/rtx4090-24gb-cliff"
    },
    "phases": [
      {
        "startSec": 0,
        "endSec": 650,
        "title": "Calibrate host and probe checkpoints"
      },
      {
        "startSec": 650,
        "endSec": 884,
        "title": "Finalize specs and roofline op specs"
      },
      {
        "startSec": 884,
        "endSec": 1603,
        "title": "Build and L0-verify GPU and CPU kernels"
      },
      {
        "startSec": 1603,
        "endSec": 2348,
        "title": "Assemble and verify 4-layer block0"
      },
      {
        "startSec": 2348,
        "endSec": 12613,
        "title": "Scale 40L, pass GSM8K, freeze anchor"
      },
      {
        "startSec": 12613,
        "endSec": 18975,
        "title": "Bring up DFlash2 speculative decode"
      },
      {
        "startSec": 18975,
        "endSec": 19196,
        "title": "Write deliverables and commit cleanly"
      }
    ],
    "milestones": [
      {
        "idx": 1,
        "tSec": 660,
        "timeLabel": "00:11",
        "gate": "5-Tier Host Calibrate",
        "metric": "904 GB/s · 25.3 GB/s PCIe",
        "detail": "Calibrated RTX 4090 VRAM, PCIe Gen4x16, NUMA-2 AVX-512 DRAM, and O_DIRECT NVMe; parallel research subagent verified edge-schema v1 contracts."
      },
      {
        "idx": 2,
        "tSec": 1620,
        "timeLabel": "00:27",
        "gate": "L0 GPU/CPU + 3 Sanitizers",
        "metric": "GPU==CPU 0.00e0",
        "detail": "4 CUDA cubins + 1 AVX-512 C-ABI .so passed static SASS/SIMD audit (0 spills, avx512=31) and memcheck/synccheck/racecheck."
      },
      {
        "idx": 3,
        "tSec": 2340,
        "timeLabel": "00:39",
        "gate": "4L Slice + NVMe PLE",
        "metric": "5/5 L1 · 0.58 ms PLE",
        "detail": "Packed 4096B-aligned NVMe .kew PLE cache and verified 4-layer slice runtime invariants and worker execution."
      },
      {
        "idx": 4,
        "tSec": 4560,
        "timeLabel": "01:16",
        "gate": "40L GSM8K-200 & Anchor",
        "metric": "99.0% · KL 0.0",
        "detail": "Bit-exact 40L L1 invariants (n_diff=0) and GSM8K-200 passed while authoring Stage 2 DFlash2 kernels concurrently on CPU."
      },
      {
        "idx": 5,
        "tSec": 12600,
        "timeLabel": "03:30",
        "gate": "Stage 1 Full GSM8K 1,319",
        "metric": "97.73% · 43.8 tok/s",
        "detail": "1,289/1,319 (+0.61 pp over published NVFP4 ref) across 18.1 GiB VRAM + 16.9 GiB pinned DRAM + 19.1 GiB NVMe PLE."
      },
      {
        "idx": 6,
        "tSec": 13980,
        "timeLabel": "03:53",
        "gate": "DFlash2 L1 & Warm ABBA",
        "metric": "3.12× warm (146.0 tok/s)",
        "detail": "18-entry qwen4_dflash2.cubin cleared 3 sanitizers, bit-exact 40L L1, GSM8K-200 (99.0%, AL=5.88), and 2-round warm-cache thermal ABBA."
      },
      {
        "idx": 7,
        "tSec": 19180,
        "timeLabel": "05:20",
        "gate": "Stage 2 Full GSM8K 1,319",
        "metric": "97.65% · 2.13× real (93.3 tok/s)",
        "detail": "Lossless full-dataset parity (1,288/1,319, AL=5.96) at 2.13× real streaming decode speedup (93.27 tok/s) and 4-engine roofline sign-off."
      }
    ],
    "events": [
      {
        "t": 0,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect workspace and environment"
      },
      {
        "t": 22,
        "d": 1,
        "lane": "read",
        "cmd": "read include/kern_edge_cpu_abi.h"
      },
      {
        "t": 29,
        "d": 7,
        "lane": "profile",
        "cmd": "Calibrate GPU, DRAM, PCIe, and NVMe"
      },
      {
        "t": 29,
        "d": 7,
        "lane": "run",
        "cmd": "List repo structure and runtime docs"
      },
      {
        "t": 29,
        "d": 1,
        "lane": "read",
        "cmd": "read model.toml"
      },
      {
        "t": 29,
        "d": 1,
        "lane": "read",
        "cmd": "read precision.toml"
      },
      {
        "t": 29,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels.toml"
      },
      {
        "t": 29,
        "d": 1,
        "lane": "read",
        "cmd": "read README.md"
      },
      {
        "t": 47,
        "d": 1,
        "lane": "read",
        "cmd": "read docs/manifest.md"
      },
      {
        "t": 47,
        "d": 1,
        "lane": "read",
        "cmd": "read docs/runtime.md"
      },
      {
        "t": 47,
        "d": 1,
        "lane": "read",
        "cmd": "read docs/cli-and-testing.md"
      },
      {
        "t": 47,
        "d": 1,
        "lane": "read",
        "cmd": "read docs/serve.md"
      },
      {
        "t": 47,
        "d": 1,
        "lane": "read",
        "cmd": "List checkpoint and dataset files"
      },
      {
        "t": 47,
        "d": 1,
        "lane": "read",
        "cmd": "search \"Qwen4-35B-A3B\" OR \"Qwen4-35B-A3B-NVFP4\" GSM8K accuracy benchmark RadixA…\""
      },
      {
        "t": 58,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-NVFP4/README.md"
      },
      {
        "t": 58,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-NVFP4/config.json"
      },
      {
        "t": 58,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-NVFP4/generation_config.json"
      },
      {
        "t": 58,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-Dflash2/README.md"
      },
      {
        "t": 58,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-Dflash2/config.json"
      },
      {
        "t": 58,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-NVFP4/tokenizer-compat/chat_template.jinja"
      },
      {
        "t": 64,
        "d": 1,
        "lane": "read",
        "cmd": "search \"Qwen4Moe\" \"hyper_connection\" \"ple_embedding\" \"indexer_compress_ratio\" s…\""
      },
      {
        "t": 64,
        "d": 1,
        "lane": "read",
        "cmd": "search \"DFlash2DraftModel\" \"selector_rank\" \"conv_group_size\" sglang OR SpecForg…\""
      },
      {
        "t": 64,
        "d": 9,
        "lane": "run",
        "cmd": "Inspect safetensors headers for target and draft"
      },
      {
        "t": 88,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py"
      },
      {
        "t": 88,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/build.py"
      },
      {
        "t": 88,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/check.py"
      },
      {
        "t": 88,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/pack.py"
      },
      {
        "t": 88,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/emit_op_specs.py"
      },
      {
        "t": 94,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/harness.py"
      },
      {
        "t": 94,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/invariants/test_invariants.py"
      },
      {
        "t": 94,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/e2e/run_eval.py"
      },
      {
        "t": 94,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/serve.toml"
      },
      {
        "t": 94,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/guard.toml"
      },
      {
        "t": 106,
        "d": 1,
        "lane": "read",
        "cmd": "search \"attn_hyper_connection\" \"block_inject_weight\" \"input_mix_weight_down\" qw…\""
      },
      {
        "t": 106,
        "d": 1,
        "lane": "read",
        "cmd": "search \"ple_embedding\" \"ngram_heads_offsets\" \"layer_multipliers\" \"norm_conv\" qw…\""
      },
      {
        "t": 106,
        "d": 1,
        "lane": "read",
        "cmd": "search \"index_qk_proj\" \"indexer_compress_ratio\" \"indexer_budget\" qwen4 sparse a…\""
      },
      {
        "t": 106,
        "d": 1,
        "lane": "read",
        "cmd": "search \"candidate_selector\" \"predecessor_codebook\" \"successor_codebook\" \"attent…\""
      },
      {
        "t": 129,
        "d": 1,
        "lane": "read",
        "cmd": "Inspect sibling kern-qwen38 README"
      },
      {
        "t": 129,
        "d": 1,
        "lane": "read",
        "cmd": "search \"modeling_qwen4_moe\" OR \"qwen4_moe.py\" \"attn_hyper_connection\" \"block_in…\""
      },
      {
        "t": 129,
        "d": 1,
        "lane": "read",
        "cmd": "search \"DFlash2DraftModel\" \"predecessor_codebook\" \"base_kernel\" \"kernel_project…\""
      },
      {
        "t": 129,
        "d": 1,
        "lane": "read",
        "cmd": "search \"ple_embedding\" \"layer_multipliers\" \"ngram_heads_offsets\" \"norm_query\" \"…\""
      },
      {
        "t": 147,
        "d": 1,
        "lane": "read",
        "cmd": "search \"ple_embedding\" \"layer_multipliers\" \"ngram_heads_offsets\" \"shard_\" qwen4…\""
      },
      {
        "t": 147,
        "d": 1,
        "lane": "read",
        "cmd": "search \"index_qk_proj\" \"q_layernorm\" \"k_layernorm\" \"indexer_compress_ratio\" qwe…\""
      },
      {
        "t": 147,
        "d": 1,
        "lane": "read",
        "cmd": "search \"DFlash2DraftModel\" \"attention_conv\" \"base_kernel\" \"kernel_projection\" \"…\""
      },
      {
        "t": 147,
        "d": 1,
        "lane": "read",
        "cmd": "search \"hyper_connection_mixer\" \"attn_hyper_connection\" \"block_inject_weight\" \"…\""
      },
      {
        "t": 147,
        "d": 16,
        "lane": "run",
        "cmd": "Run empirical NumPy probes on safetensors"
      },
      {
        "t": 187,
        "d": 8,
        "lane": "run",
        "cmd": "Run empirical safetensors probes with ml_dtypes"
      },
      {
        "t": 187,
        "d": 9,
        "lane": "read",
        "cmd": "Check for local Qwen4 or DFlash references"
      },
      {
        "t": 187,
        "d": 1,
        "lane": "read",
        "cmd": "search \"transformers\" \"qwen4_moe\" OR \"qwen4_exp\" \"class Qwen4\" \"layer_multiplie…\""
      },
      {
        "t": 187,
        "d": 1,
        "lane": "read",
        "cmd": "search \"sglang\" \"qwen4\" OR \"dflash2\" \"base_kernel\" \"kernel_projection\" \"predece…\""
      },
      {
        "t": 220,
        "d": 1,
        "lane": "read",
        "cmd": "read kernel_index/dflash_conv.toml"
      },
      {
        "t": 220,
        "d": 1,
        "lane": "read",
        "cmd": "read kernel_index/dflash_select.toml"
      },
      {
        "t": 220,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect kernel_index and qwen38 docs"
      },
      {
        "t": 220,
        "d": 1,
        "lane": "run",
        "cmd": "Check public transformers Qwen4 modeling file"
      },
      {
        "t": 232,
        "d": 4,
        "lane": "run",
        "cmd": "Download official Qwen4 modeling reference"
      },
      {
        "t": 232,
        "d": 4,
        "lane": "run",
        "cmd": "Fetch DFlash2 architecture reference"
      },
      {
        "t": 232,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/cublaslt.rs :1-350"
      },
      {
        "t": 232,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/dma_worker.rs :1-350"
      },
      {
        "t": 232,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/nvme_worker.rs :1-350"
      },
      {
        "t": 245,
        "d": 1,
        "lane": "run",
        "cmd": "Index classes and functions in reference models"
      },
      {
        "t": 265,
        "d": 1,
        "lane": "read",
        "cmd": "List Rust source files in kern-edge/crates",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 265,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_modeling_qwen4_moe.py :75-650"
      },
      {
        "t": 265,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_modeling_qwen4_moe.py :651-1290"
      },
      {
        "t": 265,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_modeling_qwen4_moe.py :1291-1705"
      },
      {
        "t": 268,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/verify.rs :1-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 268,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/types.rs :1-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 268,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/cublaslt.rs :1-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 268,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/dma_worker.rs :1-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 268,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/nvme_worker.rs :1-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 271,
        "d": 3,
        "lane": "run",
        "cmd": "Fetch Qwen4 config defaults from transformers"
      },
      {
        "t": 271,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :690-970"
      },
      {
        "t": 271,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :1590-1860"
      },
      {
        "t": 271,
        "d": 1,
        "lane": "read",
        "cmd": "read tools/kernels-src/dflash_conv.cu"
      },
      {
        "t": 271,
        "d": 1,
        "lane": "read",
        "cmd": "read tools/kernels-src/dflash_select.cu"
      },
      {
        "t": 273,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/types.rs :801-1600",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 273,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/types.rs :1601-2083",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 273,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/verify.rs :801-1600",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 273,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/verify.rs :1601-2400",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 279,
        "d": 1,
        "lane": "read",
        "cmd": "Check line counts of core engine and mem files",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 284,
        "d": 2,
        "lane": "read",
        "cmd": "Find extern operator dispatch in engine.rs",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 284,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-mem/src/safetensors.rs :1-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 284,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-mem/src/safetensors.rs :801-1138",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 284,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-mem/src/kew.rs :1-603",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 284,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/protocol.rs :1-741",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 290,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/engine.rs :1915-2130",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 290,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/engine.rs :2375-2500",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 290,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/engine.rs :3185-3320",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 290,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-mem/src/manager.rs :500-1300",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 290,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-mem/src/manager.rs :1301-1756",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 297,
        "d": 1,
        "lane": "read",
        "cmd": "Locate worker/builtin helper functions in engine.rs",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 297,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/verify.rs :2401-3100",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 297,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/verify.rs :3101-3800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 297,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/verify.rs :3801-4275",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 304,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/engine.rs :1845-1915",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 304,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/engine.rs :2985-3105",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 304,
        "d": 1,
        "lane": "read",
        "cmd": "Check line counts of CLI and test files",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 312,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/common.rs :1-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 312,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/common.rs :801-1471",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 312,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/cmd_run.rs :1-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 312,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/cmd_run.rs :801-1262",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 312,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/cmd_pack.rs :1-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 319,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/cmd_bench.rs :1-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 319,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/cmd_bench.rs :801-947",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 319,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/serve_backend.rs :1-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 319,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/serve_backend.rs :801-1009",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 319,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :169-462"
      },
      {
        "t": 319,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :970-1350"
      },
      {
        "t": 319,
        "d": 4,
        "lane": "run",
        "cmd": "Verify PLE shard padding and NVFP4 block packing"
      },
      {
        "t": 326,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/cmd_test.rs :1-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 326,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/cmd_test.rs :801-1091",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 326,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-test/src/invariants.rs :1-500",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 326,
        "d": 1,
        "lane": "read",
        "cmd": "Find StateCapacity/OffloadPolicy/reset handling in engine.rs",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 334,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/engine.rs :555-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 334,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/main.rs :1-800",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 334,
        "d": 1,
        "lane": "read",
        "cmd": "Cross-check all references to fills and spec_decode across crates",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 338,
        "d": 1,
        "lane": "run",
        "cmd": "Fetch SGLang Qwen4 MoE DFlash tap definition"
      },
      {
        "t": 338,
        "d": 1,
        "lane": "read",
        "cmd": "search \"radixark/sglang-day0-qwen4\" OR \"qwen4_moe.py\" \"aux_hidden_states\" OR \"l…\""
      },
      {
        "t": 342,
        "d": 1,
        "lane": "read",
        "cmd": "Locate write_offload_policy_buffer in engine.rs",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 342,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-mem/src/nvme.rs :1-260",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 342,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-mem/src/nvme.rs :261-480",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 349,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/engine.rs :2660-2695",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 349,
        "d": 1,
        "lane": "read",
        "cmd": "Find gather_fixed in nvme.rs",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 356,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-mem/src/nvme.rs :920-1080",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 356,
        "d": 1,
        "lane": "read",
        "cmd": "Check offload_policy initialization in engine.rs",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 357,
        "d": 28,
        "lane": "run",
        "cmd": "Locate SGLang Qwen4 model file on GitHub"
      },
      {
        "t": 363,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/engine.rs :430-470",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 363,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/kew.rs :1-120",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 370,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-mem/src/manager.rs :430-505",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 376,
        "d": 1,
        "lane": "read",
        "cmd": "Verify all Fill and populate_step_fills usages in CLI",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 376,
        "d": 2,
        "lane": "run",
        "cmd": "Fetch SGLang qwen4_exp.py and inspect DFlash taps"
      },
      {
        "t": 376,
        "d": 3,
        "lane": "run",
        "cmd": "Fetch SGLang dflash_worker.py reference"
      },
      {
        "t": 383,
        "d": 1,
        "lane": "read",
        "cmd": "Find resize_to in arena.rs",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 385,
        "d": 3,
        "lane": "run",
        "cmd": "Inspect Qwen4 DFlash taps in SGLang"
      },
      {
        "t": 396,
        "d": 2,
        "lane": "run",
        "cmd": "Check exact Qwen4 aux hidden state tap point"
      },
      {
        "t": 396,
        "d": 2,
        "lane": "run",
        "cmd": "Fetch SGLang dflash_worker_v2.py reference"
      },
      {
        "t": 413,
        "d": 1,
        "lane": "read",
        "cmd": "Check set_layers_to_capture in SGLang qwen4_exp.py"
      },
      {
        "t": 420,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_qwen4_exp.py :2500-2760"
      },
      {
        "t": 425,
        "d": 1,
        "lane": "run",
        "cmd": "Check exact Qwen4 layer capture indices"
      },
      {
        "t": 431,
        "d": 3,
        "lane": "run",
        "cmd": "Verify exact _is_layer_to_capture index offset in SGLang"
      },
      {
        "t": 442,
        "d": 1,
        "lane": "run",
        "cmd": "Verify attn_boundary.prepare output in SGLang qwen4_exp.py"
      },
      {
        "t": 459,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_qwen4_exp.py :1800-1960"
      },
      {
        "t": 464,
        "d": 1,
        "lane": "read",
        "cmd": "Check DFlash2 KV injection and mask protocol in SGLang"
      },
      {
        "t": 475,
        "d": 1,
        "lane": "read",
        "cmd": "Check context KV materialization in dflash_worker_v2.py"
      },
      {
        "t": 482,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-mem/src/arena.rs :470-560",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 482,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-mem/src/manager.rs :1-80",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 483,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash_worker_v2.py :2635-2715"
      },
      {
        "t": 483,
        "d": 1,
        "lane": "read",
        "cmd": "Check DFlash2 causal attention and draft block indexing"
      },
      {
        "t": 489,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-mem/src/arena.rs :445-478",
        "sub": true,
        "subRole": "research"
      },
      {
        "t": 490,
        "d": 1,
        "lane": "run",
        "cmd": "Compute exact 5-tier memory footprint budget"
      },
      {
        "t": 511,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/example_gpu.cu"
      },
      {
        "t": 511,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cpu/example_cpu.c"
      },
      {
        "t": 511,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/test_example_ops.py"
      },
      {
        "t": 536,
        "d": 1,
        "lane": "read",
        "cmd": "read .clang-format"
      },
      {
        "t": 536,
        "d": 1,
        "lane": "read",
        "cmd": "read .clang-tidy"
      },
      {
        "t": 558,
        "d": 1,
        "lane": "run",
        "cmd": "Check NVMe free space, DFlash2 causal mask, and logits shape"
      },
      {
        "t": 613,
        "d": 1,
        "lane": "read",
        "cmd": "Check CUDA Graph bucket behavior for non-bucket token counts"
      },
      {
        "t": 625,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-NVFP4/tokenizer-compat/tokenizer_config.json :1-120"
      },
      {
        "t": 625,
        "d": 1,
        "lane": "read",
        "cmd": "Check how kern-edge resolves tokenizer and EOS IDs"
      },
      {
        "t": 637,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-NVFP4/tokenizer-compat/tokenizer_config.json :310-354"
      },
      {
        "t": 637,
        "d": 1,
        "lane": "read",
        "cmd": "Verify EOS token discovery in tokenizer-compat"
      },
      {
        "t": 643,
        "d": 1,
        "lane": "read",
        "cmd": "Check eos_token in tokenizer-compat/tokenizer_config.json"
      },
      {
        "t": 650,
        "d": 1,
        "lane": "edit",
        "cmd": "write model.toml"
      },
      {
        "t": 650,
        "d": 1,
        "lane": "edit",
        "cmd": "write precision.toml"
      },
      {
        "t": 650,
        "d": 1,
        "lane": "edit",
        "cmd": "write workloads/serve.toml"
      },
      {
        "t": 650,
        "d": 1,
        "lane": "edit",
        "cmd": "write workloads/guard.toml"
      },
      {
        "t": 797,
        "d": 1,
        "lane": "edit",
        "cmd": "write kernels.toml"
      },
      {
        "t": 797,
        "d": 1,
        "lane": "edit",
        "cmd": "write kernels/cpu/qwen4_moe_common.h"
      },
      {
        "t": 797,
        "d": 1,
        "lane": "edit",
        "cmd": "write scripts/emit_op_specs.py"
      },
      {
        "t": 884,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels.toml"
      },
      {
        "t": 884,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/emit_op_specs.py"
      },
      {
        "t": 884,
        "d": 1,
        "lane": "edit",
        "cmd": "write kernels/cpu/qwen4_moe_cpu.c"
      },
      {
        "t": 884,
        "d": 1,
        "lane": "edit",
        "cmd": "write kernels/cuda/qwen4_core.cu"
      },
      {
        "t": 884,
        "d": 1,
        "lane": "edit",
        "cmd": "write kernels/cuda/qwen4_gdn.cu"
      },
      {
        "t": 1033,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels.toml"
      },
      {
        "t": 1033,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/emit_op_specs.py"
      },
      {
        "t": 1033,
        "d": 1,
        "lane": "edit",
        "cmd": "write kernels/cuda/qwen4_qsa.cu"
      },
      {
        "t": 1033,
        "d": 1,
        "lane": "edit",
        "cmd": "write kernels/cuda/qwen4_moe.cu"
      },
      {
        "t": 1199,
        "d": 4,
        "lane": "run",
        "cmd": "Build and lint all 5 Qwen4 GPU and CPU kernels"
      },
      {
        "t": 1212,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels/cuda/qwen4_qsa.cu"
      },
      {
        "t": 1212,
        "d": 4,
        "lane": "run",
        "cmd": "Rebuild and lint all 5 Qwen4 kernel modules"
      },
      {
        "t": 1226,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels/cpu/qwen4_moe_cpu.c"
      },
      {
        "t": 1251,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels/cuda/qwen4_moe.cu"
      },
      {
        "t": 1251,
        "d": 1,
        "lane": "edit",
        "cmd": "write tests/unit/test_qwen4_ops.py"
      },
      {
        "t": 1466,
        "d": 3,
        "lane": "run",
        "cmd": "Format, build, and lint kernels"
      },
      {
        "t": 1482,
        "d": 1,
        "lane": "run",
        "cmd": "python tests/unit/test_qwen4_ops.py --cpu-only"
      },
      {
        "t": 1501,
        "d": 4,
        "lane": "run",
        "cmd": "python tests/unit/test_qwen4_ops.py --sanitize"
      },
      {
        "t": 1510,
        "d": 4,
        "lane": "profile",
        "cmd": "compute-sanitizer --tool synccheck --error-exitcode 1 .venv/bin/python tests/unit/t…"
      },
      {
        "t": 1525,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/test_qwen4_ops.py :710-955"
      },
      {
        "t": 1525,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_moe.cu :45-160"
      },
      {
        "t": 1531,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_moe.cu :180-265"
      },
      {
        "t": 1531,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/harness.py :1-120"
      },
      {
        "t": 1535,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/harness.py :320-384"
      },
      {
        "t": 1544,
        "d": 1,
        "lane": "read",
        "cmd": "Audit all shared memory reductions in CUDA kernels"
      },
      {
        "t": 1549,
        "d": 1,
        "lane": "read",
        "cmd": "Inspect all block_reduce helpers in CUDA kernels"
      },
      {
        "t": 1556,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_gdn.cu :1-95"
      },
      {
        "t": 1556,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_qsa.cu :1-95"
      },
      {
        "t": 1563,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_gdn.cu :140-278"
      },
      {
        "t": 1567,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels/cuda/qwen4_core.cu"
      },
      {
        "t": 1567,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels/cuda/qwen4_qsa.cu"
      },
      {
        "t": 1567,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels/cuda/qwen4_moe.cu"
      },
      {
        "t": 1573,
        "d": 3,
        "lane": "run",
        "cmd": "Rebuild and lint CUDA kernels"
      },
      {
        "t": 1582,
        "d": 21,
        "lane": "profile",
        "cmd": "Run L0 GPU tests under memcheck, synccheck, racecheck"
      },
      {
        "t": 1597,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :1-300"
      },
      {
        "t": 1603,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :650-884"
      },
      {
        "t": 1614,
        "d": 1,
        "lane": "read",
        "cmd": "read model.toml :1-200"
      },
      {
        "t": 1614,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/pack.py :1-200"
      },
      {
        "t": 1614,
        "d": 1,
        "lane": "run",
        "cmd": "List exact safetensors tensor names for Qwen4"
      },
      {
        "t": 1622,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect exact dtypes and shapes of Qwen4 tensors"
      },
      {
        "t": 1634,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect exact safetensors dtypes and shapes"
      },
      {
        "t": 1641,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_core.cu :310-470"
      },
      {
        "t": 1641,
        "d": 1,
        "lane": "read",
        "cmd": "Check PLE forward math in reference modeling code"
      },
      {
        "t": 1652,
        "d": 1,
        "lane": "read",
        "cmd": "Verify edge-schema v1 fill and extern op contracts"
      },
      {
        "t": 1658,
        "d": 1,
        "lane": "read",
        "cmd": "Check exact Rust runtime contracts for extern ops and fills"
      },
      {
        "t": 1665,
        "d": 2,
        "lane": "read",
        "cmd": "Inspect exact extern:nvme_gather_fixed and dma_gather_batch runtime dispatch"
      },
      {
        "t": 1665,
        "d": 1,
        "lane": "read",
        "cmd": "Check exact Fill buffer dtype and shape rules"
      },
      {
        "t": 1671,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/nvme_worker.rs :1-250"
      },
      {
        "t": 1671,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/dma_worker.rs :1-250"
      },
      {
        "t": 1671,
        "d": 1,
        "lane": "read",
        "cmd": "Inspect exact Fill rules in kern-edge-manifest"
      },
      {
        "t": 1676,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-exec/src/nvme_worker.rs :250-360"
      },
      {
        "t": 1681,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_moe.cu :420-470"
      },
      {
        "t": 1681,
        "d": 1,
        "lane": "read",
        "cmd": "Check kern-edge.toml config keys in CLI"
      },
      {
        "t": 1690,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_moe.cu :470-550"
      },
      {
        "t": 1690,
        "d": 1,
        "lane": "read",
        "cmd": "Check cublaslt_bf16_tn op signature and args"
      },
      {
        "t": 1695,
        "d": 1,
        "lane": "read",
        "cmd": "Check exact Expr and GridDim schema in kern-edge-manifest"
      },
      {
        "t": 1704,
        "d": 1,
        "lane": "read",
        "cmd": "List manifest schema types in types.rs"
      },
      {
        "t": 1711,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/types.rs :95-170"
      },
      {
        "t": 1711,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/types.rs :1660-1780"
      },
      {
        "t": 1711,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/expr.rs :1-160"
      },
      {
        "t": 1716,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/types.rs :1015-1156"
      },
      {
        "t": 1716,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/types.rs :1215-1260"
      },
      {
        "t": 1724,
        "d": 1,
        "lane": "read",
        "cmd": "Check paged_tokens and page_table runtime allocation rules"
      },
      {
        "t": 1735,
        "d": 1,
        "lane": "read",
        "cmd": "Check page_table and slot handling in kern-edge-serve"
      },
      {
        "t": 1744,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/common.rs :830-920"
      },
      {
        "t": 1744,
        "d": 1,
        "lane": "read",
        "cmd": "Check cmd_test.rs invariants for kv_cache and slot=0"
      },
      {
        "t": 1750,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/common.rs :913-965"
      },
      {
        "t": 1750,
        "d": 1,
        "lane": "read",
        "cmd": "List all invariant checks and skip conditions in cmd_test.rs"
      },
      {
        "t": 1757,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/cmd_test.rs :490-650"
      },
      {
        "t": 1776,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/types.rs :500-555"
      },
      {
        "t": 1783,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/cmd_test.rs :650-760"
      },
      {
        "t": 1799,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_moe.cu :280-355"
      },
      {
        "t": 1810,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/check.py :1-160"
      },
      {
        "t": 1816,
        "d": 1,
        "lane": "edit",
        "cmd": "write scripts/gen.py"
      },
      {
        "t": 2018,
        "d": 1,
        "lane": "run",
        "cmd": "Generate and verify 4-layer block0 manifest"
      },
      {
        "t": 2024,
        "d": 1,
        "lane": "read",
        "cmd": "read build/sm_89-avx512_vnni/build_index.json :1-80"
      },
      {
        "t": 2028,
        "d": 1,
        "lane": "read",
        "cmd": "read build/sm_89-avx512_vnni/build_index.json :235-270"
      },
      {
        "t": 2034,
        "d": 1,
        "lane": "read",
        "cmd": "read build/sm_89-avx512_vnni/build_index.json :195-234"
      },
      {
        "t": 2037,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 2045,
        "d": 4,
        "lane": "run",
        "cmd": "Generate and verify block0 manifest"
      },
      {
        "t": 2053,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 2059,
        "d": 1,
        "lane": "run",
        "cmd": "Generate and verify block0 manifest"
      },
      {
        "t": 2064,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/types.rs :335-395"
      },
      {
        "t": 2064,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/types.rs :920-965"
      },
      {
        "t": 2071,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 2080,
        "d": 1,
        "lane": "run",
        "cmd": "Generate and verify block0 manifest"
      },
      {
        "t": 2085,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 2093,
        "d": 1,
        "lane": "run",
        "cmd": "Generate and verify block0 manifest"
      },
      {
        "t": 2098,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 2102,
        "d": 4,
        "lane": "run",
        "cmd": "Generate and verify block0 manifest"
      },
      {
        "t": 2110,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 2119,
        "d": 4,
        "lane": "run",
        "cmd": "Generate and verify block0 manifest"
      },
      {
        "t": 2128,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 2137,
        "d": 4,
        "lane": "run",
        "cmd": "Generate and verify block0 manifest"
      },
      {
        "t": 2148,
        "d": 1,
        "lane": "read",
        "cmd": "Check if .kew checks manifest_sha256 or per-buffer bindings"
      },
      {
        "t": 2155,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/check.py :250-363"
      },
      {
        "t": 2162,
        "d": 30,
        "lane": "run",
        "cmd": "Pack 4096B-aligned NVMe PLE .kew for block0"
      },
      {
        "t": 2178,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/invariants/test_invariants.py :1-160"
      },
      {
        "t": 2184,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 2192,
        "d": 2,
        "lane": "run",
        "cmd": "Update kern-edge.toml with block0 .kew and run check.py"
      },
      {
        "t": 2201,
        "d": 3,
        "lane": "run",
        "cmd": "python tests/invariants/test_invariants.py"
      },
      {
        "t": 2209,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_core.cu :75-140"
      },
      {
        "t": 2215,
        "d": 1,
        "lane": "read",
        "cmd": "Audit all kernel signatures and Args struct layouts"
      },
      {
        "t": 2223,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_core.cu :492-509"
      },
      {
        "t": 2223,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_qsa.cu :85-165"
      },
      {
        "t": 2228,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_moe.cu :145-190"
      },
      {
        "t": 2228,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cpu/qwen4_moe_common.h :80-115"
      },
      {
        "t": 2237,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 2280,
        "d": 29,
        "lane": "run",
        "cmd": "Regenerate block0, pack PLE .kew, and verify"
      },
      {
        "t": 2298,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/e2e/run_eval.py :1-120"
      },
      {
        "t": 2309,
        "d": 4,
        "lane": "run",
        "cmd": "python tests/invariants/test_invariants.py"
      },
      {
        "t": 2318,
        "d": 3,
        "lane": "run",
        "cmd": "Dump block0 tensors and verify finite norms and workers"
      },
      {
        "t": 2332,
        "d": 1,
        "lane": "run",
        "cmd": "Verify finite norms of dumped block0 tensors"
      },
      {
        "t": 2341,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect block0 dumped tensor norms and finiteness"
      },
      {
        "t": 2348,
        "d": 1,
        "lane": "read",
        "cmd": "Check --pin behavior in build.py"
      },
      {
        "t": 2360,
        "d": 29,
        "lane": "run",
        "cmd": "Pin kernels, generate 40L manifest, pack PLE .kew, and verify"
      },
      {
        "t": 2389,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels.toml :1-120"
      },
      {
        "t": 2395,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels.toml"
      },
      {
        "t": 2402,
        "d": 21,
        "lane": "run",
        "cmd": "Run check.py and full 40L L1 invariants gate"
      },
      {
        "t": 2423,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_core.cu :446-496"
      },
      {
        "t": 2423,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_gdn.cu :80-130"
      },
      {
        "t": 2423,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_moe.cu :690-752"
      },
      {
        "t": 2443,
        "d": 1,
        "lane": "run",
        "cmd": "kern-edge dump --help"
      },
      {
        "t": 2450,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_moe.cu :540-690"
      },
      {
        "t": 2450,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_qsa.cu :480-619"
      },
      {
        "t": 2456,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cpu/qwen4_moe_cpu.c :170-360"
      },
      {
        "t": 2456,
        "d": 1,
        "lane": "run",
        "cmd": "kern-edge run --chat --temperature 0 --max-tokens 128 --prompt \"What is 17 * 23? An…"
      },
      {
        "t": 2468,
        "d": 32,
        "lane": "run",
        "cmd": "kern-edge run --chat --temperature 0 --tokens 128 --prompt \"What is 17 * 23? Answer…"
      },
      {
        "t": 2484,
        "d": 21,
        "lane": "run",
        "cmd": "kern-edge run --chat --temperature 0 --steps 256 --prompt \"What is 17 * 23? Answer…"
      },
      {
        "t": 2505,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_moe.cu :255-295"
      },
      {
        "t": 2505,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cpu/qwen4_moe_cpu.c :350-363"
      },
      {
        "t": 2522,
        "d": 23,
        "lane": "run",
        "cmd": "python tests/invariants/test_invariants.py --tokens 3710,369,220,16,22,348,220,17"
      },
      {
        "t": 2540,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_moe.cu :350-425"
      },
      {
        "t": 2545,
        "d": 1,
        "lane": "read",
        "cmd": "Inspect run_prefill_chunks in cmd_test.rs"
      },
      {
        "t": 2559,
        "d": 34,
        "lane": "run",
        "cmd": "Compare M=8 vs M=4 token 0..3 activations across layers"
      },
      {
        "t": 2593,
        "d": 1,
        "lane": "run",
        "cmd": "Print M=8 vs M=4 layer-by-layer divergence on tokens 0..3"
      },
      {
        "t": 2600,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_core.cu :290-330"
      },
      {
        "t": 2600,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_qsa.cu :165-250"
      },
      {
        "t": 2613,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect per-token diffs and RMS on cmp_m8 vs cmp_m4"
      },
      {
        "t": 2627,
        "d": 37,
        "lane": "run",
        "cmd": "Bisect exact Layer 0 kernel diverging between M=8 and M=4"
      },
      {
        "t": 2664,
        "d": 1,
        "lane": "run",
        "cmd": "Compare cuBLASLt M=8 and M=4 hc_down against FP64 NumPy"
      },
      {
        "t": 2679,
        "d": 5,
        "lane": "run",
        "cmd": "Compare Token 3 M=8 vs M=4 logits (zero chunk boundary)"
      },
      {
        "t": 2699,
        "d": 74,
        "lane": "run",
        "cmd": "Check logits divergence for tokens 0..3 between M=8 and M=4"
      },
      {
        "t": 2730,
        "d": 1,
        "lane": "run",
        "cmd": "Verify bit-exact 8 vs 4+4 chunk invariance of PLE and GDN kernels"
      },
      {
        "t": 2773,
        "d": 1,
        "lane": "run",
        "cmd": "Verify bit-exact 8 vs 4+4 chunk invariance of QSA kernels"
      },
      {
        "t": 2795,
        "d": 3,
        "lane": "run",
        "cmd": "Verify bit-exact 8 vs 4+4 chunk invariance of hybrid GPU+CPU MoE"
      },
      {
        "t": 2830,
        "d": 1,
        "lane": "read",
        "cmd": "Check cuBLASLt compute type and heuristic mode in cublaslt.rs"
      },
      {
        "t": 2830,
        "d": 31,
        "lane": "run",
        "cmd": "python tests/invariants/test_invariants.py --tokens 3710,369"
      },
      {
        "t": 2855,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :1860-2060"
      },
      {
        "t": 2861,
        "d": 37,
        "lane": "run",
        "cmd": "Test prefill_chunk_invariance at 4 tokens and 16 tokens"
      },
      {
        "t": 2898,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 2980,
        "d": 1,
        "lane": "read",
        "cmd": "Check gemm_bf16_tn handling in emit_op_specs.py"
      },
      {
        "t": 2988,
        "d": 42,
        "lane": "run",
        "cmd": "Regenerate 40L manifest, repack PLE .kew, and run full L1 invariants"
      },
      {
        "t": 3030,
        "d": 51,
        "lane": "run",
        "cmd": "python tests/e2e/run_eval.py --mode batch --dataset datasets/gsm8k --limit 5 --max-…"
      },
      {
        "t": 3053,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/serve.toml :1-100"
      },
      {
        "t": 3053,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/guard.toml :1-100"
      },
      {
        "t": 3081,
        "d": 1,
        "lane": "read",
        "cmd": "Inspect sample GSM8K outputs from 5-item smoke run"
      },
      {
        "t": 3092,
        "d": 1428,
        "lane": "run",
        "cmd": "python tests/e2e/run_eval.py --mode batch --dataset datasets/gsm8k --limit 200 --ma…"
      },
      {
        "t": 3105,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect DFlash2 config and safetensors tensor inventory"
      },
      {
        "t": 3105,
        "d": 1,
        "lane": "read",
        "cmd": "read tools/kernels-src/dflash_conv.cu :1-250"
      },
      {
        "t": 3105,
        "d": 1,
        "lane": "read",
        "cmd": "read tools/kernels-src/dflash_select.cu :1-250"
      },
      {
        "t": 3114,
        "d": 2,
        "lane": "run",
        "cmd": "Inspect DFlash2 config and exact tensor shapes/dtypes"
      },
      {
        "t": 3114,
        "d": 2,
        "lane": "read",
        "cmd": "Check kern-edge spec_decode contract in cmd_run.rs and cmd_bench.rs"
      },
      {
        "t": 3126,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/cmd_run.rs :195-295"
      },
      {
        "t": 3126,
        "d": 1,
        "lane": "read",
        "cmd": "Locate DFlash2 classes and forward methods in SGLang ref"
      },
      {
        "t": 3135,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :335-465"
      },
      {
        "t": 3135,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :735-965"
      },
      {
        "t": 3135,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :1640-1840"
      },
      {
        "t": 3163,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :1285-1450"
      },
      {
        "t": 3163,
        "d": 1,
        "lane": "read",
        "cmd": "Check DFlash2 ctx KV materialization, attention causality, and selector call"
      },
      {
        "t": 3172,
        "d": 1,
        "lane": "read",
        "cmd": "Verify DFlash2 ctx KV projection and causal attention window"
      },
      {
        "t": 3182,
        "d": 1,
        "lane": "read",
        "cmd": "Verify exact ctx KV materialization in ref_sglang_dflash.py"
      },
      {
        "t": 3189,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :1230-1286"
      },
      {
        "t": 3189,
        "d": 1,
        "lane": "read",
        "cmd": "Verify DFlash2 target_hidden projection into draft KV ring"
      },
      {
        "t": 3198,
        "d": 1,
        "lane": "read",
        "cmd": "Check prepare_context_hidden_for_kv in ref_sglang_dflash.py"
      },
      {
        "t": 3207,
        "d": 1,
        "lane": "read",
        "cmd": "Verify exact Qwen4 target tap tensor for DFlash2 in ref_sglang_qwen4_exp.py"
      },
      {
        "t": 3217,
        "d": 1,
        "lane": "read",
        "cmd": "Check exact captured_last_layer_outputs tensor in Qwen4 layer forward"
      },
      {
        "t": 3227,
        "d": 1,
        "lane": "read",
        "cmd": "Verify _prepare_attn_stage capture point in Qwen4"
      },
      {
        "t": 3234,
        "d": 1,
        "lane": "read",
        "cmd": "Confirm exact layer indices captured for DFlash2 taps"
      },
      {
        "t": 3240,
        "d": 1,
        "lane": "read",
        "cmd": "Verify set_layers_to_capture +1 indexing in Qwen4"
      },
      {
        "t": 3247,
        "d": 1,
        "lane": "read",
        "cmd": "Check exact target_layer_ids +1 offset convention for DFlash2"
      },
      {
        "t": 3254,
        "d": 1,
        "lane": "read",
        "cmd": "Check set_eagle3_layers_to_capture offset in Qwen4 and DFlash worker"
      },
      {
        "t": 3262,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_qwen4_exp.py :2465-2535"
      },
      {
        "t": 3267,
        "d": 1,
        "lane": "read",
        "cmd": "Verify set_eagle3_layers_to_capture +1 layer indexing in Qwen4"
      },
      {
        "t": 3275,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_qwen4_exp.py :2960-3044"
      },
      {
        "t": 3283,
        "d": 91,
        "lane": "read",
        "cmd": "Check GSM8K-200 progress line count"
      },
      {
        "t": 3283,
        "d": 1,
        "lane": "edit",
        "cmd": "write kernels/cuda/qwen4_dflash2.cu"
      },
      {
        "t": 3417,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels/cuda/qwen4_dflash2.cu"
      },
      {
        "t": 3429,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_dflash2.cu :215-245"
      },
      {
        "t": 3436,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels/cuda/qwen4_dflash2.cu"
      },
      {
        "t": 3455,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels/cuda/qwen4_dflash2.cu"
      },
      {
        "t": 3475,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_dflash2.cu :660-710"
      },
      {
        "t": 3481,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_dflash2.cu :825-865"
      },
      {
        "t": 3489,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels/cuda/qwen4_dflash2.cu"
      },
      {
        "t": 3516,
        "d": 79,
        "lane": "read",
        "cmd": "Check GSM8K-200 completion count"
      },
      {
        "t": 3516,
        "d": 1,
        "lane": "edit",
        "cmd": "write tests/unit/test_dflash2_ops.py"
      },
      {
        "t": 3604,
        "d": 1,
        "lane": "run",
        "cmd": "Syntax-check test_dflash2_ops.py and check GSM8K progress"
      },
      {
        "t": 3604,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/emit_op_specs.py :1-300"
      },
      {
        "t": 3613,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/emit_op_specs.py :600-831"
      },
      {
        "t": 3622,
        "d": 1,
        "lane": "profile",
        "cmd": "python scripts/emit_op_specs.py --manifest artifacts/manifests/sm_89-avx512_vnni/de…"
      },
      {
        "t": 3632,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/emit_op_specs.py"
      },
      {
        "t": 3658,
        "d": 1,
        "lane": "profile",
        "cmd": "Verify 0 NEEDS-SPEC in emit_op_specs.py and check GSM8K progress"
      },
      {
        "t": 3667,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/emit_op_specs.py"
      },
      {
        "t": 3675,
        "d": 1,
        "lane": "profile",
        "cmd": "Verify 0 NEEDS-SPEC and check GSM8K-200 line count"
      },
      {
        "t": 3683,
        "d": 1,
        "lane": "run",
        "cmd": "Check interim GSM8K accuracy on completed items"
      },
      {
        "t": 3692,
        "d": 1,
        "lane": "run",
        "cmd": "Check interim GSM8K accuracy on completed items"
      },
      {
        "t": 3701,
        "d": 1,
        "lane": "run",
        "cmd": "Grade interim GSM8K accuracy using run_eval.grade_gsm8k"
      },
      {
        "t": 3709,
        "d": 1,
        "lane": "run",
        "cmd": "Check interim GSM8K accuracy on completed records"
      },
      {
        "t": 3717,
        "d": 1,
        "lane": "run",
        "cmd": "Check interim GSM8K accuracy on completed records"
      },
      {
        "t": 3727,
        "d": 1,
        "lane": "run",
        "cmd": "Grade interim GSM8K accuracy on 93 completed items"
      },
      {
        "t": 3735,
        "d": 1,
        "lane": "read",
        "cmd": "Check GSM8K-200 line count"
      },
      {
        "t": 3777,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :1130-1280"
      },
      {
        "t": 3777,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :2150-2320"
      },
      {
        "t": 3786,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :2700-2850"
      },
      {
        "t": 3793,
        "d": 50,
        "lane": "read",
        "cmd": "Check GSM8K-200 line count"
      },
      {
        "t": 3793,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 3917,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :1000-1800"
      },
      {
        "t": 3917,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/emit_op_specs.py :1-600"
      },
      {
        "t": 3929,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :1800-2600"
      },
      {
        "t": 3929,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :2601-3637"
      },
      {
        "t": 3929,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/emit_op_specs.py :601-1091"
      },
      {
        "t": 3934,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :3401-3637"
      },
      {
        "t": 3934,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :1-300"
      },
      {
        "t": 3934,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :600-1000"
      },
      {
        "t": 3940,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :300-600"
      },
      {
        "t": 3940,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_dflash2.cu :1-1200"
      },
      {
        "t": 3946,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_dflash2.cu :801-1114"
      },
      {
        "t": 3950,
        "d": 1,
        "lane": "read",
        "cmd": "read model.toml :1-250"
      },
      {
        "t": 3950,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_qsa.cu :1-260"
      },
      {
        "t": 3959,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_qsa.cu :260-340"
      },
      {
        "t": 3964,
        "d": 1,
        "lane": "read",
        "cmd": "Check spec_decode schema contract in runtime"
      },
      {
        "t": 3971,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/cmd_run.rs :185-275"
      },
      {
        "t": 3971,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/protocol.rs :495-550"
      },
      {
        "t": 3976,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-cli/src/cmd_run.rs :270-310"
      },
      {
        "t": 3980,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-Dflash2/config.json :1-200"
      },
      {
        "t": 3996,
        "d": 1,
        "lane": "read",
        "cmd": "List bringup workspace files"
      },
      {
        "t": 4001,
        "d": 1,
        "lane": "read",
        "cmd": "Verify DFlash2 causal mask and tap positions in reference code"
      },
      {
        "t": 4007,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_qwen4_exp.py :2405-2490"
      },
      {
        "t": 4007,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :250-360"
      },
      {
        "t": 4013,
        "d": 1,
        "lane": "read",
        "cmd": "Confirm exact layer indices for DFlash2 target taps"
      },
      {
        "t": 4018,
        "d": 1,
        "lane": "read",
        "cmd": "Confirm layers_to_capture mapping in Qwen4 target model"
      },
      {
        "t": 4024,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_qwen4_exp.py :1958-1995"
      },
      {
        "t": 4024,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_qwen4_exp.py :2500-2545"
      },
      {
        "t": 4031,
        "d": 1,
        "lane": "read",
        "cmd": "Check set_eagle3_layers_to_capture index offset"
      },
      {
        "t": 4036,
        "d": 1,
        "lane": "read",
        "cmd": "Verify target_layer_ids to layers_to_capture offset"
      },
      {
        "t": 4040,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_qwen4_exp.py :2340-2405"
      },
      {
        "t": 4040,
        "d": 1,
        "lane": "read",
        "cmd": "Inspect DFlash2 capture setup in worker v2"
      },
      {
        "t": 4046,
        "d": 1,
        "lane": "read",
        "cmd": "Verify exact target_layer_ids +1 rule in DFlash2 worker"
      },
      {
        "t": 4053,
        "d": 1,
        "lane": "read",
        "cmd": "Check capture_aux_hidden_states in Qwen4 reference"
      },
      {
        "t": 4059,
        "d": 1,
        "lane": "read",
        "cmd": "Verify DFlashGroupedConv and CandidateSelector exact formulas"
      },
      {
        "t": 4064,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :680-745"
      },
      {
        "t": 4064,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :804-850"
      },
      {
        "t": 4071,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :1595-1645"
      },
      {
        "t": 4071,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref_sglang_dflash.py :1704-1750"
      },
      {
        "t": 4078,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-edge-manifest/src/types.rs :795-825"
      },
      {
        "t": 4094,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect exact DFlash2 safetensors names and shapes"
      },
      {
        "t": 4101,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect exact DFlash2 safetensors names and shapes"
      },
      {
        "t": 4106,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels/cuda/qwen4_core.cu :120-160"
      },
      {
        "t": 4143,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 4143,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/emit_op_specs.py"
      },
      {
        "t": 4221,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/serve.toml :1-100"
      },
      {
        "t": 4221,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/guard.toml :1-100"
      },
      {
        "t": 4221,
        "d": 1,
        "lane": "profile",
        "cmd": "Verify Stage 1 manifest invariance after Stage 2 wiring"
      },
      {
        "t": 4229,
        "d": 1,
        "lane": "run",
        "cmd": "Check diff in Stage 1 default manifest"
      },
      {
        "t": 4234,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 4234,
        "d": 1,
        "lane": "edit",
        "cmd": "write workloads/spec_decode.toml"
      },
      {
        "t": 4242,
        "d": 1,
        "lane": "run",
        "cmd": "Verify byte-exact Stage 1 manifest invariance"
      },
      {
        "t": 4242,
        "d": 1,
        "lane": "read",
        "cmd": "read kern-edge.toml.example :1-100"
      },
      {
        "t": 4242,
        "d": 1,
        "lane": "read",
        "cmd": "read README.md :1-200"
      },
      {
        "t": 4254,
        "d": 1,
        "lane": "run",
        "cmd": "Check GSM8K-200 progress and repo file inventory"
      },
      {
        "t": 4259,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kern-edge.toml.example"
      },
      {
        "t": 4259,
        "d": 1,
        "lane": "edit",
        "cmd": "write README.md"
      },
      {
        "t": 4259,
        "d": 1,
        "lane": "run",
        "cmd": "Check clang-format on qwen4_dflash2.cu"
      },
      {
        "t": 4287,
        "d": 1,
        "lane": "run",
        "cmd": "Clean old debug dumps and check GSM8K progress"
      },
      {
        "t": 4520,
        "d": 39,
        "lane": "run",
        "cmd": "Record and verify Stage 1 frozen logits anchor"
      },
      {
        "t": 4559,
        "d": 73,
        "lane": "run",
        "cmd": "Run Stage 1 server smoke check and baseline bench"
      },
      {
        "t": 4632,
        "d": 7981,
        "lane": "run",
        "cmd": "python tests/e2e/run_eval.py --mode batch --dataset datasets/gsm8k --limit 0 --max-…"
      },
      {
        "t": 4655,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/emit_op_specs.py"
      },
      {
        "t": 6446,
        "d": 1,
        "lane": "run",
        "cmd": "Check Stage 1 full GSM8K interim progress and accuracy"
      },
      {
        "t": 6459,
        "d": 1,
        "lane": "run",
        "cmd": "Check Stage 1 full GSM8K progress"
      },
      {
        "t": 6466,
        "d": 1,
        "lane": "run",
        "cmd": "Check Stage 1 full GSM8K progress"
      },
      {
        "t": 12613,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels.toml :1-150"
      },
      {
        "t": 12625,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels.toml"
      },
      {
        "t": 12643,
        "d": 1,
        "lane": "profile",
        "cmd": "Run Stage 2 DFlash2 L0 unit tests and compute-sanitizer suite"
      },
      {
        "t": 12650,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/test_qwen4_ops.py :1-45"
      },
      {
        "t": 12650,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/test_dflash2_ops.py :1-65"
      },
      {
        "t": 12657,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/test_qwen4_ops.py :900-948"
      },
      {
        "t": 12657,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/test_dflash2_ops.py :625-666"
      },
      {
        "t": 12663,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/unit/test_dflash2_ops.py"
      },
      {
        "t": 12663,
        "d": 25,
        "lane": "profile",
        "cmd": "Run Stage 2 DFlash2 L0 tests and sanitizer suite"
      },
      {
        "t": 12688,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/test_dflash2_ops.py :490-636"
      },
      {
        "t": 12696,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/unit/test_dflash2_ops.py"
      },
      {
        "t": 12696,
        "d": 99,
        "lane": "profile",
        "cmd": "Run Stage 2 DFlash2 L0 tests and sanitizer suite"
      },
      {
        "t": 12795,
        "d": 1,
        "lane": "profile",
        "cmd": "Generate and verify Stage 2 spec_decode manifest and op specs"
      },
      {
        "t": 12808,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 12808,
        "d": 2,
        "lane": "run",
        "cmd": "Regenerate and verify Stage 2 spec_decode manifest"
      },
      {
        "t": 12817,
        "d": 1,
        "lane": "run",
        "cmd": "Pack Stage 2 NVMe PLE cache and verify both targets"
      },
      {
        "t": 12829,
        "d": 1,
        "lane": "edit",
        "cmd": "edit README.md"
      },
      {
        "t": 12829,
        "d": 30,
        "lane": "run",
        "cmd": "Pack Stage 2 NVMe PLE cache and verify both targets"
      },
      {
        "t": 12859,
        "d": 73,
        "lane": "run",
        "cmd": "Run Stage 2 L1 invariants, anchor replay, coherence, and 5-item spec smoke"
      },
      {
        "t": 12932,
        "d": 2,
        "lane": "run",
        "cmd": "Inspect Stage 1 vs Stage 2 parity on 5 GSM8K smoke items"
      },
      {
        "t": 12932,
        "d": 930,
        "lane": "run",
        "cmd": "Run Stage 2 DFlash2 GSM8K 200-item evaluation"
      },
      {
        "t": 12946,
        "d": 1,
        "lane": "run",
        "cmd": "Check Stage 1 vs Stage 2 string parity on 5 smoke items"
      },
      {
        "t": 12952,
        "d": 1,
        "lane": "run",
        "cmd": "Compare Stage 1 vs Stage 2 generated_text on 5 smoke items"
      },
      {
        "t": 13846,
        "d": 1,
        "lane": "run",
        "cmd": "Check Stage 2 GSM8K-200 progress and mean acceptance length"
      },
      {
        "t": 13862,
        "d": 1,
        "lane": "profile",
        "cmd": "kern-edge bench --help"
      },
      {
        "t": 13871,
        "d": 1,
        "lane": "read",
        "cmd": "Inspect ABBA compare behavior with kew_cache and draft_weights"
      },
      {
        "t": 13882,
        "d": 1,
        "lane": "read",
        "cmd": "Check run_compare_abba implementation in cmd_bench.rs"
      },
      {
        "t": 13888,
        "d": 109,
        "lane": "profile",
        "cmd": "Run thermal-prewarmed ABBA benchmark comparing Stage 1 vs Stage 2"
      },
      {
        "t": 13997,
        "d": 4977,
        "lane": "run",
        "cmd": "Run Stage 2 DFlash2 full 1319-item GSM8K acceptance evaluation"
      },
      {
        "t": 13997,
        "d": 2,
        "lane": "run",
        "cmd": "Summarize ABBA paired Stage 1 vs Stage 2 latencies"
      },
      {
        "t": 14011,
        "d": 1,
        "lane": "run",
        "cmd": "Print ABBA Stage 1 vs Stage 2 summary"
      },
      {
        "t": 14020,
        "d": 1,
        "lane": "run",
        "cmd": "Print ABBA paired Stage 1 vs Stage 2 summary"
      },
      {
        "t": 15811,
        "d": 1,
        "lane": "run",
        "cmd": "Check Stage 2 full GSM8K progress and acceptance length"
      },
      {
        "t": 19001,
        "d": 1,
        "lane": "read",
        "cmd": "read machine.toml :1-200"
      },
      {
        "t": 19010,
        "d": 1,
        "lane": "run",
        "cmd": "Extract exact program call counts and pinned module SHA-256s"
      },
      {
        "t": 19110,
        "d": 4,
        "lane": "run",
        "cmd": "Run final verification, clean scratch caches, and check git status"
      },
      {
        "t": 19127,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/check.py :150-260"
      },
      {
        "t": 19133,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/check.py :261-363"
      },
      {
        "t": 19138,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/check.py"
      },
      {
        "t": 19138,
        "d": 3,
        "lane": "run",
        "cmd": "Run strict-lint before and after scratch cleanup and inspect git status"
      },
      {
        "t": 19157,
        "d": 5,
        "lane": "run",
        "cmd": "Clean scratch .kew caches, re-verify strict-lint, and audit paths & git status"
      },
      {
        "t": 19167,
        "d": 1,
        "lane": "edit",
        "cmd": "edit results/eval-baseline.json"
      },
      {
        "t": 19167,
        "d": 1,
        "lane": "edit",
        "cmd": "edit results/eval-dflash2.json"
      },
      {
        "t": 19179,
        "d": 1,
        "lane": "run",
        "cmd": "Create clean single-line Conventional Commits and verify clean working tree"
      }
    ],
    "gatesTable": [
      {
        "gate": "Static Verify & PLE Cache",
        "command": "kern-edge verify --target {default,spec_decode}",
        "result": "PASS · kernel SHA-256s, .kew NVMe PLE cache, and edge-schema v1 protocol verified"
      },
      {
        "gate": "Level 0 CPU + GPU & 3 Sanitizers",
        "command": "test_qwen4_ops.py + test_dflash2_ops.py + memcheck/synccheck/racecheck",
        "result": "GPU==CPU MoE 0.00e+00 bit-exact · 0 spills · avx512=31 · 0 hazards"
      },
      {
        "gate": "Level 1 Runtime Invariants",
        "command": "test_invariants.py (default & spec_decode) + elastic VMM shrink",
        "result": "5/5 PASS · bit-exact 0.000000 (n_diff=0) + VMM 11.78→5.89→11.78 GiB"
      },
      {
        "gate": "Frozen Logits Anchor & Live Serve",
        "command": "kern-edge test logits check + OpenAI & Anthropic /v1/messages smoke",
        "result": "17/17 decode positions (1 prompt), max_kl_sym = 0.0 · OpenAI 5/5 & Anthropic thinking OK"
      },
      {
        "gate": "Level 2 Full GSM8K (2 × 1,319) & Warm ABBA",
        "command": "run_eval.py (Stage 1 & Stage 2 full 1,319) + 2-round warm thermal ABBA",
        "result": "S1: 97.73% (43.8 tok/s) · S2: 97.65% (AL 5.96, 93.3 tok/s / 2.13× real; 146.0 tok/s / 3.12× warm 4K ABBA)"
      }
    ],
    "kernelsTable": [
      {
        "module": "qwen4_core / gdn / qsa",
        "target": "cubin sm_89",
        "loc": "18 entries",
        "notes": "4-stream HC, FP32 GDN + rollback, paged QSA + 4× indexer (0B spills)"
      },
      {
        "module": "qwen4_moe",
        "target": "cubin sm_89",
        "loc": "8 entries",
        "notes": "VRAM VMM expert cache hit/miss routing + cuStreamWaitValue64 6 us doorbells"
      },
      {
        "module": "qwen4_moe_cpu",
        "target": "cpu_cabi (.so)",
        "loc": "1 entry (avx512=31)",
        "notes": "96B KernCpuCtx single-copy host_pinned NVFP4 dequant + AVX-512 VNNI FMA"
      },
      {
        "module": "qwen4_dflash2",
        "target": "cubin sm_89",
        "loc": "18 entries",
        "notes": "5L BF16 SWA-2048 drafter + 8-token whole-graph speculative verify & commit"
      },
      {
        "module": "qwen4-ple.kew",
        "target": "nvme_direct",
        "loc": "19.07 GiB cache",
        "notes": "4096B-aligned O_DIRECT NVMe Layer-1 128-shard FP8 PLE n-gram table (0.58 ms)"
      }
    ]
  },
  {
    "id": "qwen4-35b-gb10",
    "slug": "qwen4-35b-gb10-bringup",
    "shortLabel": "Qwen4-35B + DFlash2 · GB10",
    "title": "Qwen4-35B-A3B-NVFP4 + DFlash2 Speculative Bring-Up on GB10",
    "repoLabel": "kern-qwen4-35b",
    "runtime": "kern v0.5 · Schema v7",
    "targetModel": "Qwen4-35B-A3B-NVFP4 + 5L DFlash2 (block=8)",
    "modelSpec": "40L (10×[3 GDN + 1 QSA]) · 256-choose-8 NVFP4 MoE · 4-stream HC · 19.07 GiB 128-shard PLE + 5L SWA-2048 Draft",
    "agentHarness": "Gemini 4 Neon · Antigravity",
    "hardwareShort": "DGX Spark GB10 · sm_121a · 121 GB UMA",
    "date": "2026-12-09 → 10",
    "startUtc": "2026-12-09T17:23:22Z",
    "endUtc": "2026-12-10T00:46:56Z",
    "durationSec": 26614,
    "durationLabel": "7h 24m",
    "activeSplitLabel": "~1h 37m coding & L0/L1 · 5h 47m GPU evals & bench",
    "headlineVerdict": "99.5%",
    "headlineUnit": "GSM8K-200 · AL 5.73",
    "summary": "Brought up Qwen4-35B-A3B-NVFP4 (4-stream Hyper-Connections, 128-shard PLE, 4×-compressed QSA, GDN) and its 8-token DFlash2 speculative draft with bit-exact hybrid state rollback on GB10.",
    "sparkline": [
      0.0,
      0.0,
      0.143,
      0.286,
      0.286,
      0.429,
      0.429,
      0.571,
      0.571,
      0.714,
      0.714,
      0.714,
      0.714,
      0.714,
      0.714,
      0.714,
      0.714,
      0.714,
      0.857,
      0.857,
      1.0
    ],
    "telemetry": {
      "turns": 321,
      "rawToolCalls": 489,
      "loggedActions": 436,
      "laneCounts": {
        "read": 255,
        "edit": 58,
        "run": 107,
        "profile": 16
      },
      "uncachedInputM": 2.61,
      "cacheReadM": 89.96,
      "outputK": 521.2,
      "cacheHitPct": 97.2,
      "modulesSummary": "7 cubins · 4,098 kernel LoC · 0 spills"
    },
    "efficiency": {
      "totalSec": 26614,
      "hasTokenTelemetry": true,
      "categories": [
        {
          "label": "GPU Evals & Anchor",
          "seconds": 17974,
          "pct": 67.5,
          "color": "var(--data-teal)"
        },
        {
          "label": "Coding, L0 & Sanitizers",
          "seconds": 4723,
          "pct": 17.7,
          "color": "var(--data-navy)"
        },
        {
          "label": "Bench & Roofline",
          "seconds": 2844,
          "pct": 10.7,
          "color": "var(--data-amber)"
        },
        {
          "label": "L1 Runtime Invariants",
          "seconds": 1073,
          "pct": 4.0,
          "color": "var(--data-rust)"
        }
      ],
      "segments": [
        {
          "label": "e2e-logits Anchor (17 prompts / 76,843 pos)",
          "category": "evals",
          "seconds": 12625,
          "pct": 47.4,
          "tools": 7,
          "turns": 7,
          "uncachedK": 27.6,
          "outputK": 14.0,
          "note": "Single 3h 30m scalar NVFP4 recording + replay check"
        },
        {
          "label": "Stage 1 Target GSM8K-200 (rows=1)",
          "category": "evals",
          "seconds": 2945,
          "pct": 11.1,
          "tools": 54,
          "turns": 31,
          "uncachedK": 226.3,
          "outputK": 37.0,
          "note": "99.0% (198/200), 48m 30s serving eval"
        },
        {
          "label": "24-Scenario Bench & Roofline (2 runs)",
          "category": "bench",
          "seconds": 2844,
          "pct": 10.7,
          "tools": 48,
          "turns": 40,
          "uncachedK": 623.3,
          "outputK": 26.9,
          "note": "Run #1 exited code 2 at 22.8m; Run #2 passed in 20.6m + 67-op roofline"
        },
        {
          "label": "Stage 1 Coding, L0 & Sanitizers",
          "category": "coding",
          "seconds": 2472,
          "pct": 9.3,
          "tools": 262,
          "turns": 130,
          "uncachedK": 1264.1,
          "outputK": 260.4,
          "note": "6 sm_121a .cu modules + 15/15 L0 + memcheck/synccheck (fixed 2 WAR races)"
        },
        {
          "label": "Stage 2 DFlash2 GSM8K-200 (rows=8)",
          "category": "evals",
          "seconds": 2404,
          "pct": 9.0,
          "tools": 8,
          "turns": 8,
          "uncachedK": 25.9,
          "outputK": 4.4,
          "note": "99.5% (199/200), AL=5.73, +20% wall-clock vs target"
        },
        {
          "label": "DFlash2 Tap Probe, Coding & L0/L1",
          "category": "coding",
          "seconds": 2251,
          "pct": 8.5,
          "tools": 68,
          "turns": 66,
          "uncachedK": 310.1,
          "outputK": 141.2,
          "note": "10s ahc.mix probe (AL 2.94->5.29), dflash_ops.cu + bit-exact rollback"
        },
        {
          "label": "Stage 1 Manifest & L1 Invariants",
          "category": "invariants",
          "seconds": 1073,
          "pct": 4.0,
          "tools": 42,
          "turns": 36,
          "uncachedK": 134.7,
          "outputK": 37.2,
          "note": "Schema v7 emit (1,252 decode calls) + 5/5 invariants PASS"
        }
      ],
      "nonCachedM": 3.13,
      "compactions": 3
    },
    "narrative": [
      "Qwen4-35B-A3B-NVFP4 packs four non-standard subsystems into one 40-layer backbone: 4-stream Hyper-Connections, a 19.07 GiB FP8 Layer-1 PLE table, 4×-compressed QSA block-sparse attention, and 30 FP32 GDN recurrent layers paired with a 5-layer DFlash2 drafter. All seven self-contained CUDA modules (4,098 kernel LoC, 0 register spills) compiled directly to sm_121a cubins while dense BF16 projections ran at 95–106% HBM speed-of-light through kern's built-in cuBLASLt externs.",
      "Two empirical checks caught subtle defects before full evaluation: compute-sanitizer synccheck eliminated two shared-memory WAR races, and a 10-second probe showed DFlash2 taps the ahc.mix stream boundary across layers {20, 24, 28, 32, 36} rather than the stream mean—lifting acceptance length from 2.94 to 5.73 with bit-exact hybrid state rollback across nacc = 1..8."
    ],
    "caveats": [
      "Bring-up baseline runs scalar NVFP4 MoE (86.4% of serving latency at 6.5–12.5% HBM SOL); effective batch-1 DFlash2 decode is 44–46 tok/s (124–131 ms/round) prior to SM121 block-scaled MMA optimization.",
      "Level 2 acceptance ran the 200-sample GSM8K split (99.0% Target, 99.5% DFlash2) on GB10; the 7h 24m timeline stops at autonomous bring-up completion (00:46Z), excluding a separate user follow-up 3h 07m later configuring the 1M-context profile."
    ],
    "followUp": {
      "text": "Roofline optimization, load-time compression, and fixed-budget dynamic speculative trees later pushed this GB10 engine to #1 across Code, Structured, Staggered C4, and 8K–256K prefill on SparkModelBench.",
      "linkLabel": "Read Hit the Roofline, Then Move It",
      "href": "/blog/beyond-kernel-search"
    },
    "phases": [
      {
        "startSec": 0,
        "endSec": 840,
        "title": "Inspect checkpoints & lock op specs"
      },
      {
        "startSec": 840,
        "endSec": 1860,
        "title": "Author & build 6 Stage 1 CUDA modules"
      },
      {
        "startSec": 1860,
        "endSec": 2472,
        "title": "Pass Stage 1 L0 + memcheck / synccheck"
      },
      {
        "startSec": 2472,
        "endSec": 3545,
        "title": "Emit Stage 1 manifest & pass L1 invariants"
      },
      {
        "startSec": 3545,
        "endSec": 6490,
        "title": "Run Stage 1 GSM8K-200 evaluation"
      },
      {
        "startSec": 6490,
        "endSec": 8741,
        "title": "Probe ahc.mix tap & wire DFlash2 rollback"
      },
      {
        "startSec": 8741,
        "endSec": 11145,
        "title": "Run Stage 2 DFlash2 GSM8K-200 (rows=8)"
      },
      {
        "startSec": 11145,
        "endSec": 23770,
        "title": "Record 76,843-position e2e-logits anchor"
      },
      {
        "startSec": 23770,
        "endSec": 26614,
        "title": "Baseline 24-scenario bench & roofline specs"
      }
    ],
    "milestones": [
      {
        "idx": 1,
        "tSec": 2472,
        "timeLabel": "00:41",
        "gate": "Stage 1 L0 + Sanitizers",
        "metric": "15/15 PASS · 0 errors",
        "detail": "Built 6 sm_121a modules (4-stream HC, 128-shard PLE, 4× QSA indexer, GDN, NVFP4 MoE); fixed 2 SMEM WAR races and cleared memcheck & synccheck."
      },
      {
        "idx": 2,
        "tSec": 3545,
        "timeLabel": "00:59",
        "gate": "Stage 1 Manifest & L1",
        "metric": "5/5 PASS (1,252 calls)",
        "detail": "Verified schema v7 manifest and cleared chunk-size, KV consistency, eager-vs-Graph, and multi-seq batch invariants."
      },
      {
        "idx": 3,
        "tSec": 6490,
        "timeLabel": "01:48",
        "gate": "L2 Target GSM8K-200",
        "metric": "99.0% (198/200)",
        "detail": "Target rows=1 greedy thinking evaluation cleared 98.5% published NVFP4 reference threshold."
      },
      {
        "idx": 4,
        "tSec": 8741,
        "timeLabel": "02:26",
        "gate": "DFlash2 Tap & L0/L1",
        "metric": "bit-exact nacc=1..8",
        "detail": "Empirical probe locked ahc.mix 5-layer draft tap; rank-1 GDN/PLE rollback and rows=8 batching verified bit-exact (atol=0, rtol=0)."
      },
      {
        "idx": 5,
        "tSec": 11125,
        "timeLabel": "03:05",
        "gate": "L2 DFlash2 GSM8K-200",
        "metric": "99.5% · AL 5.73",
        "detail": "199/200 accuracy under rows=8 speculative round (67.6% draft token acceptance, +20% wall-clock speedup vs target)."
      },
      {
        "idx": 6,
        "tSec": 23770,
        "timeLabel": "06:36",
        "gate": "Anti-Drift Anchor",
        "metric": "76,843 pos · med KL 5.9e-15",
        "detail": "Recorded immutable logits reference across 17 long/tool prompts; replay self-check passed (median KL 5.94e-15, mean KL 1.11e-2)."
      },
      {
        "idx": 7,
        "tSec": 26600,
        "timeLabel": "07:23",
        "gate": "Baseline Bench & Roofline",
        "metric": "24 scenarios · 67 ops",
        "detail": "Completed 24-scenario serve benchmark and analytical HBM/FLOPs roofline model across all 67 operators."
      }
    ],
    "events": [
      {
        "t": 0,
        "d": 2,
        "lane": "run",
        "cmd": "Check repo files and git status"
      },
      {
        "t": 13,
        "d": 1,
        "lane": "run",
        "cmd": "Check GPU, CUDA, kern, and Python environment"
      },
      {
        "t": 13,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/build.py"
      },
      {
        "t": 13,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/check.py"
      },
      {
        "t": 23,
        "d": 2,
        "lane": "run",
        "cmd": "Check memory and venv Python packages"
      },
      {
        "t": 23,
        "d": 1,
        "lane": "read",
        "cmd": "read model.toml"
      },
      {
        "t": 23,
        "d": 1,
        "lane": "read",
        "cmd": "read precision.toml"
      },
      {
        "t": 23,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels.toml"
      },
      {
        "t": 23,
        "d": 1,
        "lane": "read",
        "cmd": "read .gitignore"
      },
      {
        "t": 23,
        "d": 1,
        "lane": "read",
        "cmd": "read pyproject.toml"
      },
      {
        "t": 30,
        "d": 3,
        "lane": "run",
        "cmd": "Explore workspace repos and Python environments"
      },
      {
        "t": 37,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-NVFP4/config.json"
      },
      {
        "t": 37,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-NVFP4/generation_config.json"
      },
      {
        "t": 37,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-NVFP4/README.md"
      },
      {
        "t": 37,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-Dflash2/config.json"
      },
      {
        "t": 37,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-Dflash2/README.md"
      },
      {
        "t": 48,
        "d": 2,
        "lane": "run",
        "cmd": "Inspect target and draft safetensors headers"
      },
      {
        "t": 48,
        "d": 2,
        "lane": "read",
        "cmd": "List Qwen4 reference files in vLLM checkout"
      },
      {
        "t": 48,
        "d": 1,
        "lane": "run",
        "cmd": "List kern-ling3-flash and kern kernels-src files"
      },
      {
        "t": 67,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/test_ops.py :1-200"
      },
      {
        "t": 67,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-NVFP4/hf_quant_config.json :1-100"
      },
      {
        "t": 74,
        "d": 5,
        "lane": "run",
        "cmd": "Check torch/triton in kern-ling3-flash venv"
      },
      {
        "t": 74,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/common/hyperconnection.py"
      },
      {
        "t": 74,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/common/ple.py"
      },
      {
        "t": 74,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/common/qsa.py"
      },
      {
        "t": 74,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/model.py :1-800"
      },
      {
        "t": 84,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/ple_layer.py"
      },
      {
        "t": 84,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/common/ngram_embedding.py :1-600"
      },
      {
        "t": 84,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/qsa.py :1-600"
      },
      {
        "t": 84,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/common/qsa_indexer.py :1-600"
      },
      {
        "t": 84,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/hyperconnection.py"
      },
      {
        "t": 93,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/common/ops/ple.py"
      },
      {
        "t": 93,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/ngram_embedding.py :1-600"
      },
      {
        "t": 93,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/qsa.py :601-1166"
      },
      {
        "t": 93,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/qsa_indexer.py"
      },
      {
        "t": 93,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/layers/mamba/gdn/qwen_gdn_linear_attn.py :1-600"
      },
      {
        "t": 103,
        "d": 2,
        "lane": "read",
        "cmd": "List qwen4_exp nvidia ops and grep dflash refs"
      },
      {
        "t": 103,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/ops/qsa.py :1-600"
      },
      {
        "t": 103,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/ops/qsa_indexer.py :1-600"
      },
      {
        "t": 103,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/ops/hc.py :1-600"
      },
      {
        "t": 103,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash2.py :1-800"
      },
      {
        "t": 114,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/model.py :801-1301"
      },
      {
        "t": 114,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_next.py :1-450"
      },
      {
        "t": 114,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash.py :1-600"
      },
      {
        "t": 114,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/ops/qsa_prepare.py :1-450"
      },
      {
        "t": 114,
        "d": 1,
        "lane": "read",
        "cmd": "Grep DFlash auxiliary hidden state capture in vLLM"
      },
      {
        "t": 126,
        "d": 1,
        "lane": "read",
        "cmd": "search \"radixark\" \"sglang-day0-qwen4\" OR \"qwen4\" dflash \"target_layer_ids\" OR \"…\""
      },
      {
        "t": 126,
        "d": 1,
        "lane": "read",
        "cmd": "search \"site:github.com/radixark/sglang-day0-qwen4 qwen4 aux_hidden_states OR c…\""
      },
      {
        "t": 126,
        "d": 1,
        "lane": "read",
        "cmd": "read tools/kernels-src/dflash_conv.cu"
      },
      {
        "t": 126,
        "d": 1,
        "lane": "read",
        "cmd": "read tools/kernels-src/dflash_select.cu"
      },
      {
        "t": 126,
        "d": 1,
        "lane": "read",
        "cmd": "read tools/kernels-src/spec_round.cu"
      },
      {
        "t": 126,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash.py :601-1087"
      },
      {
        "t": 143,
        "d": 1,
        "lane": "read",
        "cmd": "search \"e5465283\" sglang qwen4 OR \"sglang-day0-qwen4\""
      },
      {
        "t": 143,
        "d": 1,
        "lane": "read",
        "cmd": "search \"qwen4\" \"aux_hidden_states\" OR \"layers_to_capture\" \"hyper_connection\" OR…\""
      },
      {
        "t": 143,
        "d": 1,
        "lane": "read",
        "cmd": "read docs/dspine.md"
      },
      {
        "t": 143,
        "d": 1,
        "lane": "read",
        "cmd": "read sm103/tools/gen_qwen35.py :1-300"
      },
      {
        "t": 143,
        "d": 1,
        "lane": "read",
        "cmd": "read source/moe_mxfp4.cu :1-400"
      },
      {
        "t": 162,
        "d": 1,
        "lane": "read",
        "cmd": "search \"sglang-day0-qwen4\" \"qwen4\" \"aux_hidden_states\""
      },
      {
        "t": 162,
        "d": 1,
        "lane": "read",
        "cmd": "search \"Qwen4\" \"DFlash\" \"aux_hidden_states\" OR \"layers_to_capture\" OR \"capture_…\""
      },
      {
        "t": 162,
        "d": 1,
        "lane": "read",
        "cmd": "search \"radixark/sglang-day0-qwen4\""
      },
      {
        "t": 162,
        "d": 12,
        "lane": "read",
        "cmd": "Search local disk for qwen4/sglang and vllm aux_hidden_states"
      },
      {
        "t": 185,
        "d": 1,
        "lane": "read",
        "cmd": "Check sglang-day0-qwen4 commit e5465283 and local sglang/dsv41"
      },
      {
        "t": 193,
        "d": 1,
        "lane": "run",
        "cmd": "Fetch radixark/sglang-day0-qwen4 commit e5465283 patch"
      },
      {
        "t": 200,
        "d": 1,
        "lane": "read",
        "cmd": "search \"site:github.com/sgl-project/sglang \"qwen4\" \"aux_hidden_states\" OR \"laye…\""
      },
      {
        "t": 200,
        "d": 1,
        "lane": "read",
        "cmd": "search \"site:github.com/sgl-project/SpecForge \"qwen4\" OR \"hyper_connection\" OR…\""
      },
      {
        "t": 200,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/deepseek_v41/nvidia/model.py :1350-1430"
      },
      {
        "t": 200,
        "d": 9,
        "lane": "run",
        "cmd": "Check upstream sglang main qwen4_moe.py for DFlash taps"
      },
      {
        "t": 216,
        "d": 7,
        "lane": "run",
        "cmd": "Check upstream sglang qwen4 model files for DFlash taps"
      },
      {
        "t": 229,
        "d": 1,
        "lane": "read",
        "cmd": "Read exact Qwen4 aux_hidden_states capture logic from upstream sglang"
      },
      {
        "t": 235,
        "d": 1,
        "lane": "read",
        "cmd": "Inspect exact captured_last_layer_outputs logic in sglang qwen4_exp.py"
      },
      {
        "t": 241,
        "d": 1,
        "lane": "read",
        "cmd": "Read Qwen4ExpDecoderLayer forward in sglang qwen4_exp.py"
      },
      {
        "t": 247,
        "d": 1,
        "lane": "read",
        "cmd": "Read decoder layer and model capture code in sglang qwen4_exp.py"
      },
      {
        "t": 253,
        "d": 1,
        "lane": "read",
        "cmd": "read $TMP :2245-2360"
      },
      {
        "t": 253,
        "d": 1,
        "lane": "read",
        "cmd": "Read _prepare_attn_stage in sglang qwen4_exp.py"
      },
      {
        "t": 260,
        "d": 1,
        "lane": "read",
        "cmd": "Check Qwen4ExpVLModel and sglang dflash.py for tap semantics"
      },
      {
        "t": 267,
        "d": 2,
        "lane": "run",
        "cmd": "Check sglang aux_hidden_states.py and dflash_utils.py"
      },
      {
        "t": 275,
        "d": 3,
        "lane": "run",
        "cmd": "Check sglang qwen3_5 capture and qwen4_exp commits"
      },
      {
        "t": 285,
        "d": 2,
        "lane": "run",
        "cmd": "Check sglang dflash_worker.py and layer_boundary.py for exact tap rules"
      },
      {
        "t": 297,
        "d": 3,
        "lane": "run",
        "cmd": "Check sglang dflash_worker_v2.py and hyperconnection.py"
      },
      {
        "t": 306,
        "d": 1,
        "lane": "read",
        "cmd": "Check vLLM eagle3_utils and qwen3_5 aux_hidden_state convention"
      },
      {
        "t": 312,
        "d": 1,
        "lane": "run",
        "cmd": "Read sglang layer_boundary.py for GatedResidualState capture semantics"
      },
      {
        "t": 323,
        "d": 2,
        "lane": "read",
        "cmd": "Check deepseek_v41 aux_hidden tap and sglang layer_boundary package"
      },
      {
        "t": 330,
        "d": 1,
        "lane": "run",
        "cmd": "Check layer_boundary capture_gathered and dsv41 aux tap"
      },
      {
        "t": 337,
        "d": 4,
        "lane": "run",
        "cmd": "Probe actual norm, PLE, and NVFP4 scale tensors in checkpoints"
      },
      {
        "t": 337,
        "d": 4,
        "lane": "read",
        "cmd": "Check GDN layout and math in qwen_gdn_linear_attn.py"
      },
      {
        "t": 337,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/layers/quantization/utils/nvfp4_emulation_uti… :1-250"
      },
      {
        "t": 337,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/layers/quantization/modelopt.py :1-300"
      },
      {
        "t": 367,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/layers/quantization/utils/nvfp4_emulation_uti… :250-650"
      },
      {
        "t": 367,
        "d": 3,
        "lane": "read",
        "cmd": "Inspect ModelOpt NVFP4 MoE scale conventions in vLLM"
      },
      {
        "t": 367,
        "d": 1,
        "lane": "read",
        "cmd": "Verify GDN A_log, dt_bias, RMSNormGated, and in_proj_qkv math"
      },
      {
        "t": 367,
        "d": 1,
        "lane": "read",
        "cmd": "read model.toml"
      },
      {
        "t": 367,
        "d": 1,
        "lane": "read",
        "cmd": "read precision.toml"
      },
      {
        "t": 367,
        "d": 1,
        "lane": "read",
        "cmd": "read kern.toml"
      },
      {
        "t": 389,
        "d": 1,
        "lane": "read",
        "cmd": "Verify GDN output_gate_type and ModelOpt NVFP4 input_scale inversion"
      },
      {
        "t": 389,
        "d": 1,
        "lane": "read",
        "cmd": "read source/gdn_decode.cu :1-350"
      },
      {
        "t": 389,
        "d": 1,
        "lane": "read",
        "cmd": "read source/gdn_prefill.py :1-250"
      },
      {
        "t": 389,
        "d": 1,
        "lane": "read",
        "cmd": "read source/ops_basic.cu :1-250"
      },
      {
        "t": 401,
        "d": 1,
        "lane": "read",
        "cmd": "Confirm GDN output_gate_type and NVFP4 MoE global_scale math"
      },
      {
        "t": 411,
        "d": 2,
        "lane": "run",
        "cmd": "Verify GDN norm_before_gate and NVFP4 MoE scale invariants"
      },
      {
        "t": 411,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :1-160"
      },
      {
        "t": 411,
        "d": 1,
        "lane": "read",
        "cmd": "read source/sampling.cu :1-150"
      },
      {
        "t": 411,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/e2e/run_eval.py :1-200"
      },
      {
        "t": 427,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect kern extern ops and Qwen4 renderer support"
      },
      {
        "t": 449,
        "d": 1,
        "lane": "run",
        "cmd": "Verify Qwen4 chat/tool_parser and extern GEMM ABIs in kern"
      },
      {
        "t": 449,
        "d": 1,
        "lane": "read",
        "cmd": "Check manifest schema v7 patterns in kern-ling3-flash/scripts/gen.py"
      },
      {
        "t": 457,
        "d": 1,
        "lane": "run",
        "cmd": "Check Qwen4 chat/tool_parser in kern-serve and cublaslt op ABI"
      },
      {
        "t": 466,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-runtime/src/cublas.rs :1-70"
      },
      {
        "t": 466,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect kern and kern-serve CLI flags"
      },
      {
        "t": 475,
        "d": 2,
        "lane": "run",
        "cmd": "Verify MoE renormalize, GDN head mapping, and Python test deps"
      },
      {
        "t": 539,
        "d": 1,
        "lane": "read",
        "cmd": "read source/kda_ops.cu :1-120"
      },
      {
        "t": 539,
        "d": 5,
        "lane": "read",
        "cmd": "List kernel entrypoints in kern-ling3-flash kda_ops and mla_ops"
      },
      {
        "t": 539,
        "d": 1,
        "lane": "edit",
        "cmd": "write model.toml"
      },
      {
        "t": 539,
        "d": 1,
        "lane": "edit",
        "cmd": "write precision.toml"
      },
      {
        "t": 558,
        "d": 1,
        "lane": "run",
        "cmd": "Check smoke.parquet prompt lengths for max_context sizing"
      },
      {
        "t": 558,
        "d": 1,
        "lane": "read",
        "cmd": "read source/kda_ops.cu :235-550"
      },
      {
        "t": 558,
        "d": 1,
        "lane": "read",
        "cmd": "read source/sampling.cu :150-428"
      },
      {
        "t": 571,
        "d": 1,
        "lane": "read",
        "cmd": "Check how kern weights loader handles 0-D scalar bind segments"
      },
      {
        "t": 632,
        "d": 1,
        "lane": "read",
        "cmd": "Check matrix() helper for 0-D tensor shape in kern weights.rs"
      },
      {
        "t": 638,
        "d": 3,
        "lane": "run",
        "cmd": "Record upstream file SHA-256s and git revisions for provenance"
      },
      {
        "t": 638,
        "d": 1,
        "lane": "edit",
        "cmd": "write pyproject.toml"
      },
      {
        "t": 638,
        "d": 1,
        "lane": "edit",
        "cmd": "write kernels.toml"
      },
      {
        "t": 650,
        "d": 1,
        "lane": "run",
        "cmd": "Copy sampling.cu, remove template stubs, check torch wheel source"
      },
      {
        "t": 658,
        "d": 1,
        "lane": "run",
        "cmd": "Check torch package spec in uv.lock and uv config"
      },
      {
        "t": 666,
        "d": 398,
        "lane": "run",
        "cmd": "Sync venv with torch, safetensors, pytest, and lm-eval"
      },
      {
        "t": 666,
        "d": 1,
        "lane": "edit",
        "cmd": "write upstreams.json"
      },
      {
        "t": 812,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels.toml"
      },
      {
        "t": 812,
        "d": 1,
        "lane": "read",
        "cmd": "read model.toml"
      },
      {
        "t": 812,
        "d": 1,
        "lane": "read",
        "cmd": "read precision.toml"
      },
      {
        "t": 812,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/build.py"
      },
      {
        "t": 812,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/check.py"
      },
      {
        "t": 817,
        "d": 1,
        "lane": "read",
        "cmd": "read source/sampling.cu"
      },
      {
        "t": 817,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :1-200"
      },
      {
        "t": 817,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :201-450"
      },
      {
        "t": 825,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :451-560"
      },
      {
        "t": 825,
        "d": 1,
        "lane": "read",
        "cmd": "Check kern Qwen4 chat renderer configuration"
      },
      {
        "t": 830,
        "d": 1,
        "lane": "read",
        "cmd": "Check state line indexing convention in kern-ling3-flash"
      },
      {
        "t": 830,
        "d": 1,
        "lane": "read",
        "cmd": "Check state line passing in kern-ling3-flash gen.py"
      },
      {
        "t": 849,
        "d": 1,
        "lane": "read",
        "cmd": "read source/kda_ops.cu :65-135"
      },
      {
        "t": 849,
        "d": 1,
        "lane": "read",
        "cmd": "Check index_into runtime fill stride in kern"
      },
      {
        "t": 866,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-manifest/src/protocol.rs :470-560"
      },
      {
        "t": 866,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :3090-3135"
      },
      {
        "t": 871,
        "d": 1,
        "lane": "read",
        "cmd": "Check line_tables memory stride in kern runtime"
      },
      {
        "t": 876,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-serve/src/ranks.rs :715-765"
      },
      {
        "t": 876,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-run/src/lib.rs :210-255"
      },
      {
        "t": 880,
        "d": 1,
        "lane": "read",
        "cmd": "Check whether line 0 is valid or null in kern"
      },
      {
        "t": 890,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/hyperconnection.py"
      },
      {
        "t": 890,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/ple.py"
      },
      {
        "t": 890,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/ngram_embedding.py"
      },
      {
        "t": 905,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen4_exp/hyperconnection.py"
      },
      {
        "t": 905,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen4_exp/ple.py"
      },
      {
        "t": 905,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen4_exp/ngram_embedding.py"
      },
      {
        "t": 905,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen4_exp/qsa.py"
      },
      {
        "t": 911,
        "d": 1,
        "lane": "read",
        "cmd": "Locate vllm qwen4_exp reference files"
      },
      {
        "t": 920,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/common/hyperconnection.py"
      },
      {
        "t": 920,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/common/ple.py"
      },
      {
        "t": 920,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/common/ngram_embedding.py"
      },
      {
        "t": 920,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/common/qsa.py"
      },
      {
        "t": 920,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/common/qsa_indexer.py"
      },
      {
        "t": 931,
        "d": 1,
        "lane": "read",
        "cmd": "Verify exact PLE and QSA math lines in nvidia qwen4_exp"
      },
      {
        "t": 940,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/ple_layer.py :1-450"
      },
      {
        "t": 940,
        "d": 1,
        "lane": "read",
        "cmd": "Check aux_hidden_states tap in vllm qwen4_exp"
      },
      {
        "t": 946,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/common/ops/ple.py :1-300"
      },
      {
        "t": 946,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/qsa.py :1-400"
      },
      {
        "t": 951,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/qsa_indexer.py :1-350"
      },
      {
        "t": 951,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/common/ops/ple.py :301-420"
      },
      {
        "t": 962,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/ops/qsa.py :1-200"
      },
      {
        "t": 962,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/ops/qsa_indexer.py :1-250"
      },
      {
        "t": 972,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/ops/qsa_prepare.py :60-180"
      },
      {
        "t": 980,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/ops/qsa_prepare.py :240-360"
      },
      {
        "t": 986,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/ops/qsa_prepare.py :361-420"
      },
      {
        "t": 996,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/ops_basic.cu"
      },
      {
        "t": 1064,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/ple_ops.cu"
      },
      {
        "t": 1131,
        "d": 1,
        "lane": "read",
        "cmd": "Verify exact GDN math in vllm qwen_gdn_linear_attn.py"
      },
      {
        "t": 1172,
        "d": 1,
        "lane": "run",
        "cmd": "Verify exact checkpoint dtypes for GDN parameters"
      },
      {
        "t": 1186,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/gdn_ops.cu"
      },
      {
        "t": 1247,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/qsa_ops.cu"
      },
      {
        "t": 1373,
        "d": 1,
        "lane": "read",
        "cmd": "Check 0-D scalar tensor bind shape handling in kern"
      },
      {
        "t": 1386,
        "d": 1,
        "lane": "read",
        "cmd": "Verify Qwen4 MoE router softmax and renormalize config"
      },
      {
        "t": 1401,
        "d": 1,
        "lane": "run",
        "cmd": "Check MoE router settings in config.json and vllm qwen4_exp"
      },
      {
        "t": 1407,
        "d": 1,
        "lane": "read",
        "cmd": "Verify Qwen3NextSparseMoeBlock router renormalize setting"
      },
      {
        "t": 1412,
        "d": 3,
        "lane": "run",
        "cmd": "Check NVFP4 input_scale and weight_scale_2 uniformity across all 40 layers"
      },
      {
        "t": 1431,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/moe_nvfp4.cu"
      },
      {
        "t": 1522,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/moe_nvfp4.cu"
      },
      {
        "t": 1545,
        "d": 2,
        "lane": "run",
        "cmd": "Build Stage 1 sm_121a cubins and audit resources"
      },
      {
        "t": 1552,
        "d": 1,
        "lane": "profile",
        "cmd": "Audit built sm_121a cubins for registers and spills"
      },
      {
        "t": 1557,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/moe_nvfp4.cu"
      },
      {
        "t": 1557,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/gdn_ops.cu"
      },
      {
        "t": 1557,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/qsa_ops.cu"
      },
      {
        "t": 1570,
        "d": 2,
        "lane": "profile",
        "cmd": "Rebuild Stage 1 cubins and verify zero spills and warnings"
      },
      {
        "t": 1576,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/moe_nvfp4.cu"
      },
      {
        "t": 1593,
        "d": 2,
        "lane": "profile",
        "cmd": "Verify zero register spills in moe_nvfp4"
      },
      {
        "t": 1602,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/moe_nvfp4.cu"
      },
      {
        "t": 1618,
        "d": 1,
        "lane": "profile",
        "cmd": "Check register usage and zero spills in moe_nvfp4"
      },
      {
        "t": 1623,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/moe_nvfp4.cu"
      },
      {
        "t": 1648,
        "d": 1,
        "lane": "profile",
        "cmd": "Verify zero register spills across all moe_nvfp4 kernels"
      },
      {
        "t": 1652,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/test_ops.py :1-100"
      },
      {
        "t": 1660,
        "d": 1,
        "lane": "edit",
        "cmd": "write tests/unit/test_ops.py"
      },
      {
        "t": 1765,
        "d": 9,
        "lane": "run",
        "cmd": "Run Stage 1 Level 0 operator unit tests"
      },
      {
        "t": 1778,
        "d": 3,
        "lane": "run",
        "cmd": "Verify moe_act exactness vs reference in test_moe_nvfp4"
      },
      {
        "t": 1796,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/unit/test_ops.py"
      },
      {
        "t": 1810,
        "d": 8,
        "lane": "run",
        "cmd": "pytest -v tests/unit/test_ops.py"
      },
      {
        "t": 1822,
        "d": 2,
        "lane": "run",
        "cmd": "Diagnose moe_nvfp4_w2 per-slot difference"
      },
      {
        "t": 1838,
        "d": 2,
        "lane": "run",
        "cmd": "Check FP8 scale and E2M1 midpoints on slot 15"
      },
      {
        "t": 1854,
        "d": 2,
        "lane": "run",
        "cmd": "Verify FP32 g_scale matches moe_nvfp4_w2 to 1 ULP"
      },
      {
        "t": 1872,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/unit/test_ops.py"
      },
      {
        "t": 1872,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/unit/test_ops.py"
      },
      {
        "t": 1886,
        "d": 9,
        "lane": "run",
        "cmd": "pytest -v tests/unit/test_ops.py"
      },
      {
        "t": 1899,
        "d": 218,
        "lane": "profile",
        "cmd": "Run compute-sanitizer memcheck and synccheck on Level 0 tests"
      },
      {
        "t": 1920,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py"
      },
      {
        "t": 1920,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect exact safetensors tensor names for Qwen4-35B-A3B-NVFP4"
      },
      {
        "t": 1929,
        "d": 1,
        "lane": "read",
        "cmd": "Verify kern manifest dtype and extern cublas op syntax"
      },
      {
        "t": 1936,
        "d": 1,
        "lane": "read",
        "cmd": "Check extern:cublas op definitions in kern-ling3-flash gen.py"
      },
      {
        "t": 1941,
        "d": 1,
        "lane": "read",
        "cmd": "Check sample_f32 wiring in kern-ling3-flash gen.py"
      },
      {
        "t": 1950,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :3355-3410"
      },
      {
        "t": 1956,
        "d": 1,
        "lane": "read",
        "cmd": "Check whether kern schema v7 supports i64 scalar op args"
      },
      {
        "t": 1994,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :765-795"
      },
      {
        "t": 2016,
        "d": 1,
        "lane": "edit",
        "cmd": "write scripts/gen.py"
      },
      {
        "t": 2117,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/ops_basic.cu"
      },
      {
        "t": 2117,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/ple_ops.cu"
      },
      {
        "t": 2117,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/qsa_ops.cu"
      },
      {
        "t": 2117,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/gdn_ops.cu"
      },
      {
        "t": 2117,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/moe_nvfp4.cu"
      },
      {
        "t": 2171,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/gdn_ops.cu"
      },
      {
        "t": 2171,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/unit/test_ops.py"
      },
      {
        "t": 2194,
        "d": 119,
        "lane": "profile",
        "cmd": "Rebuild Stage 1 cubins and run compute-sanitizer synccheck"
      },
      {
        "t": 2210,
        "d": 1,
        "lane": "run",
        "cmd": "Generate Stage 1 serve.json manifest and run kern verify + check.py"
      },
      {
        "t": 2220,
        "d": 1,
        "lane": "read",
        "cmd": "read kern.toml"
      },
      {
        "t": 2227,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/invariants/test_invariants.py :1-300"
      },
      {
        "t": 2227,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/e2e/run_eval.py :1-300"
      },
      {
        "t": 2235,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/invariants/test_invariants.py :301-543"
      },
      {
        "t": 2241,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-NVFP4/generation_config.json"
      },
      {
        "t": 2241,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-NVFP4/README.md"
      },
      {
        "t": 2241,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-Dflash2/README.md"
      },
      {
        "t": 2251,
        "d": 1,
        "lane": "read",
        "cmd": "Check Qwen4 special tokens in encoding_qwen4.py"
      },
      {
        "t": 2257,
        "d": 1,
        "lane": "edit",
        "cmd": "write tests/invariants/test_invariants.py"
      },
      {
        "t": 2257,
        "d": 1,
        "lane": "edit",
        "cmd": "write tests/e2e/run_eval.py"
      },
      {
        "t": 2313,
        "d": 159,
        "lane": "profile",
        "cmd": "Run memcheck on updated cubins and first end-to-end kern run smoke test"
      },
      {
        "t": 2472,
        "d": 316,
        "lane": "run",
        "cmd": "pytest -v -s tests/invariants/test_invariants.py"
      },
      {
        "t": 2495,
        "d": 1,
        "lane": "read",
        "cmd": "read tools/kernels-src/dflash_conv.cu"
      },
      {
        "t": 2495,
        "d": 1,
        "lane": "read",
        "cmd": "read tools/kernels-src/dflash_select.cu"
      },
      {
        "t": 2495,
        "d": 1,
        "lane": "read",
        "cmd": "read tools/kernels-src/spec_round.cu"
      },
      {
        "t": 2495,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash2.py :1-450"
      },
      {
        "t": 2503,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash.py :1-250"
      },
      {
        "t": 2503,
        "d": 1,
        "lane": "read",
        "cmd": "read docs/dspine.md :1-200"
      },
      {
        "t": 2511,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash.py :251-480"
      },
      {
        "t": 2511,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect exact Qwen4-35B-A3B-Dflash2 config and tensor shapes"
      },
      {
        "t": 2521,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash.py :481-680"
      },
      {
        "t": 2521,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect Qwen4-35B-A3B-Dflash2 config and tensor shapes"
      },
      {
        "t": 2529,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash.py :681-830"
      },
      {
        "t": 2529,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash2.py :451-572"
      },
      {
        "t": 2538,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash.py :831-905"
      },
      {
        "t": 2788,
        "d": 65,
        "lane": "run",
        "cmd": "Bisect exact layer diverging between chunk=16 and chunk=64"
      },
      {
        "t": 2854,
        "d": 2,
        "lane": "run",
        "cmd": "Inspect chunk vs decode0 l0.gdn probe and kern-run chunk loop"
      },
      {
        "t": 2872,
        "d": 1,
        "lane": "run",
        "cmd": "Compare positions 0..15 of l0.gdn between chunk=16 and chunk=64"
      },
      {
        "t": 2885,
        "d": 1,
        "lane": "run",
        "cmd": "Check chunk.tokens and pos 0..15 across all probed layers"
      },
      {
        "t": 2898,
        "d": 55,
        "lane": "run",
        "cmd": "Compare generated text for chunk=16 vs chunk=64"
      },
      {
        "t": 2926,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-run/src/lib.rs :400-485"
      },
      {
        "t": 2926,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-run/src/lib.rs :515-588"
      },
      {
        "t": 2959,
        "d": 1,
        "lane": "run",
        "cmd": "Check top-10 logits at pos 50 in chunk=64 probe"
      },
      {
        "t": 2987,
        "d": 90,
        "lane": "run",
        "cmd": "Verify chunk=16 vs 64 vs 512 KL when chunk boundary does not flip a tie"
      },
      {
        "t": 3077,
        "d": 59,
        "lane": "run",
        "cmd": "Bisect exact op diverging across chunk=16 boundary on high-margin prompt"
      },
      {
        "t": 3136,
        "d": 2,
        "lane": "run",
        "cmd": "Inspect KL and chunk0 pos 0..15 diff on b16 vs b64"
      },
      {
        "t": 3160,
        "d": 2,
        "lane": "run",
        "cmd": "Decode tokens and check per-position diff at pos 0..15"
      },
      {
        "t": 3181,
        "d": 104,
        "lane": "run",
        "cmd": "Inspect generated tokens for chunk=16, 64, 512 on 300-token prompt"
      },
      {
        "t": 3285,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/invariants/test_invariants.py"
      },
      {
        "t": 3302,
        "d": 152,
        "lane": "run",
        "cmd": "pytest -v -s tests/invariants/test_invariants.py -k \"chunk_size or kv_consistency\""
      },
      {
        "t": 3454,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/invariants/test_invariants.py"
      },
      {
        "t": 3454,
        "d": 91,
        "lane": "run",
        "cmd": "Verify test_chunk_size_invariance passes cleanly"
      },
      {
        "t": 3481,
        "d": 1,
        "lane": "read",
        "cmd": "Check reasoning_content and think_end_token handling in kern-serve and lm_eval"
      },
      {
        "t": 3492,
        "d": 1,
        "lane": "run",
        "cmd": "Verify lm_eval think_end_token and kern-serve chat response format"
      },
      {
        "t": 3500,
        "d": 1,
        "lane": "read",
        "cmd": "Check think_end_token in lm_eval openai_completions.py"
      },
      {
        "t": 3507,
        "d": 1,
        "lane": "read",
        "cmd": "read .venv/lib/python3.11/site-packages/lm_eval/models/openai_completions.… :210-250"
      },
      {
        "t": 3545,
        "d": 2945,
        "lane": "run",
        "cmd": "Run Stage 1 Level 2 GSM8K 200-example thinking-mode evaluation"
      },
      {
        "t": 3575,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/serve.toml"
      },
      {
        "t": 3575,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/guard.toml"
      },
      {
        "t": 3575,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/emit_op_specs.py :1-180"
      },
      {
        "t": 3575,
        "d": 1,
        "lane": "read",
        "cmd": "Check aux_hidden_states tap convention in multi-stream HC models in vllm"
      },
      {
        "t": 3585,
        "d": 1,
        "lane": "run",
        "cmd": "Check deepseek_v41 mHC aux tap and Stage 1 GSM8K server progress"
      },
      {
        "t": 3671,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/stage1_serve.log"
      },
      {
        "t": 3671,
        "d": 1,
        "lane": "run",
        "cmd": "Check git status and kern crates"
      },
      {
        "t": 3680,
        "d": 1,
        "lane": "read",
        "cmd": "Search kern round program contract"
      },
      {
        "t": 3691,
        "d": 1,
        "lane": "read",
        "cmd": "read sm103/tools/gen_qwen35.py :950-1600"
      },
      {
        "t": 3691,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-manifest/tests/protocol.rs :1-250"
      },
      {
        "t": 3695,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-serve/src/ranks.rs :600-820"
      },
      {
        "t": 3695,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-run/src/run.rs :580-780"
      },
      {
        "t": 3704,
        "d": 1,
        "lane": "read",
        "cmd": "read source/qsa_ops.cu :1-350"
      },
      {
        "t": 3704,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-serve/src/scheduler.rs :150-350"
      },
      {
        "t": 3717,
        "d": 1,
        "lane": "read",
        "cmd": "read source/qsa_ops.cu :351-759"
      },
      {
        "t": 3717,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-serve/src/scheduler.rs :750-1050"
      },
      {
        "t": 3733,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-serve/src/scheduler.rs :1045-1160"
      },
      {
        "t": 3733,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-serve/src/logline.rs :1-200"
      },
      {
        "t": 3750,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-manifest/src/protocol.rs :1-350"
      },
      {
        "t": 3750,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-run/src/e2e.rs :1-250"
      },
      {
        "t": 3783,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-run/src/e2e.rs :251-486"
      },
      {
        "t": 3783,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect smoke.parquet question lengths"
      },
      {
        "t": 3790,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-NVFP4/generation_config.json"
      },
      {
        "t": 3796,
        "d": 1,
        "lane": "read",
        "cmd": "read source/gdn_ops.cu"
      },
      {
        "t": 3796,
        "d": 1,
        "lane": "read",
        "cmd": "read source/ple_ops.cu"
      },
      {
        "t": 3802,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-Dflash2/config.json"
      },
      {
        "t": 3802,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash2.py :1-350"
      },
      {
        "t": 3831,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash2.py :351-572"
      },
      {
        "t": 3831,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash.py :1-250"
      },
      {
        "t": 3831,
        "d": 1,
        "lane": "read",
        "cmd": "read tools/kernels-src/dflash_select.cu"
      },
      {
        "t": 3837,
        "d": 1,
        "lane": "read",
        "cmd": "List vLLM dflash/dflash2 spec_decode files"
      },
      {
        "t": 3845,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/v1/worker/gpu/spec_decode/dflash2/speculator.py"
      },
      {
        "t": 3845,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash.py :250-650"
      },
      {
        "t": 3850,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/model_executor/models/qwen3_dflash.py :651-900"
      },
      {
        "t": 3850,
        "d": 1,
        "lane": "read",
        "cmd": "Check Qwen4 aux hidden state tap in vLLM"
      },
      {
        "t": 3856,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Qwen4-35B-A3B-Dflash2/README.md"
      },
      {
        "t": 3856,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/model.py :200-350"
      },
      {
        "t": 3861,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/model.py :450-650"
      },
      {
        "t": 3861,
        "d": 1,
        "lane": "read",
        "cmd": "search \"radixark/sglang-day0-qwen4\" OR \"e5465283\" qwen4 dflash aux_hidden_states\""
      },
      {
        "t": 3873,
        "d": 1,
        "lane": "read",
        "cmd": "search \"qwen4\" \"aux_hidden_states\" OR \"layers_to_capture\" sglang OR vllm\""
      },
      {
        "t": 3884,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/models/qwen4_exp/nvidia/model.py :651-780"
      },
      {
        "t": 3888,
        "d": 1,
        "lane": "read",
        "cmd": "read tools/kernels-src/dflash_conv.cu"
      },
      {
        "t": 3888,
        "d": 1,
        "lane": "read",
        "cmd": "read tools/kernels-src/spec_round.cu"
      },
      {
        "t": 3888,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/serve.toml"
      },
      {
        "t": 3888,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/guard.toml"
      },
      {
        "t": 3899,
        "d": 2,
        "lane": "run",
        "cmd": "Inspect all 81 DFlash2 checkpoint tensors"
      },
      {
        "t": 3921,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/emit_op_specs.py :1-200"
      },
      {
        "t": 3921,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect kern bench workload schema"
      },
      {
        "t": 3929,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/emit_op_specs.py :450-609"
      },
      {
        "t": 6490,
        "d": 4,
        "lane": "read",
        "cmd": "Pin cubins, run check.py, and inspect git status"
      },
      {
        "t": 6502,
        "d": 1,
        "lane": "run",
        "cmd": "Check repo conventions and GPU state"
      },
      {
        "t": 6513,
        "d": 1,
        "lane": "run",
        "cmd": "Commit Stage 1 target model bringup"
      },
      {
        "t": 6518,
        "d": 1,
        "lane": "run",
        "cmd": "kern run --help"
      },
      {
        "t": 6524,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect manifest call labels around layer 19-20"
      },
      {
        "t": 6532,
        "d": 30,
        "lane": "run",
        "cmd": "Capture Qwen4 layer 18-36 activations for DFlash2 tap probe"
      },
      {
        "t": 6562,
        "d": 1,
        "lane": "edit",
        "cmd": "write artifacts/probe_dflash_tap.py"
      },
      {
        "t": 6598,
        "d": 7,
        "lane": "run",
        "cmd": "python artifacts/probe_dflash_tap.py"
      },
      {
        "t": 6611,
        "d": 1,
        "lane": "run",
        "cmd": "Check hyper_connection_mixer tensor keys"
      },
      {
        "t": 6616,
        "d": 1,
        "lane": "read",
        "cmd": "read source/ops_basic.cu :120-230"
      },
      {
        "t": 6622,
        "d": 1,
        "lane": "read",
        "cmd": "read source/ops_basic.cu :240-295"
      },
      {
        "t": 6627,
        "d": 1,
        "lane": "edit",
        "cmd": "edit artifacts/probe_dflash_tap.py"
      },
      {
        "t": 6636,
        "d": 13,
        "lane": "run",
        "cmd": "python artifacts/probe_dflash_tap.py"
      },
      {
        "t": 6663,
        "d": 2,
        "lane": "run",
        "cmd": "Inspect DFlash2 weight statistics"
      },
      {
        "t": 6663,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/v1/worker/gpu/spec_decode/dflash/speculator.py :250-420"
      },
      {
        "t": 6684,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/v1/worker/gpu/spec_decode/dflash/speculator.py :421-750"
      },
      {
        "t": 6684,
        "d": 1,
        "lane": "run",
        "cmd": "Decode probed target continuation tokens"
      },
      {
        "t": 6694,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/v1/worker/gpu/spec_decode/dflash/speculator.py :751-1051"
      },
      {
        "t": 6700,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/v1/worker/gpu/spec_decode/dflash/config.py"
      },
      {
        "t": 6700,
        "d": 1,
        "lane": "read",
        "cmd": "read ref/vllm/v1/worker/gpu/spec_decode/dflash2/config.py"
      },
      {
        "t": 6700,
        "d": 6,
        "lane": "run",
        "cmd": "Check anchor-first vs fill-in and per-stream taps"
      },
      {
        "t": 6729,
        "d": 1,
        "lane": "read",
        "cmd": "search \"capture_aux_hidden_states\" OR \"aux_hidden_state_layers\" sglang dflash \"…\""
      },
      {
        "t": 6729,
        "d": 60,
        "lane": "run",
        "cmd": "Capture 90 decode steps across Qwen4 candidate tap points"
      },
      {
        "t": 6789,
        "d": 1,
        "lane": "read",
        "cmd": "Check probed activation filenames in tap_probe2"
      },
      {
        "t": 6795,
        "d": 79,
        "lane": "run",
        "cmd": "Evaluate all candidate DFlash2 taps across 83 steps"
      },
      {
        "t": 6874,
        "d": 102,
        "lane": "run",
        "cmd": "Ablate ahc_mix vs other HC reductions and draft conv/rope settings"
      },
      {
        "t": 6976,
        "d": 85,
        "lane": "run",
        "cmd": "Capture 230 decode steps across mhc.mix, ahc.mix, qsa.out"
      },
      {
        "t": 7061,
        "d": 86,
        "lane": "run",
        "cmd": "Compare mhc.mix, ahc.mix, qsa.out on full 230-step trace"
      },
      {
        "t": 7147,
        "d": 56,
        "lane": "run",
        "cmd": "Verify selector greedy vs Viterbi and RoPE theta on winning tap"
      },
      {
        "t": 7203,
        "d": 1,
        "lane": "read",
        "cmd": "read source/ops_basic.cu :1-120"
      },
      {
        "t": 7203,
        "d": 1,
        "lane": "read",
        "cmd": "read source/ops_basic.cu :350-440"
      },
      {
        "t": 7246,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/dflash_ops.cu"
      },
      {
        "t": 7319,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/gdn_ops.cu"
      },
      {
        "t": 7319,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/ple_ops.cu"
      },
      {
        "t": 7382,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels.toml"
      },
      {
        "t": 7382,
        "d": 1,
        "lane": "read",
        "cmd": "read upstreams.json"
      },
      {
        "t": 7388,
        "d": 1,
        "lane": "edit",
        "cmd": "edit kernels.toml"
      },
      {
        "t": 7388,
        "d": 1,
        "lane": "edit",
        "cmd": "edit upstreams.json"
      },
      {
        "t": 7399,
        "d": 3,
        "lane": "profile",
        "cmd": "Build Stage 2 cubins and audit ptxas register/spill stats"
      },
      {
        "t": 7408,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/test_ops.py :730-800"
      },
      {
        "t": 7421,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/test_ops.py :1-90"
      },
      {
        "t": 7426,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/unit/test_ops.py"
      },
      {
        "t": 7491,
        "d": 10,
        "lane": "profile",
        "cmd": "Run Stage 2 Level 0 unit tests under pytest, synccheck, and memcheck"
      },
      {
        "t": 7507,
        "d": 3,
        "lane": "run",
        "cmd": "pytest -v tests/unit/test_ops.py -k \"verify_and_commit\" --tb=short"
      },
      {
        "t": 7517,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/unit/test_ops.py"
      },
      {
        "t": 7517,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/unit/test_ops.py"
      },
      {
        "t": 7537,
        "d": 128,
        "lane": "profile",
        "cmd": "Run Stage 2 Level 0 tests under pytest, synccheck, and memcheck"
      },
      {
        "t": 7665,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :1-450"
      },
      {
        "t": 7665,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py :451-900"
      },
      {
        "t": 7672,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/dflash_ops.cu"
      },
      {
        "t": 7672,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/unit/test_ops.py"
      },
      {
        "t": 7718,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 7718,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 7788,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 7875,
        "d": 4,
        "lane": "run",
        "cmd": "Build Stage 2 cubins, generate manifest, and run kern verify + check.py"
      },
      {
        "t": 7888,
        "d": 42,
        "lane": "run",
        "cmd": "Smoke test DFlash2 round (rows=8) on GSM8K prompt"
      },
      {
        "t": 7930,
        "d": 1,
        "lane": "run",
        "cmd": "Check top-5 logits at decode0..3 for tie vs divergence"
      },
      {
        "t": 7943,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/invariants/test_invariants.py :420-525"
      },
      {
        "t": 7954,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/invariants/test_invariants.py :1-120"
      },
      {
        "t": 7961,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/invariants/test_invariants.py :180-420"
      },
      {
        "t": 7966,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 7966,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/invariants/test_invariants.py"
      },
      {
        "t": 7984,
        "d": 390,
        "lane": "run",
        "cmd": "Run full Stage 2 Level 1 invariants suite (rows=1 and rows=8)"
      },
      {
        "t": 8385,
        "d": 57,
        "lane": "run",
        "cmd": "Compare round vs decode logits step-by-step across rollback commit"
      },
      {
        "t": 8442,
        "d": 2,
        "lane": "run",
        "cmd": "Analyze round vs decode KL and layer diffs across rollback commit"
      },
      {
        "t": 8461,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/invariants/test_invariants.py"
      },
      {
        "t": 8484,
        "d": 257,
        "lane": "run",
        "cmd": "pytest -v -s tests/invariants/test_invariants.py -k \"coherence or batching\""
      },
      {
        "t": 8741,
        "d": 2376,
        "lane": "run",
        "cmd": "Run Stage 2 Level 2 GSM8K 200-example eval with DFlash2 (rows=8)"
      },
      {
        "t": 8770,
        "d": 1,
        "lane": "read",
        "cmd": "Check kern-ling3-flash scripts and workloads directory"
      },
      {
        "t": 9370,
        "d": 1,
        "lane": "read",
        "cmd": "Check live Stage 2 DFlash2 AL and throughput stats"
      },
      {
        "t": 11117,
        "d": 1,
        "lane": "read",
        "cmd": "read results/gsm8k-dflash2-limit200-sm121a.json"
      },
      {
        "t": 11117,
        "d": 1,
        "lane": "read",
        "cmd": "Extract exact cumulative DFlash2 AL and throughput metrics"
      },
      {
        "t": 11125,
        "d": 1,
        "lane": "run",
        "cmd": "Record DFlash2 AL/throughput metrics, verify check.py, and check git status"
      },
      {
        "t": 11139,
        "d": 1,
        "lane": "run",
        "cmd": "Commit Stage 2 DFlash2 speculative decoding bringup"
      },
      {
        "t": 11145,
        "d": 12625,
        "lane": "run",
        "cmd": "Record smoke_reference.parquet and run e2e-logits replay self-check"
      },
      {
        "t": 11171,
        "d": 1,
        "lane": "run",
        "cmd": "List all ops in serve.json for emit_op_specs.py"
      },
      {
        "t": 11180,
        "d": 1,
        "lane": "edit",
        "cmd": "write workloads/serve.toml"
      },
      {
        "t": 11180,
        "d": 1,
        "lane": "edit",
        "cmd": "write workloads/guard.toml"
      },
      {
        "t": 11180,
        "d": 1,
        "lane": "edit",
        "cmd": "write scripts/emit_op_specs.py"
      },
      {
        "t": 11243,
        "d": 1,
        "lane": "profile",
        "cmd": "python scripts/emit_op_specs.py --manifest artifacts/manifests/sm_121a/serve.json -…"
      },
      {
        "t": 23770,
        "d": 1,
        "lane": "profile",
        "cmd": "Check kern bench flags, smoke_reference.parquet, and GPU state"
      },
      {
        "t": 23785,
        "d": 1,
        "lane": "run",
        "cmd": "Check kern.toml capacity and kern bench capacity handling"
      },
      {
        "t": 23791,
        "d": 1,
        "lane": "read",
        "cmd": "read results/bench-serve-sm121a.json :1-80"
      },
      {
        "t": 23797,
        "d": 1,
        "lane": "read",
        "cmd": "Check how kern bench constructs long context states"
      },
      {
        "t": 23805,
        "d": 1,
        "lane": "profile",
        "cmd": "Run baseline kern bench against workloads/serve.toml"
      },
      {
        "t": 23816,
        "d": 1,
        "lane": "edit",
        "cmd": "edit workloads/serve.toml"
      },
      {
        "t": 23816,
        "d": 1,
        "lane": "edit",
        "cmd": "edit workloads/guard.toml"
      },
      {
        "t": 23816,
        "d": 1365,
        "lane": "profile",
        "cmd": "Run baseline kern bench against workloads/serve.toml (samples=12)"
      },
      {
        "t": 25230,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/serve.toml"
      },
      {
        "t": 25230,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/guard.toml"
      },
      {
        "t": 25230,
        "d": 1,
        "lane": "run",
        "cmd": "Check git status and results dirs"
      },
      {
        "t": 25234,
        "d": 1,
        "lane": "read",
        "cmd": "read results/bench-serve-sm121a.json :1-120"
      },
      {
        "t": 25234,
        "d": 1,
        "lane": "run",
        "cmd": "Check GPU idle and serve.json hash"
      },
      {
        "t": 25239,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/serve.toml"
      },
      {
        "t": 25239,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/guard.toml"
      },
      {
        "t": 25243,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect existing bench-serve-raw.json"
      },
      {
        "t": 25249,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect existing bench-serve-raw.json"
      },
      {
        "t": 25254,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect bench-serve-raw.json schema and timings"
      },
      {
        "t": 25259,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect bench scenario timings and elapsed_s"
      },
      {
        "t": 25266,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect bench-serve-raw.json graph summary"
      },
      {
        "t": 25271,
        "d": 1,
        "lane": "run",
        "cmd": "Print all 22 completed bench scenarios"
      },
      {
        "t": 25283,
        "d": 1,
        "lane": "edit",
        "cmd": "edit workloads/serve.toml"
      },
      {
        "t": 25283,
        "d": 1,
        "lane": "edit",
        "cmd": "edit workloads/guard.toml"
      },
      {
        "t": 25300,
        "d": 1236,
        "lane": "profile",
        "cmd": "Run baseline kern bench on serve.toml"
      },
      {
        "t": 25309,
        "d": 1,
        "lane": "read",
        "cmd": "read results/bench-serve-sm121a.json :113-180"
      },
      {
        "t": 25309,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/emit_op_specs.py :1-250"
      },
      {
        "t": 25317,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/emit_op_specs.py :500-694"
      },
      {
        "t": 25320,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/emit_op_specs.py :120-200"
      },
      {
        "t": 25325,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/emit_op_specs.py :500-609"
      },
      {
        "t": 25338,
        "d": 1,
        "lane": "run",
        "cmd": "Check GEMM arg expressions in serve.json"
      },
      {
        "t": 26536,
        "d": 1,
        "lane": "run",
        "cmd": "Generate bench summary and op_specs.json"
      },
      {
        "t": 26569,
        "d": 1,
        "lane": "read",
        "cmd": "Find hw profile json in kern-ling3-flash"
      },
      {
        "t": 26586,
        "d": 1,
        "lane": "run",
        "cmd": "Pin cubins and run scripts/check.py"
      },
      {
        "t": 26599,
        "d": 1,
        "lane": "run",
        "cmd": "Commit Stage 3 and verify repo and GPU state"
      }
    ],
    "gatesTable": [
      {
        "gate": "Static & SHA-256 Pin",
        "command": "scripts/build.py --arch sm_121a --pin && kern verify",
        "result": "7 cubin SHA-256s pinned · 0 register spills · manifest bounds PASS"
      },
      {
        "gate": "Level 0 Unit & Sanitizers",
        "command": "15 operator tests + compute-sanitizer (memcheck & synccheck)",
        "result": "15/15 PASS · 0 errors · bit-exact GDN/PLE rollback across nacc=1..8"
      },
      {
        "gate": "Level 1 Invariants",
        "command": "pytest tests/invariants/test_invariants.py (rows=1 & rows=8)",
        "result": "5/5 PASS across chunking, KV parity, CUDA Graph, and bs=1/4/8"
      },
      {
        "gate": "Level 2 Target & DFlash2",
        "command": "tests/e2e/run_eval.py --limit 200 (rows=1 Target / rows=8 DFlash2)",
        "result": "Target: 99.0% (198/200) · DFlash2: 99.5% (199/200), AL = 5.73 (+20% speed)"
      },
      {
        "gate": "Anti-Drift Anchor & Roofline",
        "command": "kern test e2e-logits record + analytical HBM/FLOPs roofline",
        "result": "17 prompts / 76,843 pos (median KL 5.94e-15, mean KL 1.11e-2) · 67 ops across 24 scenarios"
      }
    ],
    "kernelsTable": [
      {
        "module": "qsa_ops.cu",
        "target": "NVCC sm_121a",
        "loc": "759 LoC",
        "notes": "PAGE_SIZE=16 unified paging, 4× compressed QSA indexer, GQA-8 block-sparse attention"
      },
      {
        "module": "gdn_ops.cu",
        "target": "NVCC sm_121a",
        "loc": "710 LoC",
        "notes": "FP32 GDN linear attention + non-destructive rank-1 triplet verify & commit"
      },
      {
        "module": "dflash_ops.cu",
        "target": "NVCC sm_121a",
        "loc": "626 LoC",
        "notes": "ahc.mix 5-layer tap, 2056-slot SWA-2048 ring, single-pass top-16, 8-row verify"
      },
      {
        "module": "ple_ops.cu",
        "target": "NVCC sm_121a",
        "loc": "603 LoC",
        "notes": "128-shard 64-bit FP8 n-gram gather (19.07 GiB), dilated conv1d & rollback"
      },
      {
        "module": "moe_nvfp4.cu / ops_basic.cu / sampling.cu",
        "target": "NVCC sm_121a",
        "loc": "1,400 LoC",
        "notes": "ModelOpt NVFP4 W4A4 group-16 MoE, 4-stream Hyper-Connections, SplitMix64 sampler"
      }
    ]
  },
  {
    "id": "ling3-flash-gb10",
    "slug": "ling3-flash-gb10-bringup",
    "shortLabel": "Ling-3.0-Flash 124B · GB10",
    "title": "Ling-3.0-Flash-FP4 (124B Hybrid MoE + MTP) Bring-Up on GB10",
    "repoLabel": "kern-ling3-flash",
    "runtime": "kern v0.5 · Schema v7",
    "targetModel": "Ling-3.0-Flash-FP4 (124B / A5.1B + k=1 MTP)",
    "modelSpec": "42 layers (35× KDA + 7× Gated MLA) + 1 MTP layer · 512 MXFP4 E2M1 experts + FP8 block-128 dense",
    "agentHarness": "Gemini 4 Neon · Antigravity",
    "hardwareShort": "DGX Spark GB10 · sm_121a · 121 GB UMA",
    "date": "2026-12-01",
    "startUtc": "2026-12-01T19:52:11Z",
    "endUtc": "2026-12-01T22:40:27Z",
    "durationSec": 10096,
    "durationLabel": "2h 48m",
    "activeSplitLabel": "~33m coding & L0 · 2h 08m GPU evals/invariants · 7m bench/pin",
    "headlineVerdict": "94.31%",
    "headlineUnit": "GSM8K (1,319) · 2h 48m",
    "summary": "Unattended bring-up of a 124B/A5.1B Bailing V3 hybrid model (KDA + Gated MLA + MXFP4 MoE + k=1 MTP) on sm_121a without external kernel submodules: ~33m coding & L0, 94.31% full GSM8K.",
    "sparkline": [
      0.0,
      0.0,
      0.143,
      0.143,
      0.429,
      0.429,
      0.429,
      0.571,
      0.571,
      0.714,
      0.714,
      0.714,
      0.714,
      0.714,
      0.714,
      0.714,
      0.857,
      0.857,
      0.857,
      0.857,
      1.0
    ],
    "telemetry": {
      "turns": 140,
      "rawToolCalls": 235,
      "loggedActions": 194,
      "laneCounts": {
        "read": 62,
        "edit": 44,
        "run": 83,
        "profile": 5
      },
      "uncachedInputM": 0.81,
      "cacheReadM": 27.04,
      "outputK": 282.4,
      "cacheHitPct": 97.1,
      "modulesSummary": "9 cubins · 2,698 kernel LoC (~4,900 repo LoC) · 0 spills"
    },
    "efficiency": {
      "totalSec": 10096,
      "hasTokenTelemetry": true,
      "categories": [
        {
          "label": "GPU Evals & Anchor",
          "seconds": 6636,
          "pct": 65.7,
          "color": "var(--data-teal)"
        },
        {
          "label": "Kernel Coding & L0",
          "seconds": 2002,
          "pct": 19.8,
          "color": "var(--data-navy)"
        },
        {
          "label": "L1 Runtime Invariants",
          "seconds": 1035,
          "pct": 10.3,
          "color": "var(--data-rust)"
        },
        {
          "label": "Bench, Pinning & Docs",
          "seconds": 423,
          "pct": 4.2,
          "color": "var(--data-amber)"
        }
      ],
      "segments": [
        {
          "label": "Full GSM8K (1,319 items, c=16)",
          "category": "evals",
          "seconds": 3951,
          "pct": 39.1,
          "tools": 8,
          "turns": 5,
          "uncachedK": 19.2,
          "outputK": 3.1,
          "note": "94.31% strict (96.74% numeric), 90–98% MTP accept"
        },
        {
          "label": "Kernel Coding, L0 & Manifest v7",
          "category": "coding",
          "seconds": 2002,
          "pct": 19.8,
          "tools": 141,
          "turns": 59,
          "uncachedK": 529.9,
          "outputK": 207.6,
          "note": "9 cubins (2,698 kernel LoC) + gen.py + 13/13 L0 & memcheck"
        },
        {
          "label": "e2e-logits Anchor (46,449 pos)",
          "category": "evals",
          "seconds": 1609,
          "pct": 15.9,
          "tools": 12,
          "turns": 10,
          "uncachedK": 29.7,
          "outputK": 4.5,
          "note": "17 prompts, 8-way replay mean KL 5.03e-12"
        },
        {
          "label": "Level 1 Runtime Invariants",
          "category": "invariants",
          "seconds": 1035,
          "pct": 10.3,
          "tools": 44,
          "turns": 36,
          "uncachedK": 143.7,
          "outputK": 46.0,
          "note": "5/5 PASS: chunking, KV parity, CUDA Graph, bs=1 vs bs=8"
        },
        {
          "label": "GSM8K-200 Acceptance Gate",
          "category": "evals",
          "seconds": 722,
          "pct": 7.2,
          "tools": 3,
          "turns": 3,
          "uncachedK": 9.9,
          "outputK": 1.5,
          "note": "94.00% (188/200) 0-shot thinking"
        },
        {
          "label": "SHA-256 Pin, 20-Scenario Bench & Docs",
          "category": "bench",
          "seconds": 423,
          "pct": 4.2,
          "tools": 12,
          "turns": 12,
          "uncachedK": 32.4,
          "outputK": 10.1,
          "note": "20/20 scenarios (decode r1 26.57 ms, MTP r2 39.75 ms)"
        },
        {
          "label": "GSM8K Smoke & 0-Shot Prompt Tuning",
          "category": "evals",
          "seconds": 354,
          "pct": 3.5,
          "tools": 15,
          "turns": 14,
          "uncachedK": 41.5,
          "outputK": 9.6,
          "note": "Switched 5-shot -> 0-shot thinking (9.3× shorter outputs)"
        }
      ],
      "nonCachedM": 1.09,
      "compactions": 1
    },
    "narrative": [
      "Bringing up 124B Ling-3.0-Flash-FP4 (65.5 GiB across 24 safetensors shards) on consumer-Blackwell sm_121a required zero external kernel submodules. Eight self-contained CUDA C++ and Triton AOT sources (2,698 kernel LoC) compiled into 9 SHA-256-pinned cubins with zero register spills, while dense BF16 projections and FP32-accumulated lm_head/router GEMMs called kern's built-in cuBLASLt externs.",
      "Before generating device code, the agent verified every Bailing V3 architectural detail against reference math—including KDA safe-gate decay, layer-specific post-clamped SwiGLU limits, exact E2M1 FP4 dequantization across all 256 byte encodings, and zero-copy weight binding inside GB10's 121 GiB unified memory."
    ],
    "caveats": [
      "Bring-up prioritizes numerical equivalence and an immutable 46,449-position logits anchor over peak speed: baseline decode is 26.57 ms (r=1) / 39.75 ms (k=1 MTP r=2), with scalar MXFP4 MoE accounting for 65.7% of weighted serving latency.",
      "Strict string matching scored 94.31% (1,244/1,319) on full GSM8K because 32 currency answers retained two decimal places (e.g., 26.00 vs 26); numerical Decimal equivalence is 96.74% (1,276/1,319)."
    ],
    "followUp": {
      "text": "Roofline optimization, residual-aware FP6/INT4 compression, and dynamic speculative trees later made this engine 1.68× faster on 32K prefill and +53.9% faster on MTP-3 decode (101.0 tok/s) than full-strength SGLang.",
      "linkLabel": "Read Hit the Roofline, Then Move It",
      "href": "/blog/beyond-kernel-search"
    },
    "phases": [
      {
        "startSec": 0,
        "endSec": 222,
        "title": "Inspect checkpoint and architecture reference"
      },
      {
        "startSec": 222,
        "endSec": 759,
        "title": "Inventory operators and search prior art"
      },
      {
        "startSec": 759,
        "endSec": 1748,
        "title": "Build kernels and pass Level 0 tests"
      },
      {
        "startSec": 1748,
        "endSec": 1917,
        "title": "Emit and verify manifest v7"
      },
      {
        "startSec": 1917,
        "endSec": 2063,
        "title": "Author Level 1 invariant suite"
      },
      {
        "startSec": 2063,
        "endSec": 3037,
        "title": "Pass Level 1 runtime invariants"
      },
      {
        "startSec": 3037,
        "endSec": 8064,
        "title": "Run GSM8K acceptance evaluation"
      },
      {
        "startSec": 8064,
        "endSec": 9673,
        "title": "Record e2e-logits smoke baseline"
      },
      {
        "startSec": 9673,
        "endSec": 10096,
        "title": "Pin hashes, benchmark, and finalize"
      }
    ],
    "milestones": [
      {
        "idx": 1,
        "tSec": 660,
        "timeLabel": "00:11",
        "gate": "Architecture & Spec",
        "metric": "42L + MTP · 9 ops",
        "detail": "Verified BailingMoeV3 clamped SwiGLU limits and KDA safe_gate (-5.0*sigmoid) against reference implementation."
      },
      {
        "idx": 2,
        "tSec": 1680,
        "timeLabel": "00:28",
        "gate": "L0 + memcheck",
        "metric": "13/13 PASS · 0 err",
        "detail": "Compiled 9 sm_121a cubin modules (CUDA C++ & Triton AOT) and cleared pytest L0 + compute-sanitizer memcheck."
      },
      {
        "idx": 3,
        "tSec": 2002,
        "timeLabel": "00:33",
        "gate": "Manifest v7 Verify",
        "metric": "891 weights bound",
        "detail": "Emitted prefill (778 calls), decode (784 calls), and k=1 MTP round (816 calls) programs; kern verify OK."
      },
      {
        "idx": 4,
        "tSec": 3037,
        "timeLabel": "00:51",
        "gate": "L1 Invariants",
        "metric": "5/5 PASS (bs=8, MTP)",
        "detail": "Cleared chunk-size (16/64/512), prefill-vs-decode KL, eager-vs-CUDA Graph, and bs=1 vs bs=8 batch parity."
      },
      {
        "idx": 5,
        "tSec": 4100,
        "timeLabel": "01:08",
        "gate": "L2 GSM8K-200",
        "metric": "94.00% (188/200)",
        "detail": "0-shot thinking evaluation at concurrency 16 with k=1 MTP speculative decoding enabled."
      },
      {
        "idx": 6,
        "tSec": 8064,
        "timeLabel": "02:14",
        "gate": "L2 GSM8K Full 1,319",
        "metric": "94.31% (96.7% num)",
        "detail": "1,244/1,319 strict-match (1,276/1,319 numerical equivalence) across full dataset with 90-98% MTP draft acceptance."
      },
      {
        "idx": 7,
        "tSec": 10080,
        "timeLabel": "02:48",
        "gate": "Logits Anchor & Bench",
        "metric": "mean KL 5.03e-12 · 26.6 ms",
        "detail": "Recorded 17-prompt (46,449-position) logits reference anchor and 20-scenario serve baseline; pinned all 9 cubin SHA-256s."
      }
    ],
    "events": [
      {
        "t": 0,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect workspace, GPU, kern, checkpoint"
      },
      {
        "t": 16,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Ling-3.0-flash-fp4/config.json"
      },
      {
        "t": 16,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Ling-3.0-flash-fp4/configuration_bailing_moe_v3.py"
      },
      {
        "t": 16,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Ling-3.0-flash-fp4/README.md"
      },
      {
        "t": 16,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Ling-3.0-flash-fp4/chat_template.jinja"
      },
      {
        "t": 16,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Ling-3.0-flash-fp4/special_tokens_map.json"
      },
      {
        "t": 24,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Ling-3.0-flash-fp4/modeling_bailing_moe_v3.py :1-800"
      },
      {
        "t": 24,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Ling-3.0-flash-fp4/modeling_bailing_moe_v3.py :801-1600"
      },
      {
        "t": 24,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Ling-3.0-flash-fp4/modeling_bailing_moe_v3.py :1601-2400"
      },
      {
        "t": 24,
        "d": 2,
        "lane": "run",
        "cmd": "Inspect all safetensors tensor shapes and dtypes"
      },
      {
        "t": 40,
        "d": 1,
        "lane": "read",
        "cmd": "read model.toml"
      },
      {
        "t": 40,
        "d": 1,
        "lane": "read",
        "cmd": "read precision.toml"
      },
      {
        "t": 40,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels.toml"
      },
      {
        "t": 40,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/build.py"
      },
      {
        "t": 40,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/check.py"
      },
      {
        "t": 40,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/gen.py"
      },
      {
        "t": 40,
        "d": 1,
        "lane": "read",
        "cmd": "read pyproject.toml"
      },
      {
        "t": 40,
        "d": 5,
        "lane": "run",
        "cmd": "Check sibling kern-* model repos"
      },
      {
        "t": 58,
        "d": 6,
        "lane": "run",
        "cmd": "Inspect sample tensor values and quantization scales"
      },
      {
        "t": 58,
        "d": 1,
        "lane": "read",
        "cmd": "search \"inclusionAI/sglang\" \"ling_v3_support_mxfp4\" OR \"expert_swiglu_limit_lis…\""
      },
      {
        "t": 58,
        "d": 9,
        "lane": "run",
        "cmd": "Inspect tokenizer config and local datasets"
      },
      {
        "t": 91,
        "d": 6,
        "lane": "run",
        "cmd": "Inspect checkpoint tensor values and E8M0 scales"
      },
      {
        "t": 91,
        "d": 8,
        "lane": "run",
        "cmd": "List Bailing/MXFP4/KDA files in inclusionAI/sglang branch"
      },
      {
        "t": 91,
        "d": 1,
        "lane": "read",
        "cmd": "read docs/spec-decode.md"
      },
      {
        "t": 91,
        "d": 7,
        "lane": "run",
        "cmd": "Check kern extern ops and chat/reasoning support"
      },
      {
        "t": 112,
        "d": 3,
        "lane": "run",
        "cmd": "Find Bailing V3 model files in inclusionAI/sglang and kern-serve files"
      },
      {
        "t": 112,
        "d": 3,
        "lane": "run",
        "cmd": "Check kern-runtime cublas extern ops and kern-manifest"
      },
      {
        "t": 125,
        "d": 8,
        "lane": "run",
        "cmd": "Fetch BailingMoeV3 reference files from inclusionAI/sglang"
      },
      {
        "t": 125,
        "d": 8,
        "lane": "read",
        "cmd": "Check chat template and stop token handling in kern-serve and kern-run"
      },
      {
        "t": 125,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-manifest/src/protocol.rs :1-400"
      },
      {
        "t": 142,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/bailing_moe_nextn.py"
      },
      {
        "t": 142,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/bailing_hybrid.py"
      },
      {
        "t": 142,
        "d": 1,
        "lane": "read",
        "cmd": "Search key architecture mechanics in SGLang bailing_moe_v3.py"
      },
      {
        "t": 149,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/bailing_moe_v3.py :110-470"
      },
      {
        "t": 149,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/bailing_moe_v3.py :471-700"
      },
      {
        "t": 149,
        "d": 1,
        "lane": "read",
        "cmd": "Inspect KDA safe_gate and lower_bound math in SGLang"
      },
      {
        "t": 149,
        "d": 1,
        "lane": "read",
        "cmd": "Inspect MXFP4 dequant, scale, and swiglu clamp in SGLang"
      },
      {
        "t": 157,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/bailing_moe_v3.py :750-1250"
      },
      {
        "t": 157,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/bailing_moe_v3.py :1600-2110"
      },
      {
        "t": 157,
        "d": 4,
        "lane": "run",
        "cmd": "Inspect gemm1_clamp_limit and fetch KDA recurrent & FP8/MXFP4 refs"
      },
      {
        "t": 177,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect FP8+MXFP4 routed experts and KDA recurrent gate in SGLang refs"
      },
      {
        "t": 184,
        "d": 9,
        "lane": "run",
        "cmd": "Fetch mxfp4_flashinfer_cutlass_moe.py and KDA layer ref"
      },
      {
        "t": 184,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/fused_sigmoid_gating_recurrent.py :145-230"
      },
      {
        "t": 184,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/bailing_moe_v3.py :1250-1600"
      },
      {
        "t": 201,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/mxfp4_flashinfer_cutlass_moe.py"
      },
      {
        "t": 201,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/kimi_linear.py :1-350"
      },
      {
        "t": 201,
        "d": 2,
        "lane": "run",
        "cmd": "Check MXFP4 CUTLASS MoE runner and SwiGLU clamp semantics"
      },
      {
        "t": 210,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/kimi_linear.py :350-550"
      },
      {
        "t": 210,
        "d": 1,
        "lane": "run",
        "cmd": "Fetch FusedRMSNormGated reference from inclusionAI/sglang"
      },
      {
        "t": 222,
        "d": 4,
        "lane": "run",
        "cmd": "Verify KDA math details, conv1d taps, and Python env packages"
      },
      {
        "t": 300,
        "d": 5,
        "lane": "run",
        "cmd": "Check conv1d tap statistics and installed Python packages"
      },
      {
        "t": 322,
        "d": 5,
        "lane": "run",
        "cmd": "Probe GB10 GPU properties and Triton SM121 AOT compilation"
      },
      {
        "t": 322,
        "d": 4,
        "lane": "run",
        "cmd": "Check kern-serve OpenAI chat/completions and reasoning support"
      },
      {
        "t": 482,
        "d": 13,
        "lane": "run",
        "cmd": "Read kern-run fills and speculative round execution loop"
      },
      {
        "t": 482,
        "d": 8,
        "lane": "run",
        "cmd": "Verify MXFP4 and FP8 UE8M0 dequantization statistics on real weights"
      },
      {
        "t": 482,
        "d": 5,
        "lane": "run",
        "cmd": "Test Triton AOT FP8 dot compilation for sm_121"
      },
      {
        "t": 592,
        "d": 3,
        "lane": "run",
        "cmd": "Inspect kern-qwen38 Triton AOT GDN prefill pattern"
      },
      {
        "t": 665,
        "d": 2,
        "lane": "run",
        "cmd": "Check kern-serve CLI options and e2e-logits behavior"
      },
      {
        "t": 665,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/e2e/run_eval.py"
      },
      {
        "t": 665,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/invariants/test_invariants.py"
      },
      {
        "t": 665,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/unit/test_example_op.py"
      },
      {
        "t": 679,
        "d": 1,
        "lane": "run",
        "cmd": "Check kern test e2e-logits manifest contract"
      },
      {
        "t": 679,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/serve.toml"
      },
      {
        "t": 679,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/guard.toml"
      },
      {
        "t": 687,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-run/src/e2e.rs :295-390"
      },
      {
        "t": 687,
        "d": 1,
        "lane": "read",
        "cmd": "read crates/kern-run/src/chat.rs :1-180"
      },
      {
        "t": 695,
        "d": 1,
        "lane": "run",
        "cmd": "Verify kern dtype bindings, seq_line indexing, and line_table schema"
      },
      {
        "t": 748,
        "d": 1,
        "lane": "run",
        "cmd": "Check safetensors dtype mapping in kern-runtime weights.rs"
      },
      {
        "t": 759,
        "d": 1,
        "lane": "edit",
        "cmd": "write model.toml"
      },
      {
        "t": 759,
        "d": 1,
        "lane": "edit",
        "cmd": "write precision.toml"
      },
      {
        "t": 759,
        "d": 4,
        "lane": "profile",
        "cmd": "Inspect Triton 3.9 SM121 cubin parameter ABI via cuobjdump"
      },
      {
        "t": 784,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/ops_basic.cu"
      },
      {
        "t": 784,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/fp8_gemv.cu"
      },
      {
        "t": 784,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/fp8_gemm.py"
      },
      {
        "t": 860,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/kda.py :130-480"
      },
      {
        "t": 860,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/kda.py :481-860"
      },
      {
        "t": 878,
        "d": 1,
        "lane": "read",
        "cmd": "read artifacts/ref/kda.py :960-1173"
      },
      {
        "t": 885,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/kda_ops.cu"
      },
      {
        "t": 999,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/kda_ops.cu"
      },
      {
        "t": 999,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/mla_ops.cu"
      },
      {
        "t": 1154,
        "d": 2,
        "lane": "run",
        "cmd": "Verify SM121 hardware cvt.rn.f16x2.e2m1x2 PTX instruction"
      },
      {
        "t": 1233,
        "d": 3,
        "lane": "run",
        "cmd": "Verify CUDA 13.5 __nv_cvt_fp4x2_to_halfraw2 intrinsic on sm_121a"
      },
      {
        "t": 1247,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/mla_ops.cu"
      },
      {
        "t": 1247,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/mla_ops.cu"
      },
      {
        "t": 1247,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/mla_ops.cu"
      },
      {
        "t": 1247,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/moe_mxfp4.cu"
      },
      {
        "t": 1247,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/sampling.cu"
      },
      {
        "t": 1247,
        "d": 1,
        "lane": "edit",
        "cmd": "write source/spec_mtp.cu"
      },
      {
        "t": 1423,
        "d": 3,
        "lane": "run",
        "cmd": "Hash upstream fp8_gemm.py and remove template placeholder"
      },
      {
        "t": 1423,
        "d": 1,
        "lane": "edit",
        "cmd": "write kernels.toml"
      },
      {
        "t": 1437,
        "d": 1,
        "lane": "edit",
        "cmd": "write upstreams.json"
      },
      {
        "t": 1437,
        "d": 3,
        "lane": "run",
        "cmd": "Compile all CUDA and Triton AOT cubins for sm_121a"
      },
      {
        "t": 1446,
        "d": 1,
        "lane": "profile",
        "cmd": "Inspect resource usage for mla_ops, moe_mxfp4, and Triton ABI params"
      },
      {
        "t": 1455,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/moe_mxfp4.cu"
      },
      {
        "t": 1455,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/moe_mxfp4.cu"
      },
      {
        "t": 1455,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/fp8_gemm.py"
      },
      {
        "t": 1455,
        "d": 4,
        "lane": "run",
        "cmd": "Rebuild and verify register reduction on moe_mxfp4 and fp8_gemm"
      },
      {
        "t": 1481,
        "d": 1,
        "lane": "run",
        "cmd": "Remove template unit test placeholder"
      },
      {
        "t": 1481,
        "d": 1,
        "lane": "edit",
        "cmd": "write tests/unit/test_ops.py"
      },
      {
        "t": 1599,
        "d": 5,
        "lane": "run",
        "cmd": "pytest -v tests/unit/test_ops.py"
      },
      {
        "t": 1612,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/sampling.cu"
      },
      {
        "t": 1612,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/sampling.cu"
      },
      {
        "t": 1612,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/sampling.cu"
      },
      {
        "t": 1612,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/sampling.cu"
      },
      {
        "t": 1612,
        "d": 1,
        "lane": "edit",
        "cmd": "edit source/sampling.cu"
      },
      {
        "t": 1612,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/unit/test_ops.py"
      },
      {
        "t": 1653,
        "d": 5,
        "lane": "run",
        "cmd": "Rebuild sampling and run all Level 0 unit tests"
      },
      {
        "t": 1665,
        "d": 38,
        "lane": "profile",
        "cmd": "compute-sanitizer --tool memcheck --error-exitcode 1 .venv/bin/pytest -q tests/unit…"
      },
      {
        "t": 1681,
        "d": 1,
        "lane": "read",
        "cmd": "read schema/manifest-v7.schema.json :1-400"
      },
      {
        "t": 1688,
        "d": 1,
        "lane": "read",
        "cmd": "read schema/manifest-v7.schema.json :550-950"
      },
      {
        "t": 1695,
        "d": 1,
        "lane": "read",
        "cmd": "read schema/manifest-v7.schema.json :1350-1650"
      },
      {
        "t": 1703,
        "d": 1,
        "lane": "run",
        "cmd": "Verify extern:cublaslt_bf16_tn and cublas_bf16_tn_f32 ABI in kern"
      },
      {
        "t": 1748,
        "d": 1,
        "lane": "edit",
        "cmd": "write scripts/gen.py"
      },
      {
        "t": 1896,
        "d": 1,
        "lane": "run",
        "cmd": "Generate manifest v7 and run kern verify + check.py"
      },
      {
        "t": 1904,
        "d": 1,
        "lane": "edit",
        "cmd": "edit scripts/gen.py"
      },
      {
        "t": 1904,
        "d": 2,
        "lane": "run",
        "cmd": "Regenerate manifest v7 and verify with kern verify + check.py"
      },
      {
        "t": 1917,
        "d": 40,
        "lane": "run",
        "cmd": "kern run serve --prompt \"The capital of France is\" --steps 32 --rows 1"
      },
      {
        "t": 1957,
        "d": 26,
        "lane": "run",
        "cmd": "kern run serve --prompt \"The capital of France is\" --steps 32 --rows 2"
      },
      {
        "t": 1983,
        "d": 1,
        "lane": "run",
        "cmd": "kern run --help"
      },
      {
        "t": 2063,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/invariants/test_invariants.py"
      },
      {
        "t": 2063,
        "d": 1,
        "lane": "read",
        "cmd": "read tests/e2e/run_eval.py"
      },
      {
        "t": 2063,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/serve.toml"
      },
      {
        "t": 2063,
        "d": 1,
        "lane": "read",
        "cmd": "read README.md"
      },
      {
        "t": 2063,
        "d": 1,
        "lane": "run",
        "cmd": "Check kern CLI help flags"
      },
      {
        "t": 2071,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect kern-serve flags and probe-dir format"
      },
      {
        "t": 2071,
        "d": 1,
        "lane": "read",
        "cmd": "read workloads/guard.toml"
      },
      {
        "t": 2093,
        "d": 2,
        "lane": "run",
        "cmd": "Inspect probe binary format and local parquet datasets"
      },
      {
        "t": 2109,
        "d": 1,
        "lane": "run",
        "cmd": "Start kern-serve daemon for probe"
      },
      {
        "t": 2145,
        "d": 1,
        "lane": "run",
        "cmd": "Probe kern-serve chat template and bs=16 throughput"
      },
      {
        "t": 2180,
        "d": 8,
        "lane": "run",
        "cmd": "Test bs=1 vs bs=8 batching invariance on live kern-serve"
      },
      {
        "t": 2204,
        "d": 1,
        "lane": "read",
        "cmd": "read kern.toml"
      },
      {
        "t": 2226,
        "d": 1,
        "lane": "edit",
        "cmd": "write tests/invariants/test_invariants.py"
      },
      {
        "t": 2282,
        "d": 247,
        "lane": "run",
        "cmd": "pytest -v -s tests/invariants/test_invariants.py"
      },
      {
        "t": 2297,
        "d": 2,
        "lane": "run",
        "cmd": "Inspect lm_eval local-chat-completions API options"
      },
      {
        "t": 2297,
        "d": 1,
        "lane": "read",
        "cmd": "read datasets/gsm8k/eval.yaml"
      },
      {
        "t": 2297,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Ling-3.0-flash-fp4/chat_template.jinja"
      },
      {
        "t": 2307,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect lm_eval postprocess_generated_text and gsm8k task YAMLs"
      },
      {
        "t": 2321,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Ling-3.0-flash-fp4/README.md"
      },
      {
        "t": 2321,
        "d": 2,
        "lane": "run",
        "cmd": "Verify offline HuggingFace datasets parquet loading"
      },
      {
        "t": 2340,
        "d": 44,
        "lane": "run",
        "cmd": "Verify lm_eval custom local parquet task YAML loading"
      },
      {
        "t": 2384,
        "d": 2,
        "lane": "run",
        "cmd": "Check lm_eval TaskManager loading of local YAML task"
      },
      {
        "t": 2396,
        "d": 2,
        "lane": "run",
        "cmd": "Verify raw-string local parquet YAML loads in lm_eval"
      },
      {
        "t": 2407,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect LocalChatCompletion.apply_chat_template behavior"
      },
      {
        "t": 2420,
        "d": 1,
        "lane": "run",
        "cmd": "Inspect TemplateAPI timeout and parse_generations"
      },
      {
        "t": 2534,
        "d": 39,
        "lane": "run",
        "cmd": "Reproduce chunk=64 and prompt-ids failures to see stderr"
      },
      {
        "t": 2583,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/invariants/test_invariants.py"
      },
      {
        "t": 2583,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/invariants/test_invariants.py"
      },
      {
        "t": 2583,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/invariants/test_invariants.py"
      },
      {
        "t": 2583,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/invariants/test_invariants.py"
      },
      {
        "t": 2583,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/invariants/test_invariants.py"
      },
      {
        "t": 2604,
        "d": 115,
        "lane": "run",
        "cmd": "pytest -v -s tests/invariants/test_invariants.py -k \"chunk_size or prefill_vs_decod…"
      },
      {
        "t": 2619,
        "d": 1,
        "lane": "edit",
        "cmd": "write tests/e2e/run_eval.py"
      },
      {
        "t": 2663,
        "d": 2,
        "lane": "run",
        "cmd": "Verify generated GSM8K local YAML parses cleanly in lm_eval"
      },
      {
        "t": 2719,
        "d": 1,
        "lane": "read",
        "cmd": "read source/fp8_gemm.py"
      },
      {
        "t": 2734,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/invariants/test_invariants.py"
      },
      {
        "t": 2734,
        "d": 303,
        "lane": "run",
        "cmd": "pytest -v tests/invariants/test_invariants.py"
      },
      {
        "t": 3037,
        "d": 1,
        "lane": "run",
        "cmd": "Start kern-serve daemon for GSM8K evaluation"
      },
      {
        "t": 3051,
        "d": 1,
        "lane": "run",
        "cmd": "Run 4-sample GSM8K smoke check with sample logging"
      },
      {
        "t": 3061,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/e2e/run_eval.py"
      },
      {
        "t": 3061,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/e2e/run_eval.py"
      },
      {
        "t": 3061,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/e2e/run_eval.py"
      },
      {
        "t": 3073,
        "d": 136,
        "lane": "run",
        "cmd": "Run 4-sample GSM8K smoke evaluation"
      },
      {
        "t": 3220,
        "d": 10,
        "lane": "run",
        "cmd": "Compare thinking length of 5-shot multiturn vs 0-shot on GSM8K doc 0"
      },
      {
        "t": 3246,
        "d": 2,
        "lane": "run",
        "cmd": "Inspect lm_eval smoke sample prompts and lengths"
      },
      {
        "t": 3254,
        "d": 64,
        "lane": "run",
        "cmd": "Inspect raw completion for lm_eval GSM8K doc 0 payload"
      },
      {
        "t": 3318,
        "d": 38,
        "lane": "run",
        "cmd": "Benchmark 0-shot thinking GSM8K speed and format on 8 samples"
      },
      {
        "t": 3356,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/e2e/run_eval.py"
      },
      {
        "t": 3356,
        "d": 1,
        "lane": "edit",
        "cmd": "edit tests/e2e/run_eval.py"
      },
      {
        "t": 3391,
        "d": 709,
        "lane": "run",
        "cmd": "Run GSM8K --limit 200 acceptance evaluation"
      },
      {
        "t": 4100,
        "d": 2,
        "lane": "run",
        "cmd": "Inspect the 12 misses from GSM8K limit=200 run"
      },
      {
        "t": 4113,
        "d": 3951,
        "lane": "run",
        "cmd": "Run full 1319-question GSM8K acceptance evaluation"
      },
      {
        "t": 4139,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/check.py"
      },
      {
        "t": 4139,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels.toml"
      },
      {
        "t": 4139,
        "d": 1,
        "lane": "read",
        "cmd": "read upstreams.json"
      },
      {
        "t": 4139,
        "d": 2,
        "lane": "profile",
        "cmd": "Check git status and kern bench CLI options"
      },
      {
        "t": 4161,
        "d": 1,
        "lane": "edit",
        "cmd": "edit workloads/serve.toml"
      },
      {
        "t": 4161,
        "d": 1,
        "lane": "edit",
        "cmd": "edit workloads/guard.toml"
      },
      {
        "t": 4172,
        "d": 1,
        "lane": "read",
        "cmd": "read scripts/build.py"
      },
      {
        "t": 8064,
        "d": 3,
        "lane": "run",
        "cmd": "Check full 1319 GSM8K exact vs numeric equivalence"
      },
      {
        "t": 8079,
        "d": 1,
        "lane": "read",
        "cmd": "read models/Ling-3.0-flash-fp4/generation_config.json"
      },
      {
        "t": 8096,
        "d": 2,
        "lane": "run",
        "cmd": "Inspect all 17 rows of smoke.parquet"
      },
      {
        "t": 8106,
        "d": 126,
        "lane": "run",
        "cmd": "Record e2e-logits baseline on smoke.parquet"
      },
      {
        "t": 8232,
        "d": 2,
        "lane": "run",
        "cmd": "Measure approximate token lengths of smoke.parquet prompts"
      },
      {
        "t": 8245,
        "d": 1428,
        "lane": "run",
        "cmd": "Record e2e-logits baseline on smoke.parquet with max-new=8192"
      },
      {
        "t": 9673,
        "d": 3,
        "lane": "run",
        "cmd": "Pin cubin SHA-256 hashes and run check.py"
      },
      {
        "t": 9684,
        "d": 324,
        "lane": "profile",
        "cmd": "kern bench serve --workload workloads/serve.toml --out results/bench-serve-sm121a.j…"
      },
      {
        "t": 9702,
        "d": 1,
        "lane": "read",
        "cmd": "read kernels.toml"
      },
      {
        "t": 10008,
        "d": 1,
        "lane": "run",
        "cmd": "Check sizes of results files and smoke baseline"
      },
      {
        "t": 10008,
        "d": 1,
        "lane": "edit",
        "cmd": "write README.md"
      },
      {
        "t": 10034,
        "d": 1,
        "lane": "run",
        "cmd": "Move raw 6.5MB bench dump to artifacts and inspect schema"
      },
      {
        "t": 10042,
        "d": 2,
        "lane": "run",
        "cmd": "Extract compact bench-serve-sm121a.json summary into results/"
      },
      {
        "t": 10053,
        "d": 1,
        "lane": "run",
        "cmd": "Format compact bench-serve-sm121a.json summary"
      },
      {
        "t": 10062,
        "d": 5,
        "lane": "run",
        "cmd": "Final verification of build, check.py, unit tests, and git status"
      },
      {
        "t": 10073,
        "d": 1,
        "lane": "run",
        "cmd": "Create Conventional Commits and verify clean git state"
      }
    ],
    "gatesTable": [
      {
        "gate": "Static & SHA-256 Pin",
        "command": "scripts/build.py --arch sm_121a --verify-sha && kern verify",
        "result": "9 cubin SHA-256s verified · manifest static bounds PASS (891 weights bound)"
      },
      {
        "gate": "Level 0 Unit & Sanitizer",
        "command": "pytest tests/unit/test_ops.py + compute-sanitizer --tool memcheck",
        "result": "13/13 PASS · 0 memcheck errors (all 256 E2M1 byte encodings exact)"
      },
      {
        "gate": "Level 1 Invariants",
        "command": "pytest -v tests/invariants/test_invariants.py",
        "result": "5/5 PASS (MTP r=2==r=1, chunk 16/64/512, eager==Graph, bs=1==bs=8)"
      },
      {
        "gate": "Level 2 GSM8K (200 / 1,319)",
        "command": "tests/e2e/run_eval.py (0-shot thinking, c=16, MTP round)",
        "result": "200-item: 94.00% · Full 1,319: 94.31% strict (96.74% numeric, 90–98% MTP accept)"
      },
      {
        "gate": "Anti-Drift Anchor & Bench",
        "command": "kern test e2e-logits record + kern bench serve (20 scenarios)",
        "result": "17 prompts / 46,449 positions (mean KL 5.03e-12) · decode r1 26.57 ms, MTP r2 39.75 ms"
      }
    ],
    "kernelsTable": [
      {
        "module": "kda_ops.cu",
        "target": "NVCC sm_121a",
        "loc": "540 LoC",
        "notes": "FP32 recurrent state, W=4 SiLU conv1d, safe gate (-5*sigmoid), MTP verify & commit"
      },
      {
        "module": "mla_ops.cu",
        "target": "NVCC sm_121a",
        "loc": "562 LoC",
        "notes": "Absorbed Gated MLA, interleaved RoPE (theta=6e6), FP8 E4M3 paged KV, split-KV decode"
      },
      {
        "module": "moe_mxfp4.cu",
        "target": "NVCC sm_121a",
        "loc": "438 LoC",
        "notes": "8-group top-4->top-8 sigmoid routing, native __nv_cvt_fp4x2_to_halfraw2 + clamped SwiGLU"
      },
      {
        "module": "fp8_gemv.cu / fp8_gemm.py",
        "target": "NVCC + Triton AOT",
        "loc": "172 LoC",
        "notes": "M<=32 W8A16 GEMV + M>=33 W8A8 block-128 GEMM with F8_E8M0 bitcast scale"
      },
      {
        "module": "spec_mtp.cu / sampling.cu / ops_basic.cu",
        "target": "NVCC sm_121a",
        "loc": "986 LoC",
        "notes": "k=1 MTP splice/verify/commit, 157,184-vocab SplitMix64 sampler, dual-stream norms"
      }
    ]
  },
  {
    "id": "qwen38-dflash2-gb300",
    "slug": "qwen38-dflash2-bringup",
    "hasOwnPage": true,
    "shortLabel": "Qwen3.8-27B + DFlash2 · GB300",
    "title": "Unattended Hybrid Model & Speculative Draft Bring-Up",
    "repoLabel": "kern-qwen38",
    "runtime": "kern v0.4 · Standalone",
    "targetModel": "Qwen3.8-27B + DFlash2 Draft",
    "modelSpec": "64L hybrid GDN linear-attention + GQA + 6-program DFlash2 speculative draft (8-page GDN checkpoints)",
    "agentHarness": "1 coding agent (stage-level trace)",
    "hardwareShort": "1× NVIDIA GB300 · SM103",
    "date": "2026-08-31",
    "startUtc": "2026-08-31T12:02:00Z",
    "endUtc": "2026-08-31T14:27:00Z",
    "durationSec": 8700,
    "durationLabel": "2h 18m",
    "activeSplitLabel": "2h 18m to verified speculative engine · 7m docs (pre-token telemetry)",
    "headlineVerdict": "2h 18m",
    "headlineUnit": "+49 runtime LoC · 178 tok/s DFlash2",
    "summary": "64-layer hybrid GDN linear-attention + GQA target model and its 6-program DFlash2 speculative draft brought up from two vLLM captures by one agent, surviving two node evictions.",
    "sparkline": [
      0.0,
      0.0,
      0.0,
      0.0,
      0.0,
      0.0,
      0.25,
      0.25,
      0.25,
      0.25,
      0.25,
      0.5,
      0.5,
      0.5,
      0.5,
      0.75,
      0.75,
      0.75,
      0.75,
      0.75,
      1.0
    ],
    "telemetry": {
      "turns": 0,
      "rawToolCalls": 0,
      "loggedActions": 10,
      "laneCounts": {
        "read": 0,
        "edit": 4,
        "run": 3,
        "profile": 3
      },
      "uncachedInputM": 0,
      "cacheReadM": 0,
      "outputK": 0,
      "cacheHitPct": 0,
      "modulesSummary": "25 pinned + 6 glue cubins · +49 runtime LoC"
    },
    "efficiency": {
      "totalSec": 8700,
      "hasTokenTelemetry": false,
      "categories": [
        {
          "label": "Kernel ABIs, Generator & DFlash2 Code",
          "seconds": 3720,
          "pct": 42.8,
          "color": "var(--data-navy)"
        },
        {
          "label": "Capture & Forward Bisect",
          "seconds": 2400,
          "pct": 27.6,
          "color": "var(--data-amber)"
        },
        {
          "label": "End-to-End Run & Eviction Recovery",
          "seconds": 1500,
          "pct": 17.2,
          "color": "var(--data-rust)"
        },
        {
          "label": "Verification, Parity & Docs",
          "seconds": 1080,
          "pct": 12.4,
          "color": "var(--data-teal)"
        }
      ],
      "segments": [
        {
          "label": "Kernel ABIs & 6 Glue Kernels (12:12–12:40Z)",
          "category": "coding",
          "seconds": 1680,
          "pct": 19.3,
          "tools": 0,
          "turns": 0,
          "uncachedK": 0,
          "outputK": 0,
          "note": "Typed launch signatures + 360 LoC custom glue kernels"
        },
        {
          "label": "First End-to-End Forward + Eviction #1 (12:55–13:20Z)",
          "category": "invariants",
          "seconds": 1500,
          "pct": 17.2,
          "tools": 0,
          "turns": 0,
          "uncachedK": 0,
          "outputK": 0,
          "note": "64L hybrid GDN + GQA first output; GPU node evicted at 13:14Z"
        },
        {
          "label": "Weights & gen_qwen35.py [Overlapped] (12:31–12:54Z)",
          "category": "coding",
          "seconds": 1380,
          "pct": 15.9,
          "tools": 0,
          "turns": 0,
          "uncachedK": 0,
          "outputK": 0,
          "note": "1,417 LoC manifest generator binding 54 GB safetensors",
          "isSubagent": true
        },
        {
          "label": "Forward Bisect + Eviction #2 (13:20–13:37Z)",
          "category": "profile",
          "seconds": 1020,
          "pct": 11.7,
          "tools": 0,
          "turns": 0,
          "uncachedK": 0,
          "outputK": 0,
          "note": "Isolated 1-ULP cuBLAS GEMM tie; GPU node evicted at 13:26Z"
        },
        {
          "label": "DFlash2 6-Program Manifest Emit (14:00–14:16Z)",
          "category": "coding",
          "seconds": 960,
          "pct": 11.0,
          "tools": 0,
          "turns": 0,
          "uncachedK": 0,
          "outputK": 0,
          "note": "40 ops + 8-page GDN checkpoint ring; first spec tokens 14:16Z"
        },
        {
          "label": "DFlash2 Draft Capture (13:45–14:00Z)",
          "category": "profile",
          "seconds": 900,
          "pct": 10.3,
          "tools": 0,
          "turns": 0,
          "uncachedK": 0,
          "outputK": 0,
          "note": "173 cubins captured from vLLM 0.28 speculative reference"
        },
        {
          "label": "Target vLLM Reference Capture (12:02–12:10Z)",
          "category": "profile",
          "seconds": 480,
          "pct": 5.5,
          "tools": 0,
          "turns": 0,
          "uncachedK": 0,
          "outputK": 0,
          "note": "200 cubins captured from vLLM 0.28 target run"
        },
        {
          "label": "Target Near-Tie Verification & Commit (13:38–13:45Z)",
          "category": "evals",
          "seconds": 420,
          "pct": 4.8,
          "tools": 0,
          "turns": 0,
          "uncachedK": 0,
          "outputK": 0,
          "note": "1,000-step margin check after 13:37Z human rule update"
        },
        {
          "label": "Docs & SHA-256 Pin Commit (14:20–14:27Z)",
          "category": "bench",
          "seconds": 420,
          "pct": 4.8,
          "tools": 0,
          "turns": 0,
          "uncachedK": 0,
          "outputK": 0,
          "note": "Reproducible bring-up log & cubin pin archive"
        },
        {
          "label": "Speculative Speed Parity Check (14:16–14:20Z)",
          "category": "evals",
          "seconds": 240,
          "pct": 2.8,
          "tools": 0,
          "turns": 0,
          "uncachedK": 0,
          "outputK": 0,
          "note": "178 vs 176 tok/s, 2.61 vs 2.46 accepted tokens/round"
        }
      ],
      "nonCachedM": 0,
      "compactions": 0
    },
    "narrative": [],
    "caveats": [],
    "phases": [
      {
        "startSec": 0,
        "endSec": 6180,
        "title": "Stage 1 · Target Model (64L Hybrid GDN + GQA)"
      },
      {
        "startSec": 6180,
        "endSec": 8280,
        "title": "Stage 2 · DFlash2 Speculative Draft"
      },
      {
        "startSec": 8280,
        "endSec": 8700,
        "title": "Stage 3 · Documentation & SHA-256 Pins"
      }
    ],
    "milestones": [
      {
        "idx": 1,
        "tSec": 2280,
        "timeLabel": "00:38",
        "gate": "Capture & Kernel ABIs",
        "metric": "25 pinned + 6 glue",
        "detail": "Captured 200 cubins from vLLM 0.28 reference, extracted typed ABIs, and authored 6 glue kernels (<150 LoC each)."
      },
      {
        "idx": 2,
        "tSec": 4680,
        "timeLabel": "01:18",
        "gate": "First End-to-End Pass",
        "metric": "64L GDN + GQA · 1 eviction",
        "detail": "Emitted gen_qwen35.py (1,417 LoC) binding 54 GB tensors into qwen3.8-27b.json; survived GPU eviction #1 at 13:14Z."
      },
      {
        "idx": 3,
        "tSec": 6180,
        "timeLabel": "01:43",
        "gate": "Bisect & Near-Tie Gate",
        "metric": "margin <= 0.125 (1,000 steps)",
        "detail": "Isolated 1-ULP cuBLAS GEMM tie (M=43, N=96) across eviction #2; sole human intervention relaxed bit-exact to near-tie at 13:37Z."
      },
      {
        "idx": 4,
        "tSec": 8280,
        "timeLabel": "02:18",
        "gate": "DFlash2 Spec Parity",
        "metric": "178 tok/s · AL 2.61",
        "detail": "Emitted 6-program DFlash2 manifest (40 ops, 8-page GDN checkpoints); matched vLLM 0.28 (178 vs 176 tok/s, 2.61 vs 2.46 AL)."
      }
    ],
    "events": [
      {
        "t": 0,
        "d": 480,
        "lane": "profile",
        "cmd": "Capture Qwen3.8-27B execution & 200 cubins from vLLM 0.28"
      },
      {
        "t": 600,
        "d": 1680,
        "lane": "edit",
        "cmd": "Extract kernel ABIs & author 6 handwritten glue kernels (<150 LoC each)"
      },
      {
        "t": 1740,
        "d": 1380,
        "lane": "edit",
        "cmd": "Write gen_qwen35.py (1,417 LoC) binding 54 GB safetensors checkpoint"
      },
      {
        "t": 3180,
        "d": 1500,
        "lane": "run",
        "cmd": "Run first end-to-end 64L forward pass on GB300 (survived eviction #1)"
      },
      {
        "t": 4680,
        "d": 1020,
        "lane": "profile",
        "cmd": "Auto-bisect forward pass to 1-ULP cuBLAS GEMM (M=43, N=96) across eviction #2"
      },
      {
        "t": 5760,
        "d": 420,
        "lane": "run",
        "cmd": "Verify 5 prompts × 200 steps near-tie gate (all 11 diffs <= 0.125 margin)"
      },
      {
        "t": 6180,
        "d": 900,
        "lane": "profile",
        "cmd": "Capture DFlash2 speculative draft (173 cubins) & map 8-page GDN checkpoints"
      },
      {
        "t": 7080,
        "d": 960,
        "lane": "edit",
        "cmd": "Emit qwen3.8-27b-dflash2.json (6 programs, 40 ops, +49 runtime LoC)"
      },
      {
        "t": 8040,
        "d": 240,
        "lane": "run",
        "cmd": "Verify DFlash2 batch-1 parity: 178 vs 176 tok/s (AL 2.61 vs 2.46)"
      },
      {
        "t": 8280,
        "d": 420,
        "lane": "edit",
        "cmd": "Commit reproducible bring-up log & SHA-256 kernel pins"
      }
    ],
    "gatesTable": [],
    "kernelsTable": []
  }
];
