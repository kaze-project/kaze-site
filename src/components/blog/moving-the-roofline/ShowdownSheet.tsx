import { useState } from "react";

type ShowdownTab = "qwen4" | "ling3";

interface QwenRow {
  name: string;
  isKaze?: boolean;
  code: number;
  struct: number;
  prose: number;
  c8: number;
  pf32: number | null;
  pf256: number | null;
  c4: number;
}

const QWEN4_ROWS: QwenRow[] = [
  {
    name: "kaze-qwen4-35b",
    isKaze: true,
    code: 194.0,
    struct: 289.9,
    prose: 107.2,
    c8: 396.5,
    pf32: 8286,
    pf256: 7500,
    c4: 15.71,
  },
  {
    name: "vLLM Lex4",
    code: 159.0,
    struct: 277.4,
    prose: 91.3,
    c8: 406.1,
    pf32: 7088,
    pf256: 6428,
    c4: 18.56,
  },
  {
    name: "vLLM 12p",
    code: 160.5,
    struct: 265.0,
    prose: 85.2,
    c8: 431.4,
    pf32: 6194,
    pf256: 5667,
    c4: 20.81,
  },
  {
    name: "Basalt BE",
    code: 191.1,
    struct: 287.8,
    prose: 109.4,
    c8: 198.8,
    pf32: null,
    pf256: null,
    c4: 27.19,
  },
  {
    name: "SGLang 27p",
    code: 176.3,
    struct: 263.9,
    prose: 92.6,
    c8: 375.2,
    pf32: 3889,
    pf256: null,
    c4: 28.42,
  },
  {
    name: "RAD v0.77",
    code: 166.2,
    struct: 259.0,
    prose: 104.9,
    c8: 344.2,
    pf32: 6696,
    pf256: 5617,
    c4: 21.44,
  },
  {
    name: "llama.cpp",
    code: 99.2,
    struct: 114.5,
    prose: 63.1,
    c8: 236.6,
    pf32: null,
    pf256: null,
    c4: 50.32,
  },
];

const BEST = {
  code: 194.0,
  struct: 289.9,
  prose: 109.4,
  c8: 431.4,
  pf32: 8286,
  pf256: 7500,
  c4: 15.71,
} as const;

interface Ling3MetricRow {
  label: string;
  sublabel: string;
  sglLabel: string;
  sglPct: number;
  s2Label: string;
  s2Pct: number;
  finalLabel: string;
  finalPct: number;
  marginBadge: string;
}

const LING3_ROWS: Ling3MetricRow[] = [
  {
    label: "32K Fresh Prefill Speed",
    sublabel: "TTFT (32,768 tokens, 6,593 tok/s, zero prefix cache)",
    sglLabel: "8.44 s",
    sglPct: (4.97 / 8.44) * 100,
    s2Label: "4.99 s",
    s2Pct: (4.97 / 4.99) * 100,
    finalLabel: "4.97 s",
    finalPct: 100,
    marginBadge: "1.70× faster",
  },
  {
    label: "32K/2K Plain Decode (r = 1)",
    sublabel: "Single-stream greedy, BS = 1",
    sglLabel: "44.2 tok/s",
    sglPct: (44.24 / 63.9) * 100,
    s2Label: "49.2 tok/s",
    s2Pct: (49.2 / 63.9) * 100,
    finalLabel: "63.9 tok/s",
    finalPct: 100,
    marginBadge: "+44.4%",
  },
  {
    label: "32K/2K MTP-3 Decode (r = 4)",
    sublabel: "Speculative decode, BS = 1 (peak 107.1)",
    sglLabel: "65.7 tok/s",
    sglPct: (65.65 / 101.01) * 100,
    s2Label: "86.0 tok/s",
    s2Pct: (86.04 / 101.01) * 100,
    finalLabel: "101.0 tok/s",
    finalPct: 100,
    marginBadge: "+53.9% (1.54×)",
  },
  {
    label: "5-Shot GSM8K CoT (Q0–Q49)",
    sublabel: "T = 0.6 thinking · 98.0% parity accuracy",
    sglLabel: "66.8 tok/s",
    sglPct: (66.81 / 97.62) * 100,
    s2Label: "82.3 tok/s",
    s2Pct: (82.31 / 97.62) * 100,
    finalLabel: "97.6 tok/s",
    finalPct: 100,
    marginBadge: "+46.1%",
  },
  {
    label: "Cold Start Speed (1 / load s)",
    sublabel: "Zero-JIT AOT cubins (-7.5 to -9.0 GiB VRAM)",
    sglLabel: "228.1 s",
    sglPct: (16.6 / 228.1) * 100,
    s2Label: "16.6 s",
    s2Pct: 100,
    finalLabel: "17.0 s",
    finalPct: (16.6 / 17.0) * 100,
    marginBadge: "13.4× faster",
  },
];

