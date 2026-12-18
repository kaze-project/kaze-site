import { useState } from "react";

type TabId = "compression" | "tree";

const PARETO_BARS = [
  {
    label: "hybrid_pareto (FP6 writers + INT4 rest)",
    toks: 101.26,
    note: "AL 2.66 · 94.1% pos-0 · passes 5/5 L1",
    color: "var(--data-green)",
    highlight: true,
  },
  {
    label: "w4_max (Uniform 4-bit)",
    toks: 91.24,
    note: "AL 2.61 · 84.7% pos-0 · 7× more flips",
    color: "var(--data-rust)",
    highlight: false,
  },
  {
    label: "w6_uniform (All FP6)",
    toks: 84.61,
    note: "AL 2.65 · larger decode footprint",
    color: "var(--data-navy)",
    highlight: false,
  },
  {
    label: "FP8 Baseline (Stage 2)",
    toks: 76.4,
    note: "AL 2.62 · saturated at 230 GB/s",
    color: "var(--data-slate)",
    highlight: false,
  },
] as const;

const COMPOUND_BARS = [
  {
    label: "Stage 2 Base (Linear BF16)",
    mult: 1.0,
    toks: "50.8 tok/s",
    color: "var(--data-slate)",
    strong: false,
  },
  {
    label: "+ Dynamic Tree-8 & Lanes",
    mult: 1.21,
    toks: "61.4 tok/s",
    color: "var(--data-teal)",
    strong: false,
  },
  {
    label: "+ W6/FP8 Compression Only",
    mult: 1.81,
    toks: "91.8 tok/s",
    color: "var(--data-navy)",
    strong: false,
  },
  {
    label: "Measured Combined (Both)",
    mult: 2.34,
    toks: "118.9 tok/s",
    color: "var(--data-green)",
    strong: true,
  },
] as const;

const EXPECTED_MULT = 2.18;
const MAX_MULT = 2.5;

