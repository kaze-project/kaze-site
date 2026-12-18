import { useState } from "react";

type TabId = "scaling" | "vmm";

const PF_LABELS = ["4K", "8K", "16K", "32K", "224K", "512K"] as const;
const DEC_LABELS = ["Short", "4K", "8K", "16K", "32K", "224K", "512K"] as const;

interface EngineCurve {
  id: string;
  name: string;
  note: string;
  color: string;
  strokeWidth: number;
  dashed?: boolean;
  pf: (number | null)[];
  dec: (number | null)[];
}

const CURVES: EngineCurve[] = [
  {
    id: "kern-edge",
    name: "kern-edge (1M)",
    note: "768K cfg",
    color: "var(--data-green)",
    strokeWidth: 2.5,
    pf: [8072, 9922, 10554, 10624, 7656, 4551],
    dec: [493.5, 449.4, 454.8, 424.5, 491.4, 476.7, 408.3],
  },
  {
    id: "qwengine",
    name: "qwengine (256K cap)",
    note: "256K cap",
    color: "var(--data-amber)",
    strokeWidth: 2.0,
    pf: [6760, 6793, 6823, 6837, 6757, null],
    dec: [428.5, 346.8, 391.9, 373.9, 464.3, 399.5, null],
  },
  {
    id: "extensa",
    name: "Extensa (1M)",
    note: "1M cap",
    color: "var(--data-teal)",
    strokeWidth: 1.8,
    pf: [2531, 4296, 4858, 5172, 5635, 4341],
    dec: [287.6, 229.2, 233.7, 247.8, 241.9, 193.9, 347.0],
  },
  {
    id: "smalltide",
    name: "SmallTide (1M)",
    note: "1M cap",
    color: "var(--data-slate)",
    strokeWidth: 1.8,
    dashed: true,
    pf: [2885, 3385, 3493, 3511, 1889, 1528],
    dec: [316.6, 235.8, 288.2, 290.1, 282.3, 221.6, 125.0],
  },
];

interface VmmFlipRow {
  label: string;
  regime: "serve" | "1m";
  defaultVal: string;
  preserveVal: string;
  defaultPct: number;
  preservePct: number;
  winner: "default" | "preserve";
  delta: string;
}

const VMM_ROWS: VmmFlipRow[] = [
  {
    label: "224K Live Prefill",
    regime: "serve",
    defaultVal: "7,656 tok/s",
    preserveVal: "4,180 tok/s",
    defaultPct: 100,
    preservePct: (4180 / 7656) * 100,
    winner: "default",
    delta: "-45% if experts locked",
  },
  {
    label: "224K Live Decode",
    regime: "serve",
    defaultVal: "476.7 tok/s",
    preserveVal: "379.3 tok/s",
    defaultPct: 100,
    preservePct: (379.3 / 476.7) * 100,
    winner: "default",
    delta: "-20% if experts locked",
  },
  {
    label: "512K Live Prefill",
    regime: "serve",
    defaultVal: "4,551 tok/s",
    preserveVal: "2,372 tok/s",
    defaultPct: 100,
    preservePct: (2372 / 4551) * 100,
    winner: "default",
    delta: "-48% if experts locked",
  },
  {
    label: "512K Live Decode",
    regime: "serve",
    defaultVal: "408.3 tok/s",
    preserveVal: "297.1 tok/s",
    defaultPct: 100,
    preservePct: (297.1 / 408.3) * 100,
    winner: "default",
    delta: "-27% if experts locked",
  },
  {
    label: "1M Spec Round (lower ms)",
    regime: "1m",
    defaultVal: "9.72 ms",
    preserveVal: "7.36 ms",
    defaultPct: (7.36 / 9.72) * 100,
    preservePct: 100,
    winner: "preserve",
    delta: "+32% faster (100% exp)",
  },
  {
    label: "1M Plain Decode (lower ms)",
    regime: "1m",
    defaultVal: "6.07 ms",
    preserveVal: "5.17 ms",
    defaultPct: (5.17 / 6.07) * 100,
    preservePct: 100,
    winner: "preserve",
    delta: "+18% faster (195 tok/s)",
  },
];

function buildPoints(
  values: (number | null)[],
  xAt: (i: number) => number,
  yAt: (v: number) => number
): string {
  return values
    .map((v, i) => (v === null ? null : `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`))
    .filter((s): s is string => s !== null)
    .join(" ");
}

