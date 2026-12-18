import { useState } from "react";

type ShowdownTab = "qwen4" | "ling3";

interface AxisSpec {
  id: string;
  label: string;
  unit: string;
  best: number;
  lowerIsBetter?: boolean;
  kernVal: number;
  kernDisplay: string;
  kernRank: string;
}

const QWEN4_AXES: AxisSpec[] = [
  {
    id: "code",
    label: "Code",
    unit: "tok/s",
    best: 194.0,
    kernVal: 194.0,
    kernDisplay: "194.0",
    kernRank: "#1",
  },
  {
    id: "struct",
    label: "Struct",
    unit: "tok/s",
    best: 289.9,
    kernVal: 289.9,
    kernDisplay: "289.9",
    kernRank: "#1",
  },
  {
    id: "prose",
    label: "Prose",
    unit: "tok/s",
    best: 109.4,
    kernVal: 107.2,
    kernDisplay: "107.2",
    kernRank: "#2",
  },
  {
    id: "c8",
    label: "c8 Conc.",
    unit: "tok/s",
    best: 431.4,
    kernVal: 396.5,
    kernDisplay: "396.5",
    kernRank: "#3",
  },
  {
    id: "pf32",
    label: "PF 32K",
    unit: "tok/s",
    best: 8286,
    kernVal: 8286,
    kernDisplay: "8,286",
    kernRank: "#1",
  },
  {
    id: "pf256",
    label: "PF 256K",
    unit: "tok/s",
    best: 7500,
    kernVal: 7500,
    kernDisplay: "7,500",
    kernRank: "#1",
  },
  {
    id: "c4",
    label: "1/C4 Wall",
    unit: "s",
    best: 15.71,
    lowerIsBetter: true,
    kernVal: 15.71,
    kernDisplay: "15.71s",
    kernRank: "#1",
  },
];

interface CompetitorEngine {
  id: string;
  name: string;
  color: string;
  vals: Record<string, number | null>;
}

const COMPETITORS: CompetitorEngine[] = [
  {
    id: "vllm-lex4",
    name: "vLLM Lex4",
    color: "var(--data-navy)",
    vals: {
      code: 159.0,
      struct: 277.4,
      prose: 91.3,
      c8: 406.1,
      pf32: 7088,
      pf256: 6428,
      c4: 18.56,
    },
  },
  {
    id: "vllm-12p",
    name: "vLLM 12p",
    color: "var(--data-teal)",
    vals: {
      code: 160.5,
      struct: 265.0,
      prose: 85.2,
      c8: 431.4,
      pf32: 6194,
      pf256: 5667,
      c4: 20.81,
    },
  },
  {
    id: "basalt",
    name: "Basalt BE",
    color: "var(--data-amber)",
    vals: {
      code: 191.1,
      struct: 287.8,
      prose: 109.4,
      c8: 198.8,
      pf32: null,
      pf256: null,
      c4: 27.19,
    },
  },
  {
    id: "sglang",
    name: "SGLang 27p",
    color: "var(--data-rust)",
    vals: {
      code: 176.3,
      struct: 263.9,
      prose: 92.6,
      c8: 375.2,
      pf32: 3889,
      pf256: null,
      c4: 28.42,
    },
  },
  {
    id: "rad",
    name: "RAD v0.77",
    color: "var(--data-slate)",
    vals: {
      code: 166.2,
      struct: 259.0,
      prose: 104.9,
      c8: 344.2,
      pf32: 6696,
      pf256: 5617,
      c4: 21.44,
    },
  },
  {
    id: "llamacpp",
    name: "llama.cpp",
    color: "var(--ink-4)",
    vals: { code: 99.2, struct: 114.5, prose: 63.1, c8: 236.6, pf32: null, pf256: null, c4: 50.32 },
  },
];

function normPct(axis: AxisSpec, val: number): number {
  if (axis.lowerIsBetter) {
    return Math.min(100, (axis.best / val) * 100);
  }
  return Math.min(100, (val / axis.best) * 100);
}

