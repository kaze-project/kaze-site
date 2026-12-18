import { useState } from "react";
import type { BringupEfficiency, BringupRunRecord } from "../../data/rsi/bringupTimelines";

interface Props {
  runLabel: string;
  efficiency: BringupEfficiency;
  telemetry: BringupRunRecord["telemetry"];
}

const CAT_COLOR: Record<string, string> = {
  evals: "var(--data-teal)",
  coding: "var(--data-navy)",
  invariants: "var(--data-rust)",
  bench: "var(--data-amber)",
  profile: "var(--data-amber)",
};

function fmtDur(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  if (s < 60) return `${s}s`;
  const totalMin = Math.round(s / 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

export default function RunEfficiencySheet({ runLabel, efficiency, telemetry }: Props) {
  const [activeCatIdx, setActiveCatIdx] = useState<number | null>(null);

  const totalSec = Math.max(1, efficiency.totalSec);
  const cats = efficiency.categories;
  const segs = [...efficiency.segments].sort((a, b) => b.seconds - a.seconds);

  // SVG Donut geometry
  const size = 168;
  const cx = size / 2;
  const cy = size / 2;
  const r = 60;
  const strokeW = 22;
  const circ = 2 * Math.PI * r;

  let accumFrac = 0;
  const arcs = cats.map((c, idx) => {
    const frac = c.seconds / totalSec;
    const gapPx = cats.length > 1 ? 1.8 : 0;
    const dashLen = Math.max(0.5, frac * circ - gapPx);
    const offset = -accumFrac * circ;
    accumFrac += frac;
    return { ...c, idx, dashLen, offset };
  });

  const activeCat = activeCatIdx !== null ? cats[activeCatIdx] : null;

  return (
    <div
      className="data-sheet"
      style={{
        fontFamily: "var(--font-sans)",
        padding: "clamp(14px, 2.6vw, 24px)",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "10px 16px",
          paddingBottom: "12px",
          borderBottom: "1px solid var(--rule)",
          marginBottom: "16px",
        }}
      >
        <div style={{ minWidth: 0, flex: "1 1 280px" }}>
          <div
            className="mono"
            style={{
              fontSize: "14px",
              fontWeight: 600,
              color: "var(--ink)",
              letterSpacing: "-0.015em",
            }}
          >
            Time &amp; Token Efficiency Breakdown · {runLabel}
          </div>
          <div
            style={{
              fontSize: "12.5px",
              color: "var(--ink-3)",
              marginTop: "2px",
              lineHeight: 1.45,
            }}
          >
            Wall-clock share by category (left) and ranked session/subagent segments sorted longest
            → shortest (right)
          </div>
        </div>

        <div
          className="mono"
          style={{
            fontSize: "12px",
            color: "var(--ink-2)",
            display: "flex",
            flexWrap: "wrap",
            gap: "6px 12px",
            alignItems: "center",
          }}
        >
          <span>
            <strong style={{ color: "var(--ink)" }}>{fmtDur(totalSec)}</strong> wall-clock
          </span>
          {efficiency.hasTokenTelemetry ? (
            <>
              <span style={{ color: "var(--ink-4)" }}>·</span>
              <span>
                <strong style={{ color: "var(--ink)" }}>{efficiency.nonCachedM.toFixed(2)}M</strong>{" "}
                non-cached tokens ({telemetry.cacheHitPct.toFixed(1)}% cache hit)
              </span>
            </>
          ) : (
            <>
              <span style={{ color: "var(--ink-4)" }}>·</span>
              <span style={{ color: "var(--ink-3)" }}>stage-level UTC log</span>
            </>
          )}
        </div>
      </div>

      {/* Main 2-Column Responsive Grid: Left (Donut + Token Ledger) + Right (Ranked Horizontal Bars) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
          gap: "18px 22px",
          alignItems: "stretch",
        }}
      >
        {/* Left Column: Donut Chart + Category Legend + Token & Agent Activity Summary */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            minWidth: 0,
          }}
        >
          <div
            style={{
              background: "var(--paper)",
              border: "1px solid var(--rule)",
              borderRadius: "4px",
              padding: "14px 16px",
              flex: "1 0 auto",
            }}
          >
            <div
              style={{
                fontSize: "12px",
                fontWeight: 600,
                color: "var(--ink)",
                marginBottom: "12px",
              }}
            >
              Wall-Clock Share by Activity Category
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "center",
                gap: "16px",
              }}
            >
              <svg
                viewBox={`0 0 ${size} ${size}`}
                width={size}
                height={size}
                role="img"
                aria-label={`Wall-clock category donut for ${runLabel}: ${cats.map(c => `${c.label} ${c.pct}%`).join(", ")}`}
                style={{ flexShrink: 0, display: "block", overflow: "visible" }}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill="none"
                  stroke="var(--rule)"
                  strokeWidth={strokeW}
                  opacity="0.45"
                />
                <g transform={`rotate(-90 ${cx} ${cy})`}>
                  {arcs.map(a => {
                    const isActive = activeCatIdx === a.idx;
                    const dimmed = activeCatIdx !== null && !isActive;
                    return (
                      <circle
                        key={a.label}
                        cx={cx}
                        cy={cy}
                        r={r}
                        fill="none"
                        stroke={a.color}
                        strokeWidth={isActive ? strokeW + 3 : strokeW}
                        strokeDasharray={`${a.dashLen.toFixed(2)} ${circ.toFixed(2)}`}
                        strokeDashoffset={a.offset.toFixed(2)}
                        opacity={dimmed ? 0.35 : 0.94}
                        style={{
                          cursor: "pointer",
                          transition: "opacity 0.15s ease, stroke-width 0.15s ease",
                        }}
                        onMouseEnter={() => setActiveCatIdx(a.idx)}
                        onMouseLeave={() => setActiveCatIdx(null)}
                        onClick={() => setActiveCatIdx(prev => (prev === a.idx ? null : a.idx))}
                      >
                        <title>{`${a.label}: ${fmtDur(a.seconds)} (${a.pct}%)`}</title>
                      </circle>
                    );
                  })}
                </g>
                {/* Center Readout */}
                <text
                  x={cx}
                  y={cy - 4}
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontSize="16"
                  fontWeight={700}
                  fill="var(--ink)"
                >
                  {activeCat ? `${activeCat.pct.toFixed(1)}%` : fmtDur(totalSec)}
                </text>
                <text
                  x={cx}
                  y={cy + 14}
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontSize="10.5"
                  fill="var(--ink-3)"
                >
                  {activeCat ? fmtDur(activeCat.seconds) : "total wall"}
                </text>
              </svg>

              {/* Legend */}
              <div style={{ display: "grid", gap: "8px", flex: "1 1 170px", minWidth: 0 }}>
                {cats.map((c, idx) => {
                  const isActive = activeCatIdx === idx;
                  return (
                    <button
                      key={c.label}
                      type="button"
                      onMouseEnter={() => setActiveCatIdx(idx)}
                      onMouseLeave={() => setActiveCatIdx(null)}
                      onClick={() => setActiveCatIdx(prev => (prev === idx ? null : idx))}
                      aria-pressed={isActive}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: "8px",
                        background: isActive ? "var(--sheet)" : "transparent",
                        border: isActive ? "1px solid var(--rule-strong)" : "1px solid transparent",
                        borderRadius: "4px",
                        padding: "4px 6px",
                        textAlign: "left",
                        cursor: "pointer",
                        color: "inherit",
                        fontFamily: "var(--font-sans)",
                      }}
                    >
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "7px",
                          minWidth: 0,
                        }}
                      >
                        <span
                          style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "2px",
                            background: c.color,
                            flexShrink: 0,
                            marginTop: "1px",
                          }}
                        />
                        <span style={{ fontSize: "12px", color: "var(--ink-2)", lineHeight: 1.35 }}>
                          {c.label}
                        </span>
                      </span>
                      <span
                        className="mono"
                        style={{
                          fontSize: "11.5px",
                          color: "var(--ink)",
                          fontWeight: 600,
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                        }}
                      >
                        {fmtDur(c.seconds)}{" "}
                        <span style={{ color: "var(--ink-3)", fontWeight: 400 }}>
                          ({c.pct.toFixed(1)}%)
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Balanced 2×2 Token & Agent Activity Sub-Card (lives in left column to balance desktop height) */}
          {efficiency.hasTokenTelemetry ? (
            <div
              style={{
                background: "var(--paper)",
                border: "1px solid var(--rule)",
                borderRadius: "4px",
                padding: "13px 16px",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "var(--ink)",
                  marginBottom: "10px",
                }}
              >
                Token &amp; Agent Activity Telemetry
              </div>
              <div
                className="mono"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  gap: "10px 14px",
                  fontSize: "11.5px",
                }}
              >
                <div>
                  <span style={{ color: "var(--ink-3)", display: "block", fontSize: "10.5px" }}>
                    Uncached Input
                  </span>
                  <strong style={{ color: "var(--ink)" }}>
                    {telemetry.uncachedInputM.toFixed(2)}M
                  </strong>{" "}
                  <span style={{ color: "var(--ink-3)" }}>
                    ({telemetry.cacheReadM.toFixed(1)}M cached)
                  </span>
                </div>
                <div>
                  <span style={{ color: "var(--ink-3)", display: "block", fontSize: "10.5px" }}>
                    Prompt Cache Hit
                  </span>
                  <strong style={{ color: "var(--ink)" }}>
                    {telemetry.cacheHitPct.toFixed(1)}%
                  </strong>{" "}
                  <span style={{ color: "var(--ink-3)" }}>({efficiency.compactions} compact)</span>
                </div>
                <div>
                  <span style={{ color: "var(--ink-3)", display: "block", fontSize: "10.5px" }}>
                    Output Tokens
                  </span>
                  <strong style={{ color: "var(--ink)" }}>{telemetry.outputK.toFixed(1)}K</strong>{" "}
                  <span style={{ color: "var(--ink-3)" }}>
                    ({efficiency.nonCachedM.toFixed(2)}M non-cached)
                  </span>
                </div>
                <div>
                  <span style={{ color: "var(--ink-3)", display: "block", fontSize: "10.5px" }}>
                    Agent Activity
                  </span>
                  <strong style={{ color: "var(--ink)" }}>{telemetry.turns}</strong> turns ·{" "}
                  <strong style={{ color: "var(--ink)" }}>{telemetry.rawToolCalls}</strong> tools
                </div>
              </div>
            </div>
          ) : (
            <div
              className="mono"
              style={{
                padding: "12px 14px",
                background: "var(--paper)",
                border: "1px solid var(--rule)",
                borderRadius: "4px",
                fontSize: "11.5px",
                lineHeight: 1.5,
                color: "var(--ink-3)",
              }}
            >
              Pre-telemetry run (2026-08-31): wall-clock segments reflect verified UTC bring-up
              timestamps; LLM token counters were not recorded for this earlier session.
            </div>
          )}
        </div>

        {/* Right Column: Ranked Horizontal Time-Share Bar Chart (Longest -> Shortest) */}
        <div
          style={{
            background: "var(--paper)",
            border: "1px solid var(--rule)",
            borderRadius: "4px",
            padding: "14px 16px",
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: "8px",
              marginBottom: "11px",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--ink)", minWidth: 0 }}>
              Ranked Execution Segments (Longest → Shortest)
            </span>
            <span
              className="mono"
              style={{
                fontSize: "10.5px",
                color: "var(--ink-3)",
                flexShrink: 0,
                whiteSpace: "nowrap",
              }}
            >
              share of {fmtDur(totalSec)}
            </span>
          </div>

          <div style={{ display: "grid", gap: "10px" }}>
            {segs.map(seg => {
              const barColor = CAT_COLOR[seg.category] || "var(--data-teal)";
              const widthPct = Math.max(2, Math.min(100, seg.pct));
              return (
                <div key={seg.label} style={{ display: "grid", gap: "3px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      gap: "8px",
                      fontSize: "12px",
                    }}
                  >
                    <span
                      style={{
                        color: "var(--ink)",
                        fontWeight: 550,
                        minWidth: 0,
                        flex: "1 1 auto",
                        lineHeight: 1.35,
                      }}
                    >
                      {seg.label}
                      {seg.isSubagent && (
                        <span
                          className="mono"
                          style={{
                            marginLeft: "6px",
                            fontSize: "10px",
                            padding: "0 5px",
                            borderRadius: "2px",
                            background: "var(--paper-elevated)",
                            border: "1px solid var(--rule)",
                            color: "var(--ink-3)",
                            fontWeight: 500,
                            whiteSpace: "nowrap",
                          }}
                        >
                          overlapped
                        </span>
                      )}
                    </span>
                    <span
                      className="mono"
                      style={{
                        fontSize: "11.5px",
                        color: "var(--ink)",
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                    >
                      {fmtDur(seg.seconds)}{" "}
                      <span style={{ color: "var(--ink-3)", fontWeight: 400 }}>
                        ({seg.pct.toFixed(1)}%)
                      </span>
                    </span>
                  </div>

                  <div
                    style={{
                      height: "7px",
                      background: "var(--sheet)",
                      border: "1px solid var(--rule)",
                      borderRadius: "2px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${widthPct.toFixed(1)}%`,
                        height: "100%",
                        background: barColor,
                        opacity: seg.isSubagent ? 0.65 : 0.9,
                      }}
                    />
                  </div>

                  <div
                    className="mono"
                    style={{
                      fontSize: "10.5px",
                      color: "var(--ink-3)",
                      lineHeight: 1.4,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {efficiency.hasTokenTelemetry && seg.tools > 0 && (
                      <span style={{ color: "var(--ink-2)" }}>
                        {seg.tools} tools · {seg.uncachedK.toFixed(0)}K in ·{" "}
                        {seg.outputK.toFixed(0)}K out —{" "}
                      </span>
                    )}
                    <span>{seg.note}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
