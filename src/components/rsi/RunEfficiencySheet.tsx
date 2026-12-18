import { useState } from "react";
import type { RunEfficiency } from "../../data/rsi/contract";

interface Props {
  runLabel: string;
  efficiency: RunEfficiency;
}

const CAT_COLOR: Record<string, string> = {
  evals: "var(--data-teal)",
  coding: "var(--data-navy)",
  llm: "var(--data-navy)",
  invariants: "var(--data-rust)",
  lock: "var(--data-rust)",
  bench: "var(--data-amber)",
  profile: "var(--data-amber)",
  land: "var(--data-amber)",
  io: "var(--data-slate)",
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

function fmtK(k: number): string {
  if (k >= 1000) return `${(k / 1000).toFixed(2)}M`;
  return `${k.toFixed(0)}K`;
}

export default function RunEfficiencySheet({ runLabel, efficiency }: Props) {
  const [activeCatIdx, setActiveCatIdx] = useState<number | null>(null);

  const { telemetry } = efficiency;
  const wallSec = Math.max(1, efficiency.totalSec);
  const agentSec = efficiency.agentSec;
  const isMultiAgent = Boolean(agentSec && agentSec > wallSec * 1.05);
  const concurrency = agentSec ? agentSec / wallSec : 1;

  const cats = efficiency.categories;
  const gpuBusySec = cats
    .filter(c => c.label.startsWith("GPU"))
    .reduce((acc, c) => acc + c.seconds, 0);
  const gpuBusyPct = (gpuBusySec / wallSec) * 100;

  // Sort segments strictly by non-cached tokens (uncachedK + outputK), most -> least
  const segsWithTok = efficiency.segments
    .map(seg => ({
      ...seg,
      tokK: Math.max(0, seg.uncachedK + seg.outputK),
    }))
    .sort((a, b) => b.tokK - a.tokK);

  const sumSegTokK = segsWithTok.reduce((acc, s) => acc + s.tokK, 0) || 1;

  // SVG Donut geometry (strictly 100% physical wall-clock)
  const size = 168;
  const cx = size / 2;
  const cy = size / 2;
  const r = 60;
  const strokeW = 22;
  const circ = 2 * Math.PI * r;

  const catSumSec = cats.reduce((acc, c) => acc + c.seconds, 0) || wallSec;
  let accumFrac = 0;
  const arcs = cats.map((c, idx) => {
    const frac = c.seconds / catSumSec;
    const gapPx = cats.length > 1 ? 1.8 : 0;
    const dashLen = Math.max(0.5, frac * circ - gapPx);
    const offset = -accumFrac * circ;
    accumFrac += frac;
    return { ...c, idx, dashLen, offset };
  });

  const activeCat = activeCatIdx !== null ? cats[activeCatIdx] : null;
  const outputDisplay =
    telemetry.outputK >= 1000
      ? `${(telemetry.outputK / 1000).toFixed(2)}M`
      : `${telemetry.outputK.toFixed(1)}K`;

  const lockSec = telemetry.gpuLockWaitSec ?? 0;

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
            Time &amp; Token Efficiency · {runLabel}
          </div>
          <div
            style={{
              fontSize: "12.5px",
              color: "var(--ink-3)",
              marginTop: "2px",
              lineHeight: 1.45,
            }}
          >
            {efficiency.wallBreakdown ? `${efficiency.wallBreakdown} — ` : ""}
            Where physical wall-clock went (left) vs where non-cached tokens went (right)
          </div>
        </div>

        <div
          className="mono"
          style={{
            fontSize: "12px",
            color: "var(--ink-2)",
            display: "flex",
            flexWrap: "wrap",
            gap: "6px 10px",
            alignItems: "center",
          }}
        >
          <span>
            <strong style={{ color: "var(--ink)" }}>{fmtDur(wallSec)}</strong> wall-clock
          </span>
          <span style={{ color: "var(--ink-4)" }}>·</span>
          <span>
            <strong style={{ color: "var(--ink)" }}>{efficiency.nonCachedM.toFixed(2)}M</strong>{" "}
            non-cached ({telemetry.cacheHitPct.toFixed(1)}% hit)
          </span>
        </div>
      </div>

      {/* Orthogonal 2-Column Split: Left = Physical Wall-Clock | Right = Non-Cached Tokens */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
          gap: "16px 20px",
          alignItems: "stretch",
        }}
      >
        {/* Left Card: Physical Wall-Clock Breakdown */}
        <div
          style={{
            background: "var(--paper)",
            border: "1px solid var(--rule)",
            borderRadius: "4px",
            padding: "14px 16px",
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "14px",
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "8px",
                marginBottom: "14px",
              }}
            >
              <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--ink)" }}>
                Time Efficiency (Wall-Clock)
              </span>
              <span
                className="mono"
                style={{
                  fontSize: "10.5px",
                  color: "var(--ink-3)",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                100% of {fmtDur(wallSec)}
              </span>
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
                aria-label={`Wall-clock breakdown for ${runLabel}: ${cats.map(c => `${c.label} ${c.pct}%`).join(", ")}`}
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
                <text
                  x={cx}
                  y={cy - 4}
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontSize="16"
                  fontWeight={700}
                  fill="var(--ink)"
                >
                  {activeCat ? `${activeCat.pct.toFixed(1)}%` : fmtDur(wallSec)}
                </text>
                <text
                  x={cx}
                  y={cy + 14}
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontSize="10.5"
                  fill="var(--ink-3)"
                >
                  {activeCat ? fmtDur(activeCat.seconds) : "wall-clock"}
                </text>
              </svg>

              <div style={{ display: "grid", gap: "8px", flex: "1 1 175px", minWidth: 0 }}>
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

          {/* Concise Wall-Clock / Multi-Agent Context Footer */}
          <div
            className="mono"
            style={{
              borderTop: "1px solid var(--rule)",
              paddingTop: "10px",
              fontSize: "11px",
              lineHeight: 1.55,
              color: "var(--ink-3)",
              display: "grid",
              gap: "3px",
            }}
          >
            {isMultiAgent && agentSec ? (
              <>
                {gpuBusySec > 0 && (
                  <div>
                    <strong style={{ color: "var(--ink)" }}>
                      GPU busy: {fmtDur(gpuBusySec)} ({gpuBusyPct.toFixed(0)}% of wall)
                    </strong>
                    {lockSec > 0 && (
                      <>
                        {" · "}
                        <span style={{ color: "var(--data-rust)", fontWeight: 600 }}>
                          {fmtDur(lockSec)} GPU lock wait
                        </span>
                      </>
                    )}
                  </div>
                )}
                <div>
                  Parallel work: {fmtDur(agentSec)} agent-time ({concurrency.toFixed(1)}×) ·{" "}
                  {telemetry.sessions ? `${telemetry.sessions} sess · ` : ""}
                  {telemetry.turns.toLocaleString()} turns
                  {telemetry.rawToolCalls > 0
                    ? ` · ${telemetry.rawToolCalls.toLocaleString()} tools`
                    : ""}
                  {telemetry.failedTools ? ` (${telemetry.failedTools} fail)` : ""}
                </div>
              </>
            ) : (
              <div>
                <strong style={{ color: "var(--ink)" }}>
                  {telemetry.turns.toLocaleString()} turns ·{" "}
                  {telemetry.rawToolCalls.toLocaleString()} tools
                </strong>
                {efficiency.compactions > 0
                  ? ` · ${efficiency.compactions} context compaction${efficiency.compactions > 1 ? "s" : ""}`
                  : ""}
              </div>
            )}
          </div>
        </div>

        {/* Right Card: Non-Cached Token Breakdown (Most -> Least) */}
        <div
          style={{
            background: "var(--paper)",
            border: "1px solid var(--rule)",
            borderRadius: "4px",
            padding: "14px 16px",
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "14px",
          }}
        >
          <div>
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
                Token Efficiency (Non-Cached)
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
                {efficiency.unitYieldLabel ? `${efficiency.unitYieldLabel} · ` : ""}
                {efficiency.nonCachedM.toFixed(2)}M total
              </span>
            </div>

            <div style={{ display: "grid", gap: "10px" }}>
              {segsWithTok.map(seg => {
                const barColor = seg.color || CAT_COLOR[seg.category] || "var(--data-teal)";
                const tokPct = (seg.tokK / sumSegTokK) * 100;
                const widthPct = Math.max(2, Math.min(100, tokPct));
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
                            {isMultiAgent ? "parallel" : "overlapped"}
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
                        {fmtK(seg.tokK)}{" "}
                        <span style={{ color: "var(--ink-3)", fontWeight: 400 }}>
                          ({tokPct.toFixed(1)}%)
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
                          opacity: seg.isSubagent && !isMultiAgent ? 0.72 : 0.9,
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
                      <span style={{ color: "var(--ink-2)" }}>
                        {fmtK(seg.uncachedK)} in · {fmtK(seg.outputK)} out · {fmtDur(seg.seconds)}
                        {isMultiAgent ? " agent" : " wall"} —{" "}
                      </span>
                      <span>{seg.note}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Concise Token / Cache Hit Footer */}
          <div
            className="mono"
            style={{
              borderTop: "1px solid var(--rule)",
              paddingTop: "10px",
              fontSize: "11px",
              lineHeight: 1.55,
              color: "var(--ink-3)",
            }}
          >
            <strong style={{ color: "var(--ink)" }}>
              {telemetry.uncachedInputM.toFixed(2)}M in + {outputDisplay} out
            </strong>{" "}
            · {telemetry.cacheHitPct.toFixed(1)}% cache hit ({telemetry.cacheReadM.toFixed(1)}M
            cached
            {efficiency.compactions > 0 ? ` · ${efficiency.compactions} compact` : ""})
          </div>
        </div>
      </div>
    </div>
  );
}
