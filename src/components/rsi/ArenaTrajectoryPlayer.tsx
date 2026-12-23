import { useEffect, useMemo, useRef, useState } from "react";
import { ARENA_CONTESTANTS, type ArenaId } from "../../data/rsi/arena";
import {
  ARENA_TIMELINE,
  type ArenaLane,
  type ArenaTimelineMilestone,
} from "../../data/rsi/arenaTimeline";

const LANE_META: readonly { id: ArenaLane; label: string }[] = [
  { id: "read", label: "read" },
  { id: "edit", label: "edit" },
  { id: "run", label: "run" },
  { id: "profile", label: "profile" },
];

const LANE_COLOR: Record<ArenaLane, string> = {
  read: "var(--ink-3)",
  edit: "var(--data-rust)",
  run: "var(--data-teal)",
  profile: "var(--data-amber)",
};

const W = 968;
const H = 368;
const PAD_L = 118;
const PAD_R = 18;
const PLOT_W = W - PAD_L - PAD_R;
const AXIS_Y = 20;
const BAND_TOP = 42;
const BAND_H = 92;
const BAND_GAP = 16;
const LANE_OFFSET = 34;
const LANE_ROW_H = 13;
const LANE_BAR_H = 7;
const MAX_SEC = Math.max(...ARENA_CONTESTANTS.map(c => ARENA_TIMELINE[c.id].durationSec));
const BAND_BOTTOM =
  BAND_TOP + ARENA_CONTESTANTS.length * BAND_H + (ARENA_CONTESTANTS.length - 1) * BAND_GAP;

