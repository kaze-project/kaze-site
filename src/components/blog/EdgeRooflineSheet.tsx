import { useState } from "react";

type TabId = "roofline" | "sol";

interface SolRow {
  scenario: string;
  basePct: number;
  finalPct: number;
  finalMs: string;
  tier: "closed" | "decode" | "prefill";
}

const SOL_ROWS: SolRow[] = [
  {
    scenario: "spec_ctx4k (adaptive m*)",
    basePct: 66.3,
    finalPct: 112.6,
    finalMs: "6.96 ms",
    tier: "closed",
  },
  {
    scenario: "spec_ctx1m (adaptive m*)",
    basePct: 62.3,
    finalPct: 111.6,
    finalMs: "7.36 ms",
    tier: "closed",
  },
  {
    scenario: "guard_decode_b4_ctx4k",
    basePct: 72.9,
    finalPct: 97.4,
    finalMs: "6.34 ms",
    tier: "closed",
  },
  {
    scenario: "decode_b4_ctx32k",
    basePct: 79.0,
    finalPct: 96.2,
    finalMs: "6.47 ms",
    tier: "closed",
  },
  {
    scenario: "guard_decode_ctx1k (B=1)",
    basePct: 60.1,
    finalPct: 84.1,
    finalMs: "4.57 ms",
    tier: "decode",
  },
  {
    scenario: "decode_b2_ctx32k (B=2)",
    basePct: 70.5,
    finalPct: 83.2,
    finalMs: "5.61 ms",
    tier: "decode",
  },
  {
    scenario: "decode_b1_ctx32k (B=1)",
    basePct: 65.5,
    finalPct: 82.3,
    finalMs: "4.70 ms",
    tier: "decode",
  },
  {
    scenario: "guard_decode_ctx1m (B=1)",
    basePct: 55.3,
    finalPct: 82.1,
    finalMs: "5.17 ms",
    tier: "decode",
  },
  {
    scenario: "guard_decode_ctx128k (B=1)",
    basePct: 65.2,
    finalPct: 81.4,
    finalMs: "4.79 ms",
    tier: "decode",
  },
  {
    scenario: "guard_prefill_256",
    basePct: 70.3,
    finalPct: 71.4,
    finalMs: "38.6 ms",
    tier: "prefill",
  },
  {
    scenario: "prefill_4k (W4A16)",
    basePct: 40.9,
    finalPct: 45.7,
    finalMs: "325 ms",
    tier: "prefill",
  },
  {
    scenario: "prefill_tail_64k (W4A16)",
    basePct: 29.0,
    finalPct: 37.8,
    finalMs: "394 ms",
    tier: "prefill",
  },
];

