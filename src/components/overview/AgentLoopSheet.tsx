import { useEffect, useState } from "react";

type ViewMode = "kernml" | "monolith";
type ScenarioId = "valid" | "bad";
type StepId = 0 | 1 | 2;

interface FrameSpec {
  candidateLabel: string;
  candidateTone: "navy" | "teal" | "rust" | "green";
  agentsActive: boolean;
  verifyStatus: "wait" | "pass";
  testStatus: "wait" | "pass";
  klStatus: "wait" | "check" | "reject" | "pass";
  rooflineStatus: "wait" | "check" | "locked" | "promote";
  revertActive: boolean;
  deployActive: boolean;
  solPct: number;
  solDelta: string;
  caption: string;
}

const FRAMES: Record<ScenarioId, readonly [FrameSpec, FrameSpec, FrameSpec]> = {
  valid: [
    {
      candidateLabel: "cand #42 · fp32 accum",
      candidateTone: "navy",
      agentsActive: true,
      verifyStatus: "wait",
      testStatus: "wait",
      klStatus: "wait",
      rooflineStatus: "wait",
      revertActive: false,
      deployActive: false,
      solPct: 68,
      solDelta: "baseline",
      caption:
        "Agents edit only the target repo (manifest.json + kernels/*.cubin). The frozen Rust runtime underneath is never touched.",
    },
    {
      candidateLabel: "cand #42 · checking",
      candidateTone: "teal",
      agentsActive: false,
      verifyStatus: "pass",
      testStatus: "pass",
      klStatus: "pass",
      rooflineStatus: "check",
      revertActive: false,
      deployActive: false,
      solPct: 68,
      solDelta: "measuring",
      caption:
        "Static bounds, span isolation, and the Day-0 KL anchor pass; stage 4 replays live traffic shapes to measure hardware %SOL.",
    },
    {
      candidateLabel: "cand #42 · verified",
      candidateTone: "green",
      agentsActive: false,
      verifyStatus: "pass",
      testStatus: "pass",
      klStatus: "pass",
      rooflineStatus: "promote",
      revertActive: false,
      deployActive: true,
      solPct: 94,
      solDelta: "+26% SOL",
      caption:
        "A clean patch clears all four gates, ships onto the frozen runtime, and lifts measured execution from 68% to 94% SOL.",
    },
  ],
  bad: [
    {
      candidateLabel: "cand #41 · fp8 shortcut",
      candidateTone: "navy",
      agentsActive: true,
      verifyStatus: "wait",
      testStatus: "wait",
      klStatus: "wait",
      rooflineStatus: "wait",
      revertActive: false,
      deployActive: false,
      solPct: 68,
      solDelta: "baseline",
      caption:
        "An agent tries an aggressive FP8 shortcut inside moe_fused. Changes stay isolated inside the target repo with zero runtime edits.",
    },
    {
      candidateLabel: "cand #41 · checking",
      candidateTone: "teal",
      agentsActive: false,
      verifyStatus: "pass",
      testStatus: "pass",
      klStatus: "check",
      rooflineStatus: "wait",
      revertActive: false,
      deployActive: false,
      solPct: 68,
      solDelta: "checking",
      caption:
        "Static bounds (verify) and write-set isolation (test) pass, then the Day-0 KL anchor checks numerical drift.",
    },
    {
      candidateLabel: "cand #41 · rejected",
      candidateTone: "rust",
      agentsActive: false,
      verifyStatus: "pass",
      testStatus: "pass",
      klStatus: "reject",
      rooflineStatus: "locked",
      revertActive: true,
      deployActive: false,
      solPct: 68,
      solDelta: "unchanged",
      caption:
        "KL anchor catches drift (0.142 > 0.020) and reverts the patch, keeping unverified speedups out of the frozen runtime.",
    },
  ],
};

const AUTOPLAY_SEQUENCE: readonly { scenario: ScenarioId; step: StepId }[] = [
  { scenario: "valid", step: 0 },
  { scenario: "valid", step: 1 },
  { scenario: "valid", step: 2 },
  { scenario: "bad", step: 0 },
  { scenario: "bad", step: 1 },
  { scenario: "bad", step: 2 },
];

const DAG_NODES = [
  { id: "embed", label: "embed", x: 36, w: 62 },
  { id: "norm", label: "norm", x: 109, w: 58 },
  { id: "qkv", label: "qkv", x: 178, w: 54 },
  { id: "moe", label: "moe_fused", x: 243, w: 98, mutable: true },
  { id: "head", label: "head", x: 352, w: 62 },
] as const;