export default function RooflineBreakthroughSheet() {
  const [tab, setTab] = useState<TabId>("compression");

  return (
    <div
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
      {/* Header + Monochrome Tab Switcher */}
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
            Figure 2 · Moving the Roofline: Compression &amp; Dynamic Speculation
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
            {tab === "compression"
              ? "Why Protecting 25% of Weights Beats Uniform 4-Bit"
              : "Same-Budget Dynamic Trees & 1 + 1 > 2 Compounding"}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Roofline breakthrough views"
          style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}
        >
          {(
            [
              ["compression", "Weight & KV Compression"],
              ["tree", "Dynamic Tree (1 + 1 > 2)"],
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

      {/* Tab 1: Compression & Residual-Stream Writer Law */}
      {tab === "compression" ? (
        <div style={{ display: "grid", gap: "14px" }}>
          {/* Top card: Residual-Stream Writer Law */}
          <div
            style={{
              background: "var(--paper)",
              border: "1px solid var(--rule)",
              borderRadius: "4px",
              padding: "14px 16px",
              display: "grid",
              gap: "12px",
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                gap: "4px 12px",
                alignItems: "baseline",
              }}
            >
              <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--ink)" }}>
                The Residual-Stream Writer Law (Ling-3.0-Flash · 113 sensitivity sweeps)
              </span>
              <span className="mono" style={{ fontSize: "11px", color: "var(--ink-3)" }}>
                kda.o · shared_experts · mla.dense
              </span>
            </div>

            <div style={{ display: "grid", gap: "8px" }}>
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "11.5px",
                    marginBottom: "4px",
                  }}
                >
                  <span style={{ color: "var(--ink-2)" }}>Share of FP8 dense weight bytes</span>
                  <span className="mono" style={{ color: "var(--ink)" }}>
                    <strong style={{ color: "var(--data-rust)" }}>24.9%</strong> writers · 75.1%
                    norm/gated
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    height: "11px",
                    borderRadius: "2px",
                    overflow: "hidden",
                    border: "1px solid var(--rule)",
                  }}
                >
                  <div style={{ width: "24.9%", background: "var(--data-rust)" }} />
                  <div style={{ width: "75.1%", background: "var(--data-teal)", opacity: 0.85 }} />
                </div>
              </div>

              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "11.5px",
                    marginBottom: "4px",
                  }}
                >
                  <span style={{ color: "var(--ink-2)" }}>Share of 4-bit KL divergence drift</span>
                  <span className="mono" style={{ color: "var(--ink)" }}>
                    <strong style={{ color: "var(--data-rust)" }}>65.6%</strong> writers · 34.4%
                    norm/gated
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    height: "11px",
                    borderRadius: "2px",
                    overflow: "hidden",
                    border: "1px solid var(--rule)",
                  }}
                >
                  <div style={{ width: "65.6%", background: "var(--data-rust)" }} />
                  <div style={{ width: "34.4%", background: "var(--data-teal)", opacity: 0.85 }} />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom card: Real 35K/2K Speculative Throughput Pareto */}
          <div
            style={{
              background: "var(--paper)",
              border: "1px solid var(--rule)",
              borderRadius: "4px",
              padding: "14px 16px",
              display: "grid",
              gap: "11px",
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                gap: "4px 12px",
                alignItems: "baseline",
              }}
            >
              <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--ink)" }}>
                Real Speculative Throughput on GB10 (Ling-3.0 · 35K/2K, BS=1, rows=4)
              </span>
              <span
                className="mono"
                style={{ fontSize: "11px", color: "var(--data-green)", fontWeight: 600 }}
              >
                +11.0% over uniform W4
              </span>
            </div>

            {PARETO_BARS.map(bar => (
              <div key={bar.label} style={{ display: "grid", gap: "4px" }}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    gap: "2px 10px",
                    alignItems: "baseline",
                  }}
                >
                  <span
                    style={{
                      fontSize: "12.5px",
                      fontWeight: bar.highlight ? 600 : 500,
                      color: "var(--ink)",
                    }}
                  >
                    {bar.label}
                  </span>
                  <span
                    className="mono"
                    style={{
                      fontSize: "12px",
                      fontWeight: 600,
                      color: bar.highlight ? "var(--data-green)" : "var(--ink)",
                    }}
                  >
                    {bar.toks.toFixed(2)} tok/s
                  </span>
                </div>
                <div
                  style={{
                    height: "9px",
                    background: "var(--sheet)",
                    border: "1px solid var(--rule)",
                    borderRadius: "2px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${(bar.toks / 108) * 100}%`,
                      height: "100%",
                      background: bar.color,
                    }}
                  />
                </div>
                <div className="mono" style={{ fontSize: "11px", color: "var(--ink-3)" }}>
                  {bar.note}
                </div>
              </div>
            ))}
          </div>

          {/* Crisp 1-line KV callout for Qwen4-35B */}
          <div
            className="mono"
            style={{
              fontSize: "11.5px",
              lineHeight: 1.55,
              color: "var(--ink-2)",
              background: "var(--paper-elevated)",
              border: "1px solid var(--rule)",
              borderRadius: "4px",
              padding: "10px 13px",
            }}
          >
            <strong style={{ color: "var(--ink)" }}>Same principle on Qwen4-35B KV:</strong> keeping
            sparse Top-512 indexers in exact BF16 while quantizing Main KV to Per-Head FP8 cuts 1M
            KV by <strong style={{ color: "var(--ink)" }}>-42.6% (-9.84 GiB)</strong> and drops 1M
            round latency{" "}
            <strong style={{ color: "var(--data-green)" }}>52.5 → 31.4 ms (-40.2%)</strong> by
            clearing GB10&apos;s THP TLB cliff.
          </div>
        </div>
      ) : (
        /* Tab 2: Same-Budget Dynamic Tree + 1 + 1 > 2 Compounding */
        <div style={{ display: "grid", gap: "14px" }}>
          {/* Clean full-width SVG Schematic */}
          <div
            style={{
              background: "var(--paper)",
              border: "1px solid var(--rule)",
              borderRadius: "4px",
              padding: "14px 16px",
            }}
          >
            <div
              style={{
                fontSize: "13px",
                fontWeight: 600,
                color: "var(--ink)",
                marginBottom: "8px",
              }}
            >
              Fixed Verification Budget (M = 8 on Qwen4 · M = 4 on Ling-3.0): Branch Without Adding
              MoE Cost
            </div>
            <svg
              viewBox="0 0 620 144"
              role="img"
              aria-label="Comparison of a linear depth-7 speculative chain wasting deep slots versus a same-budget dynamic tree where sibling forks reuse MoE experts"
              style={{ width: "100%", height: "auto", display: "block" }}
            >
              {/* Row 1: Linear Chain */}
              <text
                x="4"
                y="18"
                fontFamily="var(--font-sans)"
                fontSize="11.5"
                fontWeight="600"
                fill="var(--ink)"
              >
                Linear Chain (depth 7)
              </text>
              <text
                x="616"
                y="18"
                textAnchor="end"
                fontFamily="var(--font-mono)"
                fontSize="10.5"
                fill="var(--data-rust)"
              >
                low-p tail wastes slots &amp; fires distinct experts
              </text>

              {[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
                const x = 28 + i * 76;
                const y = 42;
                const isTail = i >= 4;
                return (
                  <g key={i}>
                    {i > 0 && (
                      <line
                        x1={x - 62}
                        y1={y}
                        x2={x - 14}
                        y2={y}
                        stroke={isTail ? "var(--data-rust)" : "var(--ink-3)"}
                        strokeWidth="1.4"
                        strokeDasharray={isTail ? "4 3" : undefined}
                      />
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r="13"
                      fill={i === 0 ? "var(--ink)" : isTail ? "var(--paper)" : "var(--sheet)"}
                      stroke={i === 0 ? "var(--ink)" : isTail ? "var(--data-rust)" : "var(--ink-2)"}
                      strokeWidth="1.4"
                      strokeDasharray={isTail ? "3 2" : undefined}
                    />
                    <text
                      x={x}
                      y={y + 4}
                      textAnchor="middle"
                      fontFamily="var(--font-mono)"
                      fontSize="10"
                      fontWeight="600"
                      fill={i === 0 ? "var(--paper)" : isTail ? "var(--data-rust)" : "var(--ink)"}
                    >
                      {i === 0 ? "r0" : `d${i}`}
                    </text>
                  </g>
                );
              })}

              {/* Divider */}
              <line x1="4" y1="68" x2="616" y2="68" stroke="var(--rule)" strokeWidth="1" />

              {/* Row 2: Same-Budget Dynamic Tree */}
              <text
                x="4"
                y="88"
                fontFamily="var(--font-sans)"
                fontSize="11.5"
                fontWeight="600"
                fill="var(--ink)"
              >
                Same-Budget Dynamic Tree (M = 8)
              </text>
              <text
                x="616"
                y="88"
                textAnchor="end"
                fontFamily="var(--font-mono)"
                fontSize="10.5"
                fill="var(--data-green)"
              >
                siblings share prefix hidden states → -3.785 experts/round
              </text>

              {/* Sibling highlight box */}
              <rect
                x="110"
                y="95"
                width="104"
                height="44"
                rx="4"
                fill="var(--data-green)"
                fillOpacity="0.1"
                stroke="var(--data-green)"
                strokeWidth="1"
                strokeDasharray="3 2"
              />

              {/* Edges */}
              <line
                x1="41"
                y1="117"
                x2="117"
                y2="108"
                stroke="var(--data-green)"
                strokeWidth="1.5"
              />
              <line
                x1="41"
                y1="117"
                x2="117"
                y2="127"
                stroke="var(--data-green)"
                strokeWidth="1.5"
              />
              <line
                x1="143"
                y1="108"
                x2="237"
                y2="108"
                stroke="var(--data-teal)"
                strokeWidth="1.4"
              />
              <line
                x1="263"
                y1="108"
                x2="347"
                y2="108"
                stroke="var(--data-teal)"
                strokeWidth="1.4"
              />
              <line
                x1="373"
                y1="108"
                x2="457"
                y2="108"
                stroke="var(--data-teal)"
                strokeWidth="1.4"
              />
              <line
                x1="143"
                y1="127"
                x2="237"
                y2="127"
                stroke="var(--data-teal)"
                strokeWidth="1.4"
              />
              <line
                x1="263"
                y1="127"
                x2="347"
                y2="127"
                stroke="var(--data-teal)"
                strokeWidth="1.4"
              />

              {/* Root */}
              <circle cx="28" cy="117" r="13" fill="var(--ink)" />
              <text
                x="28"
                y="121"
                textAnchor="middle"
                fontFamily="var(--font-mono)"
                fontSize="10"
                fontWeight="600"
                fill="var(--paper)"
              >
                r0
              </text>

              {/* Sibling nodes s1, s2 */}
              {[
                { cx: 130, cy: 108, label: "s1" },
                { cx: 130, cy: 127, label: "s2" },
              ].map(n => (
                <g key={n.label}>
                  <circle cx={n.cx} cy={n.cy} r="10.5" fill="var(--data-green)" />
                  <text
                    x={n.cx}
                    y={n.cy + 3.5}
                    textAnchor="middle"
                    fontFamily="var(--font-mono)"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="var(--paper)"
                  >
                    {n.label}
                  </text>
                </g>
              ))}
              <text
                x="166"
                y="120"
                fontFamily="var(--font-mono)"
                fontSize="9"
                fill="var(--data-green)"
                fontWeight="600"
              >
                shared
              </text>

              {/* Branch continuations */}
              {[
                { cx: 250, cy: 108, label: "a1" },
                { cx: 360, cy: 108, label: "a2" },
                { cx: 470, cy: 108, label: "a3" },
                { cx: 250, cy: 127, label: "b1" },
                { cx: 360, cy: 127, label: "b2" },
              ].map(n => (
                <g key={n.label}>
                  <circle
                    cx={n.cx}
                    cy={n.cy}
                    r="10.5"
                    fill="var(--sheet)"
                    stroke="var(--data-teal)"
                    strokeWidth="1.4"
                  />
                  <text
                    x={n.cx}
                    y={n.cy + 3.5}
                    textAnchor="middle"
                    fontFamily="var(--font-mono)"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="var(--ink)"
                  >
                    {n.label}
                  </text>
                </g>
              ))}
              <text x="502" y="120" fontFamily="var(--font-mono)" fontSize="10" fill="var(--ink-3)">
                -1.2..-1.4 ms DRAM
              </text>
            </svg>
          </div>

          {/* Super-Multiplicative Compounding Bars */}
          <div
            style={{
              background: "var(--paper)",
              border: "1px solid var(--rule)",
              borderRadius: "4px",
              padding: "14px 16px",
              display: "grid",
              gap: "10px",
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                gap: "4px 12px",
                alignItems: "baseline",
              }}
            >
              <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--ink)" }}>
                Super-Multiplicative Compounding (Qwen4-35B · Open T = 0.8, BS = 1)
              </span>
              <span
                className="mono"
                style={{ fontSize: "11px", color: "var(--data-amber)", fontWeight: 600 }}
              >
                | Expected C × S = 2.18×
              </span>
            </div>

            {COMPOUND_BARS.map(b => (
              <div key={b.label} style={{ display: "grid", gap: "4px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "8px",
                    fontSize: "12px",
                  }}
                >
                  <span style={{ fontWeight: b.strong ? 600 : 500, color: "var(--ink)" }}>
                    {b.label}
                  </span>
                  <span
                    className="mono"
                    style={{
                      fontWeight: 600,
                      color: b.strong ? "var(--data-green)" : "var(--ink)",
                    }}
                  >
                    {b.mult.toFixed(2)}×{" "}
                    <span style={{ color: "var(--ink-3)", fontWeight: 400 }}>({b.toks})</span>
                  </span>
                </div>
                <div
                  style={{
                    position: "relative",
                    height: "11px",
                    background: "var(--sheet)",
                    border: "1px solid var(--rule)",
                    borderRadius: "2px",
                  }}
                >
                  <div
                    style={{
                      width: `${(b.mult / MAX_MULT) * 100}%`,
                      height: "100%",
                      background: b.color,
                      borderRadius: "1px",
                    }}
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      left: `${(EXPECTED_MULT / MAX_MULT) * 100}%`,
                      top: "-3px",
                      bottom: "-3px",
                      borderLeft: "1.5px dashed var(--data-amber)",
                    }}
                  />
                </div>
              </div>
            ))}

            <div
              className="mono"
              style={{ fontSize: "11px", color: "var(--ink-3)", marginTop: "2px" }}
            >
              Also observed at 32K T=0 (1.76× vs 1.26× expected) and Ling-3.0 (2-lane overlap
              amplifies 1.7–2.4× once dense GEMMs compress). Widening Ling-3.0 to M=5 fires +3.3–3.8
              extra experts/layer and loses -3.0%..-4.9% TPS.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
