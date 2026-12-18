import { useState } from "react";

type TabId = "roofline" | "sol";
type SolModel = "qwen4" | "ling3";

interface QwenSolRow {
  op: string;
  basePct: number;
  finalPct: number;
  note: string;
  tier: "closed" | "sparse";
}

interface LingSolRow {
  op: string;
  finalPct: number;
  note: string;
  tier: "closed" | "block" | "capped";
}

const QWEN4_SOL_ROWS: QwenSolRow[] = [
  {
    op: "gemm_bf16 / bf16_f32",
    basePct: 98.7,
    finalPct: 108.4,
    note: "BF16 floor",
    tier: "closed",
  },
  {
    op: "hc_* fused GEMMs",
    basePct: 63.0,
    finalPct: 102.0,
    note: "HBM floor",
    tier: "closed",
  },
  {
    op: "qsa_indexer_topk512_round",
    basePct: 6.7,
    finalPct: 101.0,
    note: "DRAM floor",
    tier: "closed",
  },
  {
    op: "gdn_verify / state_commit",
    basePct: 70.0,
    finalPct: 100.6,
    note: "231 GB/s",
    tier: "closed",
  },
  {
    op: "qsa_indexer_score (1M)",
    basePct: 25.0,
    finalPct: 97.7,
    note: "224 GB/s",
    tier: "closed",
  },
  {
    op: "qsa_sparse_attn_round",
    basePct: 45.6,
    finalPct: 97.3,
    note: "DRAM floor",
    tier: "closed",
  },
  {
    op: "moe_nvfp4_w13 / w2",
    basePct: 78.0,
    finalPct: 97.0,
    note: "88–106% HBM",
    tier: "closed",
  },
  {
    op: "qsa_indexer_select_prefill",
    basePct: 1.9,
    finalPct: 43.7,
    note: "74.7% @ 1M",
    tier: "sparse",
  },
  {
    op: "qsa_sparse_attn_prefill",
    basePct: 5.2,
    finalPct: 19.9,
    note: "14.6 GB/s",
    tier: "sparse",
  },
];

const LING3_SOL_ROWS: LingSolRow[] = [
  {
    op: "fp8_mm (decode / round)",
    finalPct: 108.0,
    note: "249 GB/s L2",
    tier: "closed",
  },
  {
    op: "kda_decode / verify (g8)",
    finalPct: 106.0,
    note: "228 GB/s",
    tier: "closed",
  },
  {
    op: "lm_head INT8 & draft INT4",
    finalPct: 100.4,
    note: "231 GB/s",
    tier: "closed",
  },
  {
    op: "moe_mxfp4 (c4096 prefill)",
    finalPct: 100.0,
    note: "225–242 GB/s",
    tier: "closed",
  },
  {
    op: "moe_mxfp4 (decode r1)",
    finalPct: 95.6,
    note: "92–99% DRAM",
    tier: "closed",
  },
  {
    op: "mla_prefill_unabs (32K)",
    finalPct: 87.0,
    note: "115 TOPS",
    tier: "closed",
  },
  {
    op: "fp8_mm (c4096 block-128)",
    finalPct: 83.2,
    note: "161–164 TF",
    tier: "block",
  },
  {
    op: "mla_attn_split_r4 (64K)",
    finalPct: 76.6,
    note: "paged KV",
    tier: "capped",
  },
  {
    op: "kda_wy_prefill (c4096)",
    finalPct: 71.0,
    note: "32/48 SMs",
    tier: "capped",
  },
];