function fmtVal(axis: AxisSpec, val: number | null): string {
  if (val === null) return "n/a";
  if (axis.id === "c4") return `${val.toFixed(2)}s`;
  if (axis.id === "pf32" || axis.id === "pf256") return Math.round(val).toLocaleString("en-US");
  return val.toFixed(1);
}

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
    label: "32K/2K Plain Decode (r=1)",
    sublabel: "Single-stream greedy, BS=1",
    sglLabel: "44.2 tok/s",
    sglPct: (44.24 / 63.9) * 100,
    s2Label: "49.2 tok/s",
    s2Pct: (49.2 / 63.9) * 100,
    finalLabel: "63.9 tok/s",
    finalPct: 100,
    marginBadge: "+44.4%",
  },
  {
    label: "32K/2K MTP-3 Decode (r=4)",
    sublabel: "Speculative decode, BS=1 (peak 107.1)",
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
    sublabel: "T=0.6 thinking · 98.0% parity acc (Blog 53.9)",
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
    sublabel: "Zero-JIT AOT .cubins (-7.5 to -9.0 GiB VRAM)",
    sglLabel: "228.1 s",
    sglPct: (16.6 / 228.1) * 100,
    s2Label: "16.6 s",
    s2Pct: 100,
    finalLabel: "17.0 s",
    finalPct: (16.6 / 17.0) * 100,
    marginBadge: "13.4× faster",
  },
];

