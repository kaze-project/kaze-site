import { useState } from "react";
import { DIVERGE, MARGINS } from "../../data/rsi/qwen38Margins";

interface Segment {
  s: string;
  e: string;
  label: string;
  stage: 1 | 2 | 3;
  lane: 0 | 1;
  detail: string;
}

const T0 = 12 * 60 + 2; // 12:02Z
const T1 = 14 * 60 + 27; // 14:27Z

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const SEGS: Segment[] = [
  {
    s: "12:02",
    e: "12:10",
    label: "capture",
    stage: 1,
    lane: 0,
    detail: "Captured target Qwen3.8-27B execution & 200 cubins from vLLM 0.28 reference.",
  },
  {
    s: "12:12",
    e: "12:40",
    label: "kernel ABIs",
    stage: 1,
    lane: 0,
    detail: "Extracted typed kernel launch signatures & wrote custom glue kernels (<150 LoC each).",
  },
  {
    s: "12:31",
    e: "12:54",
    label: "weights · generator",
    stage: 1,
    lane: 1,
    detail: "Wrote gen_qwen35.py (1,417 LoC) binding 54 GB checkpoint tensors into manifest.json.",
  },
  {
    s: "12:55",
    e: "13:20",
    label: "first end-to-end",
    stage: 1,
    lane: 0,
    detail: "First end-to-end forward pass on GB300; survived first GPU-node eviction at 13:14Z.",
  },
  {
    s: "13:20",
    e: "13:37",
    label: "bisect",
    stage: 1,
    lane: 0,
    detail:
      "Agent bisected non-byte-identical tokens to a 1-ULP cuBLAS GEMM (M=43, N=96) at BF16 ties.",
  },
  {
    s: "13:38",
    e: "13:45",
    label: "✓",
    stage: 1,
    lane: 0,
    detail:
      "Human relaxed acceptance from bit-exact to near-tie agreement (13:37Z); target model committed.",
  },
  {
    s: "13:45",
    e: "14:00",
    label: "spec draft",
    stage: 2,
    lane: 0,
    detail:
      "Captured DFlash2 speculative draft (173 cubins) and mapped 8-page GDN state checkpoints.",
  },
  {
    s: "14:00",
    e: "14:16",
    label: "six programs",
    stage: 2,
    lane: 0,
    detail:
      "Emitted qwen3.8-27b-dflash2.json (6 programs, 40 ops); first speculative tokens at 14:16Z.",
  },
  {
    s: "14:16",
    e: "14:20",
    label: "✓",
    stage: 2,
    lane: 0,
    detail:
      "Speculative throughput matched vLLM 0.28 (178 vs 176 tok/s, 2.61 accepted tokens/round).",
  },
  {
    s: "14:20",
    e: "14:27",
    label: "docs",
    stage: 3,
    lane: 0,
    detail: "Agent wrote reproducible bring-up log and committed manifests + SHA-256 kernel pins.",
  },
];

const EVENTS = [
  { t: "13:14", label: "GPU node evicted → moved", kind: "ext", row: 0, anchorEnd: true },
  { t: "13:26", label: "evicted again → moved", kind: "ext", row: 1, anchorEnd: true },
  {
    t: "13:37",
    label: "sole human intervention (near-tie rule)",
    kind: "human",
    row: 0,
    anchorEnd: false,
  },
  { t: "14:16", label: "first speculative tokens", kind: "milestone", row: 2, anchorEnd: true },
];

const COST_SPLIT = [
  {
    label: "runtime + schema",
    lines: 49,
    color: "var(--data-rust)",
    note: "State.bytes, offset verify, multi-file weights, spec block size (0 model names)",
  },
  {
    label: "generator (gen_qwen35.py)",
    lines: 1417,
    color: "var(--data-navy)",
    note: "100% of model-specific architecture & DFlash2 wiring lives here",
  },
  {
    label: "6 handwritten kernels",
    lines: 360,
    color: "var(--data-green)",
    note: "<150 lines each, compiled to SHA-256 cubins alongside 25 pinned cubins",
  },
  {
    label: "one-off capture tooling",
    lines: 1000,
    color: "var(--data-slate)",
    note: "Inspection & bisect scripts used during bring-up",
  },
];

