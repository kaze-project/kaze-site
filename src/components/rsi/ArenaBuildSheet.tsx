import { useState } from "react";
import {
  ARENA_CONTESTANTS,
  BUILD_METRICS,
  BUILD_STOPPING,
  OUTPUT_MIX,
  type BuildMetricId,
} from "../../data/rsi/arena";

function fmtK(value: number): string {
  const [whole, frac] = value.toFixed(1).split(".");
  return `${Number(whole).toLocaleString("en-US")}.${frac}`;
}

export default function ArenaBuildSheet() {
  const [metricId, setMetricId] = useState<BuildMetricId>("wall");
  const metric = BUILD_METRICS.find(item => item.id === metricId) ?? BUILD_METRICS[0];
  const maxValue = Math.max(...ARENA_CONTESTANTS.map(c => metric.values[c.id]));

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
            Figure 1 · Time &amp; Token Efficiency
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
            What each model spent to ship a working engine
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
        aria-label="Build efficiency metric"
        style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "16px" }}
      >
        {BUILD_METRICS.map(item => {
          const active = item.id === metricId;
          return (
            <button
              key={item.id}
              type="button"
              className="arena-tab"
              data-active={active ? "true" : undefined}
              aria-pressed={active}
              onClick={() => setMetricId(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div style={{ display: "grid", gap: "14px", marginBottom: "14px" }}>
        {ARENA_CONTESTANTS.map(c => {
          const widthPct = Math.max(3, (metric.values[c.id] / maxValue) * 100);
          return (
            <div key={c.id} style={{ display: "grid", gap: "5px" }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  gap: "2px 12px",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontSize: "13.5px", fontWeight: 600, color: "var(--ink)" }}>
                    {c.model}
                  </span>
                  <span
                    className="mono"
                    style={{ fontSize: "11px", color: "var(--ink-3)", marginLeft: "8px" }}
                  >
                    {c.tool}
                  </span>
                </div>
                <span
                  className="mono"
                  style={{
                    fontSize: "14px",
                    fontWeight: 700,
                    color: "var(--ink)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {metric.display[c.id]}
                </span>
              </div>
              <div
                style={{
                  height: "10px",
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
          fontSize: "12px",
          lineHeight: 1.5,
          color: "var(--ink-3)",
          borderTop: "1px solid var(--rule)",
          paddingTop: "10px",
          marginBottom: "16px",
        }}
      >
        {metric.note}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "14px",
        }}
      >
        <div
          style={{
            background: "var(--paper)",
            border: "1px solid var(--rule)",
            borderRadius: "4px",
            padding: "12px 14px",
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: "4px 10px",
              marginBottom: "10px",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--ink)" }}>
              Output composition
            </span>
            <span
              style={{
                display: "inline-flex",
                flexWrap: "wrap",
                gap: "4px 10px",
                fontSize: "10.5px",
                color: "var(--ink-3)",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "2px",
                    background: "var(--data-slate)",
                  }}
                />
                thinking
              </span>
              <span>visible output in model color</span>
            </span>
          </div>

          <div style={{ display: "grid", gap: "10px" }}>
            {ARENA_CONTESTANTS.map(c => {
              const mix = OUTPUT_MIX[c.id];
              return (
                <div key={c.id} style={{ display: "grid", gap: "3px" }}>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      gap: "2px 8px",
                    }}
                  >
                    <span style={{ fontSize: "12px", fontWeight: 550, color: "var(--ink)" }}>
                      {c.shortModel}
                    </span>
                    <span
                      className="mono"
                      style={{ fontSize: "11px", color: "var(--ink-3)", whiteSpace: "nowrap" }}
                    >
                      {fmtK(mix.totalK)}K out · {mix.thinkingPct.toFixed(1)}% thinking
                    </span>
                  </div>
                  <div
                    role="img"
                    aria-label={`${c.shortModel} output: ${mix.thinkingK.toFixed(1)}K thinking tokens (${mix.thinkingPct.toFixed(1)}%), ${mix.visibleK.toFixed(1)}K visible tokens`}
                    style={{
                      display: "flex",
                      height: "9px",
                      background: "var(--sheet)",
                      border: "1px solid var(--rule)",
                      borderRadius: "2px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${mix.thinkingPct.toFixed(1)}%`,
                        background: "var(--data-slate)",
                        opacity: 0.85,
                      }}
                    />
                    <div
                      style={{
                        width: `${(100 - mix.thinkingPct).toFixed(1)}%`,
                        background: c.color,
                        opacity: 0.9,
                      }}
                    />
                  </div>
                  <div
                    className="mono"
                    style={{ fontSize: "10.5px", color: "var(--ink-3)", lineHeight: 1.4 }}
                  >
                    {mix.thinkingK.toFixed(1)}K thinking · {mix.visibleK.toFixed(1)}K visible
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            background: "var(--paper)",
            border: "1px solid var(--rule)",
            borderRadius: "4px",
            padding: "12px 14px",
            minWidth: 0,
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
            Stopping behavior
          </div>
          <div style={{ display: "grid", gap: "10px" }}>
            {ARENA_CONTESTANTS.map((c, idx) => (
              <div
                key={c.id}
                style={{
                  display: "grid",
                  gap: "2px",
                  paddingBottom: idx < ARENA_CONTESTANTS.length - 1 ? "9px" : 0,
                  borderBottom:
                    idx < ARENA_CONTESTANTS.length - 1 ? "1px solid var(--rule)" : undefined,
                }}
              >
                <div style={{ fontSize: "12px", fontWeight: 550, color: "var(--ink)" }}>
                  {c.shortModel}
                </div>
                {BUILD_STOPPING[c.id].map(line => (
                  <div
                    key={line}
                    className="mono"
                    style={{ fontSize: "10.8px", lineHeight: 1.45, color: "var(--ink-3)" }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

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
        Source: session traces from Codex CLI, Antigravity CLI, and Claude Code. Wall-clock is
        active time; token spend is uncached input plus output.
      </figcaption>
    </figure>
  );
}
