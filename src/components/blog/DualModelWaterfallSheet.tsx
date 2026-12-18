import { useState } from "react";

type ViewMode = "both" | "qwen4" | "ling3";

interface StageRow {
  code: string;
  label: string;
  barPct: number;
  primaryMetric: string;
  multiplier: string;
  subDetail: string;
  barColor: string;
  afterWall: boolean;
}

const QWEN4_STAGES: StageRow[] = [
  {
    code: "S1",
    label: "Day-0 Bring-Up",
    barPct: 19.4,
    primaryMetric: "37.7 tok/s",
    multiplier: "1.00×",
    subDetail: "C4 750.9 s · 8K PF 104 tok/s · 7h 24m bring-up",
    barColor: "var(--data-slate)",
    afterWall: false,
  },
  {
    code: "S2",
    label: "Roofline Kernel Opt",
    barPct: 54.1,
    primaryMetric: "104.9 tok/s",
    multiplier: "2.78×",
    subDetail: "C4 20.88 s · 89.3% serve.toml physically saturated",
    barColor: "var(--data-teal)",
    afterWall: false,
  },
  {
    code: "S3",
    label: "W6/FP8 + Tree-8 + Lanes",
    barPct: 99.9,
    primaryMetric: "193.9 tok/s",
    multiplier: "5.14×",
    subDetail: "Prose 107.3 (6.03×) · c8 407.5 · C4 15.98 s",
    barColor: "var(--data-navy)",
    afterWall: true,
  },
  {
    code: "S4",
    label: "Per-Head FP8 Main KV",
    barPct: 100,
    primaryMetric: "194.0 tok/s",
    multiplier: "5.14×",
    subDetail: "Peak 200 · C4 15.71 s (47.8×) · -40.2% 1M round",
    barColor: "var(--data-green)",
    afterWall: true,
  },
];

const LING3_STAGES: StageRow[] = [
  {
    code: "S1",
    label: "Day-0 Bring-Up",
    barPct: 47.8,
    primaryMetric: "61.9 ms/rd",
    multiplier: "1.00×",
    subDetail: "serve.toml 100.2 ms · 2h 48m bring-up · 94.3% GSM8K",
    barColor: "var(--data-slate)",
    afterWall: false,
  },
  {
    code: "S2",
    label: "Roofline + Workstation Opt",
    barPct: 85.1,
    primaryMetric: "86.0 tok/s",
    multiplier: "1.82×",
    subDetail: "32K TTFT 4.99 s (1.68× vs SGLang) · Top-10 92–108% SOL",
    barColor: "var(--data-teal)",
    afterWall: false,
  },
  {
    code: "S3",
    label: "hybrid_pareto + Tree-4 + Lanes",
    barPct: 100,
    primaryMetric: "101.0 tok/s",
    multiplier: "+53.9% SGL",
    subDetail: "Peak 107.1 · Plain 63.9 (+29.9%) · GSM8K 97.6 (98%)",
    barColor: "var(--data-green)",
    afterWall: true,
  },
  {
    code: "S4",
    label: "Native 256K + GraphWalks",
    barPct: 100,
    primaryMetric: "180K Verified",
    multiplier: "p = 0.843",
    subDetail: "N=120 paired ΔF1 +0.0032 · +9.5–16.8% decode @ 180K",
    barColor: "var(--data-navy)",
    afterWall: true,
  },
];