export default function EdgeRooflineSheet() {
  const [tab, setTab] = useState<TabId>("roofline");

  // Log-log SVG mapping: AI in [1, 900], TFLOPS in [0.85, 320]
  const W = 620;
  const H = 290;
  const padL = 50;
  const padR = 20;
  const padT = 18;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const logXMin = Math.log10(1);
  const logXMax = Math.log10(900);
  const logYMin = Math.log10(0.85);
  const logYMax = Math.log10(320);

  const sx = (ai: number) => padL + ((Math.log10(ai) - logXMin) / (logXMax - logXMin)) * plotW;
  const sy = (tf: number) => padT + (1 - (Math.log10(tf) - logYMin) / (logYMax - logYMin)) * plotH;

  const ridgeAI = 171.4 / 0.9059; // ~189.2 FLOP/B

  const tierColor = (tier: SolRow["tier"]) => {
    if (tier === "closed") return "var(--data-green)";
    if (tier === "decode") return "var(--data-navy)";
    return "var(--data-amber)";
  };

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
            Figure 2 · RTX 4090 (24 GB, sm_89) Hardware Roofline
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
              ? "Decode Hits the Calibrated 905.9 GB/s GDDR6X Ceiling"
              : "Level-1 %SOL Convergence Across 12 Scenarios (52e3eab → 638467d)"}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Roofline figure views"
          style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}
        >
          {(
            [
              ["roofline", "System Roofline"],
              ["sol", "%SOL Convergence"],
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
              aria-label="Log-log RTX 4090 roofline plot showing Decode B=1, B=2, B=4 on the 905.9 GB/s bandwidth roof and Prefill 4K and 64K near the W4A16 ceiling"
            >
              {/* Grid lines */}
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
              {[1, 10, 100].map(v => {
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

              {/* Ridge vertical dotted line */}
              <line
                x1={sx(ridgeAI)}
                y1={sy(171.4)}
                x2={sx(ridgeAI)}
                y2={padT + plotH}
                stroke="var(--ink-4)"
                strokeWidth="1"
                strokeDasharray="2 3"
              />
              <text
                x={sx(ridgeAI) + 5}
                y={padT + plotH - 6}
                fontSize="9"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
              >
                Ridge 189 F/B
              </text>

              {/* cuBLASLt BF16 M=128 per-expert ref line */}
              <line
                x1={sx(66.3 / 0.9059)}
                y1={sy(66.3)}
                x2={W - padR}
                y2={sy(66.3)}
                stroke="var(--ink-4)"
                strokeWidth="1.2"
                strokeDasharray="5 4"
              />
              <text
                x={sx(ridgeAI) - 6}
                y={sy(66.3) + 12}
                textAnchor="end"
                fontSize="8.3"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
              >
                BF16 M=128
              </text>
              <text
                x={sx(ridgeAI) - 6}
                y={sy(66.3) + 22}
                textAnchor="end"
                fontSize="8.3"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
              >
                (66.3 TF)
              </text>

              {/* Calibrated RTX 4090 Roofline ceiling */}
              <polyline
                fill="none"
                stroke="var(--ink)"
                strokeWidth="2.4"
                points={`${sx(1).toFixed(1)},${sy(0.9059).toFixed(1)} ${sx(ridgeAI).toFixed(1)},${sy(171.4).toFixed(1)} ${sx(900).toFixed(1)},${sy(171.4).toFixed(1)}`}
              />
              <text
                x={sx(ridgeAI) + 4}
                y={sy(171.4) - 6}
                fontSize="9.5"
                fontWeight="600"
                fontFamily="var(--font-mono)"
                fill="var(--ink)"
              >
                171.4 TFLOPS (BF16)
              </text>

              {/* Slope annotation aligned strictly parallel (-26 deg) in clear upper-left space */}
              <text
                x={155}
                y={184}
                transform="rotate(-26, 155, 184)"
                fontSize="9.2"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
              >
                905.9 GB/s GDDR6X roof
              </text>

              {/* Operating points */}
              {/* Decode B=1 (32K): AI=2.05, TF=1.53 */}
              <rect
                x={sx(2.05) - 4}
                y={sy(1.53) - 4}
                width="8"
                height="8"
                transform={`rotate(45 ${sx(2.05)} ${sy(1.53)})`}
                fill="var(--data-navy)"
              />
              <line
                x1={sx(2.05) + 5}
                y1={sy(1.53)}
                x2={sx(4.4)}
                y2={sy(1.35)}
                stroke="var(--data-navy)"
                strokeWidth="0.9"
              />
              <text
                x={sx(4.6)}
                y={sy(1.35) + 3}
                fontSize="9.5"
                fontFamily="var(--font-mono)"
                fill="var(--data-navy)"
              >
                Decode B=1 · 745 GB/s (82.3% SOL)
              </text>

              {/* Decode B=2 (32K): AI=3.45, TF=2.60 */}
              <rect x={sx(3.45) - 4} y={sy(2.6) - 4} width="8" height="8" fill="var(--data-navy)" />
              <line
                x1={sx(3.45) + 5}
                y1={sy(2.6)}
                x2={sx(7.6)}
                y2={sy(2.6)}
                stroke="var(--data-navy)"
                strokeWidth="0.9"
              />
              <text
                x={sx(8.0)}
                y={sy(2.6) + 3}
                fontSize="9.5"
                fontFamily="var(--font-mono)"
                fill="var(--data-navy)"
              >
                Decode B=2 · 753 GB/s (83.2% SOL)
              </text>

              {/* Decode B=4 (32K): AI=5.15, TF=4.48 (CLOSED) */}
              <rect
                x={sx(5.15) - 4.8}
                y={sy(4.48) - 4.8}
                width="9.6"
                height="9.6"
                transform={`rotate(45 ${sx(5.15)} ${sy(4.48)})`}
                fill="var(--data-green)"
              />
              <line
                x1={sx(5.15) + 6}
                y1={sy(4.48)}
                x2={sx(11.5)}
                y2={sy(5.1)}
                stroke="var(--data-green)"
                strokeWidth="1"
              />
              <text
                x={sx(12.2)}
                y={sy(5.1) + 3}
                fontSize="10"
                fontWeight="700"
                fontFamily="var(--font-mono)"
                fill="var(--data-green)"
              >
                Decode B=4 · 869 GB/s (96.2% CLOSED)
              </text>

              {/* Prefill 4K: AI=305, TF=76.4 */}
              <circle cx={sx(305)} cy={sy(76.4)} r="4.6" fill="var(--data-amber)" />
              <line
                x1={sx(305) - 4}
                y1={sy(76.4) - 3}
                x2={446}
                y2={48}
                stroke="var(--data-amber)"
                strokeWidth="0.9"
              />
              <text
                x={442}
                y={51}
                textAnchor="end"
                fontSize="9.5"
                fontWeight="650"
                fontFamily="var(--font-mono)"
                fill="var(--data-amber)"
              >
                Prefill 4K · 76.4 TF
              </text>

              {/* Prefill 64K tail: AI=305, TF=64.7 */}
              <polygon
                points={`${sx(305)},${sy(64.7) - 5} ${sx(305) - 5},${sy(64.7) + 4} ${sx(305) + 5},${sy(64.7) + 4}`}
                fill="var(--data-amber)"
              />
              <line
                x1={sx(305)}
                y1={sy(64.7) + 6}
                x2={sx(305)}
                y2={114}
                stroke="var(--data-amber)"
                strokeWidth="0.9"
              />
              <text
                x={594}
                y={125}
                textAnchor="end"
                fontSize="9.5"
                fontWeight="600"
                fontFamily="var(--font-mono)"
                fill="var(--data-amber)"
              >
                Prefill 64K · 64.7 TF
              </text>
              <text
                x={594}
                y={138}
                textAnchor="end"
                fontSize="8.6"
                fontFamily="var(--font-mono)"
                fill="var(--ink-3)"
              >
                (sm_89 W4A16 · M_e = 64)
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
                Arithmetic Intensity (FLOPs / VRAM Byte)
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
                Throughput (TFLOPS)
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
                k: "B = 1 Plain Decode (1K–1M)",
                v: "81.4–85.1% SOL",
                sub: "4.52 ms vs 3.85 ms floor · lm_head 924 GB/s",
              },
              {
                k: "B = 4 Concurrent Decode",
                v: "96.2–97.4% CLOSED",
                sub: "618–636 tok/s · 0.16 ms from byte floor",
              },
              {
                k: "Speculative Round (1K–1M)",
                v: "6.96–7.36 ms",
                sub: "0.01 ms graph bubble · 110.8–112.6% static K=8",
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
          {/* Legend */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px 16px",
              marginBottom: "12px",
              fontSize: "11.5px",
              color: "var(--ink-2)",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: "var(--data-slate)",
                }}
              />
              <span>
                Phase-1 Base (<code className="mono">52e3eab</code>)
              </span>
            </span>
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
                  background: "var(--data-navy)",
                }}
              />
              <span>Decode (81–84% SOL)</span>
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
              <span>Prefill (W4A16)</span>
            </span>
          </div>

          <div style={{ position: "relative", paddingTop: "18px" }}>
            {/* Reference labels */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(145px, 195px) minmax(0, 1fr) 62px",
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
                    left: `${((85 - 20) / 105) * 100}%`,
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
                    left: `${((100 - 20) / 105) * 100}%`,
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
                Final
              </div>
            </div>

            <div style={{ display: "grid", gap: "7px" }}>
              {SOL_ROWS.map(r => {
                const x0 = Math.max(0, ((r.basePct - 20) / 105) * 100);
                const x1 = Math.min(100, ((r.finalPct - 20) / 105) * 100);
                const x85 = ((85 - 20) / 105) * 100;
                const x100 = ((100 - 20) / 105) * 100;
                const col = tierColor(r.tier);

                return (
                  <div
                    key={r.scenario}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(145px, 195px) minmax(0, 1fr) 62px",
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
                      {r.scenario}
                    </div>

                    <div
                      style={{
                        position: "relative",
                        height: "16px",
                        background: "var(--paper-elevated)",
                        borderRadius: "2px",
                      }}
                    >
                      {/* >=85% closed zone tint */}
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
                      {/* 85% and 100% lines */}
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

                      {/* Connecting segment */}
                      <div
                        style={{
                          position: "absolute",
                          left: `${x0}%`,
                          width: `${Math.max(0.8, x1 - x0)}%`,
                          top: "7px",
                          height: "2px",
                          background: col,
                        }}
                      />
                      {/* Start dot */}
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
                      {/* End diamond */}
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
                      style={{ fontSize: "11px", fontWeight: 700, textAlign: "right", color: col }}
                    >
                      {r.finalPct.toFixed(1)}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p
            style={{
              fontSize: "12px",
              lineHeight: 1.55,
              color: "var(--ink-3)",
              margin: "12px 0 0",
            }}
          >
            <code className="mono">spec_ctx*</code> exceeds 100% of the static{" "}
            <code className="mono">K = 8</code> analytical floor because in-graph adaptive{" "}
            <code className="mono">m*</code> prunes low-probability tail verify tokens before routed
            MoE execution.
          </p>
        </div>
      )}
    </div>
  );
}