export default function RooflineSheet() {
  const [tab, setTab] = useState<TabId>("roofline");
  const [solModel, setSolModel] = useState<SolModel>("qwen4");

  // Log-log SVG mapping: AI in [1, 6000], Throughput in [0.2, 450]
  const W = 620;
  const H = 300;
  const padL = 50;
  const padR = 20;
  const padT = 22;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const logXMin = Math.log10(1);
  const logXMax = Math.log10(6000);
  const logYMin = Math.log10(0.2);
  const logYMax = Math.log10(450);

  const sx = (ai: number) => padL + ((Math.log10(ai) - logXMin) / (logXMax - logXMin)) * plotW;
  const sy = (tf: number) => padT + (1 - (Math.log10(tf) - logYMin) / (logYMax - logYMin)) * plotH;

  const bwTB = 0.22998; // 229.98 GB/s calibrated cold read
  const bf16Peak = 92.1;
  const fp8Peak = 195.42;
  const ridgeBF16 = bf16Peak / bwTB; // ~400.5 FLOP/B
  const ridgeFP8 = fp8Peak / bwTB; // ~849.7 FLOP/B

  const qwenTierColor = (tier: QwenSolRow["tier"]) =>
    tier === "closed" ? "var(--data-green)" : "var(--data-amber)";

  const lingTierColor = (tier: LingSolRow["tier"]) => {
    if (tier === "closed") return "var(--data-green)";
    if (tier === "block") return "var(--data-navy)";
    return "var(--data-amber)";
  };

  const xPct = (v: number) => Math.max(0, Math.min(100, (v / 118) * 100));
  const x85 = xPct(85);
  const x100 = xPct(100);

  return (
    <figure
      className="data-sheet"
      style={{
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        margin: "28px 0",
        padding: "clamp(14px, 2.6vw, 22px)",
        fontFamily: "var(--font-sans)",
      }}
    >
      {/* Header + Tab Switcher */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "10px 14px",
          paddingBottom: "12px",
          borderBottom: "1px solid var(--rule)",
          marginBottom: "16px",
        }}
      >
        <div style={{ minWidth: 0, flex: "1 1 250px" }}>
          <div
            className="mono"
            style={{ fontSize: "11px", color: "var(--ink-3)", letterSpacing: "0.02em" }}
          >
            Figure 1 · NVIDIA DGX Spark GB10 (sm_121a) Hardware Roofline
          </div>
          <div
            style={{
              fontSize: "15px",
              fontWeight: 650,
              color: "var(--ink)",
              marginTop: "3px",
              lineHeight: 1.3,
            }}
          >
            {tab === "roofline"
              ? "Both Models Pin Against the Calibrated 230 GB/s DRAM Ceiling"
              : solModel === "qwen4"
                ? "Qwen4-35B Operator %SOL Convergence (Step-0B → Stage 2)"
                : "Ling-3.0-Flash Operator % Practical SOL Across Regimes"}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="GB10 roofline figure views"
          style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}
        >
          {(
            [
              ["roofline", "System Roofline"],
              ["sol", "Operator %SOL"],
            ] as const
          ).map(([id, label]) => {
            const active = tab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(id)}
                style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: "12px",
                  fontWeight: active ? 600 : 500,
                  padding: "4px 10px",
                  borderRadius: "4px",
                  border: active ? "1px solid var(--ink)" : "1px solid var(--rule-strong)",
                  background: active ? "var(--ink)" : "var(--paper)",
                  color: active ? "var(--paper)" : "var(--ink-2)",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === "roofline" ? (
        <div>
          <div
            style={{
              background: "var(--paper)",
              border: "1px solid var(--rule)",
              borderRadius: "4px",
              padding: "10px 8px 4px",
            }}
          >
            <svg
              viewBox={`0 0 ${W} ${H}`}
              style={{ width: "100%", height: "auto", display: "block" }}
              role="img"
              aria-label="Log-log NVIDIA GB10 roofline plot showing decode, speculative rounds, and 4K routed MoE prefill pinned to the 230 GB/s DRAM slope, KDA prefill capped at 32 of 48 SMs, and dense FP8 and MLA prefill on the compute plateau"
            >
              {/* Horizontal log grid lines */}
              {[1, 10, 100].map(v => {
                const y = sy(v);
                return (
                  <g key={`y-${v}`}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={W - padR}
                      y2={y}
                      stroke="var(--rule)"
                      strokeWidth="0.75"
                      strokeDasharray="2 3"
                    />
                    <text
                      x={padL - 7}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize="9.5"
                      fontFamily="var(--font-mono)"
                      fill="var(--ink-3)"
                    >
                      {v}
                    </text>
                  </g>
                );
              })}

              {/* Vertical log grid lines */}
              {[1, 10, 100, 1000].map(v => {
                const x = sx(v);
                return (
                  <g key={`x-${v}`}>
                    <line
                      x1={x}
                      y1={padT}
                      x2={x}
                      y2={padT + plotH}
                      stroke="var(--rule)"
                      strokeWidth="0.75"
                      strokeDasharray="2 3"
                    />
                    <text
                      x={x}
                      y={padT + plotH + 14}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontFamily="var(--font-mono)"
                      fill="var(--ink-3)"
                    >
                      10^{Math.round(Math.log10(v))}
                    </text>
                  </g>
                );
              })}

              {/* Axes border */}
              <line
                x1={padL}
                y1={padT}
                x2={padL}
                y2={padT + plotH}
                stroke="var(--rule-strong)"
                strokeWidth="1"
              />
              <line
                x1={padL}
                y1={padT + plotH}
                x2={W - padR}
                y2={padT + plotH}
                stroke="var(--rule-strong)"
                strokeWidth="1"
              />

              {/* BF16 & FP8 ridge vertical dotted lines */}
              <line
                x1={sx(ridgeBF16)}
                y1={sy(bf16Peak)}
                x2={sx(ridgeBF16)}
                y2={padT + plotH}
                stroke="var(--ink-4)"
                strokeWidth="0.9"
                strokeDasharray="2 3"
              />
              <text
                x={sx(ridgeBF16) - 4}
                y={padT + plotH - 6}
                textAnchor="end"
                fontSize="8.5"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
              >
                400
              </text>

              <line
                x1={sx(ridgeFP8)}
                y1={sy(fp8Peak)}
                x2={sx(ridgeFP8)}
                y2={padT + plotH}
                stroke="var(--ink-4)"
                strokeWidth="0.9"
                strokeDasharray="2 3"
              />
              <text
                x={sx(ridgeFP8) + 4}
                y={padT + plotH - 6}
                fontSize="8.5"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
              >
                850 F/B
              </text>

              {/* BF16 compute ceiling (dashed horizontal from 400 F/B ridge) */}
              <line
                x1={sx(ridgeBF16)}
                y1={sy(bf16Peak)}
                x2={sx(6000)}
                y2={sy(bf16Peak)}
                stroke="var(--ink-3)"
                strokeWidth="1.35"
                strokeDasharray="5 4"
              />
              <text
                x={sx(6000) - 2}
                y={sy(bf16Peak) + 12}
                textAnchor="end"
                fontSize="8.8"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
              >
                92.1 TF (BF16)
              </text>

              {/* Main calibrated GB10 roofline (230 GB/s slope -> 195.4 TF FP8 roof) */}
              <polyline
                fill="none"
                stroke="var(--ink)"
                strokeWidth="2.4"
                points={`${sx(1).toFixed(1)},${sy(bwTB).toFixed(1)} ${sx(ridgeFP8).toFixed(1)},${sy(fp8Peak).toFixed(1)} ${sx(6000).toFixed(1)},${sy(fp8Peak).toFixed(1)}`}
              />
              <text
                x={sx(6000) - 2}
                y={sy(fp8Peak) - 7}
                textAnchor="end"
                fontSize="9.3"
                fontWeight="600"
                fontFamily="var(--font-mono)"
                fill="var(--ink)"
                paintOrder="stroke"
                stroke="var(--paper)"
                strokeWidth="3.5"
                strokeLinejoin="round"
              >
                195.4 TF (FP8)
              </text>

              {/* Slope annotation parallel to 230 GB/s line */}
              <text
                x={142}
                y={192}
                transform="rotate(-26.5, 142, 192)"
                fontSize="9"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
                paintOrder="stroke"
                stroke="var(--paper)"
                strokeWidth="3.5"
                strokeLinejoin="round"
              >
                230.0 GB/s LPDDR5X roof
              </text>

              {/* 1. Decode & Speculative Round (Both models): AI=4.2, TF=0.96 */}
              <rect
                x={sx(4.2) - 4.8}
                y={sy(0.96) - 4.8}
                width="9.6"
                height="9.6"
                transform={`rotate(45 ${sx(4.2)} ${sy(0.96)})`}
                fill="var(--data-green)"
              />
              <line
                x1={sx(4.2) + 6}
                y1={sy(0.96) + 2}
                x2={sx(14)}
                y2={sy(0.68)}
                stroke="var(--data-green)"
                strokeWidth="0.95"
              />
              <text
                x={sx(15)}
                y={sy(0.68) + 3}
                fontSize="9.5"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                fill="var(--data-green)"
                paintOrder="stroke"
                stroke="var(--paper)"
                strokeWidth="3.5"
                strokeLinejoin="round"
              >
                Decode &amp; Spec (Both) · 92–108% SOL
              </text>

              {/* 2. MoE Prefill c4096 (Both models): Ling-3.0 AI=185 TF=42.5, Qwen4 AI=320 TF=70 */}
              <circle cx={sx(185)} cy={sy(42.5)} r="4.5" fill="var(--data-navy)" />
              <rect
                x={sx(320) - 4.4}
                y={sy(70.0) - 4.4}
                width="8.8"
                height="8.8"
                transform={`rotate(45 ${sx(320)} ${sy(70.0)})`}
                fill="var(--data-navy)"
              />
              <line
                x1={sx(185) - 4}
                y1={sy(42.5) - 3}
                x2={292}
                y2={66}
                stroke="var(--data-navy)"
                strokeWidth="0.9"
              />
              <line
                x1={sx(320) - 5}
                y1={sy(70.0) - 2}
                x2={292}
                y2={66}
                stroke="var(--data-navy)"
                strokeWidth="0.9"
              />
              <text
                x={288}
                y={65}
                textAnchor="end"
                fontSize="9.3"
                fontWeight="650"
                fontFamily="var(--font-mono)"
                fill="var(--data-navy)"
                paintOrder="stroke"
                stroke="var(--paper)"
                strokeWidth="3.5"
                strokeLinejoin="round"
              >
                MoE Prefill 4K (Both) · ~97% DRAM
              </text>
              <text
                x={288}
                y={77}
                textAnchor="end"
                fontSize="8.3"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
                paintOrder="stroke"
                stroke="var(--paper)"
                strokeWidth="3.5"
                strokeLinejoin="round"
              >
                (AI 171–330 &lt; 400 ridge → W4A16 stays BW-bound)
              </text>

              {/* 3. KDA WY Prefill (Ling-3.0 c4096): AI=125, TF=19.5 — centered strictly left of 400 ridge */}
              <polygon
                points={`${sx(125)},${sy(19.5) - 5} ${sx(125) - 5},${sy(19.5) + 4} ${sx(125) + 5},${sy(19.5) + 4}`}
                fill="var(--data-amber)"
              />
              <line
                x1={sx(125)}
                y1={sy(19.5) + 5}
                x2={sx(125)}
                y2={146}
                stroke="var(--data-amber)"
                strokeWidth="0.9"
              />
              <text
                x={sx(125)}
                y={157}
                textAnchor="middle"
                fontSize="9.2"
                fontWeight="650"
                fontFamily="var(--font-mono)"
                fill="var(--data-amber)"
                paintOrder="stroke"
                stroke="var(--paper)"
                strokeWidth="3.5"
                strokeLinejoin="round"
              >
                KDA 4K · 19.5 TF
              </text>
              <text
                x={sx(125)}
                y={169}
                textAnchor="middle"
                fontSize="8.3"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
                paintOrder="stroke"
                stroke="var(--paper)"
                strokeWidth="3.5"
                strokeLinejoin="round"
              >
                (32/48 SMs cap)
              </text>

              {/* 4. FP8 Dense Prefill c4096 (Ling-3.0): AI=1859, TF=162.5 */}
              <circle cx={sx(1859)} cy={sy(162.5)} r="4.5" fill="var(--data-teal)" />
              <line
                x1={sx(1859) - 4}
                y1={sy(162.5) - 3}
                x2={456}
                y2={31}
                stroke="var(--data-teal)"
                strokeWidth="0.9"
              />
              <text
                x={452}
                y={34}
                textAnchor="end"
                fontSize="9.2"
                fontWeight="650"
                fontFamily="var(--font-mono)"
                fill="var(--data-teal)"
                paintOrder="stroke"
                stroke="var(--paper)"
                strokeWidth="3.5"
                strokeLinejoin="round"
              >
                FP8 Dense 4K · 163 TF (block-128)
              </text>

              {/* 5. MLA Prefill 32K (Ling-3.0 mixed INT8+BF16): AI=3800, TF=115.2 — strictly right of 850 ridge */}
              <rect
                x={sx(3800) - 4.2}
                y={sy(115.2) - 4.2}
                width="8.4"
                height="8.4"
                fill="var(--data-teal)"
              />
              <line
                x1={sx(3800)}
                y1={sy(115.2) + 5}
                x2={sx(3800)}
                y2={106}
                stroke="var(--data-teal)"
                strokeWidth="0.9"
              />
              <text
                x={596}
                y={117}
                textAnchor="end"
                fontSize="9.2"
                fontWeight="650"
                fontFamily="var(--font-mono)"
                fill="var(--data-teal)"
                paintOrder="stroke"
                stroke="var(--paper)"
                strokeWidth="3.5"
                strokeLinejoin="round"
              >
                MLA 32K · 115 TOPS
              </text>
              <text
                x={596}
                y={129}
                textAnchor="end"
                fontSize="8.3"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
                paintOrder="stroke"
                stroke="var(--paper)"
                strokeWidth="3.5"
                strokeLinejoin="round"
              >
                (~87% INT8+BF16)
              </text>

              {/* Axis captions */}
              <text
                x={padL + plotW / 2}
                y={H - 6}
                textAnchor="middle"
                fontSize="10"
                fontFamily="var(--font-sans)"
                fill="var(--ink-2)"
              >
                Arithmetic Intensity (FLOPs / DRAM Byte)
              </text>
              <text
                x={14}
                y={padT + plotH / 2}
                textAnchor="middle"
                transform={`rotate(-90, 14, ${padT + plotH / 2})`}
                fontSize="10"
                fontFamily="var(--font-sans)"
                fill="var(--ink-2)"
              >
                Throughput (TFLOPS / TOPS)
              </text>
            </svg>
          </div>

          {/* 3 headline hardware callouts */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: "8px",
              marginTop: "12px",
            }}
          >
            {[
              {
                k: "Calibrated GB10 Silicon",
                v: "230 GB/s · 195 TF",
                sub: "84.2% datasheet read · 2,450 MHz TDP · 24 MiB L2",
              },
              {
                k: "Qwen4-35B Stage 2",
                v: "89.3% Saturated",
                sub: "43.5% BF16 GEMM (99–108%) + 45.8% ops (86–106%)",
              },
              {
                k: "Ling-3.0-Flash Top-10 Ops",
                v: "92–108%+ SOL",
                sub: "83.6% of serve.toml at DRAM floor · 82–100% c4096",
              },
            ].map(item => (
              <div
                key={item.k}
                style={{
                  background: "var(--paper)",
                  border: "1px solid var(--rule)",
                  borderRadius: "4px",
                  padding: "8px 10px",
                }}
              >
                <div style={{ fontSize: "11px", color: "var(--ink-3)" }}>{item.k}</div>
                <div
                  className="mono"
                  style={{
                    fontSize: "13.5px",
                    fontWeight: 700,
                    color: "var(--ink)",
                    marginTop: "2px",
                  }}
                >
                  {item.v}
                </div>
                <div
                  className="mono"
                  style={{ fontSize: "10.5px", color: "var(--ink-3)", marginTop: "2px" }}
                >
                  {item.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div>
          {/* Model sub-switcher + Legend */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "8px 14px",
              marginBottom: "12px",
            }}
          >
            <div style={{ display: "flex", gap: "6px" }} role="group" aria-label="Select model">
              {(
                [
                  ["qwen4", "Qwen4-35B (Step-0B → S2)"],
                  ["ling3", "Ling-3.0-Flash (Final SOL)"],
                ] as const
              ).map(([id, label]) => {
                const active = solModel === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSolModel(id)}
                    className="mono"
                    style={{
                      fontSize: "11px",
                      fontWeight: active ? 600 : 500,
                      padding: "3px 9px",
                      borderRadius: "4px",
                      border: `1px solid ${active ? "var(--ink)" : "var(--rule-strong)"}`,
                      background: active ? "var(--ink)" : "var(--paper)",
                      color: active ? "var(--paper)" : "var(--ink-2)",
                      cursor: "pointer",
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px 14px",
                fontSize: "11.5px",
                color: "var(--ink-2)",
              }}
            >
              {solModel === "qwen4" && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                  <span
                    style={{
                      width: "7px",
                      height: "7px",
                      borderRadius: "50%",
                      background: "var(--data-slate)",
                    }}
                  />
                  <span>Bring-up base</span>
                </span>
              )}
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    transform: "rotate(45deg)",
                    background: "var(--data-green)",
                  }}
                />
                <span>CLOSED (&ge; 85% SOL)</span>
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    transform: "rotate(45deg)",
                    background: "var(--data-amber)",
                  }}
                />
                <span>{solModel === "qwen4" ? "Random-gather sparse" : "SM / paged cap"}</span>
              </span>
            </div>
          </div>

          <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
            <div style={{ minWidth: "480px", position: "relative", paddingTop: "16px" }}>
              {/* Scale header */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "minmax(155px, 190px) minmax(0, 1fr) 136px",
                  gap: "8px",
                  marginBottom: "6px",
                }}
              >
                <div />
                <div style={{ position: "relative", height: "14px" }}>
                  <span
                    className="mono"
                    style={{
                      position: "absolute",
                      left: `${x85}%`,
                      transform: "translateX(-50%)",
                      fontSize: "9.5px",
                      color: "var(--data-green)",
                      fontWeight: 600,
                    }}
                  >
                    85%
                  </span>
                  <span
                    className="mono"
                    style={{
                      position: "absolute",
                      left: `${x100}%`,
                      transform: "translateX(-50%)",
                      fontSize: "9.5px",
                      color: "var(--ink-3)",
                    }}
                  >
                    100%
                  </span>
                </div>
                <div
                  className="mono"
                  style={{ fontSize: "10px", textAlign: "right", color: "var(--ink-3)" }}
                >
                  Final · Ceiling
                </div>
              </div>

              <div style={{ display: "grid", gap: "7px" }}>
                {solModel === "qwen4"
                  ? QWEN4_SOL_ROWS.map(r => {
                      const x0 = xPct(r.basePct);
                      const x1 = xPct(r.finalPct);
                      const col = qwenTierColor(r.tier);
                      return (
                        <div
                          key={r.op}
                          style={{
                            display: "grid",
                            gridTemplateColumns: "minmax(155px, 190px) minmax(0, 1fr) 136px",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          <div
                            className="mono"
                            style={{
                              fontSize: "11px",
                              color: "var(--ink-2)",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {r.op}
                          </div>

                          <div
                            style={{
                              position: "relative",
                              height: "16px",
                              background: "var(--paper-elevated)",
                              borderRadius: "2px",
                            }}
                          >
                            <div
                              style={{
                                position: "absolute",
                                left: `${x85}%`,
                                right: 0,
                                top: 0,
                                bottom: 0,
                                background: "var(--data-green-soft)",
                                opacity: 0.65,
                              }}
                            />
                            <div
                              style={{
                                position: "absolute",
                                left: `${x85}%`,
                                top: 0,
                                bottom: 0,
                                borderLeft: "1px dashed var(--data-green)",
                              }}
                            />
                            <div
                              style={{
                                position: "absolute",
                                left: `${x100}%`,
                                top: 0,
                                bottom: 0,
                                borderLeft: "1px dotted var(--ink-4)",
                              }}
                            />
                            <div
                              style={{
                                position: "absolute",
                                left: `${Math.min(x0, x1)}%`,
                                width: `${Math.max(0.8, Math.abs(x1 - x0))}%`,
                                top: "7px",
                                height: "2px",
                                background: col,
                              }}
                            />
                            <div
                              style={{
                                position: "absolute",
                                left: `${x0}%`,
                                top: "5px",
                                width: "6px",
                                height: "6px",
                                borderRadius: "50%",
                                background: "var(--data-slate)",
                                transform: "translateX(-3px)",
                              }}
                            />
                            <div
                              style={{
                                position: "absolute",
                                left: `${x1}%`,
                                top: "4px",
                                width: "8px",
                                height: "8px",
                                background: col,
                                transform: "translateX(-4px) rotate(45deg)",
                              }}
                            />
                          </div>

                          <div
                            className="mono"
                            style={{
                              fontSize: "10.5px",
                              textAlign: "right",
                              whiteSpace: "nowrap",
                            }}
                          >
                            <strong style={{ color: col }}>{r.finalPct.toFixed(1)}%</strong>{" "}
                            <span style={{ color: "var(--ink-3)", fontSize: "9.5px" }}>
                              {r.note}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  : LING3_SOL_ROWS.map(r => {
                      const x1 = xPct(r.finalPct);
                      const col = lingTierColor(r.tier);
                      return (
                        <div
                          key={r.op}
                          style={{
                            display: "grid",
                            gridTemplateColumns: "minmax(155px, 190px) minmax(0, 1fr) 136px",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          <div
                            className="mono"
                            style={{
                              fontSize: "11px",
                              color: "var(--ink-2)",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {r.op}
                          </div>

                          <div
                            style={{
                              position: "relative",
                              height: "16px",
                              background: "var(--paper-elevated)",
                              borderRadius: "2px",
                            }}
                          >
                            <div
                              style={{
                                position: "absolute",
                                left: `${x85}%`,
                                right: 0,
                                top: 0,
                                bottom: 0,
                                background: "var(--data-green-soft)",
                                opacity: 0.65,
                              }}
                            />
                            <div
                              style={{
                                position: "absolute",
                                left: `${x85}%`,
                                top: 0,
                                bottom: 0,
                                borderLeft: "1px dashed var(--data-green)",
                              }}
                            />
                            <div
                              style={{
                                position: "absolute",
                                left: `${x100}%`,
                                top: 0,
                                bottom: 0,
                                borderLeft: "1px dotted var(--ink-4)",
                              }}
                            />
                            <div
                              style={{
                                position: "absolute",
                                left: 0,
                                width: `${x1}%`,
                                top: "5px",
                                height: "6px",
                                background: col,
                                opacity: 0.25,
                                borderRadius: "1px",
                              }}
                            />
                            <div
                              style={{
                                position: "absolute",
                                left: `${x1}%`,
                                top: "4px",
                                width: "8px",
                                height: "8px",
                                background: col,
                                transform: "translateX(-4px) rotate(45deg)",
                              }}
                            />
                          </div>

                          <div
                            className="mono"
                            style={{
                              fontSize: "10.5px",
                              textAlign: "right",
                              whiteSpace: "nowrap",
                            }}
                          >
                            <strong style={{ color: col }}>{r.finalPct.toFixed(1)}%</strong>{" "}
                            <span style={{ color: "var(--ink-3)", fontSize: "9.5px" }}>
                              {r.note}
                            </span>
                          </div>
                        </div>
                      );
                    })}
              </div>
            </div>
          </div>

          <p
            style={{
              fontSize: "12px",
              lineHeight: 1.58,
              color: "var(--ink-3)",
              margin: "12px 0 0",
            }}
          >
            {solModel === "qwen4" ? (
              <>
                Values above 100% reflect 24 MiB L2 cache reuse against the cold-DRAM floor. The two
                sub-85% sparse prefill ops hit GB10&apos;s 14.58 GB/s random DRAM gather wall (6.3%
                of sequential read); cross-token sharing regressed real 131K text (26.6 → 37.5 ms),
                confirming convergence under BF16 KV before FP8 KV later cut 1M prefill by 17.6%.
              </>
            ) : (
              <>
                All Top-10 weighted operators (83.6% of workload) run at 92–108%+ of calibrated DRAM
                bandwidth. The three sub-85% entries reflect physical limits: block-128 FP8 scaling
                caps at 161–164 TF vs tensor-wise 195.4 TF; paged 16-token MLA split-KV leaves &lt;
                0.2 ms/round; and KDA&apos;s 32 sequential heads occupy at most 32 of GB10&apos;s 48
                SMs (66.7% occupancy).
              </>
            )}
          </p>
        </div>
      )}
    </figure>
  );
}