function ModelColumn({
  title,
  archTag,
  metricCaption,
  stages,
  compact,
}: {
  title: string;
  archTag: string;
  metricCaption: string;
  stages: StageRow[];
  compact: boolean;
}) {
  const preWall = stages.filter(s => !s.afterWall);
  const postWall = stages.filter(s => s.afterWall);

  const renderRow = (s: StageRow) => (
    <div key={s.code} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: "8px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: "6px", minWidth: 0 }}>
          <span
            className="mono"
            style={{
              fontSize: "11px",
              fontWeight: 600,
              color: "var(--ink-3)",
              flexShrink: 0,
            }}
          >
            {s.code}
          </span>
          <span
            style={{
              fontSize: compact ? "12px" : "13px",
              fontWeight: 600,
              color: "var(--ink)",
              lineHeight: 1.3,
            }}
          >
            {s.label}
          </span>
        </div>
        <div
          className="mono"
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: "6px",
            flexShrink: 0,
            fontSize: compact ? "12px" : "12.5px",
          }}
        >
          <strong style={{ color: "var(--ink)" }}>{s.primaryMetric}</strong>
          <span
            style={{
              fontSize: "11px",
              color: s.afterWall ? "var(--data-green)" : "var(--ink-3)",
              fontWeight: s.afterWall ? 600 : 500,
            }}
          >
            {s.multiplier}
          </span>
        </div>
      </div>

      {/* Horizontal bar track */}
      <div
        style={{
          height: "9px",
          width: "100%",
          background: "var(--paper-elevated)",
          border: "1px solid var(--rule)",
          borderRadius: "2px",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            width: `${s.barPct}%`,
            height: "100%",
            background: s.barColor,
            borderRadius: "1px",
            transition: "width 240ms ease",
          }}
        />
      </div>

      <div
        className="mono"
        style={{
          fontSize: "11px",
          color: "var(--ink-3)",
          lineHeight: 1.4,
        }}
      >
        {s.subDetail}
      </div>
    </div>
  );

  return (
    <div
      style={{
        background: "var(--sheet)",
        border: "1px solid var(--rule)",
        borderRadius: "5px",
        padding: "13px 14px",
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: "11px",
      }}
    >
      <div
        style={{
          borderBottom: "1px solid var(--rule)",
          paddingBottom: "8px",
        }}
      >
        <div
          style={{
            fontSize: "13.5px",
            fontWeight: 650,
            color: "var(--ink)",
            letterSpacing: "-0.015em",
          }}
        >
          {title}
        </div>
        <div
          className="mono"
          style={{
            fontSize: "11px",
            color: "var(--ink-3)",
            marginTop: "2px",
            lineHeight: 1.35,
          }}
        >
          {archTag}
        </div>
        <div
          style={{
            fontSize: "11px",
            color: "var(--ink-4)",
            marginTop: "3px",
          }}
        >
          Primary bar: {metricCaption}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {preWall.map(renderRow)}
      </div>

      {/* Calibrated 230 GB/s Physics Wall Divider */}
      <div
        role="separator"
        aria-label="Calibrated 230 GB/s GB10 Physics Wall"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          margin: "2px 0",
        }}
      >
        <div
          style={{
            flex: 1,
            borderTop: "1.5px dashed var(--data-rust)",
            opacity: 0.85,
          }}
        />
        <span
          className="mono"
          style={{
            fontSize: "10.5px",
            fontWeight: 600,
            color: "var(--data-rust)",
            background: "var(--data-rust-soft)",
            border: "1px solid var(--rule)",
            padding: "2px 7px",
            borderRadius: "3px",
            textAlign: "center",
            letterSpacing: "0.01em",
            lineHeight: 1.35,
          }}
        >
          230 GB/s Physics Wall · Kernel Search Saturates
        </span>
        <div
          style={{
            flex: 1,
            borderTop: "1.5px dashed var(--data-rust)",
            opacity: 0.85,
          }}
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {postWall.map(renderRow)}
      </div>
    </div>
  );
}

export default function DualModelWaterfallSheet() {
  const [mode, setMode] = useState<ViewMode>("both");

  const tabs: { id: ViewMode; label: string }[] = [
    { id: "both", label: "Side-by-Side" },
    { id: "qwen4", label: "Qwen4-35B" },
    { id: "ling3", label: "Ling-3.0-Flash" },
  ];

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
      {/* Header + Monochrome View Pills */}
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
        <div style={{ minWidth: 0, flex: "1 1 240px" }}>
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
            Figure 1 · Four-Stage Progression on NVIDIA DGX Spark GB10 (sm_121a)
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
            Act I Saturates the 230 GB/s Roofline; Act II Moves It
          </div>
        </div>

        <div
          role="group"
          aria-label="Model progression view"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "4px",
          }}
        >
          {tabs.map(t => {
            const active = mode === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(t.id)}
                className="mono"
                style={{
                  fontSize: "11.5px",
                  fontWeight: active ? 600 : 500,
                  padding: "4px 10px",
                  borderRadius: "4px",
                  border: `1px solid ${active ? "var(--ink)" : "var(--rule-strong)"}`,
                  background: active ? "var(--ink)" : "var(--sheet)",
                  color: active ? "var(--paper)" : "var(--ink-2)",
                  cursor: "pointer",
                  lineHeight: 1.35,
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Responsive Progression Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            mode === "both" ? "repeat(auto-fit, minmax(260px, 1fr))" : "minmax(0, 1fr)",
          gap: "12px",
          width: "100%",
        }}
      >
        {(mode === "both" || mode === "qwen4") && (
          <ModelColumn
            title="Qwen4-35B-A3B-NVFP4 + DFlash2"
            archTag="40L (30 GDN + 10 QSA + PLE + 4-HC) · 256 NVFP4 experts · 1M ctx"
            metricCaption="SparkModelBench single-stream Code tok/s"
            stages={QWEN4_STAGES}
            compact={mode === "both"}
          />
        )}
        {(mode === "both" || mode === "ling3") && (
          <ModelColumn
            title="Ling-3.0-Flash-FP4 + MTP-3"
            archTag="124B/A5.1B · 42L (35 KDA + 7 MLA) · 512 MXFP4 experts · 256K ctx"
            metricCaption="32K/2K MTP-3 decode rate (S1 scaled by inverse round ms)"
            stages={LING3_STAGES}
            compact={mode === "both"}
          />
        )}
      </div>

      {/* Caption & Provenance Footer */}
      <figcaption
        style={{
          marginTop: "12px",
          paddingTop: "10px",
          borderTop: "1px solid var(--rule)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: "6px 14px",
          fontSize: "12px",
          lineHeight: 1.5,
          color: "var(--ink-3)",
        }}
      >
        <span>
          Same frozen{" "}
          <code style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px" }}>kern 0.5.0</code>{" "}
          schema v7 runtime and calibrated{" "}
          <strong style={{ color: "var(--ink-2)" }}>229.98 GB/s</strong> LPDDR5X ceiling across both
          architectures.
        </span>
        <span className="mono" style={{ fontSize: "11px", color: "var(--ink-4)" }}>
          Sources: kern-qwen4-35b@d074954 · kern-ling3-flash@cfb6693
        </span>
      </figcaption>
    </figure>
  );
}