export default function EcosystemShowdownSheet() {
  const [tab, setTab] = useState<ShowdownTab>("qwen4");
  const [selectedComp, setSelectedComp] = useState<string>("vllm-lex4");

  const activeComp = COMPETITORS.find(c => c.id === selectedComp) ?? COMPETITORS[0];

  // Build SVG polyline points (y in 0..700 space, 100 per row, centered at 50 + idx*100)
  const kernPoints = QWEN4_AXES.map(
    (ax, i) => `${normPct(ax, ax.kernVal).toFixed(1)},${50 + i * 100}`
  ).join(" ");

  return (
    <figure
      className="data-sheet"
      style={{
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        margin: "1.8em 0",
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
              fontWeight: 600,
              color: "var(--ink-3)",
              letterSpacing: "0.03em",
              textTransform: "uppercase",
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
              marginTop: "2px",
              lineHeight: 1.3,
            }}
          >
            {tab === "qwen4"
              ? "Qwen4-35B vs. 21 GB10 4-Bit Engines (Zero Weak Axis)"
              : "Ling-3.0-Flash vs. Full Fixed SGLang on Identical GB10"}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Ecosystem comparison model"
          style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "qwen4"}
            onClick={() => setTab("qwen4")}
            className="mono"
            style={{
              fontSize: "11.5px",
              fontWeight: tab === "qwen4" ? 600 : 500,
              padding: "4px 10px",
              borderRadius: "4px",
              border: `1px solid ${tab === "qwen4" ? "var(--ink)" : "var(--rule-strong)"}`,
              background: tab === "qwen4" ? "var(--ink)" : "var(--sheet)",
              color: tab === "qwen4" ? "var(--paper)" : "var(--ink-2)",
              cursor: "pointer",
              lineHeight: 1.35,
            }}
          >
            Qwen4-35B · 21 Engines
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "ling3"}
            onClick={() => setTab("ling3")}
            className="mono"
            style={{
              fontSize: "11.5px",
              fontWeight: tab === "ling3" ? 600 : 500,
              padding: "4px 10px",
              borderRadius: "4px",
              border: `1px solid ${tab === "ling3" ? "var(--ink)" : "var(--rule-strong)"}`,
              background: tab === "ling3" ? "var(--ink)" : "var(--sheet)",
              color: tab === "ling3" ? "var(--paper)" : "var(--ink-2)",
              cursor: "pointer",
              lineHeight: 1.35,
            }}
          >
            Ling-3.0 · vs SGLang
          </button>
        </div>
      </div>

      {/* TAB 1: Qwen4-35B 7-Axis Normalized Dot-Strip */}
      {tab === "qwen4" && (
        <div
          style={{
            background: "var(--sheet)",
            border: "1px solid var(--rule)",
            borderRadius: "5px",
            padding: "13px 14px",
            display: "flex",
            flexDirection: "column",
            gap: "11px",
          }}
        >
          {/* Competitor highlight selector */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "6px",
              paddingBottom: "8px",
              borderBottom: "1px solid var(--rule)",
            }}
          >
            <span
              className="mono"
              style={{ fontSize: "11px", color: "var(--ink-3)", marginRight: "2px" }}
            >
              Highlight peer:
            </span>
            {COMPETITORS.map(c => {
              const active = c.id === selectedComp;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedComp(c.id)}
                  className="mono"
                  style={{
                    fontSize: "10.5px",
                    fontWeight: active ? 600 : 500,
                    padding: "2px 7px",
                    borderRadius: "3px",
                    border: `1px solid ${active ? "var(--ink)" : "var(--rule)"}`,
                    background: active ? "var(--ink)" : "var(--paper-elevated)",
                    color: active ? "var(--paper)" : "var(--ink-2)",
                    cursor: "pointer",
                  }}
                >
                  {c.name}
                </button>
              );
            })}
          </div>

          {/* Scroll-protected 7-axis dot-strip container */}
          <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch", width: "100%" }}>
            <div
              style={{ minWidth: "460px", display: "flex", flexDirection: "column", gap: "8px" }}
            >
              {/* Axis Scale Header */}
              <div
                className="mono"
                style={{
                  display: "grid",
                  gridTemplateColumns: "68px minmax(260px, 1fr) 92px",
                  gap: "8px",
                  alignItems: "center",
                  fontSize: "10px",
                  color: "var(--ink-4)",
                }}
              >
                <span>Axis</span>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "0 2px",
                    whiteSpace: "nowrap",
                  }}
                >
                  <span>0%</span>
                  <span>25%</span>
                  <span>50%</span>
                  <span>75%</span>
                  <span style={{ color: "var(--ink-2)", fontWeight: 600 }}>100% best</span>
                </div>
                <span style={{ textAlign: "right", whiteSpace: "nowrap" }}>kern · rank</span>
              </div>

              {/* 7-Row Dot Strip + Connected Polyline Overlay */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "68px minmax(260px, 1fr) 92px",
                  gap: "0 8px",
                  alignItems: "stretch",
                }}
              >
                {/* Left column: Axis labels */}
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {QWEN4_AXES.map(ax => (
                    <div
                      key={ax.id}
                      style={{
                        height: "32px",
                        display: "flex",
                        alignItems: "center",
                        fontSize: "12px",
                        fontWeight: 600,
                        color: "var(--ink)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {ax.label}
                    </div>
                  ))}
                </div>

                {/* Middle column: Gridlines + kern polyline + peer dots */}
                <div
                  role="img"
                  aria-label="Normalized 0 to 100 percent dot plot across 7 SparkModelBench axes showing kern-qwen4-35b scoring 92 to 100 percent of ecosystem best on every axis simultaneously"
                  style={{ position: "relative", height: `${QWEN4_AXES.length * 32}px` }}
                >
                  {/* Background gridlines + connected kern Final polyline */}
                  <svg
                    viewBox="0 0 100 700"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      overflow: "visible",
                    }}
                  >
                    {[0, 25, 50, 75, 100].map(x => (
                      <line
                        key={x}
                        x1={x}
                        y1={0}
                        x2={x}
                        y2={700}
                        stroke={x === 100 ? "var(--rule-strong)" : "var(--rule)"}
                        strokeWidth={x === 100 ? 1.2 : 1}
                        strokeDasharray={x === 0 || x === 100 ? undefined : "2 3"}
                        vectorEffect="non-scaling-stroke"
                      />
                    ))}
                    {/* Horizontal row guide lines */}
                    {QWEN4_AXES.map((ax, i) => (
                      <line
                        key={`h-${ax.id}`}
                        x1={0}
                        y1={50 + i * 100}
                        x2={100}
                        y2={50 + i * 100}
                        stroke="var(--grid)"
                        strokeWidth={1}
                        vectorEffect="non-scaling-stroke"
                      />
                    ))}
                    {/* Connected emerald polyline for kern Final */}
                    <polyline
                      points={kernPoints}
                      fill="none"
                      stroke="var(--data-green)"
                      strokeWidth={2}
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>

                  {/* Positioned undistorted dots per row */}
                  {QWEN4_AXES.map((ax, i) => {
                    const topPx = i * 32 + 16;
                    const kernPct = normPct(ax, ax.kernVal);
                    return (
                      <div key={`dots-${ax.id}`}>
                        {/* Muted peer dots */}
                        {COMPETITORS.map(c => {
                          const val = c.vals[ax.id];
                          if (val === null) return null;
                          const isSel = c.id === selectedComp;
                          const pct = normPct(ax, val);
                          return (
                            <span
                              key={`${ax.id}-${c.id}`}
                              title={`${c.name}: ${fmtVal(ax, val)} (${pct.toFixed(0)}%)`}
                              style={{
                                position: "absolute",
                                left: `${pct}%`,
                                top: `${topPx}px`,
                                width: isSel ? "9px" : "6px",
                                height: isSel ? "9px" : "6px",
                                borderRadius: "50%",
                                transform: "translate(-50%, -50%)",
                                background: isSel ? "var(--data-navy)" : "var(--rule-strong)",
                                border: isSel ? "1.5px solid var(--sheet)" : "none",
                                opacity: isSel ? 1 : 0.72,
                                zIndex: isSel ? 3 : 1,
                              }}
                            />
                          );
                        })}
                        {/* Highlighted kern Final emerald dot */}
                        <span
                          title={`kern Final: ${ax.kernDisplay} (${kernPct.toFixed(0)}%, ${ax.kernRank})`}
                          style={{
                            position: "absolute",
                            left: `${kernPct}%`,
                            top: `${topPx}px`,
                            width: "10px",
                            height: "10px",
                            borderRadius: "50%",
                            transform: "translate(-50%, -50%)",
                            background: "var(--data-green)",
                            border: "1.5px solid var(--sheet)",
                            zIndex: 4,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Right column: kern exact value + rank */}
                <div className="mono" style={{ display: "flex", flexDirection: "column" }}>
                  {QWEN4_AXES.map(ax => (
                    <div
                      key={`val-${ax.id}`}
                      style={{
                        height: "32px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        gap: "5px",
                        fontSize: "11px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <strong style={{ color: "var(--ink)" }}>{ax.kernDisplay}</strong>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 600,
                          color: ax.kernRank === "#1" ? "var(--data-green)" : "var(--ink-3)",
                        }}
                      >
                        {ax.kernRank}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Head-to-Head Selected Peer Readout Strip */}
          <div
            className="mono"
            style={{
              padding: "8px 10px",
              background: "var(--paper-elevated)",
              border: "1px solid var(--rule)",
              borderRadius: "4px",
              fontSize: "10.5px",
              lineHeight: 1.5,
              color: "var(--ink-2)",
              display: "flex",
              flexWrap: "wrap",
              gap: "4px 12px",
              alignItems: "center",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                fontWeight: 600,
                color: "var(--ink)",
              }}
            >
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: "var(--data-navy)",
                  display: "inline-block",
                }}
              />
              {activeComp.name}:
            </span>
            {QWEN4_AXES.map(ax => (
              <span key={`cmp-${ax.id}`}>
                {ax.label}{" "}
                <strong style={{ color: "var(--ink)" }}>
                  {fmtVal(ax, activeComp.vals[ax.id])}
                </strong>
              </span>
            ))}
          </div>

          <div
            className="mono"
            style={{ fontSize: "10.5px", color: "var(--ink-3)", lineHeight: 1.45 }}
          >
            <strong style={{ color: "var(--ink-2)" }}>Honest trade-off:</strong> Staggered C4{" "}
            <code>max_gap_s</code> is 4.45 s under default <code>max_chunk=4096</code> (tunable via{" "}
            <code>--chunk 2048</code>/<code>1024</code> without recompiling); warm zero-JIT startup
            is 4.3–5.0 s.
          </div>
        </div>
      )}

      {/* TAB 2: Ling-3.0-Flash vs Full Fixed SGLang */}
      {tab === "ling3" && (
        <div
          style={{
            background: "var(--sheet)",
            border: "1px solid var(--rule)",
            borderRadius: "5px",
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
              <strong>kern master@cfb6693</strong> (W4/FP6 + Tree-4)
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
              kern Stage 2 (FP8 linear)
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
            className="mono"
            style={{
              padding: "8px 10px",
              background: "var(--paper-elevated)",
              border: "1px solid var(--rule)",
              borderLeft: "2.5px solid var(--ink-3)",
              borderRadius: "3px",
              fontSize: "10.5px",
              lineHeight: 1.5,
              color: "var(--ink-2)",
            }}
          >
            <strong style={{ color: "var(--ink)" }}>Honest caveat (shared-prefix TTFT):</strong>{" "}
            SGLang leads 5-shot shared-prefix TTFT at <strong>211–229 ms</strong> vs.{" "}
            <code>kern</code>&apos;s <strong>345–357 ms</strong> via its 256-token Mamba Radix Cache
            (uncached SGLang is 372 ms). Each <code>kern</code> speculative round executes as 1
            unified CUDA Graph (635 kernels, 0 eager, 0.56% idle) vs. SGLang&apos;s 2 graphs + 139
            eager kernels + 71 memcpys.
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
          ? "SparkModelBench suite cf798224b366 on NVIDIA DGX Spark (GB10, 4-bit class). kern-qwen4-35b@a0c936a is the only full-coverage engine scoring 92–100% of ecosystem best on every axis simultaneously."
          : "Head-to-head on identical GB10 hardware and Ling-3.0-flash-fp4 checkpoint against inclusionAI/sglang@079d404 with local mmap + FP8 LM head fixes applied."}
      </figcaption>
    </figure>
  );
}
