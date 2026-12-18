import { useState } from "react";

type TabId = "decode" | "ttft" | "footprint";

interface EngineSpec {
  id: "kern" | "qwengine" | "smalltide" | "extensa";
  name: string;
  color: string;
  plainM1: number;
  gsmAcc: string;
  gsmToks: number;
  gsmWall: string;
  vram: number;
  rssRaw: number;
  rssKew?: number;
  boot: number;
}

const ENGINES: EngineSpec[] = [
  {
    id: "kern",
    name: "kern-edge",
    color: "var(--data-green)",
    plainM1: 221.0,
    gsmAcc: "98.5%",
    gsmToks: 646.2,
    gsmWall: "85.5 s",
    vram: 22.45,
    rssRaw: 45.6,
    rssKew: 17.7,
    boot: 8.03,
  },
  {
    id: "qwengine",
    name: "qwengine",
    color: "var(--data-amber)",
    plainM1: 224.5,
    gsmAcc: "99.0%",
    gsmToks: 591.6,
    gsmWall: "100.6 s",
    vram: 22.88,
    rssRaw: 21.7,
    boot: 7.84,
  },
  {
    id: "smalltide",
    name: "SmallTide",
    color: "var(--data-slate)",
    plainM1: 182.7,
    gsmAcc: "99.0%",
    gsmToks: 343.0,
    gsmWall: "174 s",
    vram: 22.65,
    rssRaw: 12.7,
    boot: 15.29,
  },
  {
    id: "extensa",
    name: "Extensa",
    color: "var(--data-teal)",
    plainM1: 148.1,
    gsmAcc: "98.5%",
    gsmToks: 297.5,
    gsmWall: "191 s",
    vram: 23.51,
    rssRaw: 20.9,
    boot: 6.53,
  },
];

interface BenchGroup {
  label: string;
  sub: string;
  max: number;
  vals: Record<EngineSpec["id"], number>;
}

const DECODE_GROUPS: BenchGroup[] = [
  {
    label: "HumanEval (T = 1.0)",
    sub: "Code · stochastic DFlash2",
    max: 860,
    vals: { kern: 822.2, qwengine: 704.4, smalltide: 454.5, extensa: 403.6 },
  },
  {
    label: "HumanEval (T = 0)",
    sub: "Code · greedy DFlash2",
    max: 860,
    vals: { kern: 758.4, qwengine: 722.5, smalltide: 524.8, extensa: 508.0 },
  },
  {
    label: "Math (T = 0)",
    sub: "Reasoning · greedy DFlash2",
    max: 860,
    vals: { kern: 737.4, qwengine: 691.6, smalltide: 493.0, extensa: 366.1 },
  },
  {
    label: "GSM8K-200 (T = 0)",
    sub: "End-to-end server eval",
    max: 860,
    vals: { kern: 646.2, qwengine: 591.6, smalltide: 343.0, extensa: 297.5 },
  },
  {
    label: "Short + Code (T = 0)",
    sub: "80 prompts · headline bs = 1",
    max: 860,
    vals: { kern: 493.5, qwengine: 428.5, smalltide: 316.6, extensa: 287.6 },
  },
  {
    label: "Short + Code (T = 1.0)",
    sub: "80 prompts · stochastic",
    max: 860,
    vals: { kern: 484.4, qwengine: 472.5, smalltide: 280.5, extensa: 270.3 },
  },
  {
    label: "Agent (24 turns, T = 0)",
    sub: "Multi-turn tool sessions",
    max: 860,
    vals: { kern: 398.6, qwengine: 349.3, smalltide: 241.9, extensa: 229.7 },
  },
];

interface TtftGroup {
  label: string;
  vals: Record<EngineSpec["id"], number | null>; // in milliseconds
}

const TTFT_GROUPS: TtftGroup[] = [
  { label: "Short Cold (qa)", vals: { kern: 26, qwengine: 28, smalltide: 50, extensa: 79 } },
  { label: "Agent Follow-Up", vals: { kern: 136, qwengine: 238, smalltide: 303, extensa: 790 } },
  { label: "224K Follow-Up", vals: { kern: 105, qwengine: 226, smalltide: 247, extensa: 41700 } },
  { label: "512K Follow-Up", vals: { kern: 147, qwengine: null, smalltide: 321, extensa: 125800 } },
];