function renderCell(
  val: number | null,
  isBest: boolean,
  isKaze: boolean,
  fmt: (v: number) => string
) {
  if (val === null) {
    return (
      <td
        className="mono"
        style={{
          textAlign: "right",
          padding: "7px 8px",
          color: "var(--ink-4)",
          whiteSpace: "nowrap",
        }}
      >
        —
      </td>
    );
  }
  const winGreen = isBest && isKaze;
  return (
    <td
      className="mono"
      style={{
        textAlign: "right",
        padding: "7px 8px",
        whiteSpace: "nowrap",
        fontWeight: isBest ? 700 : isKaze ? 600 : 400,
        color: winGreen ? "var(--data-green)" : isBest ? "var(--ink)" : "var(--ink-2)",
        background: winGreen ? "var(--data-green-soft)" : undefined,
      }}
    >
      {fmt(val)}
    </td>
  );
}

export default function ShowdownSheet() {
  const [tab, setTab] = useState<ShowdownTab>("qwen4");

  const fmt1 = (v: number) => v.toFixed(1);
  const fmtInt = (v: number) => Math.round(v).toLocaleString("en-US");
  const fmtSec = (v: number) => `${v.toFixed(2)} s`;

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
      {/* Header + Monochrome 2-Tab Selector */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "10px 14px",
          paddingBottom: "12px",
          borderBottom: "1px solid var(--rule)",
          marginBottom: "14px",
        }}
      >
        <div style={{ minWidth: 0, flex: "1 1 220px" }}>
          <div
            className="mono"
            style={{
              fontSize: "11px",
              color: "var(--ink-3)",
              letterSpacing: "0.02em",
            }}
          >
            Figure 3 · End-to-End GB10 Ecosystem Showdown
          </div>
          <div
            style={{
              fontSize: "15px",
              fontWeight: 650,
              color: "var(--ink)",
              letterSpacing: "-0.02em",
              marginTop: "3px",
              lineHeight: 1.3,
            }}
          >
            {tab === "qwen4"
              ? "Qwen4-35B vs. 21 GB10 4-Bit Engines (5 of 7 #1 · Zero Weak Axis)"
              : "Ling-3.0-Flash vs. Full Fixed SGLang on Identical GB10"}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Ecosystem comparison model"
          style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}
        >
          {(
            [
              ["qwen4", "Qwen4-35B · 21 Engines"],
              ["ling3", "Ling-3.0 · vs SGLang"],
            ] as const
          ).map(([id, label]) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: "12px",
                  fontWeight: active ? 600 : 500,
                  padding: "4px 10px",
                  borderRadius: "4px",
                  border: `1px solid ${active ? "var(--ink)" : "var(--rule-strong)"}`,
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

      {/* TAB 1: Qwen4-35B Clean 7x7 Booktabs Matrix */}
      {tab === "qwen4" && (
        <div style={{ display: "grid", gap: "12px" }}>
          <div
            style={{
              background: "var(--paper)",
              border: "1px solid var(--rule)",
              borderRadius: "4px",
              overflowX: "auto",
              WebkitOverflowScrolling: "touch",
            }}
          >
            <table
              style={{
                width: "100%",
                minWidth: "560px",
                borderCollapse: "collapse",
                fontSize: "12px",
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: "1.5px solid var(--ink)",
                    color: "var(--ink-3)",
                    fontSize: "11px",
                    fontWeight: 600,
                  }}
                >
                  <th style={{ textAlign: "left", padding: "9px 10px" }}>Engine</th>
                  <th style={{ textAlign: "right", padding: "9px 8px", whiteSpace: "nowrap" }}>
                    Code
                  </th>
                  <th style={{ textAlign: "right", padding: "9px 8px", whiteSpace: "nowrap" }}>
                    Struct
                  </th>
                  <th style={{ textAlign: "right", padding: "9px 8px", whiteSpace: "nowrap" }}>
                    Prose
                  </th>
                  <th style={{ textAlign: "right", padding: "9px 8px", whiteSpace: "nowrap" }}>
                    c8 Conc.
                  </th>
                  <th style={{ textAlign: "right", padding: "9px 8px", whiteSpace: "nowrap" }}>
                    PF 32K
                  </th>
                  <th style={{ textAlign: "right", padding: "9px 8px", whiteSpace: "nowrap" }}>
                    PF 256K
                  </th>
                  <th style={{ textAlign: "right", padding: "9px 8px", whiteSpace: "nowrap" }}>
                    C4 Wall ↓
                  </th>
                </tr>
              </thead>
              <tbody>
                {QWEN4_ROWS.map((r, idx) => (
                  <tr
                    key={r.name}
                    style={{
                      borderBottom:
                        idx === 0
                          ? "1.5px solid var(--rule-strong)"
                          : idx === QWEN4_ROWS.length - 1
                            ? "none"
                            : "1px solid var(--rule)",
                      background: r.isKaze ? "var(--paper-elevated)" : undefined,
                    }}
                  >
                    <td
                      className={r.isKaze ? "mono" : undefined}
                      style={{
                        padding: "7px 10px",
                        fontWeight: r.isKaze ? 700 : 500,
                        color: r.isKaze ? "var(--ink)" : "var(--ink-2)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {r.name}
                    </td>
                    {renderCell(r.code, r.code === BEST.code, Boolean(r.isKaze), fmt1)}
                    {renderCell(r.struct, r.struct === BEST.struct, Boolean(r.isKaze), fmt1)}
                    {renderCell(r.prose, r.prose === BEST.prose, Boolean(r.isKaze), fmt1)}
                    {renderCell(r.c8, r.c8 === BEST.c8, Boolean(r.isKaze), fmt1)}
                    {renderCell(r.pf32, r.pf32 === BEST.pf32, Boolean(r.isKaze), fmtInt)}
                    {renderCell(r.pf256, r.pf256 === BEST.pf256, Boolean(r.isKaze), fmtInt)}
                    {renderCell(r.c4, r.c4 === BEST.c4, Boolean(r.isKaze), fmtSec)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              padding: "8px 11px",
              background: "var(--paper-elevated)",
              border: "1px solid var(--rule)",
              borderLeft: "2.5px solid var(--ink-3)",
              borderRadius: "3px",
              fontSize: "11.5px",
              lineHeight: 1.55,
              color: "var(--ink-2)",
            }}
          >
            <strong style={{ color: "var(--ink)" }}>Units &amp; trade-off:</strong> Speeds in tok/s
            (higher is better); Staggered C4 wall time in seconds (lower is better); green cells
            mark #1 across all 21 submitted GB10 4-bit engines; dashes mark missing submissions.
            Default chunk 4096 minimizes C4 wall time (15.71 s) at a 4.45 s max prefill gap,
            tightened via <span className="mono">--chunk 2048</span> without recompiling; warm
            zero-JIT boot is 4.3–5.0 s.
          </div>
        </div>
      )}

      {/* TAB 2: Ling-3.0-Flash vs Full Fixed SGLang */}
      {tab === "ling3" && (
        <div
          style={{
            background: "var(--paper)",
            border: "1px solid var(--rule)",
            borderRadius: "4px",
            padding: "13px 14px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          {/* Compact Legend */}
          <div
            className="mono"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px 14px",
              paddingBottom: "8px",
              borderBottom: "1px solid var(--rule)",
              fontSize: "11px",
              color: "var(--ink-2)",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <span
                style={{
                  width: "9px",
                  height: "9px",
                  background: "var(--data-green)",
                  display: "inline-block",
                  borderRadius: "1px",
                }}
              />
              <strong>kaze final</strong> (W4/FP6 + Tree-4)
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <span
                style={{
                  width: "9px",
                  height: "9px",
                  background: "var(--data-teal)",
                  display: "inline-block",
                  borderRadius: "1px",
                }}
              />
              kaze Stage 2 (FP8 linear)
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <span
                style={{
                  width: "9px",
                  height: "9px",
                  background: "var(--data-slate)",
                  display: "inline-block",
                  borderRadius: "1px",
                }}
              />
              Full Fixed SGLang (Humming + FP8 + MTP-3)
            </span>
          </div>

          {/* 5 Grouped Metric Rows */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {LING3_ROWS.map(row => (
              <div key={row.label} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    gap: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <span style={{ fontSize: "12.5px", fontWeight: 600, color: "var(--ink)" }}>
                      {row.label}
                    </span>
                    <span
                      className="mono"
                      style={{ fontSize: "10.5px", color: "var(--ink-3)", marginLeft: "6px" }}
                    >
                      {row.sublabel}
                    </span>
                  </div>
                  <span
                    className="mono"
                    style={{
                      fontSize: "11px",
                      fontWeight: 600,
                      color: "var(--data-green)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {row.marginBadge}
                  </span>
                </div>

                {/* 3 stacked thin bars */}
                <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                  {[
                    {
                      pct: row.finalPct,
                      val: row.finalLabel,
                      color: "var(--data-green)",
                      bold: true,
                    },
                    { pct: row.s2Pct, val: row.s2Label, color: "var(--data-teal)", bold: false },
                    { pct: row.sglPct, val: row.sglLabel, color: "var(--data-slate)", bold: false },
                  ].map((b, bi) => (
                    <div
                      key={bi}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1fr) 86px",
                        gap: "8px",
                        alignItems: "center",
                      }}
                    >
                      <div
                        style={{
                          height: b.bold ? "9px" : "7px",
                          background: "var(--paper-elevated)",
                          border: "1px solid var(--rule)",
                          borderRadius: "2px",
                          overflow: "hidden",
                        }}
                      >
                        <div style={{ width: `${b.pct}%`, height: "100%", background: b.color }} />
                      </div>
                      <span
                        className="mono"
                        style={{
                          fontSize: "11px",
                          fontWeight: b.bold ? 600 : 400,
                          color: b.bold ? "var(--ink)" : "var(--ink-3)",
                          textAlign: "right",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {b.val}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Honest Caveat Monochrome Callout */}
          <div
            style={{
              padding: "8px 11px",
              background: "var(--paper-elevated)",
              border: "1px solid var(--rule)",
              borderLeft: "2.5px solid var(--ink-3)",
              borderRadius: "3px",
              fontSize: "11.5px",
              lineHeight: 1.55,
              color: "var(--ink-2)",
            }}
          >
            <strong style={{ color: "var(--ink)" }}>Honest caveat (shared-prefix TTFT):</strong>{" "}
            SGLang leads 5-shot shared-prefix TTFT at <strong>211–229 ms</strong> vs. kaze&apos;s{" "}
            <strong>345–357 ms</strong> via its 256-token Mamba Radix Cache (uncached SGLang is 372
            ms). Each kaze speculative round executes as 1 unified CUDA Graph (635 kernels, 0 eager,
            0.56% idle) vs. SGLang&apos;s 2 graphs, 139 eager kernels, and 71 memcpys.
          </div>
        </div>
      )}

      <figcaption
        style={{
          marginTop: "12px",
          paddingTop: "10px",
          borderTop: "1px solid var(--rule)",
          fontSize: "12px",
          lineHeight: 1.5,
          color: "var(--ink-3)",
        }}
      >
        {tab === "qwen4"
          ? "SparkModelBench suite cf798224b366 on NVIDIA DGX Spark (GB10, 4-bit class). kaze-qwen4-35b is the only full-coverage engine scoring 92–100% of ecosystem best on every axis simultaneously."
          : "Head-to-head on identical GB10 hardware and Ling-3.0-flash-fp4 checkpoint against inclusionAI/sglang@079d404 with local mmap and FP8 lm_head fixes applied."}
      </figcaption>
    </figure>
  );
}
