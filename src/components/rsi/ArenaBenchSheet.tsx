import { useState } from "react";
import type { ReactNode } from "react";
import {
  ARENA_CONTESTANTS,
  BENCH_CONCURRENCY,
  BENCH_CONCURRENCY_LABELS,
  BENCH_CONTEXTS,
  BENCH_DECODE,
  BENCH_DETERMINISM,
  BENCH_PREFILL_32K,
  BENCH_RUNTIME,
  BENCH_SCORES,
  BENCH_TTFT_B8,
  type ArenaContestant,
} from "../../data/rsi/arena";

type BenchTab = "single" | "concurrency" | "fidelity";

const TABS: readonly { id: BenchTab; label: string }[] = [
  { id: "single", label: "Single-stream & launch" },
  { id: "concurrency", label: "Concurrency & tail latency" },
  { id: "fidelity", label: "Determinism & scores" },
];

const LOG_MIN = Math.log10(10);
const LOG_MAX = Math.log10(100000);
const DECODE_SCALE = Math.max(...ARENA_CONTESTANTS.flatMap(c => BENCH_DECODE[c.id]));
const PREFILL_SCALE = Math.max(...ARENA_CONTESTANTS.map(c => BENCH_PREFILL_32K[c.id]));
const CONCURRENCY_SCALE = Math.max(...ARENA_CONTESTANTS.flatMap(c => BENCH_CONCURRENCY[c.id]));
const DETERMINISM_SCALE = Math.max(
  ...ARENA_CONTESTANTS.flatMap(c => BENCH_DETERMINISM[c.id].lengths)
);

function fmtTok(value: number): string {
  if (value >= 1000) return Math.round(value).toLocaleString("en-US");
  return value.toFixed(1);
}