const MONOLITH_RISKS = [
  {
    y: 44,
    title: "1. Context exhaustion",
    detail: "Dynamic Python dispatch & 250+ model files",
    badge: "STALL",
    tone: "amber" as const,
  },
  {
    y: 86,
    title: "2. Cross-model blast radius",
    detail: "Shared layers couple unrelated models & GPUs",
    badge: "BREAK",
    tone: "rust" as const,
  },
  {
    y: 128,
    title: "3. Weak, slow feedback",
    detail: "Noisy E2E benchmarks invite silent drift",
    badge: "DRIFT",
    tone: "rust" as const,
  },
  {
    y: 170,
    title: "4. Upstream / fork tax",
    detail: "PR review queues or endless rebase conflicts",
    badge: "QUEUE",
    tone: "amber" as const,
  },
] as const;

const MONOLITH_NODES = [
  { label: "Model B", x: 34, y: 56, w: 86 },
  { label: "Model C", x: 34, y: 116, w: 86 },
  { label: "Shared Attn", x: 34, y: 176, w: 86 },
  { label: "Global Flags", x: 326, y: 56, w: 96 },
  { label: "Cluster Sched", x: 326, y: 116, w: 96 },
  { label: "Other GPUs", x: 326, y: 176, w: 96 },
] as const;

function toneColor(tone: "navy" | "teal" | "rust" | "green" | "amber") {
  return {
    fg: `var(--data-${tone})`,
    bg: `var(--data-${tone}-soft)`,
  };
}

function gateStyle(status: "wait" | "check" | "pass" | "reject" | "locked" | "promote") {
  switch (status) {
    case "pass":
    case "promote":
      return {
        fg: "var(--data-green)",
        bg: "var(--data-green-soft)",
        stroke: "var(--data-green)",
        text: status === "promote" ? "PROMOTE" : "PASS",
      };
    case "reject":
      return {
        fg: "var(--data-rust)",
        bg: "var(--data-rust-soft)",
        stroke: "var(--data-rust)",
        text: "REJECT",
      };
    case "check":
      return {
        fg: "var(--data-teal)",
        bg: "var(--data-teal-soft)",
        stroke: "var(--data-teal)",
        text: "CHECK",
      };
    case "locked":
      return {
        fg: "var(--ink-4)",
        bg: "var(--paper-elevated)",
        stroke: "var(--rule)",
        text: "BLOCKED",
      };
    default:
      return {
        fg: "var(--ink-4)",
        bg: "var(--paper-elevated)",
        stroke: "var(--rule)",
        text: "WAIT",
      };
  }
}

