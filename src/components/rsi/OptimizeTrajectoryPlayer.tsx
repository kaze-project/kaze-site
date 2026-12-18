import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { OptimizePoint, OptimizeRunPayload, OptimizeTrace } from "../../data/rsi/contract";

interface Props {
  run?: OptimizeRunPayload;
  runs?: OptimizeRunPayload[];
  initialSlug?: string;
  lockedSlug?: string;
  autoPlay?: boolean;
}

function fmtHHMM(sec: number): string {
  const totalMin = Math.max(0, Math.round(sec / 60));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function fmtGateDur(sec: number): string {
  if (sec < 60) return `${Math.max(1, Math.round(sec))}s`;
  const totalMin = Math.max(1, Math.round(sec / 60));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h${String(m).padStart(2, "0")}m`;
}

function fmtMetric(val: number, unit: OptimizeTrace["metricUnit"]): string {
  if (unit === "tok/s") {
    return val >= 1000
      ? `${val.toLocaleString("en-US", { maximumFractionDigits: 1 })} tok/s`
      : `${val.toFixed(1)} tok/s`;
  }
  if (unit === "ms") return `${val.toFixed(1)} ms`;
  return `${val > 0 ? "+" : ""}${val.toFixed(2)}%`;
}

function fmtAxisTick(val: number, unit: OptimizeTrace["metricUnit"]): string {
  if (unit === "tok/s") return Math.round(val).toLocaleString("en-US");
  if (unit === "ms") return `${Math.round(val)}`;
  return `${val > 0 ? "+" : ""}${val.toFixed(1)}%`;
}

function fmtDelta(deltaPct: number): string {
  if (Math.abs(deltaPct) < 0.005) return "0.0%";
  const sign = deltaPct > 0 ? "+" : "−";
  return `${sign}${Math.abs(deltaPct).toFixed(Math.abs(deltaPct) >= 10 ? 1 : 2)}%`;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface PiecewiseSegment {
  t0: number;
  t1: number;
  u0: number;
  u1: number;
  compressed: boolean;
}

function buildActiveScale(trace: OptimizeTrace): PiecewiseSegment[] {
  const total = Math.max(1, trace.durationSec);
  const times = Array.from(new Set([0, ...trace.points.map(p => p.t), total])).sort(
    (a, b) => a - b
  );
  const rawSegs: { t0: number; t1: number; w: number; compressed: boolean }[] = [];
  for (let i = 0; i < times.length - 1; i++) {
    const dt = times[i + 1] - times[i];
    if (dt <= 0) continue;
    // Compress idle inter-round / overnight pauses (>= 45 min) in Active view
    if (dt >= 2700) {
      rawSegs.push({
        t0: times[i],
        t1: times[i + 1],
        w: 650 + Math.sqrt(dt) * 4.5,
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

function computeNiceTicks(minV: number, maxV: number, unit: OptimizeTrace["metricUnit"]): number[] {
  const span = Math.max(1e-6, maxV - minV);
  const mid = (minV + maxV) / 2;
  if (unit === "%") {
    const lo = Math.floor(minV);
    const hi = Math.ceil(maxV);
    const set = new Set<number>([lo, 0, hi]);
    if (lo <= -4) set.add(Math.round(lo / 2));
    return Array.from(set).sort((a, b) => a - b);
  }
  const step = span > 600 ? 200 : span > 150 ? 50 : span > 60 ? 20 : 10;
  const lo = Math.floor(minV / step) * step;
  const hi = Math.ceil(maxV / step) * step;
  const midTick = Math.round(mid / step) * step;
  return Array.from(new Set([lo, midTick, hi])).sort((a, b) => a - b);
}

export default function OptimizeTrajectoryPlayer({
  run: singleRunProp,
  runs: runsProp,
  initialSlug,
  lockedSlug,
  autoPlay = false,
}: Props) {
  const availableRuns = useMemo(() => {
    if (singleRunProp) return [singleRunProp];
    return runsProp ?? [];
  }, [singleRunProp, runsProp]);

  const isLocked = Boolean(singleRunProp || lockedSlug || availableRuns.length <= 1);
  const activeSlugInit =
    singleRunProp?.meta.slug || lockedSlug || initialSlug || availableRuns[0]?.meta.slug || "";

  const [activeSlug, setActiveSlug] = useState<string>(activeSlugInit);
  const [progress, setProgress] = useState<number>(autoPlay && !prefersReducedMotion() ? 0 : 1);
  const [playing, setPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [timeScale, setTimeScale] = useState<"linear" | "active">("linear");
  const [dragging, setDragging] = useState<boolean>(false);
  const [activeLane, setActiveLane] = useState<string | null>(null);
  const [selectedPoint, setSelectedPoint] = useState<OptimizePoint | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<OptimizePoint | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const run: OptimizeRunPayload = useMemo(() => {
    if (singleRunProp) return singleRunProp;
    const targetSlug = lockedSlug || activeSlug;
    return availableRuns.find(r => r.meta.slug === targetSlug) || availableRuns[0];
  }, [singleRunProp, availableRuns, activeSlug, lockedSlug]);

  const { meta, trace } = run;

  // Honor initial URL ?opt= when unlocked on /rsi
  useEffect(() => {
    if (isLocked || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qOpt = params.get("opt");
    if (qOpt && availableRuns.some(r => r.meta.slug === qOpt)) {
      setActiveSlug(qOpt);
    }
    const onTrack = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail !== "optimize" && detail !== "all") {
        setPlaying(false);
      }
    };
    window.addEventListener("rsi-track-select", onTrack);
    return () => window.removeEventListener("rsi-track-select", onTrack);
  }, [isLocked, availableRuns]);

  useEffect(() => {
    if (autoPlay && !prefersReducedMotion()) {
      setProgress(0);
      setPlaying(true);
    }
  }, [autoPlay]);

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
  }, [playing, speed, meta.slug]);

  const totalSec = Math.max(1, trace.durationSec);
  const laneColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const ln of trace.lanes) map[ln.id] = ln.color;
    return map;
  }, [trace.lanes]);

  const laneLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const ln of trace.lanes) map[ln.id] = ln.label;
    return map;
  }, [trace.lanes]);

  const activeSegments = useMemo(() => buildActiveScale(trace), [trace]);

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

  const landedPoints = useMemo(
    () => trace.points.filter(p => p.status === "landed").sort((a, b) => a.t - b.t),
    [trace.points]
  );

  const reachedPoints = useMemo(
    () => trace.points.filter(p => p.t <= currentT + 0.5),
    [trace.points, currentT]
  );

  const reachedLanded = useMemo(
    () => reachedPoints.filter(p => p.status === "landed"),
    [reachedPoints]
  );

  const reachedRejected = useMemo(
    () => reachedPoints.filter(p => p.status === "rejected"),
    [reachedPoints]
  );

  const reachedProbes = useMemo(
    () => reachedPoints.filter(p => p.status === "probe"),
    [reachedPoints]
  );

  const currentFrontierVal =
    reachedLanded.length > 0 ? reachedLanded[reachedLanded.length - 1].value : trace.baselineValue;

  const latestInterestingPoint = useMemo(() => {
    const filtered = activeLane ? reachedPoints.filter(p => p.lane === activeLane) : reachedPoints;
    for (let i = filtered.length - 1; i >= 0; i--) {
      if (filtered[i].status !== "probe") return filtered[i];
    }
    return filtered[filtered.length - 1] || null;
  }, [reachedPoints, activeLane]);

  const inspectedPoint = selectedPoint || hoveredPoint;

  const visibleTicker = useMemo(() => {
    const filtered = activeLane ? reachedPoints.filter(p => p.lane === activeLane) : reachedPoints;
    return filtered.slice(-4);
  }, [reachedPoints, activeLane]);

  // SVG Geometry: optional gpu · gate wall-clock track + parallel worker lanes
  const hasGateBars = useMemo(
    () => trace.points.some(p => typeof p.durSec === "number" && p.durSec > 0),
    [trace.points]
  );

  const W = 880;
  const padL = 94;
  const padR = 24;
  const plotW = W - padL - padR;

  const plotTop = 28;
  const plotBottom = 138;
  const plotH = plotBottom - plotTop;

  const gateTrackY = 156;
  const lanePitch = 19;
  const laneBarH = 13;
  const laneStartY = hasGateBars ? gateTrackY + lanePitch + 4 : gateTrackY;
  const lastTrackBottom = laneStartY + (trace.lanes.length - 1) * lanePitch + laneBarH;
  const H = lastTrackBottom + 24;

  const { yMin, yMax, yTicks } = useMemo(() => {
    const vals = [trace.baselineValue, trace.finalValue, ...trace.points.map(p => p.value)];
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    const pad = Math.max(0.4, (rawMax - rawMin) * 0.12);
    const lo = trace.metricUnit === "%" ? rawMin - pad : Math.max(0, rawMin - pad);
    const hi = rawMax + pad;
    const ticks = computeNiceTicks(lo, hi, trace.metricUnit);
    const domainMin = Math.min(lo, ticks[0]);
    const domainMax = Math.max(hi, ticks[ticks.length - 1]);
    return { yMin: domainMin, yMax: domainMax, yTicks: ticks };
  }, [trace]);

  const xOf = (t: number) => padL + uOfTime(t) * plotW;
  const yOfVal = (v: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, v));
    const frac = (clamped - yMin) / Math.max(1e-6, yMax - yMin);
    return plotBottom - frac * plotH;
  };

  const buildFrontierPath = (maxT: number) => {
    let curVal = trace.baselineValue;
    let d = `M ${xOf(0).toFixed(1)} ${yOfVal(curVal).toFixed(1)}`;
    for (const pt of landedPoints) {
      if (pt.t > maxT + 0.5) break;
      const x = xOf(pt.t).toFixed(1);
      d += ` L ${x} ${yOfVal(curVal).toFixed(1)}`;
      curVal = pt.value;
      d += ` L ${x} ${yOfVal(curVal).toFixed(1)}`;
    }
    d += ` L ${xOf(maxT).toFixed(1)} ${yOfVal(curVal).toFixed(1)}`;
    return d;
  };

  const fullGhostPath = useMemo(
    () => buildFrontierPath(totalSec),
    [trace, landedPoints, totalSec, uOfTime, yMin, yMax]
  );
  const liveFrontierPath = useMemo(
    () => buildFrontierPath(currentT),
    [trace, landedPoints, currentT, uOfTime, yMin, yMax]
  );

  const xTicks = useMemo(() => {
    if (timeScale === "active") {
      const raw = [
        { t: 0, label: "00:00" },
        ...landedPoints.map(p => ({ t: p.t, label: fmtHHMM(p.t) })),
        { t: totalSec, label: fmtHHMM(totalSec) },
      ];
      const filtered: { t: number; label: string }[] = [];
      let lastX = -100;
      for (const tk of raw) {
        const x = xOf(tk.t);
        if (x - lastX >= 64 || tk.t === totalSec) {
          if (tk.t === totalSec && filtered.length > 0 && x - lastX < 46) {
            filtered.pop();
          }
          filtered.push(tk);
          lastX = x;
        }
      }
      return filtered;
    }
    const stepSec =
      totalSec > 72000 ? 14400 : totalSec > 32400 ? 7200 : totalSec > 14400 ? 3600 : 1800;
    const arr: { t: number; label: string }[] = [];
    for (let t = 0; t <= totalSec; t += stepSec) {
      const hrs = t / 3600;
      const lbl = t === 0 ? "0h" : Number.isInteger(hrs) ? `${hrs}h` : `${hrs.toFixed(1)}h`;
      arr.push({ t, label: lbl });
    }
    const endH = Math.floor(totalSec / 3600);
    const endM = Math.round((totalSec % 3600) / 60);
    const endLbl = endM === 0 ? `${endH}h` : `${endH}h${String(endM).padStart(2, "0")}m`;
    if (totalSec - arr[arr.length - 1].t > 120) {
      if (arr.length > 1 && xOf(totalSec) - xOf(arr[arr.length - 1].t) < 52) {
        arr.pop();
      }
      arr.push({ t: totalSec, label: endLbl });
    }
    return arr;
  }, [totalSec, landedPoints, timeScale, uOfTime]);

  const scrubToClientX = (clientX: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const svgX = ((clientX - rect.left) / rect.width) * W;
    const ratio = Math.max(0, Math.min(1, (svgX - padL) / plotW));
    setProgress(ratio);
  };

  const switchTarget = (nextSlug: string) => {
    setActiveSlug(nextSlug);
    setActiveLane(null);
    setSelectedPoint(null);
    setHoveredPoint(null);
    if (playing && !prefersReducedMotion()) {
      setProgress(0);
    } else {
      setPlaying(false);
      setProgress(1);
    }
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("run");
      url.searchParams.set("opt", nextSlug);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const isFinished = progress >= 0.999;
  const pillCols = Math.min(4, Math.max(1, availableRuns.length));

  const liveCumDeltaLabel = useMemo(() => {
    if (trace.metricUnit === "%") {
      return `${fmtMetric(currentFrontierVal, "%")} · ${reachedLanded.length} deploys`;
    }
    const pct =
      ((currentFrontierVal - trace.baselineValue) / Math.max(1e-6, trace.baselineValue)) * 100;
    return `${fmtDelta(pct)} vs baseline · ${reachedLanded.length} landed`;
  }, [currentFrontierVal, trace.baselineValue, trace.metricUnit, reachedLanded.length]);

  const probeCountTotal = trace.points.filter(p => p.status === "probe").length;
  const statusCounterText =
    probeCountTotal > 0
      ? `${reachedLanded.length} deploys · ${reachedProbes.length} probes`
      : `${reachedLanded.length} landed · ${reachedRejected.length} rejected`;

  const yAxisTitle =
    trace.metricUnit === "tok/s" ? "TOK/S" : trace.metricUnit === "ms" ? "MS ↓" : "% GPU-S ↓";

  return (
    <div
      className="data-sheet"
      style={{
        padding: "clamp(14px, 2.6vw, 24px)",
        fontFamily: "var(--font-sans)",
      }}
    >
      {/* 1. Header: Target spec on left, Verdict + Controls on right */}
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
              {meta.repoLabel}
            </span>
            <span className="track-badge mono">{meta.runtime}</span>
            {meta.autonomy && <span className="track-badge mono">{meta.autonomy}</span>}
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
            {meta.agent} · {meta.hardwareShort}
          </div>
          <div
            style={{
              fontSize: "12.5px",
              color: "var(--ink-2)",
              marginTop: "3px",
              lineHeight: 1.45,
            }}
          >
            {trace.workloadSpec}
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
              {isFinished ? trace.headlineVerdict : fmtMetric(currentFrontierVal, trace.metricUnit)}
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
              {isFinished ? trace.headlineUnit : liveCumDeltaLabel}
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
              {statusCounterText} · {fmtHHMM(currentT)} / {fmtHHMM(totalSec)}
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
                title="Switch between linear wall-clock and pause-compressed active time scale"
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
                  title="Jump to final converged frontier"
                >
                  End
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Unified SVG: Upper Frontier + Candidate Scatter + Lower Parallel Worker Lanes */}
      <div style={{ width: "100%", overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Autonomous optimization trajectory for ${meta.shortLabel}: ${trace.headlineVerdict} across ${trace.durationLabel} with ${trace.lanes.length} parallel worker lanes`}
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
            x={padL - 10}
            y={plotTop - 10}
            textAnchor="end"
            fontFamily="var(--font-mono)"
            fontSize="9.5"
            fontWeight={600}
            fill="var(--ink-3)"
          >
            {yAxisTitle}
          </text>

          {/* Optional Phase Bands (e.g., Phase 1 Bit-Exact vs Phase 2 Tiered-KL or Rounds 1-3) */}
          {trace.phases &&
            trace.phases.map((ph, idx) => {
              const sx1 = xOf(ph.startSec);
              const sx2 = xOf(ph.endSec);
              const w = Math.max(0, sx2 - sx1);
              if (w < 2) return null;
              return (
                <g key={`ph-${idx}`}>
                  {idx % 2 === 1 && (
                    <rect
                      x={sx1}
                      y={plotTop}
                      width={w}
                      height={plotH}
                      fill="var(--paper-elevated)"
                      opacity="0.48"
                    />
                  )}
                  {idx > 0 && (
                    <line
                      x1={sx1}
                      x2={sx1}
                      y1={plotTop}
                      y2={plotBottom}
                      stroke="var(--rule-strong)"
                      strokeWidth="0.9"
                      strokeDasharray="2 3"
                      opacity="0.7"
                    />
                  )}
                  {w >= 72 && (
                    <text
                      x={sx1 + 4}
                      y={plotTop - 10}
                      fontFamily="var(--font-mono)"
                      fontSize="9"
                      fontWeight={500}
                      fill="var(--ink-3)"
                    >
                      {ph.title}
                    </text>
                  )}
                </g>
              );
            })}

          {/* Compressed pause bands in Active mode */}
          {timeScale === "active" &&
            !trace.phases?.length &&
            activeSegments
              .filter(s => s.compressed)
              .map((s, idx) => {
                const sx1 = padL + s.u0 * plotW;
                const sx2 = padL + s.u1 * plotW;
                return (
                  <rect
                    key={`comp-${idx}`}
                    x={sx1}
                    y={plotTop}
                    width={Math.max(1, sx2 - sx1)}
                    height={plotH}
                    fill="var(--paper-elevated)"
                    opacity="0.42"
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
                  y1={plotTop - 2}
                  y2={lastTrackBottom + 4}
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

          {/* Horizontal Y-axis rules */}
          {yTicks.map(v => {
            const y = yOfVal(v);
            return (
              <g key={v}>
                <line
                  x1={padL}
                  x2={W - padR}
                  y1={y}
                  y2={y}
                  stroke="var(--rule)"
                  strokeWidth="0.85"
                />
                <text
                  x={padL - 10}
                  y={y + 3.5}
                  textAnchor="end"
                  fontFamily="var(--font-mono)"
                  fontSize="10"
                  fill="var(--ink-3)"
                >
                  {fmtAxisTick(v, trace.metricUnit)}
                </text>
              </g>
            );
          })}

          {/* Dashed baseline reference rule */}
          <line
            x1={padL}
            x2={W - padR}
            y1={yOfVal(trace.baselineValue)}
            y2={yOfVal(trace.baselineValue)}
            stroke="var(--rule-strong)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Ghost full frontier when scrubbing/playing */}
          {progress < 0.995 && (
            <path
              d={fullGhostPath}
              fill="none"
              stroke="var(--data-green)"
              strokeWidth="1.6"
              opacity="0.22"
            />
          )}

          {/* Live emerald step-after landed frontier */}
          <path
            d={liveFrontierPath}
            fill="none"
            stroke="var(--data-green)"
            strokeWidth="2.4"
            strokeLinejoin="miter"
          />

          {/* Candidate markers: Probes -> Rejected Diamonds -> Landed Circles */}
          {trace.points.map((pt, idx) => {
            const reached = pt.t <= currentT + 0.5;
            const laneMatch = !activeLane || pt.lane === activeLane;
            const isSel = selectedPoint === pt;
            const isHov = hoveredPoint === pt;
            const cx = xOf(pt.t);
            const cy = yOfVal(pt.value);
            const laneColor = laneColorMap[pt.lane] || "var(--data-teal)";
            const baseOpacity = !reached ? 0.16 : laneMatch ? 1 : 0.18;

            if (pt.status === "probe") {
              return (
                <g
                  key={`pt-${idx}`}
                  opacity={baseOpacity * 0.72}
                  style={{ cursor: "pointer" }}
                  onPointerDown={e => e.stopPropagation()}
                  onMouseEnter={() => setHoveredPoint(pt)}
                  onMouseLeave={() => setHoveredPoint(null)}
                  onClick={e => {
                    e.stopPropagation();
                    setPlaying(false);
                    setSelectedPoint(pt);
                    setProgress(uOfTime(pt.t));
                  }}
                >
                  <title>{`[${fmtHHMM(pt.t)}] ${pt.lane} · ${pt.title} (${fmtMetric(pt.value, trace.metricUnit)})`}</title>
                  <circle cx={cx} cy={cy} r={7} fill="transparent" />
                  {(isSel || isHov) && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={5.8}
                      fill="none"
                      stroke="var(--data-amber)"
                      strokeWidth="1.4"
                    />
                  )}
                  <circle cx={cx} cy={cy} r={2.6} fill={laneColor} />
                </g>
              );
            }

            if (pt.status === "rejected") {
              const r = 4.2;
              const diamond = `M ${cx} ${cy - r} L ${cx + r} ${cy} L ${cx} ${cy + r} L ${cx - r} ${cy} Z`;
              return (
                <g
                  key={`pt-${idx}`}
                  opacity={baseOpacity}
                  style={{ cursor: "pointer" }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Rejected submission on ${pt.lane} at ${fmtHHMM(pt.t)}: ${pt.guardNote || pt.title}`}
                  onPointerDown={e => e.stopPropagation()}
                  onMouseEnter={() => setHoveredPoint(pt)}
                  onMouseLeave={() => setHoveredPoint(null)}
                  onClick={e => {
                    e.stopPropagation();
                    setPlaying(false);
                    setSelectedPoint(pt);
                    setProgress(uOfTime(pt.t));
                  }}
                  onKeyDown={e => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setPlaying(false);
                      setSelectedPoint(pt);
                      setProgress(uOfTime(pt.t));
                    }
                  }}
                >
                  <title>{`[${fmtHHMM(pt.t)}] REJECTED (${pt.lane}): ${pt.guardNote || pt.title}`}</title>
                  <circle cx={cx} cy={cy} r={10} fill="transparent" />
                  {(isSel || isHov) && reached && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={7}
                      fill="none"
                      stroke="var(--data-amber)"
                      strokeWidth="1.5"
                    />
                  )}
                  <path
                    d={diamond}
                    fill="var(--sheet)"
                    stroke="var(--data-rust)"
                    strokeWidth="1.6"
                  />
                </g>
              );
            }

            // Landed commit marker
            const nearRight = cx > W - padR - 135;
            return (
              <g
                key={`pt-${idx}`}
                opacity={baseOpacity}
                style={{ cursor: "pointer" }}
                role="button"
                tabIndex={0}
                aria-label={`Landed #${pt.stepIdx ?? ""} on ${pt.lane} at ${fmtHHMM(pt.t)}: ${fmtDelta(pt.deltaPct)} to ${fmtMetric(pt.value, trace.metricUnit)}`}
                onPointerDown={e => e.stopPropagation()}
                onMouseEnter={() => setHoveredPoint(pt)}
                onMouseLeave={() => setHoveredPoint(null)}
                onClick={e => {
                  e.stopPropagation();
                  setPlaying(false);
                  setSelectedPoint(pt);
                  setProgress(uOfTime(pt.t));
                }}
                onKeyDown={e => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setPlaying(false);
                    setSelectedPoint(pt);
                    setProgress(uOfTime(pt.t));
                  }
                }}
              >
                <title>{`[${fmtHHMM(pt.t)}] Landed #${pt.stepIdx ?? ""} (${pt.lane}) ${fmtDelta(pt.deltaPct)} → ${fmtMetric(pt.value, trace.metricUnit)}: ${pt.title}`}</title>
                <circle cx={cx} cy={cy} r={10} fill="transparent" />
                {(isSel || isHov) && reached && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={7.2}
                    fill="none"
                    stroke="var(--data-amber)"
                    strokeWidth="1.6"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={4}
                  fill={reached ? laneColor : "var(--sheet)"}
                  stroke="var(--sheet)"
                  strokeWidth="1.3"
                />
                {(isSel || isHov) && (
                  <text
                    x={nearRight ? cx - 9 : cx + 9}
                    y={cy < plotTop + 14 ? cy + 14 : cy - 7}
                    textAnchor={nearRight ? "end" : "start"}
                    fontFamily="var(--font-mono)"
                    fontSize="10"
                    fontWeight={600}
                    fill="var(--ink)"
                  >
                    #{pt.stepIdx ?? ""} {fmtDelta(pt.deltaPct)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Optional GPU Wall-Clock Serialized Gate Track (mirrors Bring-Up's run bar swimlane) */}
          {hasGateBars && (
            <g>
              <rect
                x={padL - 14}
                y={gateTrackY + 3.5}
                width={6}
                height={6}
                rx="1.5"
                fill="var(--data-amber)"
              />
              <text
                x={padL - 18}
                y={gateTrackY + 10}
                textAnchor="end"
                fontFamily="var(--font-mono)"
                fontSize="10"
                fontWeight={600}
                fill="var(--ink-2)"
              >
                gpu · gate
              </text>
              <rect
                x={padL}
                y={gateTrackY}
                width={plotW}
                height={laneBarH}
                fill="var(--paper-elevated)"
                stroke="var(--rule-strong)"
                strokeWidth="0.75"
                rx="2"
              />
              {trace.points.map((pt, idx) => {
                if (!pt.durSec || pt.durSec <= 0) return null;
                const tStart = Math.max(0, pt.t - pt.durSec);
                if (tStart > currentT + 0.5) return null;
                const x1 = xOf(tStart);
                const x2 = xOf(Math.min(currentT, pt.t));
                const barW = Math.max(2, x2 - x1);
                const isRej = pt.status === "rejected";
                const color = isRej ? "var(--data-rust)" : "var(--data-amber)";
                const laneMatch = !activeLane || pt.lane === activeLane;
                const label = fmtGateDur(pt.durSec);
                const minPillW = label.length * 4.9 + 3.5;
                const showLabel = barW >= minPillW + 2;
                const pillW = Math.min(barW - 2, minPillW);
                const midX = x1 + barW / 2;
                return (
                  <g
                    key={`gate-${idx}`}
                    opacity={laneMatch ? 1 : 0.2}
                    style={{ cursor: "pointer" }}
                    onPointerDown={e => e.stopPropagation()}
                    onMouseEnter={() => setHoveredPoint(pt)}
                    onMouseLeave={() => setHoveredPoint(null)}
                    onClick={e => {
                      e.stopPropagation();
                      setPlaying(false);
                      setSelectedPoint(pt);
                      setProgress(uOfTime(pt.t));
                    }}
                  >
                    <title>{`GPU landing gate (${pt.lane}, ${isRej ? "rejected" : "landed"}): ${label}`}</title>
                    <rect
                      x={x1}
                      y={gateTrackY + 1}
                      width={barW}
                      height={laneBarH - 2}
                      fill={color}
                      fillOpacity="0.34"
                      stroke={color}
                      strokeWidth="1"
                      strokeOpacity="0.82"
                      rx="1.5"
                    />
                    {showLabel && (
                      <g pointerEvents="none">
                        <rect
                          x={midX - pillW / 2}
                          y={gateTrackY + 2}
                          width={pillW}
                          height={laneBarH - 4}
                          fill="var(--sheet)"
                          fillOpacity="0.86"
                          rx="1.5"
                        />
                        <text
                          x={midX}
                          y={gateTrackY + 9.4}
                          textAnchor="middle"
                          fontFamily="var(--font-mono)"
                          fontSize="8.2"
                          fontWeight={600}
                          fill="var(--ink)"
                        >
                          {label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* Lower Zone: Parallel Worker Lanes (click label to isolate lane) */}
          {trace.lanes.map((lane, lIdx) => {
            const yTop = laneStartY + lIdx * lanePitch;
            const isSelectedLane = activeLane === lane.id;
            const isDimmedLane = activeLane !== null && !isSelectedLane;
            return (
              <g key={lane.id} opacity={isDimmedLane ? 0.35 : 1}>
                <g
                  style={{ cursor: "pointer" }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Filter worker lane ${lane.label}`}
                  onPointerDown={e => e.stopPropagation()}
                  onClick={e => {
                    e.stopPropagation();
                    setActiveLane(prev => (prev === lane.id ? null : lane.id));
                  }}
                  onKeyDown={e => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveLane(prev => (prev === lane.id ? null : lane.id));
                    }
                  }}
                >
                  <title>{`Click to filter lane: ${lane.label}`}</title>
                  <rect
                    x={2}
                    y={yTop - 1}
                    width={padL - 6}
                    height={laneBarH + 2}
                    fill="transparent"
                  />
                  <rect
                    x={padL - 14}
                    y={yTop + 3.5}
                    width={6}
                    height={6}
                    rx="1.5"
                    fill={lane.color}
                  />
                  <text
                    x={padL - 18}
                    y={yTop + 10}
                    textAnchor="end"
                    fontFamily="var(--font-mono)"
                    fontSize="10"
                    fontWeight={isSelectedLane ? 700 : 400}
                    fill={isSelectedLane ? "var(--ink)" : "var(--ink-3)"}
                  >
                    {lane.label}
                  </text>
                </g>
                <rect
                  x={padL}
                  y={yTop}
                  width={plotW}
                  height={laneBarH}
                  fill="var(--paper-elevated)"
                  stroke={isSelectedLane ? "var(--ink)" : "var(--rule)"}
                  strokeWidth={isSelectedLane ? "1" : "0.75"}
                  rx="2"
                />
              </g>
            );
          })}

          {/* Worker lane event markers */}
          {trace.points.map((pt, idx) => {
            if (pt.t > currentT + 0.5) return null;
            const lIdx = trace.lanes.findIndex(l => l.id === pt.lane);
            if (lIdx < 0) return null;
            const yTop = laneStartY + lIdx * lanePitch;
            const x = xOf(pt.t);
            const laneColor = laneColorMap[pt.lane] || "var(--data-teal)";
            const laneMatch = !activeLane || pt.lane === activeLane;
            const op = laneMatch ? 1 : 0.2;

            if (pt.status === "landed") {
              return (
                <rect
                  key={`ln-${idx}`}
                  x={x - 2}
                  y={yTop + 1.5}
                  width={4}
                  height={laneBarH - 3}
                  rx="1"
                  fill={laneColor}
                  opacity={op}
                  pointerEvents="none"
                />
              );
            }
            if (pt.status === "rejected") {
              const cy = yTop + laneBarH / 2;
              return (
                <path
                  key={`ln-${idx}`}
                  d={`M ${x} ${cy - 3.2} L ${x + 3.2} ${cy} L ${x} ${cy + 3.2} L ${x - 3.2} ${cy} Z`}
                  fill="var(--sheet)"
                  stroke="var(--data-rust)"
                  strokeWidth="1.2"
                  opacity={op}
                  pointerEvents="none"
                />
              );
            }
            return (
              <line
                key={`ln-${idx}`}
                x1={x}
                x2={x}
                y1={yTop + 2}
                y2={yTop + laneBarH - 2}
                stroke={laneColor}
                strokeWidth="1.5"
                opacity={op * 0.65}
                pointerEvents="none"
              />
            );
          })}

          {/* Continuous Vertical Playhead Cursor */}
          <line
            x1={xOf(currentT)}
            x2={xOf(currentT)}
            y1={plotTop - 6}
            y2={lastTrackBottom + 5}
            stroke="var(--data-amber)"
            strokeWidth="1.6"
          />
        </svg>
      </div>

      {/* Inspector Banner */}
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
        {(() => {
          const pt = inspectedPoint || latestInterestingPoint;
          if (!pt) {
            return (
              <div style={{ minWidth: 0, flex: 1, color: "var(--ink-3)" }}>
                <span className="mono">[{fmtHHMM(currentT)}]</span> {trace.baselineLabel} (click any
                point, lane label, or drag timeline to inspect)
              </div>
            );
          }
          const badgeColor =
            pt.status === "landed"
              ? "var(--data-green)"
              : pt.status === "rejected"
                ? "var(--data-rust)"
                : "var(--ink-3)";
          const statusLabel =
            pt.status === "landed"
              ? `Landed #${pt.stepIdx ?? ""}`
              : pt.status === "rejected"
                ? "Rejected"
                : "Probe";
          return (
            <div style={{ minWidth: 0, flex: 1 }}>
              <span className="mono" style={{ fontWeight: 600, color: badgeColor }}>
                [{fmtHHMM(pt.t)}] {statusLabel} · {laneLabelMap[pt.lane] || pt.lane}
                {pt.commit ? ` (${pt.commit})` : ""} ·{" "}
                {trace.metricUnit === "%"
                  ? fmtMetric(pt.value, "%")
                  : pt.status === "rejected"
                    ? fmtDelta(pt.deltaPct)
                    : `${fmtDelta(pt.deltaPct)} → ${fmtMetric(pt.value, trace.metricUnit)}`}
              </span>
              <span style={{ color: "var(--ink-2)", marginLeft: "8px" }}>
                {pt.title}
                {pt.durSec && pt.durSec > 0 ? ` · gate ${fmtGateDur(pt.durSec)}` : ""}
                {pt.guardNote ? ` · ${pt.guardNote}` : ""}
              </span>
            </div>
          );
        })()}

        <div style={{ display: "inline-flex", gap: "10px", alignItems: "center", flexShrink: 0 }}>
          {activeLane && (
            <button
              type="button"
              onClick={() => setActiveLane(null)}
              className="mono"
              style={{
                fontSize: "11px",
                border: "none",
                background: "transparent",
                color: "var(--ink-2)",
                cursor: "pointer",
                padding: 0,
              }}
            >
              Lane: {laneLabelMap[activeLane] || activeLane} ×
            </button>
          )}
          {selectedPoint && (
            <button
              type="button"
              onClick={() => setSelectedPoint(null)}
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
      </div>

      {/* 3. 4-Line Live Monospace Decision & Gate Verdict Ticker */}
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
            00:00 — Drag timeline or click Play to replay landed commits and gatekeeper verdicts.
          </div>
        ) : (
          visibleTicker.map((pt, idx) => {
            const isLast = idx === visibleTicker.length - 1;
            const laneColor = laneColorMap[pt.lane] || "var(--ink-3)";
            const isLanded = pt.status === "landed";
            const isRejected = pt.status === "rejected";
            const tagColor = isLanded
              ? "var(--data-green)"
              : isRejected
                ? "var(--data-rust)"
                : "var(--ink-3)";
            const tagText = isLanded ? "LAND" : isRejected ? "REJ" : "PRB";
            const summaryText =
              isRejected && pt.guardNote
                ? `${pt.guardNote} (${pt.title})`
                : trace.metricUnit === "%"
                  ? `${fmtMetric(pt.value, "%")} · ${pt.title}`
                  : `${fmtDelta(pt.deltaPct)} → ${fmtMetric(pt.value, trace.metricUnit)} · ${pt.title}`;
            return (
              <div
                key={`${pt.t}-${idx}-${pt.lane}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  opacity: isLast ? 1 : 0.78,
                  fontWeight: isLanded ? 600 : 400,
                  color: isLanded ? "var(--ink)" : "var(--ink-2)",
                }}
              >
                <span style={{ color: "var(--ink-3)", flexShrink: 0 }}>{fmtHHMM(pt.t)}</span>
                <span
                  style={{
                    width: "7px",
                    height: "7px",
                    borderRadius: isRejected ? "0px" : "2px",
                    transform: isRejected ? "rotate(45deg)" : undefined,
                    background: isRejected ? "transparent" : laneColor,
                    border: isRejected ? "1.4px solid var(--data-rust)" : undefined,
                    flexShrink: 0,
                    display: "inline-block",
                  }}
                />
                <span
                  style={{
                    fontSize: "10px",
                    color: tagColor,
                    fontWeight: 700,
                    width: "30px",
                    flexShrink: 0,
                  }}
                >
                  {tagText}
                </span>
                <span
                  style={{
                    fontSize: "10.5px",
                    padding: "0 5px",
                    borderRadius: "2px",
                    background: "var(--paper-elevated)",
                    border: "1px solid var(--rule)",
                    color: "var(--ink-3)",
                    flexShrink: 0,
                  }}
                >
                  {laneLabelMap[pt.lane] || pt.lane}
                </span>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={summaryText}>
                  {summaryText}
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
            <div
              className="rsi-target-pills"
              data-cols={pillCols}
              style={{ "--pill-cols": pillCols } as CSSProperties}
            >
              {availableRuns.map(item => {
                const active = item.meta.slug === meta.slug;
                return (
                  <button
                    key={item.meta.slug}
                    type="button"
                    onClick={() => switchTarget(item.meta.slug)}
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
                    {item.meta.shortLabel}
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
                {trace.durationLabel} · {trace.activeSplitLabel}
              </span>
              <a
                href={`/rsi/${meta.slug}`}
                style={{
                  fontSize: "12.5px",
                  fontWeight: 600,
                  color: "var(--ink)",
                  textDecoration: "underline",
                  textUnderlineOffset: "3px",
                  whiteSpace: "nowrap",
                }}
              >
                Inspect run →
              </a>
            </div>
          </>
        ) : (
          <div
            className="mono"
            style={{ fontSize: "11.5px", color: "var(--ink-3)", lineHeight: 1.55 }}
          >
            {trace.activeSplitLabel}
            {trace.efficiency ? (
              <>
                {" "}
                · {trace.efficiency.telemetry.turns.toLocaleString()} turns ·{" "}
                {trace.efficiency.nonCachedM.toFixed(2)}M non-cached (
                {trace.efficiency.telemetry.cacheHitPct.toFixed(1)}% cache hit)
              </>
            ) : null}{" "}
            · Click any lane label to isolate worker history
          </div>
        )}
      </div>
    </div>
  );
}