function fmtClock(sec: number): string {
  const totalMin = Math.max(0, Math.round(sec / 60));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function fmtDuration(sec: number): string {
  const totalMin = Math.max(1, Math.round(sec / 60));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface InspectedMilestone extends ArenaTimelineMilestone {
  modelId: ArenaId;
}

interface ModelMark {
  ticks: { lane: ArenaLane; x: number; count: number }[];
  bars: { lane: ArenaLane; x1: number; x2: number; label: string }[];
}

function buildMarks(): Record<ArenaId, ModelMark> {
  const result = {} as Record<ArenaId, ModelMark>;
  for (const contestant of ARENA_CONTESTANTS) {
    const data = ARENA_TIMELINE[contestant.id];
    const bins = new Map<string, { lane: ArenaLane; x: number; count: number }>();
    const bars: ModelMark["bars"] = [];
    for (const [t, d, lane, label] of data.events) {
      const x = PAD_L + (Math.min(t, data.durationSec) / MAX_SEC) * PLOT_W;
      if (d >= 30) {
        const x2 = PAD_L + (Math.min(data.durationSec, t + d) / MAX_SEC) * PLOT_W;
        bars.push({ lane, x1: x, x2, label });
      }
      const bx = Math.round(x / 2) * 2;
      const key = `${lane}:${bx}`;
      const existing = bins.get(key);
      if (existing) existing.count += 1;
      else bins.set(key, { lane, x: bx, count: 1 });
    }
    result[contestant.id] = { ticks: [...bins.values()], bars };
  }
  return result;
}

function xOf(t: number): number {
  return PAD_L + Math.max(0, Math.min(1, t / MAX_SEC)) * PLOT_W;
}

export default function ArenaTrajectoryPlayer() {
  const [progress, setProgress] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [dragging, setDragging] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<InspectedMilestone | null>(null);
  const [hoveredMilestone, setHoveredMilestone] = useState<InspectedMilestone | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (playing && progress >= 1) setPlaying(false);
  }, [playing, progress]);

  useEffect(() => {
    if (!playing) return;
    if (prefersReducedMotion()) {
      setPlaying(false);
      setProgress(1);
      return;
    }
    const step = 0.0016 * speed;
    const id = window.setInterval(() => {
      setProgress(prev => Math.min(1, prev + step));
    }, 50);
    return () => window.clearInterval(id);
  }, [playing, speed]);

  const marks = useMemo(buildMarks, []);
  const currentT = progress * MAX_SEC;
  const isFinished = progress >= 0.999;
  const inspectedMilestone = selectedMilestone || hoveredMilestone;

  const xTicks = useMemo(() => {
    const ticks: { t: number; label: string }[] = [];
    const hours = Math.floor(MAX_SEC / 3600);
    for (let h = 0; h <= hours; h++) ticks.push({ t: h * 3600, label: `${h}h` });
    const lastX = xOf(ticks[ticks.length - 1]?.t ?? 0);
    if (xOf(MAX_SEC) - lastX > 44) ticks.push({ t: MAX_SEC, label: fmtDuration(MAX_SEC) });
    return ticks;
  }, []);

  const marksLayer = useMemo(
    () => (
      <g clipPath="url(#arena-timeline-live-clip)">
        {ARENA_CONTESTANTS.map((contestant, bandIdx) => {
          const bandY = BAND_TOP + bandIdx * (BAND_H + BAND_GAP);
          const modelMarks = marks[contestant.id];
          return (
            <g key={contestant.id}>
              {modelMarks.bars.map((bar, idx) => {
                const laneIdx = LANE_META.findIndex(lane => lane.id === bar.lane);
                const y = bandY + LANE_OFFSET + laneIdx * LANE_ROW_H;
                return (
                  <rect
                    key={`bar-${idx}`}
                    x={bar.x1}
                    y={y}
                    width={Math.max(2, bar.x2 - bar.x1)}
                    height={LANE_BAR_H}
                    rx={1.5}
                    fill={LANE_COLOR[bar.lane]}
                    opacity={0.82}
                  />
                );
              })}
              {modelMarks.ticks.map(tick => {
                const laneIdx = LANE_META.findIndex(lane => lane.id === tick.lane);
                const y = bandY + LANE_OFFSET + laneIdx * LANE_ROW_H;
                return (
                  <rect
                    key={`${tick.lane}-${tick.x}`}
                    x={tick.x}
                    y={y}
                    width={2}
                    height={LANE_BAR_H}
                    fill={LANE_COLOR[tick.lane]}
                    opacity={0.92}
                  />
                );
              })}
            </g>
          );
        })}
      </g>
    ),
    [marks]
  );

  const scrubToClientX = (clientX: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const svgX = ((clientX - rect.left) / rect.width) * W;
    const ratio = Math.max(0, Math.min(1, (svgX - PAD_L) / PLOT_W));
    setProgress(ratio);
  };

  const toggleMilestone = (item: InspectedMilestone) => {
    setSelectedMilestone(prev =>
      prev && prev.modelId === item.modelId && prev.t === item.t && prev.label === item.label
        ? null
        : item
    );
  };

  const liveWidth = Math.max(0, xOf(currentT) - PAD_L);

  return (
    <figure
      className="data-sheet"
      style={{
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        margin: "0",
        padding: "clamp(14px, 2.6vw, 22px)",
        fontFamily: "var(--font-sans)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "10px 16px",
          paddingBottom: "12px",
          borderBottom: "1px solid var(--rule)",
          marginBottom: "12px",
        }}
      >
        <div style={{ minWidth: 0, flex: "1 1 280px" }}>
          <div
            className="mono"
            style={{ fontSize: "11px", color: "var(--ink-3)", letterSpacing: "0.02em" }}
          >
            Build Trajectory · 1× DGX Spark GB10
          </div>
          <div
            style={{
              fontSize: "15px",
              fontWeight: 650,
              color: "var(--ink)",
              letterSpacing: "-0.02em",
              marginTop: "3px",
              lineHeight: 1.3,
            }}
          >
            Building a Qwen4-35B engine from one prompt
          </div>
          <div
            style={{ fontSize: "12px", color: "var(--ink-3)", marginTop: "3px", lineHeight: 1.45 }}
          >
            Qwen4-35B-A3B-NVFP4 + DFlash2 · Rust + native sm_121 CUDA · 1M context · multimodal · Pi
            integration
          </div>
        </div>

        <div
          style={{
            flex: "0 1 auto",
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: "6px",
          }}
        >
          <div
            style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "4px 8px" }}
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
              {fmtClock(currentT)}
            </span>
            <span
              className="mono"
              style={{ fontSize: "12px", color: "var(--ink-3)", fontWeight: 500 }}
            >
              / {fmtClock(MAX_SEC)} elapsed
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
              gap: "4px 6px",
            }}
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
              style={{
                fontSize: "11px",
                padding: "2px 6px",
                borderRadius: "3px",
                border: "1px solid var(--rule)",
                background: "transparent",
                color: "var(--ink-2)",
                cursor: "pointer",
              }}
              aria-label={`Playback speed ${speed}×`}
              title="Cycle playback speed"
            >
              {speed}×
            </button>
            {!isFinished && (
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setProgress(1);
                }}
                aria-label="Jump to final state"
                title="Jump to final state"
                style={{
                  fontSize: "11px",
                  padding: "2px 7px",
                  borderRadius: "3px",
                  border: "1px solid var(--rule)",
                  background: "transparent",
                  color: "var(--ink-3)",
                  cursor: "pointer",
                }}
              >
                End
              </button>
            )}
          </div>
        </div>
      </div>

      <div style={{ width: "100%", overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Synchronized build trajectory for GPT-6.3 Astra, Gemini 4 Neon, and DeepSeek Flash 1214: elapsed wall-clock shared across three model swimlane tracks with milestones and playback."
          style={{
            width: "100%",
            minWidth: "720px",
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
          <defs>
            <clipPath id="arena-timeline-live-clip">
              <rect
                x={PAD_L}
                y={BAND_TOP - 2}
                width={liveWidth}
                height={BAND_BOTTOM - BAND_TOP + 4}
              />
            </clipPath>
          </defs>

          {xTicks.map(tick => {
            const x = xOf(tick.t);
            return (
              <g key={tick.label}>
                <line
                  x1={x}
                  x2={x}
                  y1={AXIS_Y + 4}
                  y2={BAND_BOTTOM}
                  stroke="var(--rule)"
                  strokeWidth="1"
                  opacity="0.75"
                />
                <text
                  x={x}
                  y={AXIS_Y - 4}
                  textAnchor={tick.t === 0 ? "start" : tick.t >= MAX_SEC - 1 ? "end" : "middle"}
                  fontFamily="var(--font-mono)"
                  fontSize="10"
                  fill="var(--ink-3)"
                >
                  {tick.label}
                </text>
              </g>
            );
          })}

          {ARENA_CONTESTANTS.map((contestant, bandIdx) => {
            const bandY = BAND_TOP + bandIdx * (BAND_H + BAND_GAP);
            const data = ARENA_TIMELINE[contestant.id];
            const stopX = xOf(data.durationSec);
            const reached = currentT >= data.durationSec - 0.5;
            return (
              <g key={contestant.id}>
                <rect
                  x={PAD_L}
                  y={bandY + 18}
                  width={PLOT_W}
                  height={BAND_H - 22}
                  rx={2}
                  fill="var(--paper)"
                  opacity={0.5}
                />
                <rect
                  x={0}
                  y={bandY + 2}
                  width={2}
                  height={BAND_H - 4}
                  fill={contestant.color}
                  opacity={0.9}
                />
                <text
                  x={10}
                  y={bandY + 12}
                  fontFamily="var(--font-sans)"
                  fontSize="12.5"
                  fontWeight={600}
                  fill="var(--ink)"
                >
                  {contestant.model}
                </text>
                <text
                  x={10}
                  y={bandY + 24}
                  fontFamily="var(--font-mono)"
                  fontSize="9.5"
                  fill="var(--ink-3)"
                >
                  {contestant.tool}
                </text>
                <text
                  x={PAD_L + PLOT_W}
                  y={bandY + 12}
                  textAnchor="end"
                  fontFamily="var(--font-mono)"
                  fontSize="9.5"
                  fill="var(--ink-3)"
                >
                  {fmtDuration(data.durationSec)}
                </text>

                <line
                  x1={PAD_L}
                  x2={PAD_L + PLOT_W}
                  y1={bandY + 24}
                  y2={bandY + 24}
                  stroke="var(--rule-strong)"
                  strokeWidth="1"
                  opacity="0.55"
                />

                {LANE_META.map((lane, laneIdx) => {
                  const laneY = bandY + LANE_OFFSET + laneIdx * LANE_ROW_H;
                  return (
                    <g key={lane.id}>
                      <text
                        x={PAD_L - 8}
                        y={laneY + 6}
                        textAnchor="end"
                        fontFamily="var(--font-mono)"
                        fontSize="8.5"
                        fill="var(--ink-3)"
                      >
                        {lane.label}
                      </text>
                      <line
                        x1={PAD_L}
                        x2={PAD_L + PLOT_W}
                        y1={laneY + 3.5}
                        y2={laneY + 3.5}
                        stroke="var(--rule)"
                        strokeWidth="0.8"
                        opacity="0.55"
                      />
                    </g>
                  );
                })}

                <line
                  x1={stopX}
                  x2={stopX}
                  y1={bandY + 18}
                  y2={bandY + BAND_H - 4}
                  stroke="var(--rule-strong)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  opacity={reached ? 0.95 : 0.5}
                />
              </g>
            );
          })}

          {marksLayer}

          {ARENA_CONTESTANTS.map((contestant, bandIdx) => {
            const bandY = BAND_TOP + bandIdx * (BAND_H + BAND_GAP);
            const data = ARENA_TIMELINE[contestant.id];
            return (
              <g key={`milestone-dots-${contestant.id}`}>
                {data.milestones.map((milestone, mIdx) => {
                  const x = xOf(milestone.t);
                  const passed = currentT >= milestone.t - 0.5;
                  const selected =
                    selectedMilestone?.modelId === contestant.id &&
                    selectedMilestone?.t === milestone.t &&
                    selectedMilestone?.label === milestone.label;
                  const inspected =
                    inspectedMilestone?.modelId === contestant.id &&
                    inspectedMilestone?.t === milestone.t &&
                    inspectedMilestone?.label === milestone.label;
                  const item: InspectedMilestone = { ...milestone, modelId: contestant.id };
                  return (
                    <g key={`${milestone.label}-${mIdx}`}>
                      <circle
                        cx={x}
                        cy={bandY + 24}
                        r={selected || inspected ? 5 : 3.2}
                        fill={passed ? contestant.color : "var(--paper)"}
                        stroke={passed ? contestant.color : "var(--rule-strong)"}
                        strokeWidth={1.2}
                        style={{ transition: "r 0.12s ease" }}
                      />
                      <circle
                        cx={x}
                        cy={bandY + 24}
                        r={9}
                        fill="transparent"
                        role="button"
                        tabIndex={0}
                        aria-label={`${contestant.shortModel} · ${fmtClock(milestone.t)} — ${milestone.label}`}
                        aria-pressed={selected}
                        style={{ cursor: "pointer" }}
                        onPointerDown={e => e.stopPropagation()}
                        onClick={e => {
                          e.stopPropagation();
                          toggleMilestone(item);
                        }}
                        onKeyDown={e => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            toggleMilestone(item);
                          }
                        }}
                        onMouseEnter={() => setHoveredMilestone(item)}
                        onMouseLeave={() => setHoveredMilestone(null)}
                        onFocus={() => setHoveredMilestone(item)}
                        onBlur={() => setHoveredMilestone(null)}
                      >
                        <title>{`${contestant.shortModel} · ${fmtClock(milestone.t)} — ${milestone.label}`}</title>
                      </circle>
                    </g>
                  );
                })}
              </g>
            );
          })}

          <line
            x1={xOf(currentT)}
            x2={xOf(currentT)}
            y1={AXIS_Y + 4}
            y2={BAND_BOTTOM + 2}
            stroke="var(--ink)"
            strokeWidth="1.5"
          />
          <circle cx={xOf(currentT)} cy={AXIS_Y + 4} r={3} fill="var(--ink)" />
        </svg>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "6px 14px",
          marginTop: "10px",
          fontSize: "11px",
          color: "var(--ink-3)",
        }}
      >
        {LANE_META.map(lane => (
          <span key={lane.id} style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
            <span
              aria-hidden="true"
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "2px",
                background: LANE_COLOR[lane.id],
              }}
            />
            {lane.label}
          </span>
        ))}
      </div>

      <div
        style={{
          marginTop: "10px",
          paddingTop: "10px",
          borderTop: "1px solid var(--rule)",
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: "8px",
          fontSize: "11.5px",
          lineHeight: 1.55,
          color: "var(--ink-3)",
          minHeight: "36px",
        }}
      >
        {inspectedMilestone ? (
          <div style={{ minWidth: 0, flex: 1 }}>
            <span className="mono" style={{ fontWeight: 600, color: "var(--ink)" }}>
              [{ARENA_CONTESTANTS.find(c => c.id === inspectedMilestone.modelId)?.shortModel} ·{" "}
              {fmtClock(inspectedMilestone.t)}] {inspectedMilestone.label}
            </span>
            <span style={{ color: "var(--ink-2)", marginLeft: "8px" }}>
              {inspectedMilestone.detail}
            </span>
          </div>
        ) : (
          <div style={{ minWidth: 0, flex: 1 }}>
            <span className="mono">[{fmtClock(currentT)}]</span> Drag to scrub, click a milestone
            dot to inspect, or press {playing ? "Pause" : isFinished ? "Replay" : "Play"}.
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

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "10px",
          marginTop: "10px",
        }}
      >
        {ARENA_CONTESTANTS.map(contestant => {
          const data = ARENA_TIMELINE[contestant.id];
          const modelT = Math.min(currentT, data.durationSec);
          const stopped = currentT >= data.durationSec - 0.5;
          const events = data.events;

          let lastIdx = -1;
          for (let i = 0; i < events.length; i++) {
            if (events[i][0] <= currentT + 0.2) lastIdx = i;
            else break;
          }
          const lastEvent = lastIdx >= 0 ? events[lastIdx] : null;
          const nextEvent = lastIdx + 1 < events.length ? events[lastIdx + 1] : null;
          const active =
            !stopped && lastEvent && currentT <= lastEvent[0] + Math.max(lastEvent[1], 0.5)
              ? lastEvent
              : null;

          let nowLane: ArenaLane | null = null;
          let nowLabel = "";
          if (stopped) {
            nowLabel = data.finalStatus;
          } else if (active) {
            nowLane = active[2];
            nowLabel = `${active[2]} · ${active[3]}`;
          } else if (nextEvent) {
            nowLane = nextEvent[2];
            nowLabel = `Thinking → ${nextEvent[3]}`;
          } else if (lastEvent) {
            nowLane = lastEvent[2];
            nowLabel = `Finishing · ${lastEvent[3]}`;
          } else {
            nowLabel = "Prompt received · inspecting environment";
          }

          const historyEnd = active ? lastIdx - 1 : lastIdx;
          const history = [];
          if (!stopped) {
            for (let i = historyEnd; i >= Math.max(0, historyEnd - 1); i--) {
              if (events[i]) history.push(events[i]);
            }
            history.reverse();
          } else {
            for (let i = Math.max(0, events.length - 2); i < events.length; i++)
              history.push(events[i]);
          }

          return (
            <div
              key={contestant.id}
              style={{
                background: "var(--paper)",
                border: "1px solid var(--rule)",
                borderTop: `2px solid ${contestant.color}`,
                borderRadius: "4px",
                padding: "10px 12px",
                minWidth: 0,
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: "2px 8px",
                  marginBottom: "5px",
                }}
              >
                <span style={{ fontSize: "12.5px", fontWeight: 600, color: "var(--ink)" }}>
                  {contestant.model}
                </span>
                <span className="mono" style={{ fontSize: "10.5px", color: "var(--ink-3)" }}>
                  {contestant.tool} ·{" "}
                  {stopped ? `stopped ${fmtDuration(data.durationSec)}` : `t+${fmtClock(modelT)}`}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "7px",
                  marginBottom: "6px",
                  minHeight: "32px",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "2px",
                    marginTop: "4px",
                    flexShrink: 0,
                    background: nowLane ? LANE_COLOR[nowLane] : "var(--ink-4)",
                  }}
                />
                <span
                  style={{
                    fontSize: "11.5px",
                    lineHeight: 1.45,
                    color: stopped ? "var(--ink-2)" : "var(--ink)",
                    fontWeight: stopped ? 500 : 600,
                    overflowWrap: "anywhere",
                  }}
                >
                  {nowLabel}
                </span>
              </div>

              <div
                className="mono"
                style={{
                  display: "grid",
                  gap: "2px",
                  fontSize: "10.3px",
                  lineHeight: 1.45,
                  color: "var(--ink-3)",
                  minHeight: "34px",
                }}
              >
                {history.length === 0 ? (
                  <span>No prior tool calls yet.</span>
                ) : (
                  history.map((event, idx) => (
                    <span
                      key={`${event[0]}-${idx}`}
                      style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                      title={event[3]}
                    >
                      <span style={{ color: "var(--ink-4)" }}>{fmtClock(event[0])}</span> {event[3]}
                    </span>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </figure>
  );
}