export default function EdgeLongContextSheet() {
  const [tab, setTab] = useState<TabId>("scaling");

  // Shared plot dimensions for the 2 compact side-by-side SVGs
  const W = 320;
  const H = 204;
  const padL = 38;
  const padR = 38;
  const padT = 18;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const pfX = (i: number) => padL + (i / (PF_LABELS.length - 1)) * plotW;
  const pfY = (v: number) => padT + (1 - v / 12000) * plotH;
  const pfCapX = (pfX(4) + pfX(5)) / 2;

  const decX = (i: number) => padL + (i / (DEC_LABELS.length - 1)) * plotW;
  const decY = (v: number) => padT + (1 - v / 560) * plotH;
  const decCapX = (decX(5) + decX(6)) / 2;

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
        <div style={{ minWidth: 0, flex: "1 1 240px" }}>
          <div
            className="mono"
            style={{ fontSize: "11px", color: "var(--ink-3)", letterSpacing: "0.02em" }}
          >
            Figure 1 · Long-Context Scaling &amp; Elastic VMM Policy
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
            {tab === "scaling"
              ? "Cold Prefill & Deep Decode Across 4K → 512K (DFlash2, T = 0)"
              : "Same-Binary A/B Flip: KV-First (≤ 512K) vs. Experts-First (1M)"}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Long-context figure views"
          style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}
        >
          {(
            [
              ["scaling", "4K → 512K Scaling"],
              ["vmm", "VMM Policy Flip (A/B)"],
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

      {tab === "scaling" ? (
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
            {CURVES.map(c => (
              <span key={c.id} style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <span
                  style={{
                    width: "14px",
                    height: c.dashed ? "0px" : "2.5px",
                    borderTop: c.dashed ? `2px dashed ${c.color}` : "none",
                    background: c.dashed ? "transparent" : c.color,
                    display: "inline-block",
                  }}
                />
                <span
                  style={{
                    fontWeight: c.id === "kern-edge" ? 650 : 450,
                    color: c.id === "kern-edge" ? "var(--ink)" : "var(--ink-2)",
                  }}
                >
                  {c.name}
                </span>
              </span>
            ))}
          </div>

          {/* Two responsive panels */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "14px",
            }}
          >
            {/* Panel A: Cold Prefill */}
            <div
              style={{
                background: "var(--paper)",
                border: "1px solid var(--rule)",
                borderRadius: "4px",
                padding: "10px 10px 6px",
              }}
            >
              <div
                className="mono"
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "var(--ink)",
                  marginBottom: "4px",
                }}
              >
                A. Cold Prefill (tok/s, cache-busted)
              </div>
              <svg
                viewBox={`0 0 ${W} ${H}`}
                style={{ width: "100%", height: "auto", display: "block" }}
                role="img"
                aria-label="Cold prefill throughput from 4K to 512K"
              >
                {/* 256K cap zone */}
                <rect
                  x={pfCapX}
                  y={padT}
                  width={W - padR - pfCapX}
                  height={plotH}
                  fill="var(--data-rust-soft)"
                  opacity="0.55"
                />
                <line
                  x1={pfCapX}
                  y1={padT}
                  x2={pfCapX}
                  y2={padT + plotH}
                  stroke="var(--data-rust)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={pfCapX - 4}
                  y={padT + 11}
                  textAnchor="end"
                  fontSize="8.5"
                  fontFamily="var(--font-mono)"
                  fill="var(--data-rust)"
                >
                  256K cap →
                </text>

                {/* Y grid */}
                {[0, 3000, 6000, 9000, 12000].map(tick => {
                  const y = pfY(tick);
                  return (
                    <g key={tick}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={W - padR}
                        y2={y}
                        stroke="var(--rule)"
                        strokeWidth="0.7"
                        strokeDasharray={tick === 0 ? undefined : "2 3"}
                      />
                      <text
                        x={padL - 5}
                        y={y + 3}
                        textAnchor="end"
                        fontSize="9"
                        fontFamily="var(--font-mono)"
                        fill="var(--ink-3)"
                      >
                        {tick === 0 ? "0" : `${tick / 1000}K`}
                      </text>
                    </g>
                  );
                })}

                {/* X labels */}
                {PF_LABELS.map((lbl, i) => (
                  <text
                    key={lbl}
                    x={pfX(i)}
                    y={H - 8}
                    textAnchor="middle"
                    fontSize="9"
                    fontFamily="var(--font-mono)"
                    fill="var(--ink-3)"
                  >
                    {lbl}
                  </text>
                ))}

                {/* Curves */}
                {CURVES.slice()
                  .reverse()
                  .map(c => (
                    <g key={c.id}>
                      <polyline
                        fill="none"
                        stroke={c.color}
                        strokeWidth={c.strokeWidth}
                        strokeDasharray={c.dashed ? "4 3" : undefined}
                        points={buildPoints(c.pf, pfX, pfY)}
                      />
                      {c.pf.map((v, i) =>
                        v === null ? null : (
                          <circle
                            key={i}
                            cx={pfX(i)}
                            cy={pfY(v)}
                            r={c.id === "kern-edge" ? 3.2 : 2.3}
                            fill={c.color}
                          />
                        )
                      )}
                    </g>
                  ))}

                {/* Key annotations */}
                <text
                  x={pfX(3)}
                  y={pfY(10624) - 7}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--data-green)"
                >
                  10.6K
                </text>
                <text
                  x={pfX(5) + 6}
                  y={pfY(4551) - 3}
                  textAnchor="start"
                  fontSize="9.2"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--data-green)"
                >
                  4,551
                </text>
                <text
                  x={pfX(5) + 6}
                  y={pfY(1528) + 3}
                  textAnchor="start"
                  fontSize="8.5"
                  fontFamily="var(--font-mono)"
                  fill="var(--data-slate)"
                >
                  1,528
                </text>
              </svg>
            </div>

            {/* Panel B: Deep Decode */}
            <div
              style={{
                background: "var(--paper)",
                border: "1px solid var(--rule)",
                borderRadius: "4px",
                padding: "10px 10px 6px",
              }}
            >
              <div
                className="mono"
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "var(--ink)",
                  marginBottom: "4px",
                }}
              >
                B. Deep Decode at Context Depth (tok/s)
              </div>
              <svg
                viewBox={`0 0 ${W} ${H}`}
                style={{ width: "100%", height: "auto", display: "block" }}
                role="img"
                aria-label="Deep decode throughput from Short to 512K"
              >
                {/* 256K cap zone */}
                <rect
                  x={decCapX}
                  y={padT}
                  width={W - padR - decCapX}
                  height={plotH}
                  fill="var(--data-rust-soft)"
                  opacity="0.55"
                />
                <line
                  x1={decCapX}
                  y1={padT}
                  x2={decCapX}
                  y2={padT + plotH}
                  stroke="var(--data-rust)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x={decCapX - 4}
                  y={padT + plotH - 7}
                  textAnchor="end"
                  fontSize="8.5"
                  fontFamily="var(--font-mono)"
                  fill="var(--data-rust)"
                >
                  256K cap →
                </text>

                {/* Y grid */}
                {[0, 140, 280, 420, 560].map(tick => {
                  const y = decY(tick);
                  return (
                    <g key={tick}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={W - padR}
                        y2={y}
                        stroke="var(--rule)"
                        strokeWidth="0.7"
                        strokeDasharray={tick === 0 ? undefined : "2 3"}
                      />
                      <text
                        x={padL - 5}
                        y={y + 3}
                        textAnchor="end"
                        fontSize="9"
                        fontFamily="var(--font-mono)"
                        fill="var(--ink-3)"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                {/* X labels */}
                {DEC_LABELS.map((lbl, i) => (
                  <text
                    key={lbl}
                    x={decX(i)}
                    y={H - 8}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontFamily="var(--font-mono)"
                    fill="var(--ink-3)"
                  >
                    {lbl}
                  </text>
                ))}

                {/* Curves */}
                {CURVES.slice()
                  .reverse()
                  .map(c => (
                    <g key={c.id}>
                      <polyline
                        fill="none"
                        stroke={c.color}
                        strokeWidth={c.strokeWidth}
                        strokeDasharray={c.dashed ? "4 3" : undefined}
                        points={buildPoints(c.dec, decX, decY)}
                      />
                      {c.dec.map((v, i) =>
                        v === null ? null : (
                          <circle
                            key={i}
                            cx={decX(i)}
                            cy={decY(v)}
                            r={c.id === "kern-edge" ? 3.2 : 2.3}
                            fill={c.color}
                          />
                        )
                      )}
                    </g>
                  ))}

                {/* Key annotations */}
                <text
                  x={decX(0) + 4}
                  y={decY(493.5) - 7}
                  textAnchor="start"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--data-green)"
                >
                  494
                </text>
                <text
                  x={decX(4)}
                  y={decY(491.4) - 7}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--data-green)"
                >
                  491
                </text>
                <text
                  x={decX(6) + 6}
                  y={decY(408.3) + 3}
                  textAnchor="start"
                  fontSize="9.2"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                  fill="var(--data-green)"
                >
                  408
                </text>
                <text
                  x={decX(6) + 6}
                  y={decY(347.0) + 3}
                  textAnchor="start"
                  fontSize="8.5"
                  fontFamily="var(--font-mono)"
                  fill="var(--data-teal)"
                >
                  347
                </text>
                <text
                  x={decX(6) + 6}
                  y={decY(125.0) + 3}
                  textAnchor="start"
                  fontSize="8.5"
                  fontFamily="var(--font-mono)"
                  fill="var(--data-slate)"
                >
                  125
                </text>
              </svg>
            </div>
          </div>

          <p
            style={{
              fontSize: "12px",
              lineHeight: 1.55,
              color: "var(--ink-3)",
              margin: "10px 0 0",
            }}
          >
            Measured with <code className="mono">llm-serving-bench v3.3</code> (
            <code className="mono">bs = 1</code>, <code className="mono">450 W</code>,{" "}
            <code className="mono">reasoning_effort = high</code>).{" "}
            <code className="mono">qwengine</code> caps static VRAM KV at 256K;{" "}
            <code className="mono">kern-edge</code> holds <strong>408.3 tok/s</strong> decode and{" "}
            <strong>147 ms</strong> follow-up TTFT at 512K.
          </p>
        </div>
      ) : (
        <div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px 18px",
              marginBottom: "12px",
              fontSize: "11.5px",
              color: "var(--ink-2)",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <span
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "2px",
                  background: "var(--data-green)",
                }}
              />
              <span>
                Default (<code className="mono">preserve_expert_cache = false</code>)
              </span>
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <span
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "2px",
                  background: "var(--data-navy)",
                }}
              />
              <span>
                <code className="mono">--preserve-expert-cache</code> (100% experts locked)
              </span>
            </span>
          </div>

          <div style={{ display: "grid", gap: "10px" }}>
            {VMM_ROWS.map((row, idx) => (
              <div key={row.label}>
                {idx === 4 && (
                  <div
                    className="mono"
                    style={{
                      fontSize: "10.5px",
                      color: "var(--data-amber)",
                      letterSpacing: "0.04em",
                      textAlign: "center",
                      padding: "6px 0",
                      margin: "4px 0 8px",
                      borderTop: "1px dashed var(--data-amber)",
                      borderBottom: "1px dashed var(--data-amber)",
                      background: "var(--data-amber-soft)",
                      borderRadius: "3px",
                    }}
                  >
                    PAST 576K VRAM KV CAPACITY — REGIME FLIPS TO EXPERTS-FIRST
                  </div>
                )}

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    gap: "8px",
                    marginBottom: "4px",
                  }}
                >
                  <span style={{ fontSize: "12.5px", fontWeight: 600, color: "var(--ink)" }}>
                    {row.label}
                  </span>
                  <span
                    className="mono"
                    style={{
                      fontSize: "11px",
                      fontWeight: 600,
                      color: row.winner === "default" ? "var(--data-rust)" : "var(--data-navy)",
                    }}
                  >
                    {row.delta}
                  </span>
                </div>

                {/* Bar 1: Default */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "82px minmax(0, 1fr) 82px",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "3px",
                  }}
                >
                  <span className="mono" style={{ fontSize: "10.5px", color: "var(--ink-3)" }}>
                    Default
                  </span>
                  <div
                    style={{
                      height: "10px",
                      background: "var(--paper-elevated)",
                      borderRadius: "2px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${row.defaultPct.toFixed(1)}%`,
                        height: "100%",
                        background:
                          row.winner === "default" ? "var(--data-green)" : "var(--data-slate)",
                        borderRadius: "2px",
                      }}
                    />
                  </div>
                  <span
                    className="mono"
                    style={{
                      fontSize: "11px",
                      textAlign: "right",
                      fontWeight: row.winner === "default" ? 700 : 400,
                      color: row.winner === "default" ? "var(--ink)" : "var(--ink-3)",
                    }}
                  >
                    {row.defaultVal}
                  </span>
                </div>

                {/* Bar 2: Preserve */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "82px minmax(0, 1fr) 82px",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <span className="mono" style={{ fontSize: "10.5px", color: "var(--ink-3)" }}>
                    Preserve
                  </span>
                  <div
                    style={{
                      height: "10px",
                      background: "var(--paper-elevated)",
                      borderRadius: "2px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${row.preservePct.toFixed(1)}%`,
                        height: "100%",
                        background:
                          row.winner === "preserve" ? "var(--data-navy)" : "var(--data-slate)",
                        opacity: row.winner === "preserve" ? 1 : 0.65,
                        borderRadius: "2px",
                      }}
                    />
                  </div>
                  <span
                    className="mono"
                    style={{
                      fontSize: "11px",
                      textAlign: "right",
                      fontWeight: row.winner === "preserve" ? 700 : 400,
                      color: row.winner === "preserve" ? "var(--ink)" : "var(--ink-3)",
                    }}
                  >
                    {row.preserveVal}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <p
            style={{
              fontSize: "12px",
              lineHeight: 1.55,
              color: "var(--ink-3)",
              margin: "12px 0 0",
            }}
          >
            Controlled A/B on the exact same <code className="mono">kern-edge@638467d</code> binary.
            Below 512K, contiguous <code className="mono">1.73 MB</code> UVA expert bursts beat
            scattered PCIe reads into spilled tail KV; past 576K, KV spills regardless and keeping
            100% of experts resident flips to a <strong>+32%</strong> win.
          </p>
        </div>
      )}
    </div>
  );
}