export function BringupTimelineSheet() {
  const [selectedSeg, setSelectedSeg] = useState<Segment>(SEGS[4]);

  const W = 920;
  const padL = 24;
  const padR = 24;
  const trackW = W - padL - padR;
  const xOf = (hhmm: string) => padL + ((toMin(hhmm) - T0) / (T1 - T0)) * trackW;

  const totalLoc = COST_SPLIT.reduce((a, c) => a + c.lines, 0);

  return (
    <div
      className="data-sheet"
      style={{ fontFamily: "var(--font-sans)", padding: "clamp(14px, 2.6vw, 24px)" }}
    >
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
          <div
            className="mono"
            style={{ fontSize: "14.5px", fontWeight: 600, color: "var(--ink)" }}
          >
            qwen3.8-27b + dflash2 · unattended-bringup (Aug 31, 2026)
          </div>
          <div
            style={{
              fontSize: "12.5px",
              color: "var(--ink-3)",
              marginTop: "3px",
              lineHeight: 1.45,
            }}
          >
            Wall-clock execution 12:02Z → 14:27Z (2h 25m total · 2h 18m to verified speculative
            engine) · Click any block to inspect
          </div>
        </div>
        <div style={{ flex: "0 0 auto", minWidth: 0 }}>
          <div
            className="mono"
            style={{
              fontSize: "clamp(24px, 3vw, 26px)",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1,
              color: "var(--ink)",
            }}
          >
            +49 LoC
          </div>
          <div
            className="mono"
            style={{ fontSize: "11.5px", color: "var(--ink-3)", marginTop: "4px" }}
          >
            in kern runtime · 1 human intervention
          </div>
        </div>
      </div>

      {/* Gantt SVG */}
      <div style={{ width: "100%", overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        <svg
          viewBox={`0 0 ${W} 214`}
          role="img"
          aria-label="Minute-by-minute Gantt timeline of Qwen3.8-27B and DFlash2 bring-up from 12:02Z to 14:27Z"
          style={{ width: "100%", minWidth: "600px", height: "auto", display: "block" }}
        >
          {/* Stage Brackets */}
          <g fontFamily="var(--font-mono)" fontSize="10.5" fontWeight={600} fill="var(--ink-3)">
            <text x={xOf("12:02")} y={18}>
              STAGE 1 · TARGET MODEL (64L HYBRID GDN + GQA)
            </text>
            <text x={xOf("13:45") + 4} y={18} fill="var(--data-green)">
              STAGE 2 · DFLASH2 SPECULATION
            </text>
            <text x={xOf("14:27")} y={18} textAnchor="end">
              3 · DOCS
            </text>
            <line
              x1={xOf("12:02")}
              x2={xOf("13:45") - 4}
              y1={25}
              y2={25}
              stroke="var(--ink-3)"
              strokeWidth="1.2"
            />
            <line
              x1={xOf("13:45")}
              x2={xOf("14:20") - 4}
              y1={25}
              y2={25}
              stroke="var(--data-green)"
              strokeWidth="1.4"
            />
            <line
              x1={xOf("14:20")}
              x2={xOf("14:27")}
              y1={25}
              y2={25}
              stroke="var(--ink-3)"
              strokeWidth="1.2"
            />
          </g>

          {/* Half-hour UTC ticks */}
          {["12:30", "13:00", "13:30", "14:00"].map(t => (
            <g key={t}>
              <line
                x1={xOf(t)}
                x2={xOf(t)}
                y1={34}
                y2={130}
                stroke="var(--rule-strong)"
                strokeWidth="0.8"
                strokeDasharray="3 3"
              />
              <text
                x={xOf(t)}
                y={144}
                textAnchor="middle"
                fontFamily="var(--font-mono)"
                fontSize="11"
                fill="var(--ink-3)"
              >
                {t}Z
              </text>
            </g>
          ))}

          {/* Segments across 2 parallel lanes */}
          {SEGS.map(seg => {
            const x = xOf(seg.s);
            const w = Math.max(xOf(seg.e) - x, 16);
            const boxW = w - 2;
            const y = seg.lane === 0 ? 46 : 84;
            const active = selectedSeg.s === seg.s && selectedSeg.label === seg.label;
            const isNarrow = seg.label === "✓" || boxW < 54;
            const fill =
              seg.stage === 2
                ? "var(--data-green-soft)"
                : seg.stage === 3
                  ? "var(--paper-elevated)"
                  : "var(--data-navy-soft)";
            const stroke =
              seg.stage === 2
                ? "var(--data-green)"
                : seg.stage === 3
                  ? "var(--ink-3)"
                  : "var(--data-navy)";
            return (
              <g
                key={seg.s + seg.label}
                role="button"
                tabIndex={0}
                aria-label={`${seg.s}Z to ${seg.e}Z ${seg.label}: ${seg.detail}`}
                onClick={() => setSelectedSeg(seg)}
                onKeyDown={e => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedSeg(seg);
                  }
                }}
                style={{ cursor: "pointer" }}
              >
                <rect
                  x={x}
                  y={y}
                  width={boxW}
                  height={28}
                  rx={3}
                  fill={fill}
                  stroke={active ? "var(--ink)" : stroke}
                  strokeWidth={active ? "2" : "1.2"}
                />
                <text
                  x={isNarrow ? x + boxW / 2 : x + 6}
                  y={y + 17.5}
                  textAnchor={isNarrow ? "middle" : "start"}
                  fontFamily="var(--font-mono)"
                  fontSize={isNarrow && seg.label !== "✓" ? "9.5" : "10.5"}
                  fontWeight={active ? 600 : 500}
                  fill="var(--ink)"
                >
                  {seg.label}
                </text>
              </g>
            );
          })}

          {/* Events callouts */}
          {EVENTS.map(ev => {
            const x = xOf(ev.t);
            const y = 164 + ev.row * 18;
            const color =
              ev.kind === "human"
                ? "var(--data-rust)"
                : ev.kind === "milestone"
                  ? "var(--data-green)"
                  : "var(--data-amber)";
            return (
              <g key={ev.t}>
                <line x1={x} x2={x} y1={74} y2={y - 4} stroke={color} strokeWidth="1.1" />
                <circle cx={x} cy={y - 4} r={ev.kind === "human" ? 4.2 : 3} fill={color} />
                <text
                  x={ev.anchorEnd ? x - 7 : x + 7}
                  y={y}
                  textAnchor={ev.anchorEnd ? "end" : "start"}
                  fontFamily="var(--font-mono)"
                  fontSize="10.5"
                  fontWeight={ev.kind === "human" ? 600 : 400}
                  fill={color}
                >
                  {ev.t}Z · {ev.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected segment detail */}
      <div
        aria-live="polite"
        className="mono"
        style={{
          marginTop: "6px",
          padding: "9px 12px",
          background: "var(--paper)",
          border: "1px solid var(--rule)",
          borderRadius: "4px",
          fontSize: "12px",
          color: "var(--ink-2)",
        }}
      >
        <strong>
          [{selectedSeg.s}Z–{selectedSeg.e}Z · {selectedSeg.label}]
        </strong>{" "}
        {selectedSeg.detail}
      </div>

      {/* Where the Lines of Code Went */}
      <div style={{ marginTop: "16px", paddingTop: "14px", borderTop: "1px solid var(--rule)" }}>
        <div
          style={{ fontSize: "12.5px", fontWeight: 600, color: "var(--ink)", marginBottom: "8px" }}
        >
          Where the code landed ({totalLoc.toLocaleString()} lines written; only 49 touched kern
          runtime/schema)
        </div>
        <div
          style={{
            display: "flex",
            height: "16px",
            borderRadius: "3px",
            overflow: "hidden",
            border: "1px solid var(--rule)",
            gap: "2px",
            background: "var(--paper)",
          }}
        >
          {COST_SPLIT.map(c => (
            <div
              key={c.label}
              title={`${c.label}: ${c.lines} lines — ${c.note}`}
              style={{
                width: `${Math.max((c.lines / totalLoc) * 100, 1.8)}%`,
                background: c.color,
                height: "100%",
              }}
            />
          ))}
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px 16px",
            marginTop: "8px",
            fontSize: "12px",
            color: "var(--ink-2)",
          }}
        >
          {COST_SPLIT.map(c => (
            <span
              key={c.label}
              className="mono"
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  background: c.color,
                  display: "inline-block",
                  borderRadius: "2px",
                }}
              />
              {c.label}: <strong>{c.lines}</strong>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MarginTiesSheet() {
  const [selectedPrompt, setSelectedPrompt] = useState<number | "all">("all");
  const [inspectedStep, setInspectedStep] = useState<{
    prompt: number;
    step: number;
    margin: number;
    diverged: boolean;
  } | null>(null);

  const W = 920;
  const padL = 54;
  const rowH = 48;
  const clip = 4;
  const rows = selectedPrompt === "all" ? [0, 1, 2, 3, 4] : [selectedPrompt];
  const svgH = rows.length * rowH + 30;
  const stepW = (W - padL - 8) / 200;

  return (
    <div
      className="data-sheet"
      style={{ fontFamily: "var(--font-sans)", padding: "clamp(14px, 2.6vw, 24px)" }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "12px",
          marginBottom: "12px",
        }}
      >
        <div style={{ minWidth: 0, flex: "1 1 320px" }}>
          <div
            className="mono"
            style={{ fontSize: "14.5px", fontWeight: 600, color: "var(--ink)" }}
          >
            Numerical Equivalence · 5 Prompts × 200 Decode Steps (1,000 Tokens)
          </div>
          <div
            style={{
              fontSize: "12.5px",
              color: "var(--ink-3)",
              marginTop: "3px",
              lineHeight: 1.45,
            }}
          >
            Bar height = greedy top-1 / top-2 logprob margin (0 to 4.0 clipped). Rust markers = all
            11 divergences (every margin ≤ 0.125).
          </div>
        </div>
        <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
          {(["all", 0, 1, 2, 3, 4] as const).map(p => {
            const active = selectedPrompt === p;
            return (
              <button
                key={String(p)}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedPrompt(p);
                  setInspectedStep(null);
                }}
                className="mono"
                style={{
                  fontSize: "11.5px",
                  padding: "3px 9px",
                  borderRadius: "4px",
                  border: active ? "1px solid var(--ink)" : "1px solid var(--rule)",
                  background: active ? "var(--ink)" : "var(--paper)",
                  color: active ? "var(--paper)" : "var(--ink-2)",
                  fontWeight: active ? 600 : 400,
                  cursor: "pointer",
                }}
              >
                {p === "all" ? "All P0–P4" : `P${p}`}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ width: "100%", overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        <svg
          viewBox={`0 0 ${W} ${svgH}`}
          role="img"
          aria-label="Top-2 greedy logprob margins across 5 prompts by 200 decode steps with 11 BF16 quantum-tie divergences marked"
          style={{ width: "100%", minWidth: "600px", height: "auto", display: "block" }}
        >
          {rows.map((rIdx, visualIdx) => {
            const row = MARGINS[rIdx];
            const top = visualIdx * rowH + 8;
            const base = visualIdx * rowH + rowH - 8;
            const barMaxH = base - top;
            const divSet = new Set(DIVERGE[rIdx] ?? []);
            return (
              <g key={rIdx}>
                {/* Row baseline & 4.0 clip line with Y-axis scale */}
                <line
                  x1={padL}
                  x2={W - 6}
                  y1={base}
                  y2={base}
                  stroke="var(--rule)"
                  strokeWidth="0.8"
                />
                <line
                  x1={padL}
                  x2={W - 6}
                  y1={top}
                  y2={top}
                  stroke="var(--rule)"
                  strokeWidth="0.6"
                  strokeDasharray="2 3"
                />
                <text
                  x={4}
                  y={base - barMaxH / 2 + 4}
                  fontFamily="var(--font-mono)"
                  fontSize="11"
                  fontWeight={600}
                  fill="var(--ink-2)"
                >
                  P{rIdx}
                </text>
                <text
                  x={padL - 5}
                  y={top + 4}
                  textAnchor="end"
                  fontFamily="var(--font-mono)"
                  fontSize="9"
                  fill="var(--ink-3)"
                >
                  4.0
                </text>
                <text
                  x={padL - 5}
                  y={base + 2}
                  textAnchor="end"
                  fontFamily="var(--font-mono)"
                  fontSize="9"
                  fill="var(--ink-3)"
                >
                  0
                </text>

                {row.map((m, i) => {
                  const h = (Math.min(m, clip) / clip) * barMaxH;
                  const x = padL + i * stepW;
                  const isDiv = divSet.has(i);
                  const isSel = inspectedStep?.prompt === rIdx && inspectedStep?.step === i;
                  return (
                    <rect
                      key={i}
                      x={x}
                      y={base - Math.max(h, 1)}
                      width={Math.max(stepW - 0.9, 2.2)}
                      height={Math.max(h, 1)}
                      fill={isSel ? "var(--ink)" : "var(--data-teal)"}
                      opacity={isSel ? 1 : 0.65}
                      style={{ cursor: "pointer" }}
                      onMouseEnter={() =>
                        setInspectedStep({ prompt: rIdx, step: i, margin: m, diverged: isDiv })
                      }
                      onClick={() =>
                        setInspectedStep({ prompt: rIdx, step: i, margin: m, diverged: isDiv })
                      }
                    />
                  );
                })}

                {(DIVERGE[rIdx] ?? []).map(pos => {
                  const nearRight = pos > 180;
                  const x = padL + pos * stepW;
                  return (
                    <g
                      key={pos}
                      style={{ cursor: "pointer" }}
                      onMouseEnter={() =>
                        setInspectedStep({
                          prompt: rIdx,
                          step: pos,
                          margin: row[pos],
                          diverged: true,
                        })
                      }
                      onClick={() =>
                        setInspectedStep({
                          prompt: rIdx,
                          step: pos,
                          margin: row[pos],
                          diverged: true,
                        })
                      }
                    >
                      <rect
                        x={x - 1}
                        y={top}
                        width={4.6}
                        height={barMaxH + 1}
                        fill="var(--data-rust)"
                      />
                      <text
                        x={nearRight ? x - 4 : x + 6}
                        y={top + 10}
                        textAnchor={nearRight ? "end" : "start"}
                        fontFamily="var(--font-mono)"
                        fontSize="10"
                        fontWeight={600}
                        fill="var(--data-rust)"
                      >
                        {row[pos] === 0 ? "0.0" : String(row[pos])}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
          <text
            x={padL}
            y={svgH - 6}
            fontFamily="var(--font-mono)"
            fontSize="10.5"
            fill="var(--ink-3)"
          >
            step 0
          </text>
          <text
            x={W - 6}
            y={svgH - 6}
            textAnchor="end"
            fontFamily="var(--font-mono)"
            fontSize="10.5"
            fill="var(--ink-3)"
          >
            step 200 · every divergence margin ≤ 0.125 (one BF16 quantum tie; median margin 1.1–2.0)
          </text>
        </svg>
      </div>

      {/* Hover / Tap Margin Inspector */}
      <div
        aria-live="polite"
        className="mono"
        style={{
          marginTop: "8px",
          padding: "7px 11px",
          background: "var(--paper)",
          border: "1px solid var(--rule)",
          borderRadius: "4px",
          fontSize: "11.5px",
          color: "var(--ink-2)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: "6px",
        }}
      >
        {inspectedStep ? (
          <>
            <span>
              <strong>
                P{inspectedStep.prompt} · step {inspectedStep.step}
              </strong>
              : top-1 / top-2 logprob margin = <strong>{inspectedStep.margin.toFixed(4)}</strong>
              {inspectedStep.margin >= 4 ? " (clipped at 4.0)" : ""}
            </span>
            <span
              style={{
                color: inspectedStep.diverged ? "var(--data-rust)" : "var(--data-green)",
                fontWeight: 600,
              }}
            >
              {inspectedStep.diverged
                ? "BF16 near-tie divergence (≤ 0.125)"
                : "Bit-exact token match"}
            </span>
          </>
        ) : (
          <span>
            Hover or tap any step bar to inspect exact top-2 logprob margin across all 1,000 steps.
          </span>
        )}
      </div>
    </div>
  );
}