function fmtMs(ms: number | null): string {
  if (ms === null) return "N/A (256K cap)";
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)} s`;
  return `${Math.round(ms)} ms`;
}

function logPct(ms: number): number {
  const minLog = Math.log10(10); // 10 ms
  const maxLog = Math.log10(200000); // 200 s
  return Math.max(4, Math.min(100, ((Math.log10(ms) - minLog) / (maxLog - minLog)) * 100));
}

export default function EdgeShowdownSheet() {
  const [tab, setTab] = useState<TabId>("decode");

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
          marginBottom: "14px",
        }}
      >
        <div style={{ minWidth: 0, flex: "1 1 240px" }}>
          <div
            className="mono"
            style={{ fontSize: "11px", color: "var(--ink-3)", letterSpacing: "0.02em" }}
          >
            Figure 3 · Four-Engine RTX 4090 Showdown (bs = 1)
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
            {tab === "decode"
              ? "Single-Stream Decode Throughput & GSM8K-200 Verification"
              : tab === "ttft"
                ? "Interactive & Prefix-Cached Follow-Up TTFT (Log Scale, Lower Is Better)"
                : "Peak VRAM, Host RSS Footprint & Cold Boot Latency"}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Engine comparison views"
          style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}
        >
          {(
            [
              ["decode", "Decode & GSM8K"],
              ["ttft", "TTFT (Log)"],
              ["footprint", "VRAM / RSS / Boot"],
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

      {/* Shared Engine Legend */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px 16px",
          marginBottom: "14px",
          fontSize: "11.5px",
          color: "var(--ink-2)",
        }}
      >
        {ENGINES.map(e => (
          <span key={e.id} style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
            <span
              style={{ width: "10px", height: "10px", borderRadius: "2px", background: e.color }}
            />
            <span
              style={{
                fontWeight: e.id === "kern" ? 650 : 450,
                color: e.id === "kern" ? "var(--ink)" : "var(--ink-2)",
              }}
            >
              {e.name}
            </span>
          </span>
        ))}
      </div>

      {/* Tab 1: Decode & GSM8K */}
      {tab === "decode" && (
        <div>
          <div style={{ display: "grid", gap: "12px" }}>
            {DECODE_GROUPS.map(g => (
              <div key={g.label}>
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
                    {g.label}
                  </span>
                  <span className="mono" style={{ fontSize: "10.5px", color: "var(--ink-3)" }}>
                    {g.sub}
                  </span>
                </div>
                <div style={{ display: "grid", gap: "3px" }}>
                  {ENGINES.map(e => {
                    const val = g.vals[e.id];
                    const pct = (val / g.max) * 100;
                    const plainPct = (e.plainM1 / g.max) * 100;
                    const isKern = e.id === "kern";
                    return (
                      <div
                        key={e.id}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "74px minmax(0, 1fr) 68px",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <span
                          className="mono"
                          style={{
                            fontSize: "10.5px",
                            color: isKern ? "var(--ink)" : "var(--ink-3)",
                            fontWeight: isKern ? 650 : 400,
                          }}
                        >
                          {e.name}
                        </span>
                        <div
                          style={{
                            position: "relative",
                            height: "10px",
                            background: "var(--paper-elevated)",
                            borderRadius: "2px",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${pct.toFixed(1)}%`,
                              height: "100%",
                              background: e.color,
                              opacity: isKern ? 1 : 0.78,
                              borderRadius: "2px",
                            }}
                          />
                          {/* Subtle tick showing Plain M=1 baseline inside DFlash2 bar */}
                          <div
                            title={`${e.name} Plain M=1: ${e.plainM1} tok/s`}
                            style={{
                              position: "absolute",
                              left: `${plainPct.toFixed(1)}%`,
                              top: 0,
                              bottom: 0,
                              width: "1.5px",
                              background: "var(--paper)",
                              opacity: 0.9,
                            }}
                          />
                        </div>
                        <span
                          className="mono"
                          style={{
                            fontSize: "11px",
                            textAlign: "right",
                            fontWeight: isKern ? 700 : 450,
                            color: isKern ? "var(--ink)" : "var(--ink-2)",
                          }}
                        >
                          {val.toFixed(1)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Compact GSM8K-200 & Plain M=1 strip */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "8px",
              marginTop: "14px",
              paddingTop: "12px",
              borderTop: "1px solid var(--rule)",
            }}
          >
            {ENGINES.map(e => (
              <div
                key={e.id}
                style={{
                  background: "var(--paper)",
                  border: e.id === "kern" ? "1px solid var(--data-green)" : "1px solid var(--rule)",
                  borderRadius: "4px",
                  padding: "7px 9px",
                }}
              >
                <div className="mono" style={{ fontSize: "11px", fontWeight: 650, color: e.color }}>
                  {e.name}
                </div>
                <div
                  className="mono"
                  style={{ fontSize: "11px", color: "var(--ink)", marginTop: "2px" }}
                >
                  GSM8K: <strong>{e.gsmAcc}</strong> · {e.gsmWall}
                </div>
                <div
                  className="mono"
                  style={{ fontSize: "10.5px", color: "var(--ink-3)", marginTop: "1px" }}
                >
                  Plain M=1: {e.plainM1} tok/s
                </div>
              </div>
            ))}
          </div>
          <p
            style={{
              fontSize: "11.5px",
              lineHeight: 1.5,
              color: "var(--ink-3)",
              margin: "10px 0 0",
            }}
          >
            Values in <code className="mono">tok/s</code> (<code className="mono">bs = 1</code>,
            identical on-disk NVFP4 + DFlash2 checkpoints). Vertical white tick inside each bar
            marks that engine&apos;s non-speculative Plain <code className="mono">M = 1</code>{" "}
            speed.
          </p>
        </div>
      )}

      {/* Tab 2: TTFT (Log Scale) */}
      {tab === "ttft" && (
        <div>
          <div style={{ display: "grid", gap: "14px" }}>
            {TTFT_GROUPS.map(g => (
              <div key={g.label}>
                <div
                  style={{
                    fontSize: "12.5px",
                    fontWeight: 600,
                    color: "var(--ink)",
                    marginBottom: "5px",
                  }}
                >
                  {g.label}
                </div>
                <div style={{ display: "grid", gap: "4px" }}>
                  {ENGINES.map(e => {
                    const ms = g.vals[e.id];
                    const isKern = e.id === "kern";
                    const isCliff = ms !== null && ms >= 10000;
                    return (
                      <div
                        key={e.id}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "74px minmax(0, 1fr) 94px",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <span
                          className="mono"
                          style={{
                            fontSize: "10.5px",
                            color: isKern ? "var(--ink)" : "var(--ink-3)",
                            fontWeight: isKern ? 650 : 400,
                          }}
                        >
                          {e.name}
                        </span>
                        <div
                          style={{
                            height: "11px",
                            background: "var(--paper-elevated)",
                            borderRadius: "2px",
                            overflow: "hidden",
                          }}
                        >
                          {ms !== null && (
                            <div
                              style={{
                                width: `${logPct(ms).toFixed(1)}%`,
                                height: "100%",
                                background: isCliff ? "var(--data-rust)" : e.color,
                                opacity: isKern || isCliff ? 1 : 0.78,
                                borderRadius: "2px",
                              }}
                            />
                          )}
                        </div>
                        <span
                          className="mono"
                          style={{
                            fontSize: "11px",
                            textAlign: "right",
                            fontWeight: isKern || isCliff ? 700 : 450,
                            color:
                              ms === null
                                ? "var(--ink-4)"
                                : isCliff
                                  ? "var(--data-rust)"
                                  : isKern
                                    ? "var(--data-green)"
                                    : "var(--ink-2)",
                          }}
                        >
                          {fmtMs(ms)}
                        </span>
                      </div>
                    );
                  })}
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
            Logarithmic scale from <code className="mono">10 ms</code> to{" "}
            <code className="mono">200 s</code>. <code className="mono">kern-edge</code> keeps every
            follow-up under <strong>150 ms</strong> through 512K via DRAM prefix caching;{" "}
            <code className="mono">Extensa</code> recomputes long follow-ups (
            <code className="mono">41.7 s / 125.8 s</code>).
          </p>
        </div>
      )}

      {/* Tab 3: Footprint & Cold Boot */}
      {tab === "footprint" && (
        <div>
          <div style={{ display: "grid", gap: "12px" }}>
            {ENGINES.map(e => {
              const isKern = e.id === "kern";
              return (
                <div
                  key={e.id}
                  style={{
                    background: "var(--paper)",
                    border: isKern ? "1px solid var(--data-green)" : "1px solid var(--rule)",
                    borderRadius: "4px",
                    padding: "10px 12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      gap: "8px",
                      marginBottom: "7px",
                    }}
                  >
                    <span
                      className="mono"
                      style={{ fontSize: "12.5px", fontWeight: 700, color: e.color }}
                    >
                      {e.name}
                    </span>
                    <span className="mono" style={{ fontSize: "11px", color: "var(--ink-3)" }}>
                      Cold boot:{" "}
                      <strong style={{ color: "var(--ink)" }}>{e.boot.toFixed(2)} s</strong>
                    </span>
                  </div>

                  {/* Peak VRAM out of 24 GiB */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "68px minmax(0, 1fr) 86px",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "5px",
                    }}
                  >
                    <span className="mono" style={{ fontSize: "10.5px", color: "var(--ink-3)" }}>
                      Peak VRAM
                    </span>
                    <div
                      style={{
                        position: "relative",
                        height: "10px",
                        background: "var(--paper-elevated)",
                        borderRadius: "2px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${(e.vram / 24.0) * 100}%`,
                          height: "100%",
                          background: e.color,
                          borderRadius: "2px",
                        }}
                      />
                    </div>
                    <span
                      className="mono"
                      style={{
                        fontSize: "11px",
                        textAlign: "right",
                        fontWeight: isKern ? 700 : 450,
                        color: "var(--ink)",
                      }}
                    >
                      {e.vram.toFixed(2)} / 24 G
                    </span>
                  </div>

                  {/* Peak Host RSS out of 50 GiB */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "68px minmax(0, 1fr) 86px",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span className="mono" style={{ fontSize: "10.5px", color: "var(--ink-3)" }}>
                      Host RSS
                    </span>
                    <div
                      style={{
                        position: "relative",
                        height: "10px",
                        background: "var(--paper-elevated)",
                        borderRadius: "2px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${(e.rssRaw / 50.0) * 100}%`,
                          height: "100%",
                          background: "var(--data-slate)",
                          opacity: e.rssKew ? 0.35 : 0.72,
                          borderRadius: "2px",
                        }}
                      />
                      {e.rssKew && (
                        <div
                          style={{
                            position: "absolute",
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: `${(e.rssKew / 50.0) * 100}%`,
                            background: "var(--data-green)",
                            borderRadius: "2px",
                          }}
                        />
                      )}
                    </div>
                    <span
                      className="mono"
                      style={{ fontSize: "11px", textAlign: "right", color: "var(--ink-2)" }}
                    >
                      {e.rssKew ? (
                        <span>
                          <strong style={{ color: "var(--data-green)" }}>{e.rssKew}G</strong>{" "}
                          <span style={{ color: "var(--ink-3)" }}>({e.rssRaw}G)</span>
                        </span>
                      ) : (
                        `${e.rssRaw.toFixed(1)} GiB`
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <p
            style={{
              fontSize: "12px",
              lineHeight: 1.55,
              color: "var(--ink-3)",
              margin: "10px 0 0",
            }}
          >
            <code className="mono">kern-edge</code> has the lowest peak VRAM (
            <strong>22.45 GiB</strong>). Packing the derived weights into a read-only{" "}
            <code className="mono">.kew</code> file cuts host RSS from{" "}
            <code className="mono">45.6 GiB</code> (raw safetensors) to <strong>17.7 GiB</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