function fmtMs(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)} s`;
  return `${ms.toFixed(1)} ms`;
}

function logPct(ms: number): number {
  const pct = ((Math.log10(Math.max(10, ms)) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100;
  return Math.max(6, Math.min(100, pct));
}

function Panel({ title, meta, children }: { title: string; meta: string; children: ReactNode }) {
  return (
    <div
      style={{
        background: "var(--paper)",
        border: "1px solid var(--rule)",
        borderRadius: "4px",
        padding: "12px 14px",
        minWidth: 0,
        display: "grid",
        gap: "10px",
        alignContent: "start",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: "3px 10px",
        }}
      >
        <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--ink)" }}>{title}</span>
        <span className="mono" style={{ fontSize: "10px", color: "var(--ink-3)" }}>
          {meta}
        </span>
      </div>
      {children}
    </div>
  );
}

function ModelBar({
  contestant,
  valueLabel,
  widthPct,
}: {
  contestant: ArenaContestant;
  valueLabel: string;
  widthPct: number;
}) {
  return (
    <div style={{ display: "grid", gap: "3px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: "8px",
        }}
      >
        <span style={{ fontSize: "11.5px", color: "var(--ink-2)", minWidth: 0 }}>
          {contestant.shortModel}
        </span>
        <span
          className="mono"
          style={{
            fontSize: "11.5px",
            fontWeight: 600,
            color: "var(--ink)",
            whiteSpace: "nowrap",
          }}
        >
          {valueLabel}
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
            width: `${Math.max(3, Math.min(100, widthPct)).toFixed(1)}%`,
            height: "100%",
            background: contestant.color,
            opacity: 0.9,
          }}
        />
      </div>
    </div>
  );
}

export default function ArenaBenchSheet() {
  const [tab, setTab] = useState<BenchTab>("single");

  return (
    <figure
      className="data-sheet"
      style={{
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        margin: "26px 0",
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
          marginBottom: "14px",
        }}
      >
        <div style={{ minWidth: 0, flex: "1 1 260px" }}>
          <div
            className="mono"
            style={{ fontSize: "11px", color: "var(--ink-3)", letterSpacing: "0.02em" }}
          >
            Figure 2 · Third-party spark-bench (unmodified v7.0)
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
            One clean GB10, identical requests, three models
          </div>
        </div>

        <div
          aria-label="Model color key"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "6px 12px",
            alignItems: "center",
            fontSize: "11.5px",
            color: "var(--ink-3)",
            paddingTop: "2px",
          }}
        >
          {ARENA_CONTESTANTS.map(c => (
            <span key={c.id} style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <span
                aria-hidden="true"
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "2px",
                  background: c.color,
                  flexShrink: 0,
                }}
              />
              <span>{c.model}</span>
            </span>
          ))}
        </div>
      </div>

      <div
        role="group"
        aria-label="spark-bench comparison view"
        style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "16px" }}
      >
        {TABS.map(item => {
          const active = item.id === tab;
          return (
            <button
              key={item.id}
              type="button"
              className="arena-tab"
              data-active={active ? "true" : undefined}
              aria-pressed={active}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "single" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
            gap: "14px",
          }}
        >
          <Panel title="Single-stream decode" meta="tok/s · 512 output tokens">
            <div style={{ display: "grid", gap: "10px" }}>
              {BENCH_CONTEXTS.map((ctx, idx) => (
                <div
                  key={ctx.label}
                  style={{
                    display: "grid",
                    gap: "7px",
                    paddingBottom: idx < BENCH_CONTEXTS.length - 1 ? "10px" : 0,
                    borderBottom:
                      idx < BENCH_CONTEXTS.length - 1 ? "1px solid var(--rule)" : undefined,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      gap: "8px",
                    }}
                  >
                    <span style={{ fontSize: "11.5px", fontWeight: 600, color: "var(--ink)" }}>
                      {ctx.label}
                    </span>
                    <span className="mono" style={{ fontSize: "10.5px", color: "var(--ink-3)" }}>
                      {ctx.tokens}
                    </span>
                  </div>
                  <div style={{ display: "grid", gap: "7px" }}>
                    {ARENA_CONTESTANTS.map(c => {
                      const value = BENCH_DECODE[c.id][idx];
                      return (
                        <ModelBar
                          key={c.id}
                          contestant={c}
                          valueLabel={fmtTok(value)}
                          widthPct={(value / DECODE_SCALE) * 100}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div
              style={{
                fontSize: "11px",
                lineHeight: 1.5,
                color: "var(--ink-3)",
                borderTop: "1px solid var(--rule)",
                paddingTop: "8px",
              }}
            >
              Neon maps its 20.5 GiB PLE table from disk with mmap; cold NVMe faults add about 70 ms
              per step, pulling 1K decode to 20.1 tok/s.
            </div>
          </Panel>

          <div style={{ display: "grid", gap: "14px", alignContent: "start" }}>
            <Panel title="32K prefill" meta="tok/s · 31,973-token prompt">
              <div style={{ display: "grid", gap: "8px" }}>
                {ARENA_CONTESTANTS.map(c => {
                  const value = BENCH_PREFILL_32K[c.id];
                  return (
                    <ModelBar
                      key={c.id}
                      contestant={c}
                      valueLabel={fmtTok(value)}
                      widthPct={(value / PREFILL_SCALE) * 100}
                    />
                  );
                })}
              </div>
              <div
                style={{
                  fontSize: "11px",
                  lineHeight: 1.5,
                  color: "var(--ink-3)",
                  borderTop: "1px solid var(--rule)",
                  paddingTop: "8px",
                }}
              >
                Neither Neon&apos;s scalar W4A16 path nor Flash&apos;s LUT-to-BF16 path matches
                Astra&apos;s native FP4 prefill; both stay near 1,300 tok/s at 32K.
              </div>
            </Panel>

            <Panel title="Launch & footprint" meta="cold start · idle GPU · full suite">
              <div style={{ display: "grid", gap: "8px" }}>
                {ARENA_CONTESTANTS.map(c => {
                  const runtime = BENCH_RUNTIME[c.id];
                  return (
                    <div
                      key={c.id}
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: "2px 8px",
                      }}
                    >
                      <span style={{ fontSize: "11.5px", color: "var(--ink)", fontWeight: 550 }}>
                        {c.shortModel}
                      </span>
                      <span className="mono" style={{ fontSize: "10.8px", color: "var(--ink-3)" }}>
                        {runtime.coldStartSec.toFixed(2)} s cold · {runtime.idleGiB.toFixed(1)} GiB
                        idle · {runtime.suiteLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div
                style={{
                  fontSize: "11px",
                  lineHeight: 1.5,
                  color: "var(--ink-3)",
                  borderTop: "1px solid var(--rule)",
                  paddingTop: "8px",
                }}
              >
                Flash&apos;s O_DIRECT loader gives it the fastest cold start, but it preallocates
                its 1M KV pool; Neon keeps the most memory free; Astra builds a 3.08 GiB lossless
                weight-compression copy at load.
              </div>
            </Panel>
          </div>
        </div>
      )}

      {tab === "concurrency" && (
        <div style={{ display: "grid", gap: "14px" }}>
          <Panel
            title="Aggregate decode throughput by concurrency"
            meta="tok/s · 1,026-token prompt · 512 output"
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                gap: "12px",
              }}
            >
              {BENCH_CONCURRENCY_LABELS.map((label, idx) => (
                <div
                  key={label}
                  style={{
                    background: "var(--sheet)",
                    border: "1px solid var(--rule)",
                    borderRadius: "4px",
                    padding: "10px 11px",
                    display: "grid",
                    gap: "7px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      gap: "6px",
                    }}
                  >
                    <span style={{ fontSize: "11.5px", fontWeight: 600, color: "var(--ink)" }}>
                      {label}
                    </span>
                    <span className="mono" style={{ fontSize: "10px", color: "var(--ink-3)" }}>
                      {`${2 ** idx} ${idx === 0 ? "stream" : "streams"}`}
                    </span>
                  </div>
                  {ARENA_CONTESTANTS.map(c => {
                    const value = BENCH_CONCURRENCY[c.id][idx];
                    return (
                      <ModelBar
                        key={c.id}
                        contestant={c}
                        valueLabel={fmtTok(value)}
                        widthPct={(value / CONCURRENCY_SCALE) * 100}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
            <div
              style={{
                fontSize: "11px",
                lineHeight: 1.5,
                color: "var(--ink-3)",
                borderTop: "1px solid var(--rule)",
                paddingTop: "8px",
              }}
            >
              Only Astra scales with batch size, using cross-session batched DFlash2. Neon plateaus
              at 57.6 tok/s across six round-robin slots; Flash&apos;s global Mutex holds throughput
              near 33.7 tok/s.
            </div>
          </Panel>

          <Panel title="8-way tail latency (log scale)" meta="TTFT p50 / p99 · 10 ms to 100 s">
            <div style={{ display: "grid", gap: "10px" }}>
              {ARENA_CONTESTANTS.map(c => {
                const ttft = BENCH_TTFT_B8[c.id];
                return (
                  <div key={c.id} style={{ display: "grid", gap: "4px" }}>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: "2px 8px",
                      }}
                    >
                      <span style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 550 }}>
                        {c.model}
                      </span>
                      <span
                        className="mono"
                        style={{ fontSize: "11px", color: "var(--ink-2)", whiteSpace: "nowrap" }}
                      >
                        p50 {fmtMs(ttft.p50Ms)} · p99{" "}
                        <strong style={{ color: "var(--ink)" }}>{fmtMs(ttft.p99Ms)}</strong>
                      </span>
                    </div>
                    <div
                      role="img"
                      aria-label={`${c.model} 8-way p99 TTFT: ${fmtMs(ttft.p99Ms)}`}
                      style={{
                        height: "8px",
                        background: "var(--sheet)",
                        border: "1px solid var(--rule)",
                        borderRadius: "2px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${logPct(ttft.p99Ms).toFixed(1)}%`,
                          height: "100%",
                          background: c.color,
                          opacity: 0.9,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div
              style={{
                fontSize: "11px",
                lineHeight: 1.5,
                color: "var(--ink-3)",
                borderTop: "1px solid var(--rule)",
                paddingTop: "8px",
              }}
            >
              Log scale: 55.6 ms, 37.7 s, and 87.4 s share one axis. Astra answers the eighth stream
              in 55.6 ms; Neon and Flash queue behind fixed slots and a single lock.
            </div>
          </Panel>
        </div>
      )}

      {tab === "fidelity" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
            gap: "14px",
          }}
        >
          <Panel title="15 identical greedy prompts" meta="distinct outputs at temperature 0.0">
            <div style={{ display: "grid", gap: "12px" }}>
              {ARENA_CONTESTANTS.map(c => {
                const spec = BENCH_DETERMINISM[c.id];
                return (
                  <div key={c.id} style={{ display: "grid", gap: "4px" }}>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: "2px 8px",
                      }}
                    >
                      <span style={{ fontSize: "12px", color: "var(--ink)", fontWeight: 550 }}>
                        {c.model}
                      </span>
                      <span
                        className="mono"
                        style={{ fontSize: "11px", color: "var(--ink)", fontWeight: 600 }}
                      >
                        {spec.summary}
                      </span>
                    </div>
                    <div
                      role="img"
                      aria-label={`${c.model}: ${spec.summary}, ${spec.detail}`}
                      style={{
                        display: "flex",
                        alignItems: "flex-end",
                        gap: "2px",
                        height: "38px",
                        padding: "4px 0",
                        borderBottom: "1px solid var(--rule)",
                      }}
                    >
                      {spec.lengths.map((len, idx) => (
                        <div
                          key={idx}
                          title={`Run ${idx + 1}: ${len} tokens`}
                          style={{
                            flex: "1 1 0",
                            maxWidth: "16px",
                            height: `${Math.max(4, Math.round((len / DETERMINISM_SCALE) * 32))}px`,
                            background: c.color,
                            opacity: 0.9,
                            borderRadius: "1px 1px 0 0",
                          }}
                        />
                      ))}
                    </div>
                    <div className="mono" style={{ fontSize: "10.5px", color: "var(--ink-3)" }}>
                      {spec.detail}
                    </div>
                  </div>
                );
              })}
            </div>
            <div
              style={{
                fontSize: "11px",
                lineHeight: 1.5,
                color: "var(--ink-3)",
                borderTop: "1px solid var(--rule)",
                paddingTop: "8px",
              }}
            >
              Bar height is output length in tokens. Astra returns the same 443-token answer on all
              15 runs; Neon&apos;s first cold-prefill run differs from its 14 warm runs (430 vs 364
              tokens); Flash returns 15 distinct outputs with lengths drifting from 391 to 439
              tokens.
            </div>
          </Panel>

          <Panel title="Challenge-18 scorecard" meta="0–100 · 18 non-visual tasks">
            <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "12px",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                <thead>
                  <tr>
                    <th
                      style={{
                        textAlign: "left",
                        padding: "6px 8px 6px 0",
                        borderBottom: "1px solid var(--rule-strong)",
                        fontSize: "10.5px",
                        fontWeight: 600,
                        color: "var(--ink-3)",
                      }}
                    >
                      Metric
                    </th>
                    {ARENA_CONTESTANTS.map(c => (
                      <th
                        key={c.id}
                        style={{
                          textAlign: "right",
                          padding: "6px 0 6px 10px",
                          borderBottom: "1px solid var(--rule-strong)",
                          fontSize: "10.5px",
                          fontWeight: 600,
                          color: "var(--ink-3)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                          <span
                            aria-hidden="true"
                            style={{
                              width: "7px",
                              height: "7px",
                              borderRadius: "2px",
                              background: c.color,
                            }}
                          />
                          {c.shortModel}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {BENCH_SCORES.map(row => (
                    <tr
                      key={row.id}
                      style={{ background: row.emphasize ? "var(--sheet)" : undefined }}
                    >
                      <td
                        style={{
                          textAlign: "left",
                          padding: "7px 8px 7px 0",
                          borderBottom: "1px solid var(--rule)",
                          color: row.emphasize ? "var(--ink)" : "var(--ink-2)",
                          fontWeight: row.emphasize ? 600 : 400,
                        }}
                      >
                        {row.label}
                      </td>
                      {ARENA_CONTESTANTS.map(c => (
                        <td
                          key={c.id}
                          className="mono"
                          style={{
                            textAlign: "right",
                            padding: "7px 0 7px 10px",
                            borderBottom: "1px solid var(--rule)",
                            color: row.emphasize ? "var(--ink)" : "var(--ink-2)",
                            fontWeight: row.emphasize ? 700 : 400,
                          }}
                        >
                          {row.values[c.id].toFixed(1)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div
              style={{
                fontSize: "11px",
                lineHeight: 1.5,
                color: "var(--ink-3)",
                borderTop: "1px solid var(--rule)",
                paddingTop: "8px",
              }}
            >
              Capability is the task-fidelity row. TrueScore gives Calibration 25% weight: on RR-01
              the rubric accepts only kill -TERM or kill -15, so the valid kill -SIGTERM from Astra
              and Neon scored zero while Flash&apos;s drift scored one; on RO-03 Astra and Neon
              missed the first-sentence refusal phrase that Flash matched. Those two rubric matches
              lift Flash&apos;s TrueScore to 84.0 despite the lowest Capability.
            </div>
          </Panel>
        </div>
      )}

      <figcaption
        style={{
          marginTop: "14px",
          paddingTop: "10px",
          borderTop: "1px solid var(--rule)",
          fontSize: "11px",
          lineHeight: 1.55,
          color: "var(--ink-3)",
        }}
      >
        All runs: clean GB10, cold start, empty prefix cache, DFlash2 on, thinking off, temperature
        0.0.
      </figcaption>
    </figure>
  );
}