export default function AgentLoopSheet() {
  const [mode, setMode] = useState<ViewMode>("kernml");
  const [seqIdx, setSeqIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (mode !== "kernml" || !playing) return;
    const timer = window.setInterval(() => {
      setSeqIdx(prev => (prev + 1) % AUTOPLAY_SEQUENCE.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [mode, playing]);

  const { scenario, step } = AUTOPLAY_SEQUENCE[seqIdx];

  const frame = FRAMES[scenario][step];
  const candColors = toneColor(frame.candidateTone);
  const gVerify = gateStyle(frame.verifyStatus);
  const gTest = gateStyle(frame.testStatus);
  const gKl = gateStyle(frame.klStatus);
  const gRoof = gateStyle(frame.rooflineStatus);

  const gates = [
    {
      y: 44,
      title: "1. verify",
      detail: "CPU bounds & stream sync (2 ms)",
      st: gVerify,
    },
    {
      y: 86,
      title: "2. test",
      detail: "LCS span diff & write-set check",
      st: gTest,
    },
    {
      y: 128,
      title: "3. KL anchor",
      detail:
        frame.klStatus === "reject"
          ? "max KL 0.142 > 0.020 bound"
          : frame.klStatus === "pass"
            ? "max KL 0.008 ≤ 0.020 bound"
            : "Immutable Day-0 logits bound",
      st: gKl,
    },
    {
      y: 170,
      title: "4. roofline",
      detail:
        frame.rooflineStatus === "promote"
          ? "Live traffic trace · 94% SOL"
          : frame.rooflineStatus === "check"
            ? "Measuring live traffic %SOL"
            : "Live traffic trace & %SOL gate",
      st: gRoof,
    },
  ];

  const roofBarWidth = Math.round((frame.solPct / 100) * 268);
  const stepPills: readonly { id: StepId; label: string }[] = [
    { id: 0, label: "1. Mutate" },
    { id: 1, label: "2. Gate" },
    { id: 2, label: scenario === "valid" ? "3. Promote" : "3. Revert" },
  ];

  return (
    <figure
      className="data-sheet"
      style={{
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        margin: "0",
        padding: "clamp(14px, 2vw, 20px)",
        fontFamily: "var(--font-sans)",
      }}
    >
      <style>{`
        @keyframes kernDashFlow {
          from { stroke-dashoffset: 24; }
          to { stroke-dashoffset: 0; }
        }
        .kern-flow-active {
          stroke-dasharray: 5 4;
          animation: kernDashFlow 1.1s linear infinite;
        }
        .kern-flow-revert {
          stroke-dasharray: 4 3;
          animation: kernDashFlow 0.85s linear infinite;
        }
        .kern-bar-fill {
          transition: width 0.45s ease, fill 0.25s ease;
        }
      `}</style>

      {/* Header + Mode Switcher */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "10px 16px",
          marginBottom: "12px",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: "12px",
              fontWeight: 500,
              letterSpacing: "-0.005em",
              color: "var(--ink-3)",
              marginBottom: "2px",
            }}
          >
            Interactive architecture · Why KernML fits coding agents
          </div>
          <div
            style={{
              fontSize: "16px",
              fontWeight: 650,
              letterSpacing: "-0.02em",
              color: "var(--ink)",
              lineHeight: 1.3,
            }}
          >
            {mode === "kernml"
              ? "Isolate the target, freeze the runtime, gate every edit"
              : "Shared monoliths turn every optimization into cross-model risk"}
          </div>
        </div>

        <div
          className="filter-bar"
          role="tablist"
          aria-label="Architecture comparison"
          style={{
            display: "inline-flex",
            gap: "6px",
            flexWrap: "wrap",
          }}
        >
          {(
            [
              { id: "kernml", label: "KernML Closed Loop" },
              { id: "monolith", label: "Monolith Engine" },
            ] as const
          ).map(t => {
            const active = mode === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-active={active ? "true" : "false"}
                onClick={() => setMode(t.id)}
                style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: "12.5px",
                  fontWeight: active ? 600 : 500,
                  padding: "5px 11px",
                  borderRadius: "4px",
                  border: `1px solid ${active ? "var(--ink)" : "var(--rule-strong)"}`,
                  background: active ? "var(--ink)" : "var(--sheet)",
                  color: active ? "var(--paper)" : "var(--ink-2)",
                  cursor: "pointer",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Architectural Canvas */}
      <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        {mode === "kernml" ? (
          <svg
            viewBox="0 0 860 338"
            role="img"
            aria-label="Interactive KernML closed-loop diagram showing isolated model package mutations passing through deterministic verification oracles above a frozen Rust runtime"
            style={{ width: "100%", minWidth: "640px", height: "auto", display: "block" }}
          >
            <defs>
              <marker
                id="arrow-ink"
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="var(--ink-3)" />
              </marker>
              <marker
                id="arrow-navy"
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="var(--data-navy)" />
              </marker>
              <marker
                id="arrow-teal"
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="var(--data-teal)" />
              </marker>
              <marker
                id="arrow-rust"
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="var(--data-rust)" />
              </marker>
              <marker
                id="arrow-green"
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="var(--data-green)" />
              </marker>
            </defs>

            {/* TOP-LEFT PANEL: Owned Target Package */}
            <rect
              x="12"
              y="10"
              width="426"
              height="214"
              rx="6"
              fill="var(--sheet)"
              stroke={frame.revertActive ? "var(--data-rust)" : candColors.fg}
              strokeWidth="1.4"
            />
            <text
              x="26"
              y="30"
              fontFamily="var(--font-sans)"
              fontSize="12"
              fontWeight="650"
              letterSpacing="-0.01em"
              fill="var(--ink)"
            >
              Owned target repo
            </text>
            <rect
              x="260"
              y="16"
              width="164"
              height="20"
              rx="3"
              fill={candColors.bg}
              stroke={candColors.fg}
              strokeWidth="0.9"
            />
            <text
              x="342"
              y="29.5"
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize="9.5"
              fontWeight="600"
              fill={candColors.fg}
            >
              {frame.candidateLabel}
            </text>

            {/* Parallel Agent Workers */}
            <rect
              x="26"
              y="44"
              width="192"
              height="25"
              rx="4"
              fill={frame.agentsActive ? "var(--data-navy-soft)" : "var(--paper-elevated)"}
              stroke={frame.agentsActive ? "var(--data-navy)" : "var(--rule)"}
              strokeWidth="1"
            />
            <text
              x="122"
              y="60"
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize="10"
              fontWeight="500"
              fill={frame.agentsActive ? "var(--data-navy)" : "var(--ink-3)"}
            >
              Agent A · edit manifest DAG
            </text>

            <rect
              x="228"
              y="44"
              width="196"
              height="25"
              rx="4"
              fill={frame.agentsActive ? "var(--data-navy-soft)" : "var(--paper-elevated)"}
              stroke={frame.agentsActive ? "var(--data-navy)" : "var(--rule)"}
              strokeWidth="1"
            />
            <text
              x="326"
              y="60"
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize="10"
              fontWeight="500"
              fill={frame.agentsActive ? "var(--data-navy)" : "var(--ink-3)"}
            >
              Agent B · compile *.cubin
            </text>

            {/* Flat DAG container (manifest.json) */}
            <rect
              x="26"
              y="81"
              width="398"
              height="84"
              rx="4"
              fill="var(--paper)"
              stroke="var(--rule)"
              strokeWidth="1"
            />
            <text
              x="36"
              y="98"
              fontFamily="var(--font-mono)"
              fontSize="10"
              fontWeight="600"
              fill="var(--ink-2)"
            >
              manifest.json
            </text>
            <text
              x="414"
              y="98"
              textAnchor="end"
              fontFamily="var(--font-mono)"
              fontSize="9.5"
              fill="var(--ink-3)"
            >
              flat typed DAG · in / out / inout
            </text>

            {DAG_NODES.map((node, i) => {
              const isMut = Boolean("mutable" in node && node.mutable);
              const fill = isMut ? candColors.bg : "var(--sheet)";
              const stroke = isMut ? candColors.fg : "var(--rule-strong)";
              const textColor = isMut ? candColors.fg : "var(--ink-2)";
              const next = DAG_NODES[i + 1];
              return (
                <g key={node.id}>
                  <rect
                    x={node.x}
                    y="112"
                    width={node.w}
                    height="36"
                    rx="4"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isMut ? "1.5" : "1"}
                  />
                  <text
                    x={node.x + node.w / 2}
                    y="133.5"
                    textAnchor="middle"
                    fontFamily="var(--font-mono)"
                    fontSize="10"
                    fontWeight={isMut ? "650" : "500"}
                    fill={textColor}
                  >
                    {node.label}
                  </text>
                  {next && (
                    <line
                      x1={node.x + node.w + 1}
                      y1="130"
                      x2={next.x - 2}
                      y2="130"
                      stroke="var(--ink-4)"
                      strokeWidth="1.1"
                    />
                  )}
                </g>
              );
            })}

            {/* Bottom two package files */}
            <rect
              x="26"
              y="177"
              width="194"
              height="34"
              rx="4"
              fill="var(--paper)"
              stroke={frame.agentsActive ? "var(--data-navy)" : "var(--rule)"}
              strokeWidth="1"
            />
            <text
              x="38"
              y="192"
              fontFamily="var(--font-mono)"
              fontSize="10"
              fontWeight="600"
              fill="var(--ink)"
            >
              kernels/*.cubin
            </text>
            <text x="38" y="205" fontFamily="var(--font-mono)" fontSize="9" fill="var(--ink-3)">
              compiled device code · sha256
            </text>

            <rect
              x="230"
              y="177"
              width="194"
              height="34"
              rx="4"
              fill="var(--paper)"
              stroke="var(--rule)"
              strokeWidth="1"
            />
            <text
              x="242"
              y="192"
              fontFamily="var(--font-mono)"
              fontSize="10"
              fontWeight="600"
              fill="var(--ink)"
            >
              weights/
            </text>
            <text x="242" y="205" fontFamily="var(--font-mono)" fontSize="9" fill="var(--ink-3)">
              unmodified HF checkpoint
            </text>

            {/* CORRIDOR ARROWS (Target <-> Oracles) */}
            <line
              x1="438"
              y1="92"
              x2="488"
              y2="92"
              stroke={
                frame.deployActive
                  ? "var(--data-green)"
                  : frame.agentsActive
                    ? "var(--data-navy)"
                    : "var(--data-teal)"
              }
              strokeWidth="1.6"
              className={frame.revertActive ? undefined : "kern-flow-active"}
              markerEnd={
                frame.deployActive
                  ? "url(#arrow-green)"
                  : frame.agentsActive
                    ? "url(#arrow-navy)"
                    : "url(#arrow-teal)"
              }
            />
            <text
              x="464"
              y="84"
              textAnchor="middle"
              fontFamily="var(--font-sans)"
              fontSize="9.5"
              fontWeight="600"
              fill="var(--ink-3)"
            >
              Patch
            </text>

            {/* Revert exit branch (lit only when candidate fails gate) */}
            <line
              x1="492"
              y1="145"
              x2="442"
              y2="145"
              stroke={frame.revertActive ? "var(--data-rust)" : "var(--rule)"}
              strokeWidth={frame.revertActive ? "1.8" : "1"}
              className={frame.revertActive ? "kern-flow-revert" : undefined}
              markerEnd={frame.revertActive ? "url(#arrow-rust)" : "url(#arrow-ink)"}
              opacity={frame.revertActive ? 1 : 0.3}
            />
            <text
              x="465"
              y="160"
              textAnchor="middle"
              fontFamily="var(--font-sans)"
              fontSize="9.5"
              fontWeight="600"
              fill={frame.revertActive ? "var(--data-rust)" : "var(--ink-4)"}
            >
              Revert
            </text>

            {/* TOP-RIGHT PANEL: Deterministic Oracles */}
            <rect
              x="492"
              y="10"
              width="356"
              height="214"
              rx="6"
              fill="var(--sheet)"
              stroke={
                frame.revertActive
                  ? "var(--data-rust)"
                  : frame.deployActive
                    ? "var(--data-green)"
                    : "var(--rule-strong)"
              }
              strokeWidth="1.4"
            />
            <text
              x="506"
              y="30"
              fontFamily="var(--font-sans)"
              fontSize="12"
              fontWeight="650"
              letterSpacing="-0.01em"
              fill="var(--ink)"
            >
              Deterministic oracles
            </text>
            <text
              x="834"
              y="30"
              textAnchor="end"
              fontFamily="var(--font-sans)"
              fontSize="10.5"
              fontWeight="500"
              fill="var(--ink-3)"
            >
              4-stage gate
            </text>

            {gates.map(g => (
              <g key={g.title}>
                <rect
                  x="506"
                  y={g.y}
                  width="328"
                  height="35"
                  rx="4"
                  fill={g.st.bg}
                  stroke={g.st.stroke}
                  strokeWidth="1"
                />
                <text
                  x="518"
                  y={g.y + 15}
                  fontFamily="var(--font-mono)"
                  fontSize="10.5"
                  fontWeight="650"
                  fill="var(--ink)"
                >
                  {g.title}
                </text>
                <text
                  x="518"
                  y={g.y + 28}
                  fontFamily="var(--font-sans)"
                  fontSize="10.5"
                  fill="var(--ink-2)"
                >
                  {g.detail}
                </text>
                <text
                  x="822"
                  y={g.y + 21}
                  textAnchor="end"
                  fontFamily="var(--font-mono)"
                  fontSize="9.5"
                  fontWeight="700"
                  letterSpacing="0.03em"
                  fill={g.st.fg}
                >
                  {g.st.text}
                </text>
              </g>
            ))}

            {/* CONTRACT BOUNDARY LINE */}
            <line
              x1="12"
              y1="242"
              x2="848"
              y2="242"
              stroke="var(--rule-strong)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <rect x="310" y="232" width="240" height="20" rx="10" fill="var(--sheet)" />
            <text
              x="430"
              y="245.5"
              textAnchor="middle"
              fontFamily="var(--font-sans)"
              fontSize="11"
              fontWeight="550"
              fill="var(--ink-3)"
            >
              Typed op ABI · zero model branches
            </text>

            {/* Promote exit branch (lit directly when candidate clears all 4 gates) */}
            <line
              x1="670"
              y1="224"
              x2="670"
              y2="257"
              stroke={frame.deployActive ? "var(--data-green)" : "var(--rule-strong)"}
              strokeWidth={frame.deployActive ? "1.8" : "1.1"}
              className={frame.deployActive ? "kern-flow-active" : undefined}
              markerEnd={frame.deployActive ? "url(#arrow-green)" : "url(#arrow-ink)"}
              opacity={frame.deployActive ? 1 : 0.25}
            />
            <rect x="678" y="232" width="54" height="20" rx="10" fill="var(--sheet)" />
            <text
              x="705"
              y="245.5"
              textAnchor="middle"
              fontFamily="var(--font-sans)"
              fontSize="9.5"
              fontWeight="600"
              fill={frame.deployActive ? "var(--data-green)" : "var(--ink-4)"}
            >
              Promote
            </text>

            {/* BOTTOM PANEL: Frozen Rust Runtime + Live Roofline Readout */}
            <rect
              x="12"
              y="261"
              width="836"
              height="67"
              rx="6"
              fill="var(--paper-elevated)"
              stroke={frame.deployActive ? "var(--data-green)" : "var(--ink)"}
              strokeWidth="1.3"
            />
            <text
              x="28"
              y="285"
              fontFamily="var(--font-sans)"
              fontSize="12.5"
              fontWeight="650"
              letterSpacing="-0.01em"
              fill="var(--ink)"
            >
              Frozen Rust runtime
            </text>
            <rect
              x="166"
              y="271"
              width="148"
              height="20"
              rx="3"
              fill="var(--sheet)"
              stroke="var(--rule-strong)"
              strokeWidth="0.9"
            />
            <text
              x="240"
              y="284.5"
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize="9.5"
              fontWeight="550"
              fill="var(--ink-2)"
            >
              0 runtime lines edited
            </text>
            <text x="28" y="310" fontFamily="var(--font-mono)" fontSize="10" fill="var(--ink-3)">
              kern (Scale-Out) · kern-edge (Personal) · kern-omni (Media)
            </text>

            {/* Right: Roofline progress meter */}
            <line x1="538" y1="273" x2="538" y2="316" stroke="var(--rule-strong)" strokeWidth="1" />
            <text
              x="556"
              y="285"
              fontFamily="var(--font-sans)"
              fontSize="11"
              fontWeight="600"
              fill="var(--ink-3)"
            >
              Hardware roofline
            </text>
            <text
              x="824"
              y="285"
              textAnchor="end"
              fontFamily="var(--font-mono)"
              fontSize="10.5"
              fontWeight="700"
              fill={
                frame.deployActive
                  ? "var(--data-green)"
                  : frame.revertActive
                    ? "var(--data-rust)"
                    : "var(--ink)"
              }
            >
              {frame.solPct}% SOL ({frame.solDelta})
            </text>
            <rect
              x="556"
              y="297"
              width="268"
              height="12"
              rx="3"
              fill="var(--sheet)"
              stroke="var(--rule)"
              strokeWidth="1"
            />
            <rect
              x="556"
              y="297"
              width={roofBarWidth}
              height="12"
              rx="3"
              fill={frame.deployActive ? "var(--data-green)" : "var(--data-slate)"}
              className="kern-bar-fill"
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 860 338"
            role="img"
            aria-label="Monolithic inference engine contrast showing tangled dispatch across 250+ models, cross-model blast radius, and stalled agent iteration"
            style={{ width: "100%", minWidth: "640px", height: "auto", display: "block" }}
          >
            {/* LEFT PANEL: Tangled Shared Codebase */}
            <rect
              x="12"
              y="10"
              width="436"
              height="214"
              rx="6"
              fill="var(--sheet)"
              stroke="var(--data-rust)"
              strokeWidth="1.4"
            />
            <text
              x="26"
              y="30"
              fontFamily="var(--font-sans)"
              fontSize="12"
              fontWeight="650"
              letterSpacing="-0.01em"
              fill="var(--ink)"
            >
              Shared monolith codebase
            </text>
            <rect
              x="256"
              y="16"
              width="180"
              height="20"
              rx="3"
              fill="var(--data-rust-soft)"
              stroke="var(--data-rust)"
              strokeWidth="0.9"
            />
            <text
              x="346"
              y="29.5"
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize="9.5"
              fontWeight="600"
              fill="var(--data-rust)"
            >
              1.4M–2.0M lines · 250+ files
            </text>

            {/* Blast-radius web from center hub to all surrounding shared modules */}
            {MONOLITH_NODES.map(n => {
              const nx = n.x < 200 ? n.x + n.w : n.x;
              const ny = n.y + 15;
              return (
                <line
                  key={`line-${n.label}`}
                  x1="224"
                  y1="131"
                  x2={nx}
                  y2={ny}
                  stroke="var(--data-rust)"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                  opacity="0.72"
                />
              );
            })}

            {MONOLITH_NODES.map(n => (
              <g key={n.label}>
                <rect
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height="30"
                  rx="4"
                  fill="var(--paper)"
                  stroke="var(--rule-strong)"
                  strokeWidth="1"
                />
                <text
                  x={n.x + n.w / 2}
                  y={n.y + 18.5}
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontSize="9.5"
                  fill="var(--ink-2)"
                >
                  {n.label}
                </text>
              </g>
            ))}

            {/* Central tangled edit target */}
            <rect
              x="156"
              y="101"
              width="136"
              height="60"
              rx="5"
              fill="var(--data-rust-soft)"
              stroke="var(--data-rust)"
              strokeWidth="1.6"
            />
            <text
              x="224"
              y="125"
              textAnchor="middle"
              fontFamily="var(--font-sans)"
              fontSize="11"
              fontWeight="650"
              fill="var(--data-rust)"
            >
              Agent edit
            </text>
            <text
              x="224"
              y="140"
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize="9"
              fill="var(--ink-2)"
            >
              1 model × 1 GPU
            </text>
            <text
              x="224"
              y="153"
              textAnchor="middle"
              fontFamily="var(--font-sans)"
              fontSize="9.5"
              fill="var(--data-rust)"
            >
              ripples across stack
            </text>

            {/* RIGHT PANEL: Four Failure Modes */}
            <rect
              x="472"
              y="10"
              width="376"
              height="214"
              rx="6"
              fill="var(--sheet)"
              stroke="var(--rule-strong)"
              strokeWidth="1.3"
            />
            <text
              x="486"
              y="30"
              fontFamily="var(--font-sans)"
              fontSize="12"
              fontWeight="650"
              letterSpacing="-0.01em"
              fill="var(--ink)"
            >
              Why autonomous loops stall
            </text>

            {MONOLITH_RISKS.map(r => {
              const c = toneColor(r.tone);
              return (
                <g key={r.title}>
                  <rect
                    x="486"
                    y={r.y}
                    width="348"
                    height="35"
                    rx="4"
                    fill={c.bg}
                    stroke={c.fg}
                    strokeWidth="1"
                  />
                  <text
                    x="498"
                    y={r.y + 15}
                    fontFamily="var(--font-sans)"
                    fontSize="11"
                    fontWeight="650"
                    fill="var(--ink)"
                  >
                    {r.title}
                  </text>
                  <text
                    x="498"
                    y={r.y + 28}
                    fontFamily="var(--font-sans)"
                    fontSize="10.5"
                    fill="var(--ink-2)"
                  >
                    {r.detail}
                  </text>
                  <text
                    x="822"
                    y={r.y + 21}
                    textAnchor="end"
                    fontFamily="var(--font-mono)"
                    fontSize="9.5"
                    fontWeight="700"
                    letterSpacing="0.03em"
                    fill={c.fg}
                  >
                    {r.badge}
                  </text>
                </g>
              );
            })}

            {/* BOUNDARY CONTRAST LINE */}
            <line
              x1="12"
              y1="242"
              x2="848"
              y2="242"
              stroke="var(--data-rust)"
              strokeWidth="1.1"
              strokeDasharray="4 4"
              opacity="0.55"
            />
            <rect x="302" y="232" width="256" height="20" rx="10" fill="var(--sheet)" />
            <text
              x="430"
              y="245.5"
              textAnchor="middle"
              fontFamily="var(--font-sans)"
              fontSize="11"
              fontWeight="550"
              fill="var(--data-rust)"
            >
              No isolation boundary · shared dispatch
            </text>

            {/* BOTTOM BAR: 1:1 Structural Mirror of KernML Frozen Runtime Bar */}
            <rect
              x="12"
              y="261"
              width="836"
              height="67"
              rx="6"
              fill="var(--paper-elevated)"
              stroke="var(--data-rust)"
              strokeWidth="1.2"
              strokeDasharray="5 4"
            />
            <text
              x="28"
              y="285"
              fontFamily="var(--font-sans)"
              fontSize="12.5"
              fontWeight="650"
              letterSpacing="-0.01em"
              fill="var(--data-rust)"
            >
              Coupled runtime + models
            </text>
            <rect
              x="198"
              y="271"
              width="116"
              height="20"
              rx="3"
              fill="var(--data-rust-soft)"
              stroke="var(--data-rust)"
              strokeWidth="0.9"
            />
            <text
              x="256"
              y="284.5"
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize="9.5"
              fontWeight="600"
              fill="var(--data-rust)"
            >
              High blast radius
            </text>
            <text x="28" y="310" fontFamily="var(--font-mono)" fontSize="10" fill="var(--ink-3)">
              models × precisions × GPUs × parallelism × workloads coupled in one repo
            </text>

            <line x1="538" y1="273" x2="538" y2="316" stroke="var(--rule-strong)" strokeWidth="1" />
            <text
              x="556"
              y="285"
              fontFamily="var(--font-sans)"
              fontSize="11"
              fontWeight="600"
              fill="var(--ink-3)"
            >
              Autonomous loop
            </text>
            <text
              x="824"
              y="285"
              textAnchor="end"
              fontFamily="var(--font-mono)"
              fontSize="10.5"
              fontWeight="650"
              fill="var(--data-rust)"
            >
              Stalled in review
            </text>
            <rect
              x="556"
              y="297"
              width="268"
              height="12"
              rx="3"
              fill="var(--sheet)"
              stroke="var(--rule)"
              strokeWidth="1"
            />
            <rect
              x="556"
              y="297"
              width="74"
              height="12"
              rx="3"
              fill="var(--data-rust)"
              opacity="0.7"
            />
          </svg>
        )}
      </div>

      {/* Bottom Controls & Engineering Caption */}
      <div
        style={{
          marginTop: "12px",
          paddingTop: "10px",
          borderTop: "1px solid var(--rule)",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        {mode === "kernml" && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px 12px",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px" }}>
              {stepPills.map(s => {
                const active = s.id === step;
                return (
                  <button
                    key={`${scenario}-${s.id}`}
                    type="button"
                    onClick={() => {
                      setSeqIdx((scenario === "valid" ? 0 : 3) + s.id);
                      setPlaying(false);
                    }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      height: "26px",
                      boxSizing: "border-box",
                      fontFamily: "var(--font-mono)",
                      fontSize: "11.5px",
                      fontWeight: active ? 650 : 500,
                      lineHeight: 1,
                      padding: "0 10px",
                      borderRadius: "4px",
                      border: `1px solid ${active ? "var(--ink)" : "var(--rule)"}`,
                      background: active ? "var(--ink)" : "var(--sheet)",
                      color: active ? "var(--paper)" : "var(--ink-2)",
                      cursor: "pointer",
                    }}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            <div
              style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: "6px" }}
            >
              <div
                role="group"
                aria-label="Patch outcome branch"
                style={{
                  display: "inline-flex",
                  alignItems: "stretch",
                  height: "26px",
                  boxSizing: "border-box",
                  border: "1px solid var(--rule-strong)",
                  borderRadius: "4px",
                  overflow: "hidden",
                }}
              >
                {(
                  [
                    { id: "valid", label: "Valid patch" },
                    { id: "bad", label: "Drifted patch" },
                  ] as const
                ).map((opt, idx) => {
                  const active = scenario === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSeqIdx(opt.id === "valid" ? 2 : 5);
                        setPlaying(false);
                      }}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        fontFamily: "var(--font-sans)",
                        fontSize: "11.5px",
                        fontWeight: active ? 600 : 500,
                        lineHeight: 1,
                        padding: "0 9px",
                        border: "none",
                        borderLeft: idx > 0 ? "1px solid var(--rule)" : "none",
                        background: active ? "var(--paper-elevated)" : "var(--sheet)",
                        color: active ? "var(--ink)" : "var(--ink-3)",
                        cursor: "pointer",
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setPlaying(p => !p)}
                aria-label={playing ? "Pause cycle animation" : "Play cycle animation"}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  height: "26px",
                  boxSizing: "border-box",
                  fontFamily: "var(--font-mono)",
                  fontSize: "11.5px",
                  fontWeight: 550,
                  lineHeight: 1,
                  padding: "0 10px",
                  borderRadius: "4px",
                  border: "1px solid var(--rule-strong)",
                  background: "var(--sheet)",
                  color: "var(--ink-2)",
                  cursor: "pointer",
                }}
              >
                {playing ? "Pause" : "Play"}
              </button>
            </div>
          </div>
        )}

        <figcaption
          style={{
            margin: 0,
            fontSize: "13px",
            lineHeight: 1.52,
            color: "var(--ink-2)",
          }}
        >
          {mode === "kernml"
            ? frame.caption
            : "Shared engines make great cluster hosts (kern mounts inside vLLM and SGLang), but autonomous optimization needs isolated targets."}
        </figcaption>
      </div>
    </figure>
  );
}
