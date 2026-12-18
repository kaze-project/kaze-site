import { useEffect, useMemo, useRef, useState } from "react";
import { END, LIVE, PHASES, POINTS, RUNS, STAIR } from "../../data/rsi/qwen38Overnight";

const T0 = PHASES[0].s;
const TOTAL_SEC = END - T0;

type RunFilter = "all" | "gemm" | "gateup" | "prefill" | "gdn" | "ops";

// Distinct worktree colors; --data-rust is reserved exclusively for positive (>0%) regressions
const RUN_COLORS: Record<string, string> = {
  gemm: "var(--data-navy)",
  gateup: "var(--data-teal)",
  prefill: "var(--data-amber)",
  gdn: "var(--data-green)",
  ops: "var(--data-slate)",
};

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface OvernightProps {
  showInspectLink?: boolean;
}

export default function OvernightLoopSheet({ showInspectLink = false }: OvernightProps) {
  const [filter, setFilter] = useState<RunFilter>("all");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [progress, setProgress] = useState<number>(1);
  const [playing, setPlaying] = useState<boolean>(false);
  const [dragging, setDragging] = useState<boolean>(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!showInspectLink) return;
    const onTrack = (e: Event) => {
      const track = (e as CustomEvent<string>).detail;
      if (track !== "optimize") {
        setPlaying(false);
      }
    };
    window.addEventListener("rsi-track-select", onTrack);
    return () => window.removeEventListener("rsi-track-select", onTrack);
  }, [showInspectLink]);

  useEffect(() => {
    if (playing && progress >= 1) {
      setPlaying(false);
    }
  }, [playing, progress]);

  useEffect(() => {
    if (!playing) return;
    if (prefersReducedMotion()) {
      setPlaying(false);
      setProgress(1);
      return;
    }
    const id = window.setInterval(() => {
      setProgress(p => Math.min(1, p + 0.012));
    }, 55);
    return () => window.clearInterval(id);
  }, [playing]);

  const currentT = T0 + progress * TOTAL_SEC;

  const W = 920;
  const H = 336;
  const padL = 62;
  const padR = 22;
  const padT = 36;
  const padB = 36;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const Y_MAX = 2.0; // +2% slower (regressions above +2% clipped with ▲ indicator)
  const Y_MIN = -6.2; // -6.2% GPU cost reduction

  const xOf = (t: number) => padL + ((Math.max(T0, Math.min(END, t)) - T0) / TOTAL_SEC) * plotW;
  const yOf = (v: number) => {
    const clamped = Math.max(Y_MIN, Math.min(Y_MAX, v));
    return padT + ((Y_MAX - clamped) / (Y_MAX - Y_MIN)) * plotH;
  };

  const utcClock = (t: number) => new Date(t * 1000).toISOString().slice(11, 16) + "Z";

  const activeDeploys = LIVE.filter(p => p.t <= currentT);
  const latestDeploy = activeDeploys[activeDeploys.length - 1] ?? LIVE[0];

  const liveStepPath = useMemo(() => {
    const pts = LIVE.filter(p => p.t <= currentT);
    if (pts.length === 0) return "";
    let d = `M ${xOf(pts[0].t).toFixed(1)} ${yOf(pts[0].y).toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      d += ` L ${xOf(pts[i].t).toFixed(1)} ${yOf(pts[i - 1].y).toFixed(1)}`;
      d += ` L ${xOf(pts[i].t).toFixed(1)} ${yOf(pts[i].y).toFixed(1)}`;
    }
    d += ` L ${xOf(currentT).toFixed(1)} ${yOf(pts[pts.length - 1].y).toFixed(1)}`;
    return d;
  }, [currentT]);

  const hourTicks = useMemo(() => {
    const firstHour = Math.ceil(T0 / 3600) * 3600;
    const arr: number[] = [];
    for (let t = firstHour; t < END; t += 7200) arr.push(t);
    return arr;
  }, []);

  const scrubToClientX = (clientX: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((clientX - rect.left) / rect.width) * W;
    const ratio = Math.max(0, Math.min(1, (relX - padL) / plotW));
    setProgress(ratio);
  };

  const activeIdx = hoverIdx !== null ? hoverIdx : selectedIdx;
  const inspected = activeIdx !== null ? POINTS[activeIdx] : null;
  const visiblePointsCount = POINTS.filter(p => p.t <= currentT).length;
  const isFinished = progress >= 0.995;

  return (
    <div
      className="data-sheet"
      style={{
        fontFamily: "var(--font-sans)",
        padding: "clamp(14px, 2.6vw, 24px)",
      }}
    >
      {/* Header (keeps KPI on row 1 at 880px+ and wraps cleanly on mobile) */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "10px 16px",
          marginBottom: "14px",
        }}
      >
        <div style={{ minWidth: 0, flex: "1 1 320px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <span
              className="mono"
              style={{ fontSize: "14.5px", fontWeight: 600, color: "var(--ink)" }}
            >
              qwen3.8-27b · vllm-live-loop (Sep 25–26, 2026)
            </span>
            <button
              type="button"
              onClick={() => {
                if (isFinished) {
                  setProgress(0);
                  setPlaying(true);
                } else {
                  setPlaying(p => !p);
                }
              }}
              aria-pressed={playing}
              className="mono"
              style={{
                fontSize: "11px",
                padding: "2px 8px",
                border: "1px solid var(--rule-strong)",
                background: "var(--paper)",
                color: "var(--ink)",
                borderRadius: "3px",
                cursor: "pointer",
              }}
            >
              {playing ? "Pause" : isFinished ? "Replay" : "Play"}
            </button>
            {!isFinished && (
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setProgress(1);
                }}
                className="mono"
                style={{
                  fontSize: "11px",
                  padding: "2px 7px",
                  border: "1px solid var(--rule)",
                  background: "transparent",
                  color: "var(--ink-3)",
                  borderRadius: "3px",
                  cursor: "pointer",
                }}
              >
                End
              </button>
            )}
          </div>
          <div
            style={{
              fontSize: "12.5px",
              color: "var(--ink-3)",
              marginTop: "3px",
              lineHeight: 1.45,
            }}
          >
            {visiblePointsCount} / {POINTS.length} recorded measurements · Filled = full 164k-step
            workload, Hollow = sub-bench projection, Diamond = regression
          </div>
        </div>

        <div style={{ flex: "0 0 auto", minWidth: 0 }}>
          <div
            className="mono"
            style={{
              fontSize: "clamp(24px, 3vw, 28px)",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1,
              color: "var(--ink)",
            }}
          >
            {latestDeploy.y === 0 ? "0.00%" : `${latestDeploy.y.toFixed(2)}%`}
          </div>
          <div
            className="mono"
            style={{ fontSize: "11.5px", color: "var(--ink-3)", marginTop: "4px" }}
          >
            served GPU-s delta · {utcClock(currentT)}
          </div>
        </div>
      </div>

      {/* Main Plot */}
      <div style={{ width: "100%", overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          style={{
            width: "100%",
            minWidth: "580px",
            height: "auto",
            cursor: "ew-resize",
            userSelect: "none",
            touchAction: "pan-y",
          }}
          role="img"
          aria-label="63 authentic agent measurements across 3 overnight RSI rounds on Qwen3.8-27B showing -5.28% GPU cost reduction"
          onPointerDown={e => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setPlaying(false);
            setDragging(true);
            scrubToClientX(e.clientX);
          }}
          onPointerMove={e => {
            if (dragging) scrubToClientX(e.clientX);
          }}
          onPointerUp={e => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            setDragging(false);
          }}
          onPointerCancel={() => setDragging(false)}
        >
          {/* Phase windows (SERVE vs AGENTS) with crisp dark-mode contrast */}
          {PHASES.map(p => {
            const x1 = xOf(p.s);
            const w = xOf(p.e) - x1;
            const isAgents = p.kind === "agents";
            return (
              <g key={`${p.round}-${p.kind}`}>
                <rect
                  x={x1}
                  y={padT}
                  width={w}
                  height={plotH}
                  fill={isAgents ? "var(--data-amber-soft)" : "var(--grid)"}
                  opacity={isAgents ? 0.55 : 0.72}
                  stroke="var(--rule)"
                  strokeWidth="0.6"
                />
                <text
                  x={x1 + 5}
                  y={padT - 10}
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                  fontWeight={600}
                  fill={isAgents ? "var(--data-amber)" : "var(--ink-3)"}
                >
                  {isAgents ? `R${p.round} AGENTS` : `R${p.round} SERVE`}
                </text>
              </g>
            );
          })}

          {/* Horizontal % gridlines including +2% clip ceiling */}
          {[2, 0, -2, -4, -6].map(v => (
            <g key={v}>
              <line
                x1={padL}
                x2={W - padR}
                y1={yOf(v)}
                y2={yOf(v)}
                stroke={v === 0 ? "var(--ink-3)" : "var(--rule-strong)"}
                strokeWidth={v === 0 ? "1.1" : "0.75"}
                strokeDasharray={v === 0 ? "4 3" : v === 2 ? "2 3" : undefined}
              />
              <text
                x={padL - 8}
                y={yOf(v) + 3.5}
                textAnchor="end"
                fontSize="10.5"
                fontFamily="var(--font-mono)"
                fill={v === 2 ? "var(--data-rust)" : "var(--ink-3)"}
              >
                {v === 2 ? "+2%↑" : v === 0 ? "0%" : `${v}%`}
              </text>
            </g>
          ))}

          {/* UTC clock ticks */}
          {hourTicks.map(t => (
            <text
              key={t}
              x={xOf(t)}
              y={H - 10}
              textAnchor="middle"
              fontSize="11"
              fontFamily="var(--font-mono)"
              fill="var(--ink-3)"
            >
              {utcClock(t)}
            </text>
          ))}

          {/* Deployed manifest staircase */}
          <path d={liveStepPath} fill="none" stroke="var(--data-green)" strokeWidth="2.4" />

          {/* Deploy milestone rings */}
          {LIVE.slice(1)
            .filter(d => d.t <= currentT)
            .map(d => (
              <circle
                key={d.t}
                cx={xOf(d.t)}
                cy={yOf(d.y)}
                r="5.5"
                fill="var(--sheet)"
                stroke="var(--data-green)"
                strokeWidth="2.2"
              />
            ))}

          {/* All 63 authentic agent measurements */}
          {POINTS.map((pt, i) => {
            if (pt.t > currentT) return null;
            const dim = filter !== "all" && pt.run !== filter;
            const isRegression = pt.y > 0;
            const isClipped = pt.y > Y_MAX;
            const color = isRegression
              ? "var(--data-rust)"
              : (RUN_COLORS[pt.run] ?? "var(--data-navy)");
            const cx = xOf(pt.t);
            const cy = yOf(pt.y);
            const isFull = pt.kind === "full";
            const isActive = activeIdx === i;

            return (
              <g
                key={i}
                opacity={dim ? 0.16 : 0.96}
                style={{ cursor: "pointer" }}
                role="button"
                tabIndex={0}
                aria-label={`Round ${pt.round} ${pt.run} ${pt.kind} at ${utcClock(pt.t)}: ${pt.y > 0 ? "+" : ""}${pt.y.toFixed(3)}%`}
                onPointerDown={e => e.stopPropagation()}
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
                onClick={e => {
                  e.stopPropagation();
                  setSelectedIdx(prev => (prev === i ? null : i));
                }}
                onKeyDown={e => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedIdx(prev => (prev === i ? null : i));
                  }
                }}
              >
                <circle cx={cx} cy={cy} r={9} fill="transparent" />
                {isRegression ? (
                  <g>
                    {/* Rotated diamond for positive regressions (distinct shape + rust color) */}
                    <rect
                      x={cx - (isActive ? 4.8 : 3.6)}
                      y={cy - (isActive ? 4.8 : 3.6)}
                      width={isActive ? 9.6 : 7.2}
                      height={isActive ? 9.6 : 7.2}
                      transform={`rotate(45 ${cx} ${cy})`}
                      fill="var(--sheet)"
                      stroke={color}
                      strokeWidth="1.9"
                    />
                    {isClipped && (
                      <text
                        x={cx + 8}
                        y={cy + 3.5}
                        fontSize="9.5"
                        fontFamily="var(--font-mono)"
                        fontWeight={600}
                        fill="var(--data-rust)"
                      >
                        +{pt.y.toFixed(2)}%
                      </text>
                    )}
                  </g>
                ) : (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isActive ? 6 : isFull ? 4.4 : 3.4}
                    fill={isFull ? color : "var(--sheet)"}
                    stroke={color}
                    strokeWidth={isFull ? "1" : "1.7"}
                  />
                )}
              </g>
            );
          })}

          {/* Playhead line when scrubbing/playing */}
          {progress < 0.999 && (
            <line
              x1={xOf(currentT)}
              y1={padT - 4}
              x2={xOf(currentT)}
              y2={H - padB + 4}
              stroke="var(--data-amber)"
              strokeWidth="1.4"
            />
          )}
        </svg>
      </div>

      {/* Inspection Readout Bar */}
      <div
        aria-live="polite"
        className="mono"
        style={{
          marginTop: "8px",
          padding: "9px 12px",
          background: "var(--paper)",
          border: "1px solid var(--rule)",
          borderRadius: "4px",
          fontSize: "12px",
          color: "var(--ink-2)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: "8px",
        }}
      >
        {inspected ? (
          <>
            <span>
              <strong>
                Round {inspected.round} · {inspected.run}
              </strong>{" "}
              ({inspected.kind === "full" ? "full-workload score" : "projected sub-bench"}) at{" "}
              {utcClock(inspected.t)}
            </span>
            <span
              style={{
                fontWeight: 600,
                color: inspected.y <= 0 ? "var(--data-green)" : "var(--data-rust)",
              }}
            >
              {inspected.y > 0
                ? `+${inspected.y.toFixed(3)}% (regression)`
                : `${inspected.y.toFixed(3)}% GPU-s`}
              {inspected.y > Y_MAX ? " · clipped at +2% axis" : ""}
            </span>
          </>
        ) : (
          <>
            <span>
              Active deploy: <strong>{latestDeploy.label}</strong>
            </span>
            <span>
              Hover or tap any point to inspect worktree &amp; delta · Drag plot to scrub time
            </span>
          </>
        )}
      </div>

      {/* Worktree Target Filter Pills + Authentic Commit Counts */}
      <div
        style={{
          marginTop: "12px",
          paddingTop: "10px",
          borderTop: "1px solid var(--rule)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px 12px",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
          {(
            [
              { id: "all", label: `All (${POINTS.length})` },
              { id: "gemm", label: "gemm" },
              { id: "gateup", label: "gateup" },
              { id: "prefill", label: "prefill" },
              { id: "gdn", label: "gdn" },
              { id: "ops", label: "ops" },
            ] as { id: RunFilter; label: string }[]
          ).map(f => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={active}
                className="mono"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "11.5px",
                  padding: "4px 10px",
                  borderRadius: "4px",
                  border: active ? "1px solid var(--ink)" : "1px solid var(--rule)",
                  background: active ? "var(--ink)" : "var(--paper)",
                  color: active ? "var(--paper)" : "var(--ink-2)",
                  fontWeight: active ? 600 : 400,
                  cursor: "pointer",
                }}
              >
                {f.id !== "all" && (
                  <span
                    style={{
                      width: "7px",
                      height: "7px",
                      borderRadius: "2px",
                      background: RUN_COLORS[f.id],
                      display: "inline-block",
                    }}
                  />
                )}
                {f.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px" }}>
          <span className="mono" style={{ fontSize: "11.5px", color: "var(--ink-3)" }}>
            {Object.values(RUNS).reduce((a, r) => a + r.commits, 0)} worktree commits ·{" "}
            {Object.values(RUNS).reduce((a, r) => a + r.kernel, 0)} kernel commits ·{" "}
            {STAIR[0].cost.toFixed(1)} → {STAIR[STAIR.length - 1].cost.toFixed(1)} GPU-s
          </span>

          {showInspectLink && (
            <a
              href="/rsi/qwen38-vllm-overnight"
              style={{
                fontSize: "12.5px",
                fontWeight: 600,
                color: "var(--ink)",
                textDecoration: "underline",
                textUnderlineOffset: "3px",
                whiteSpace: "nowrap",
              }}
            >
              Inspect target →
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
