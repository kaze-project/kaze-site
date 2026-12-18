import { useEffect, useMemo, useRef, useState } from "react";
import type {
  BringupMilestone,
  BringupRunRecord,
  SwimlaneKind,
} from "../../data/rsi/bringupTimelines";

interface Props {
  run?: BringupRunRecord;
  runs?: BringupRunRecord[];
  initialRunId?: string;
  lockedRunId?: string;
  autoPlay?: boolean;
}

const LANE_META: { key: SwimlaneKind; label: string; color: string }[] = [
  { key: "read", label: "read", color: "var(--ink-3)" },
  { key: "edit", label: "edit", color: "var(--data-rust)" },
  { key: "run", label: "run", color: "var(--data-teal)" },
  { key: "profile", label: "profile", color: "var(--data-amber)" },
];

const LANE_COLOR: Record<string, string> = {
  read: "var(--ink-3)",
  edit: "var(--data-rust)",
  run: "var(--data-teal)",
  profile: "var(--data-amber)",
  verdict: "var(--data-green)",
};

function fmtHHMM(sec: number): string {
  const totalMin = Math.max(0, Math.round(sec / 60));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function fmtBarDur(sec: number): string {
  const totalMin = Math.max(1, Math.round(sec / 60));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface TickerLine {
  t: number;
  kind: string;
  text: string;
  sub?: boolean;
  subRole?: string;
  highlight?: boolean;
}

interface PiecewiseSegment {
  t0: number;
  t1: number;
  u0: number;
  u1: number;
  compressed: boolean;
}

function buildActiveScale(run: BringupRunRecord): PiecewiseSegment[] {
  const total = Math.max(1, run.durationSec);
  const times = Array.from(
    new Set([0, ...run.events.map(e => e.t), ...run.milestones.map(m => m.tSec), total])
  ).sort((a, b) => a - b);

  const rawSegs: { t0: number; t1: number; w: number; compressed: boolean }[] = [];
  for (let i = 0; i < times.length - 1; i++) {
    const dt = times[i + 1] - times[i];
    if (dt <= 0) continue;
    // Gaps >= 10 minutes (idle GPU eval plateaus) are compressed to a fixed gentle visual weight
    if (dt >= 600) {
      rawSegs.push({
        t0: times[i],
        t1: times[i + 1],
        w: 220 + Math.sqrt(dt) * 2.2,
        compressed: true,
      });
    } else {
      rawSegs.push({ t0: times[i], t1: times[i + 1], w: dt, compressed: false });
    }
  }
  const sumW = rawSegs.reduce((acc, s) => acc + s.w, 0) || 1;
  let u = 0;
  return rawSegs.map(s => {
    const u0 = u;
    u += s.w / sumW;
    return { t0: s.t0, t1: s.t1, u0, u1: Math.min(1, u), compressed: s.compressed };
  });
}

export default function BringupTrajectoryPlayer({
  run: singleRunProp,
  runs: runsProp,
  initialRunId = "qwen4-35b-rtx4090-edge",
  lockedRunId,
  autoPlay = false,
}: Props) {
  const availableRuns = useMemo(() => {
    if (singleRunProp) return [singleRunProp];
    return runsProp ?? [];
  }, [singleRunProp, runsProp]);

  const isLocked = Boolean(singleRunProp || lockedRunId);
  const activeIdInit = singleRunProp?.id || lockedRunId || initialRunId;

  const [runId, setRunId] = useState<string>(activeIdInit);
  const [progress, setProgress] = useState<number>(autoPlay && !prefersReducedMotion() ? 0 : 1);
  const [playing, setPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [timeScale, setTimeScale] = useState<"linear" | "active">("linear");
  const [dragging, setDragging] = useState<boolean>(false);
  const [selectedMilestone, setSelectedMilestone] = useState<BringupMilestone | null>(null);
  const [hoveredMilestone, setHoveredMilestone] = useState<BringupMilestone | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const run: BringupRunRecord = useMemo(() => {
    if (singleRunProp) return singleRunProp;
    const targetId = lockedRunId || runId;
    return availableRuns.find(r => r.id === targetId) || availableRuns[0];
  }, [singleRunProp, availableRuns, runId, lockedRunId]);

  // Honor initial URL ?run= when unlocked on /rsi
  useEffect(() => {
    if (isLocked || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qRun = params.get("run");
    if (qRun && availableRuns.some(r => r.id === qRun)) {
      setRunId(qRun);
    }
    const onTrack = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail !== "bringup" && detail !== "all") {
        setPlaying(false);
      }
    };
    window.addEventListener("rsi-track-select", onTrack);
    return () => window.removeEventListener("rsi-track-select", onTrack);
  }, [isLocked, availableRuns]);

  // Start autoplay only when explicitly requested and reduced-motion is not set
  useEffect(() => {
    if (autoPlay && !prefersReducedMotion()) {
      setProgress(0);
      setPlaying(true);
    }
  }, [autoPlay]);

  // Stop playing cleanly when progress reaches end (no state-setter side-effects inside updater)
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
    const step = 0.004 * speed;
    const id = window.setInterval(() => {
      setProgress(prev => Math.min(1, prev + step));
    }, 50);
    return () => window.clearInterval(id);
  }, [playing, speed, run.id]);

  const totalSec = Math.max(1, run.durationSec);
  const totalGates = Math.max(1, run.milestones.length);

  const activeSegments = useMemo(() => buildActiveScale(run), [run]);

  const uOfTime = useMemo(() => {
    return (t: number): number => {
      const tc = Math.max(0, Math.min(totalSec, t));
      if (timeScale === "linear") return tc / totalSec;
      for (const seg of activeSegments) {
        if (tc <= seg.t1 || seg === activeSegments[activeSegments.length - 1]) {
          const span = Math.max(1, seg.t1 - seg.t0);
          return seg.u0 + ((tc - seg.t0) / span) * (seg.u1 - seg.u0);
        }
      }
      return 1;
    };
  }, [timeScale, totalSec, activeSegments]);

  const timeOfU = useMemo(() => {
    return (u: number): number => {
      const uc = Math.max(0, Math.min(1, u));
      if (timeScale === "linear") return uc * totalSec;
      for (const seg of activeSegments) {
        if (uc <= seg.u1 || seg === activeSegments[activeSegments.length - 1]) {
          const span = Math.max(1e-6, seg.u1 - seg.u0);
          return seg.t0 + ((uc - seg.u0) / span) * (seg.t1 - seg.t0);
        }
      }
      return totalSec;
    };
  }, [timeScale, totalSec, activeSegments]);

  const currentT = timeOfU(progress);

  const allTickerLines: TickerLine[] = useMemo(() => {
    const list: TickerLine[] = [];
    for (const ev of run.events) {
      list.push({
        t: ev.t,
        kind: ev.lane,
        text: ev.cmd,
        sub: ev.sub,
        subRole: ev.subRole,
      });
    }
    for (const m of run.milestones) {
      list.push({
        t: m.tSec,
        kind: "verdict",
        text: `Gate ${m.idx}/${totalGates} verified (${m.gate}): ${m.metric}`,
        highlight: true,
      });
    }
    list.sort((a, b) => a.t - b.t || (a.highlight ? 1 : 0) - (b.highlight ? 1 : 0));
    return list;
  }, [run, totalGates]);

  const visibleTicker = useMemo(() => {
    const upToNow = allTickerLines.filter(l => l.t <= currentT + 0.5);
    return upToNow.slice(-4);
  }, [allTickerLines, currentT]);

  const reachedMilestones = useMemo(
    () => run.milestones.filter(m => m.tSec <= currentT + 0.5),
    [run, currentT]
  );
  const latestMilestone = reachedMilestones[reachedMilestones.length - 1] || null;
  const inspectedMilestone = selectedMilestone || hoveredMilestone;

  const activePhase = useMemo(() => {
    for (let i = run.phases.length - 1; i >= 0; i--) {
      if (currentT >= run.phases[i].startSec) return run.phases[i].title;
    }
    return run.phases[0]?.title || "Initializing";
  }, [run, currentT]);

  const W = 880;
  const H = 260;
  const padL = 72;
  const padR = 24;
  const plotW = W - padL - padR;

  const gateTop = 26;
  const gateBottom = 130;
  const gateH = gateBottom - gateTop;

  const laneStartY = 148;
  const lanePitch = 19;
  const laneBarH = 13;

  const xOf = (t: number) => padL + uOfTime(t) * plotW;
  const yOfGate = (idx: number) => gateBottom - (idx / totalGates) * gateH;

  const buildStepPath = (maxT: number) => {
    let d = `M ${xOf(0).toFixed(1)} ${yOfGate(0).toFixed(1)}`;
    let curLevel = 0;
    for (const m of run.milestones) {
      if (m.tSec > maxT + 0.5) break;
      const xm = xOf(m.tSec).toFixed(1);
      d += ` L ${xm} ${yOfGate(curLevel).toFixed(1)}`;
      curLevel = m.idx;
      d += ` L ${xm} ${yOfGate(curLevel).toFixed(1)}`;
    }
    d += ` L ${xOf(maxT).toFixed(1)} ${yOfGate(curLevel).toFixed(1)}`;
    return d;
  };

  const fullGhostPath = useMemo(() => buildStepPath(totalSec), [run, totalSec, uOfTime]);
  const liveStepPath = useMemo(() => buildStepPath(currentT), [run, currentT, uOfTime]);

  // 2px-binned short ticks + long-duration (>=90s) execution bars
  const { binnedTicks, longBars } = useMemo(() => {
    const bins = new Map<
      string,
      { lane: SwimlaneKind; x: number; count: number; subOnly: boolean }
    >();
    const bars: {
      t: number;
      d: number;
      lane: SwimlaneKind;
      x1: number;
      x2: number;
      cmd: string;
    }[] = [];

    for (const ev of run.events) {
      if (ev.t > currentT + 0.5) continue;
      const x1 = xOf(ev.t);
      if (ev.d >= 90) {
        const endClamped = Math.min(currentT, ev.t + ev.d);
        const x2 = xOf(endClamped);
        bars.push({ t: ev.t, d: ev.d, lane: ev.lane, x1, x2, cmd: ev.cmd });
      }
      const bx = Math.round(x1 / 2) * 2;
      const key = `${ev.lane}:${bx}`;
      const existing = bins.get(key);
      if (existing) {
        existing.count += 1;
        existing.subOnly = existing.subOnly && Boolean(ev.sub);
      } else {
        bins.set(key, { lane: ev.lane, x: bx, count: 1, subOnly: Boolean(ev.sub) });
      }
    }
    return { binnedTicks: Array.from(bins.values()), longBars: bars };
  }, [run.events, currentT, uOfTime]);

  const xTicks = useMemo(() => {
    if (timeScale === "active") {
      // Place clean ticks at start, milestones (spaced >= 56px apart), and end
      const raw = [
        { t: 0, label: "00:00" },
        ...run.milestones.map(m => ({ t: m.tSec, label: m.timeLabel })),
        { t: totalSec, label: fmtHHMM(totalSec) },
      ];
      const filtered: { t: number; label: string }[] = [];
      let lastX = -100;
      for (const tk of raw) {
        const x = xOf(tk.t);
        if (x - lastX >= 58 || tk.t === totalSec) {
          if (tk.t === totalSec && filtered.length > 0 && x - lastX < 44) {
            filtered.pop();
          }
          filtered.push(tk);
          lastX = x;
        }
      }
      return filtered;
    }
    const stepSec = totalSec <= 12600 ? 1800 : 3600;
    const arr: { t: number; label: string }[] = [];
    for (let t = 0; t <= totalSec; t += stepSec) {
      const hrs = t / 3600;
      const lbl = t === 0 ? "0h" : Number.isInteger(hrs) ? `${hrs}h` : `${hrs.toFixed(1)}h`;
      arr.push({ t, label: lbl });
    }
    if (totalSec - arr[arr.length - 1].t > stepSec * 0.52) {
      arr.push({ t: totalSec, label: run.durationLabel.replace(" ", "") });
    }
    return arr;
  }, [totalSec, run.durationLabel, run.milestones, timeScale, uOfTime]);

  const scrubToClientX = (clientX: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const svgX = ((clientX - rect.left) / rect.width) * W;
    const ratio = Math.max(0, Math.min(1, (svgX - padL) / plotW));
    setProgress(ratio);
  };

  const switchTarget = (nextId: string) => {
    setRunId(nextId);
    setSelectedMilestone(null);
    setHoveredMilestone(null);
    // Preserve full-verified view when comparing finished targets; restart if actively playing
    if (playing && !prefersReducedMotion()) {
      setProgress(0);
    } else {
      setPlaying(false);
      setProgress(1);
    }
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("run", nextId);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const isFinished = progress >= 0.999;
  const allGatesReached = isFinished || reachedMilestones.length >= totalGates;
  const yRefTicks = useMemo(() => {
    const set = new Set<number>([0, Math.floor(totalGates / 2), totalGates]);
    return Array.from(set).sort((a, b) => a - b);
  }, [totalGates]);

  return (
    <div
      className="data-sheet"
      style={{
        padding: "clamp(14px, 2.6vw, 24px)",
        fontFamily: "var(--font-sans)",
      }}
    >
      {/* 1. Header: Target spec on left, Verdict + Controls on right (mobile-safe wrap) */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "12px 18px",
          marginBottom: "12px",
        }}
      >
        <div style={{ minWidth: 0, flex: "1 1 300px" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "8px",
              marginBottom: "4px",
            }}
          >
            <span
              className="mono"
              style={{
                fontSize: "15px",
                fontWeight: 700,
                color: "var(--ink)",
                letterSpacing: "-0.02em",
              }}
            >
              {run.repoLabel}
            </span>
            <span className="track-badge mono">{run.runtime}</span>
          </div>
          <div
            className="mono"
            style={{
              fontSize: "12px",
              color: "var(--ink-3)",
              lineHeight: 1.5,
              overflowWrap: "anywhere",
            }}
          >
            {run.agentHarness} · {run.hardwareShort}
          </div>
          <div
            style={{
              fontSize: "12.5px",
              color: "var(--ink-2)",
              marginTop: "3px",
              lineHeight: 1.45,
            }}
          >
            {run.modelSpec}
          </div>
        </div>

        <div
          style={{
            flex: "0 1 auto",
            maxWidth: "100%",
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: "6px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "baseline",
              gap: "4px 8px",
              maxWidth: "100%",
            }}
          >
            <span
              className="mono"
              style={{
                fontSize: "clamp(24px, 3vw, 31px)",
                fontWeight: 700,
                letterSpacing: "-0.035em",
                lineHeight: 1,
                color: "var(--ink)",
              }}
            >
              {allGatesReached ? run.headlineVerdict : `${reachedMilestones.length}/${totalGates}`}
            </span>
            <span
              className="mono"
              style={{
                fontSize: "12px",
                color: "var(--ink-3)",
                fontWeight: 500,
                overflowWrap: "anywhere",
              }}
            >
              {allGatesReached ? run.headlineUnit : "gates verified"}
            </span>
          </div>

          <div
            className="mono"
            style={{
              fontSize: "11.5px",
              color: "var(--ink-3)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "6px 8px",
              maxWidth: "100%",
            }}
          >
            <span>
              {latestMilestone ? latestMilestone.gate : "Phase 0 probe"} · {fmtHHMM(currentT)} /{" "}
              {fmtHHMM(totalSec)}
            </span>

            <div
              style={{ display: "inline-flex", flexWrap: "wrap", gap: "4px", alignItems: "center" }}
            >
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
                  borderRadius: "3px",
                  border: "1px solid var(--rule-strong)",
                  background: "var(--paper)",
                  color: "var(--ink)",
                  cursor: "pointer",
                }}
              >
                {playing ? "Pause" : isFinished ? "Replay" : "Play"}
              </button>

              <button
                type="button"
                onClick={() => setSpeed(s => (s === 1 ? 2 : s === 2 ? 4 : 1))}
                className="mono"
                style={{
                  fontSize: "11px",
                  padding: "2px 6px",
                  borderRadius: "3px",
                  border: "1px solid var(--rule)",
                  background: "transparent",
                  color: "var(--ink-2)",
                  cursor: "pointer",
                }}
                title="Cycle playback speed"
              >
                {speed}×
              </button>

              <button
                type="button"
                onClick={() => setTimeScale(m => (m === "linear" ? "active" : "linear"))}
                aria-pressed={timeScale === "active"}
                className="mono"
                style={{
                  fontSize: "11px",
                  padding: "2px 7px",
                  borderRadius: "3px",
                  border: timeScale === "active" ? "1px solid var(--ink)" : "1px solid var(--rule)",
                  background: timeScale === "active" ? "var(--ink)" : "transparent",
                  color: timeScale === "active" ? "var(--paper)" : "var(--ink-2)",
                  cursor: "pointer",
                }}
                title="Switch between linear wall-clock and plateau-compressed active time scale"
              >
                {timeScale === "linear" ? "Linear" : "Active"}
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
                    borderRadius: "3px",
                    border: "1px solid var(--rule)",
                    background: "transparent",
                    color: "var(--ink-3)",
                    cursor: "pointer",
                  }}
                  title="Jump to final verified state"
                >
                  End
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Unified SVG: Upper Gate Step-Curve + Lower 4 Swimlanes + Continuous Playhead */}
      <div style={{ width: "100%", overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Autonomous bring-up trajectory for ${run.shortLabel}: ${totalGates} verification gates across ${run.durationLabel} with read, edit, run, and profile swimlanes`}
          style={{
            width: "100%",
            minWidth: "580px",
            height: "auto",
            display: "block",
            cursor: "ew-resize",
            userSelect: "none",
            touchAction: "pan-y",
          }}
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
          {/* Upper Zone Y-axis title */}
          <text
            x={padL - 8}
            y={gateTop - 10}
            textAnchor="end"
            fontFamily="var(--font-mono)"
            fontSize="9.5"
            fontWeight={600}
            fill="var(--ink-3)"
          >
            GATES
          </text>

          {/* Subtle compressed plateau markers in Active mode */}
          {timeScale === "active" &&
            activeSegments
              .filter(s => s.compressed)
              .map((s, idx) => {
                const sx1 = padL + s.u0 * plotW;
                const sx2 = padL + s.u1 * plotW;
                return (
                  <rect
                    key={`comp-${idx}`}
                    x={sx1}
                    y={gateTop}
                    width={Math.max(1, sx2 - sx1)}
                    height={gateH}
                    fill="var(--paper-elevated)"
                    opacity="0.45"
                  />
                );
              })}

          {/* Vertical time gridlines */}
          {xTicks.map((tk, idx) => {
            const x = xOf(tk.t);
            return (
              <g key={idx}>
                <line
                  x1={x}
                  x2={x}
                  y1={gateTop - 2}
                  y2={laneStartY + 3 * lanePitch + laneBarH + 4}
                  stroke="var(--rule)"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={H - 8}
                  textAnchor={idx === 0 ? "start" : idx === xTicks.length - 1 ? "end" : "middle"}
                  fontFamily="var(--font-mono)"
                  fontSize="10.5"
                  fill="var(--ink-3)"
                >
                  {tk.label}
                </text>
              </g>
            );
          })}

          {/* Upper Zone integer gate rules */}
          {Array.from({ length: totalGates + 1 }, (_, gIdx) => {
            const y = yOfGate(gIdx);
            const showLabel = yRefTicks.includes(gIdx);
            return (
              <g key={gIdx}>
                <line
                  x1={padL}
                  x2={W - padR}
                  y1={y}
                  y2={y}
                  stroke={gIdx === 0 ? "var(--rule-strong)" : "var(--rule)"}
                  strokeWidth={showLabel ? "1" : "0.6"}
                  strokeDasharray={gIdx === 0 ? "3 3" : undefined}
                  opacity={showLabel ? 1 : 0.45}
                />
                {showLabel && (
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fontFamily="var(--font-mono)"
                    fontSize="10.5"
                    fill="var(--ink-3)"
                  >
                    {gIdx}/{totalGates}
                  </text>
                )}
              </g>
            );
          })}

          {/* Ghost full trajectory when scrubbing/playing */}
          {progress < 0.995 && (
            <path
              d={fullGhostPath}
              fill="none"
              stroke="var(--data-green)"
              strokeWidth="1.6"
              opacity="0.22"
            />
          )}

          {/* Live emerald step-after trajectory */}
          <path
            d={liveStepPath}
            fill="none"
            stroke="var(--data-green)"
            strokeWidth="2.4"
            strokeLinejoin="miter"
          />

          {/* Milestone verification nodes */}
          {run.milestones.map(m => {
            const reached = m.tSec <= currentT + 0.5;
            const isLatest = latestMilestone?.idx === m.idx;
            const isSel = selectedMilestone?.idx === m.idx;
            const isHov = hoveredMilestone?.idx === m.idx;
            const cx = xOf(m.tSec);
            const cy = yOfGate(m.idx);
            const nearRight = cx > W - padR - 140;
            return (
              <g
                key={m.idx}
                opacity={reached ? 1 : 0.25}
                style={{ cursor: "pointer" }}
                role="button"
                tabIndex={0}
                aria-label={`Gate ${m.idx} of ${totalGates}: ${m.gate} at ${m.timeLabel}, ${m.metric}`}
                onPointerDown={e => e.stopPropagation()}
                onMouseEnter={() => setHoveredMilestone(m)}
                onMouseLeave={() => setHoveredMilestone(null)}
                onClick={e => {
                  e.stopPropagation();
                  setPlaying(false);
                  setSelectedMilestone(m);
                  setProgress(uOfTime(m.tSec));
                }}
                onKeyDown={e => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setPlaying(false);
                    setSelectedMilestone(m);
                    setProgress(uOfTime(m.tSec));
                  }
                }}
              >
                <title>{`[${m.timeLabel}] Gate ${m.idx}/${totalGates} · ${m.gate}: ${m.metric}`}</title>
                <circle cx={cx} cy={cy} r={11} fill="transparent" />
                {(isLatest || isSel || isHov) && reached && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={6.8}
                    fill="none"
                    stroke="var(--data-amber)"
                    strokeWidth="1.6"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={3.8}
                  fill={reached ? "var(--data-green)" : "var(--sheet)"}
                  stroke="var(--data-green)"
                  strokeWidth="1.6"
                />
                {(isSel || isHov) && (
                  <text
                    x={nearRight ? cx - 9 : cx + 9}
                    y={cy < gateTop + 14 ? cy + 14 : cy - 7}
                    textAnchor={nearRight ? "end" : "start"}
                    fontFamily="var(--font-mono)"
                    fontSize="10"
                    fontWeight={600}
                    fill="var(--ink)"
                  >
                    G{m.idx}: {m.gate}
                  </text>
                )}
              </g>
            );
          })}

          {/* Lower Zone: 4 Activity Swimlanes (high-contrast bordered tracks) */}
          {LANE_META.map((lane, lIdx) => {
            const yTop = laneStartY + lIdx * lanePitch;
            return (
              <g key={lane.key}>
                <text
                  x={padL - 8}
                  y={yTop + 10}
                  textAnchor="end"
                  fontFamily="var(--font-mono)"
                  fontSize="10.5"
                  fill="var(--ink-3)"
                >
                  {lane.label}
                </text>
                <rect
                  x={padL}
                  y={yTop}
                  width={plotW}
                  height={laneBarH}
                  fill="var(--paper-elevated)"
                  stroke="var(--rule)"
                  strokeWidth="0.75"
                  rx="2"
                />
              </g>
            );
          })}

          {/* Long-duration execution span bars (>=90s) with crisp stroke */}
          {longBars.map((bar, idx) => {
            const lIdx =
              bar.lane === "read" ? 0 : bar.lane === "edit" ? 1 : bar.lane === "run" ? 2 : 3;
            const yTop = laneStartY + lIdx * lanePitch;
            const color = LANE_COLOR[bar.lane];
            const spanW = Math.max(0, bar.x2 - bar.x1);
            if (spanW <= 1.5) return null;
            return (
              <rect
                key={`bar-${idx}`}
                x={bar.x1}
                y={yTop + 1}
                width={spanW}
                height={laneBarH - 2}
                fill={color}
                fillOpacity="0.34"
                stroke={color}
                strokeWidth="1"
                strokeOpacity="0.78"
                rx="1.5"
              >
                <title>{`${bar.cmd} (${fmtBarDur(bar.d)})`}</title>
              </rect>
            );
          })}

          {/* 2px-binned activity barcode ticks */}
          {binnedTicks.map(tk => {
            const lIdx =
              tk.lane === "read" ? 0 : tk.lane === "edit" ? 1 : tk.lane === "run" ? 2 : 3;
            const yTop = laneStartY + lIdx * lanePitch;
            const color = LANE_COLOR[tk.lane];
            const opacity = Math.min(0.95, 0.56 + tk.count * 0.12);
            return (
              <line
                key={`${tk.lane}-${tk.x}`}
                x1={tk.x}
                x2={tk.x}
                y1={yTop + (tk.subOnly ? 2 : 0.75)}
                y2={yTop + laneBarH - (tk.subOnly ? 2 : 0.75)}
                stroke={color}
                strokeWidth={tk.count >= 4 ? "1.8" : "1.35"}
                opacity={opacity}
              />
            );
          })}

          {/* Monochrome duration labels drawn ABOVE ticks with subtle backdrop so ticks never collide */}
          {longBars.map((bar, idx) => {
            const spanW = Math.max(0, bar.x2 - bar.x1);
            if (spanW < 62) return null;
            const lIdx =
              bar.lane === "read" ? 0 : bar.lane === "edit" ? 1 : bar.lane === "run" ? 2 : 3;
            const yTop = laneStartY + lIdx * lanePitch;
            const label = fmtBarDur(bar.d);
            const pillW = Math.min(spanW - 6, label.length * 5.8 + 8);
            const midX = bar.x1 + spanW / 2;
            return (
              <g key={`bar-lbl-${idx}`} pointerEvents="none">
                <rect
                  x={midX - pillW / 2}
                  y={yTop + 1.8}
                  width={pillW}
                  height={laneBarH - 3.6}
                  fill="var(--sheet)"
                  fillOpacity="0.86"
                  rx="2"
                />
                <text
                  x={midX}
                  y={yTop + 9.6}
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontSize="9"
                  fontWeight={600}
                  fill="var(--ink)"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Continuous Vertical Playhead Cursor */}
          <line
            x1={xOf(currentT)}
            x2={xOf(currentT)}
            y1={gateTop - 6}
            y2={laneStartY + 3 * lanePitch + laneBarH + 5}
            stroke="var(--data-amber)"
            strokeWidth="1.6"
          />
        </svg>
      </div>

      {/* Milestone Inspector Banner */}
      <div
        aria-live="polite"
        style={{
          marginTop: "8px",
          padding: "8px 12px",
          borderRadius: "4px",
          background: "var(--paper)",
          border: "1px solid var(--rule)",
          fontSize: "12.5px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: "8px",
        }}
      >
        {inspectedMilestone ? (
          <div style={{ minWidth: 0, flex: 1 }}>
            <span className="mono" style={{ fontWeight: 600, color: "var(--data-green)" }}>
              [{inspectedMilestone.timeLabel}] Gate {inspectedMilestone.idx}/{totalGates} ·{" "}
              {inspectedMilestone.gate} ({inspectedMilestone.metric})
            </span>
            <span style={{ color: "var(--ink-2)", marginLeft: "8px" }}>
              {inspectedMilestone.detail}
            </span>
          </div>
        ) : latestMilestone ? (
          <div style={{ minWidth: 0, flex: 1 }}>
            <span className="mono" style={{ fontWeight: 600, color: "var(--data-green)" }}>
              [{latestMilestone.timeLabel}] {latestMilestone.gate} → {latestMilestone.metric}
            </span>
            <span style={{ color: "var(--ink-2)", marginLeft: "8px" }}>
              {latestMilestone.detail}
            </span>
          </div>
        ) : (
          <div style={{ minWidth: 0, flex: 1, color: "var(--ink-3)" }}>
            <span className="mono">[{fmtHHMM(currentT)}]</span> {activePhase} (click any gate node
            or drag timeline to inspect)
          </div>
        )}
        {selectedMilestone && (
          <button
            type="button"
            onClick={() => setSelectedMilestone(null)}
            className="mono"
            style={{
              fontSize: "11px",
              border: "none",
              background: "transparent",
              color: "var(--ink-3)",
              cursor: "pointer",
              padding: 0,
            }}
          >
            Clear ×
          </button>
        )}
      </div>

      {/* 3. 4-Line Live Monospace Command & Gate Verdict Ticker */}
      <div
        className="mono"
        style={{
          marginTop: "10px",
          paddingTop: "10px",
          borderTop: "1px solid var(--rule)",
          fontSize: "11.5px",
          lineHeight: 1.72,
          color: "var(--ink-2)",
          minHeight: "82px",
        }}
      >
        {visibleTicker.length === 0 ? (
          <div style={{ color: "var(--ink-3)" }}>
            00:00 — Drag timeline or click Play to replay logged commands and verification gates.
          </div>
        ) : (
          visibleTicker.map((ln, idx) => {
            const isLast = idx === visibleTicker.length - 1;
            return (
              <div
                key={`${ln.t}-${idx}-${ln.text.slice(0, 12)}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  opacity: isLast ? 1 : 0.78,
                  fontWeight: ln.highlight ? 600 : 400,
                  color: ln.highlight ? "var(--ink)" : "var(--ink-2)",
                }}
              >
                <span style={{ color: "var(--ink-3)", flexShrink: 0 }}>{fmtHHMM(ln.t)}</span>
                <span
                  style={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "2px",
                    background: LANE_COLOR[ln.kind] || "var(--ink-3)",
                    flexShrink: 0,
                    display: "inline-block",
                  }}
                />
                {ln.sub && (
                  <span
                    style={{
                      fontSize: "10px",
                      padding: "0 5px",
                      borderRadius: "2px",
                      background: "var(--paper-elevated)",
                      border: "1px solid var(--rule)",
                      color: "var(--ink-3)",
                      flexShrink: 0,
                    }}
                  >
                    subagent:{ln.subRole || "worker"}
                  </span>
                )}
                <span style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={ln.text}>
                  {ln.text}
                </span>
                {isLast && (
                  <span
                    aria-hidden="true"
                    style={{
                      display: "inline-block",
                      width: "5px",
                      height: "12px",
                      background: "var(--ink-3)",
                      flexShrink: 0,
                      opacity: playing ? 0.85 : 0.38,
                    }}
                  />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* 4. Telemetry Summary (when locked) OR Responsive Multi-Target Switcher (on /rsi) */}
      <div
        style={{
          marginTop: "10px",
          paddingTop: "10px",
          borderTop: "1px solid var(--rule)",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        {!isLocked ? (
          <>
            <div className="bringup-target-pills">
              {availableRuns.map(item => {
                const active = item.id === run.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchTarget(item.id)}
                    aria-pressed={active}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "5px 6px",
                      borderRadius: "4px",
                      fontSize: "11px",
                      fontFamily: "var(--font-sans)",
                      fontWeight: active ? 600 : 500,
                      border: active ? "1px solid var(--ink)" : "1px solid var(--rule-strong)",
                      background: active ? "var(--ink)" : "var(--paper)",
                      color: active ? "var(--paper)" : "var(--ink-2)",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      transition: "border-color 0.15s ease, background-color 0.15s ease",
                    }}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "6px 12px",
              }}
            >
              <span className="mono" style={{ fontSize: "11.5px", color: "var(--ink-3)" }}>
                {run.durationLabel} · {run.activeSplitLabel}
              </span>
              <a
                href={`/rsi/${run.slug}`}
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
            </div>
          </>
        ) : (
          <div
            className="mono"
            style={{ fontSize: "11.5px", color: "var(--ink-3)", lineHeight: 1.55 }}
          >
            {run.telemetry.turns > 0 ? (
              <>
                {run.activeSplitLabel} · {run.telemetry.turns} turns · {run.telemetry.rawToolCalls}{" "}
                tool calls ({run.telemetry.loggedActions} logged: read{" "}
                {run.telemetry.laneCounts.read} · edit {run.telemetry.laneCounts.edit} · run{" "}
                {run.telemetry.laneCounts.run} · profile {run.telemetry.laneCounts.profile}) ·{" "}
                {run.telemetry.uncachedInputM.toFixed(2)}M uncached in (
                {run.telemetry.cacheHitPct.toFixed(1)}% cache hit)
              </>
            ) : (
              <>
                {run.activeSplitLabel} · {run.telemetry.modulesSummary}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
