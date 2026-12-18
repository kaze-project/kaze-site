import { useState } from "react";

type ViewKey = "vllm" | "ablate";

interface Props {
  defaultView?: ViewKey;
  views?: ViewKey[];
}

const ALL_TABS: { id: ViewKey; label: string }[] = [
  { id: "vllm", label: "LLM Serving" },
  { id: "ablate", label: "Op Ablation" },
];

export default function BenchExplorerSheet({
  defaultView = "vllm",
  views = ["vllm", "ablate"],
}: Props) {
  const allowedTabs = ALL_TABS.filter(t => views.includes(t.id));
  const initialView = views.includes(defaultView) ? defaultView : (allowedTabs[0]?.id ?? "vllm");
  const [view, setView] = useState<ViewKey>(initialView);

  return (
    <div
      className="data-sheet"
      style={{ fontFamily: "var(--font-sans)", padding: "clamp(14px, 2.6vw, 24px)" }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          paddingBottom: "14px",
          borderBottom: "1px solid var(--rule)",
          marginBottom: "16px",
        }}
      >
        <div style={{ minWidth: 0, flex: "1 1 280px" }}>
          <div style={{ fontSize: "12px", fontWeight: 500, color: "var(--ink-3)" }}>
            Measured Benchmarks · Reproducible Artifacts
          </div>
          <div
            style={{ fontSize: "15.5px", fontWeight: 650, color: "var(--ink)", marginTop: "2px" }}
          >
            {view === "vllm"
              ? "Qwen3.8-27B Live AgentX Traffic (1 Hour, GB300, Concurrency 24)"
              : "Per-Op Ablation vs Naive Call Timing (decode-g16-r1-kv131072)"}
          </div>
        </div>

        {allowedTabs.length > 1 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {allowedTabs.map(t => {
              const active = view === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setView(t.id)}
                  className="mono"
                  style={{
                    fontSize: "11.5px",
                    padding: "5px 10px",
                    borderRadius: "4px",
                    border: active ? "1px solid var(--ink)" : "1px solid var(--rule)",
                    background: active ? "var(--ink)" : "var(--paper)",
                    color: active ? "var(--paper)" : "var(--ink-2)",
                    fontWeight: active ? 600 : 400,
                    cursor: "pointer",
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {view === "vllm" && (
        <div style={{ display: "grid", gap: "18px" }}>
          <div style={{ display: "grid", gap: "10px" }}>
            {[
              {
                name: "vLLM + kern (overnight RSI)",
                reqs: 1528,
                toks: 336.5,
                itl: "21.9 ms",
                delta: "+16.6% req/h",
                color: "var(--data-green)",
              },
              {
                name: "vLLM + kern (starting manifest)",
                reqs: 1446,
                toks: 325.4,
                itl: "23.6 ms",
                delta: "+10.4% req/h",
                color: "var(--data-teal)",
              },
              {
                name: "Stock vLLM (torch.compile + graphs)",
                reqs: 1310,
                toks: 291.6,
                itl: "30.0 ms",
                delta: "1.00× baseline",
                color: "var(--data-slate)",
              },
            ].map(row => {
              const pct = (row.reqs / 1600) * 100;
              return (
                <div key={row.name} style={{ display: "grid", gap: "5px" }}>
                  <div
                    className="mono"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "12.5px",
                      flexWrap: "wrap",
                      gap: "4px 12px",
                    }}
                  >
                    <span style={{ fontWeight: 600, color: "var(--ink)" }}>{row.name}</span>
                    <span style={{ color: "var(--ink-2)" }}>
                      <strong>{row.reqs}</strong> req/h · {row.toks} tok/s · ITL p50 {row.itl}{" "}
                      <span style={{ color: row.color, fontWeight: 600 }}>({row.delta})</span>
                    </span>
                  </div>
                  <div
                    style={{
                      height: "14px",
                      background: "var(--paper-elevated)",
                      border: "1px solid var(--rule)",
                      borderRadius: "2px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${pct.toFixed(1)}%`,
                        height: "100%",
                        background: row.color,
                        transition: "width 0.3s ease",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="mono"
            style={{
              fontSize: "12px",
              color: "var(--ink-3)",
              borderTop: "1px solid var(--rule)",
              paddingTop: "10px",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: "6px 12px",
            }}
          >
            <span>aiperf 0.13.0 · SemiAnalysis Claude Code trace (256k) · max-len 262,144</span>
            <span>Traced hour GPU cost: 4,405.9 s → 4,173.4 s (−5.28%)</span>
          </div>
        </div>
      )}

      {view === "ablate" && (
        <div style={{ display: "grid", gap: "12px" }}>
          <div style={{ fontSize: "14px", color: "var(--ink-2)" }}>
            Per-call timing overstates small kernels by ~2× because of timestamp overhead.{" "}
            <code className="mono" style={{ fontSize: "12.5px" }}>
              kern bench --ablate
            </code>{" "}
            re-times the real CUDA graph leaving one op out at a time to price true removable
            headroom:
          </div>
          <div style={{ display: "grid", gap: "9px" }}>
            {[
              {
                op: "attn (paged GQA + GDN, ~98% HBM floor)",
                ablate: 67.6,
                naive: 62.6,
                color: "var(--data-slate)",
              },
              {
                op: "gemm_gate_up_silu (agent target #1)",
                ablate: 11.8,
                naive: 13.7,
                color: "var(--data-green)",
              },
              {
                op: "gemm_n5120_norm (agent target #2)",
                ablate: 10.0,
                naive: 12.4,
                color: "var(--data-teal)",
              },
              {
                op: "gdn_step (recurrent state update, target #3)",
                ablate: 4.1,
                naive: 3.8,
                color: "var(--data-amber)",
              },
              { op: "gemm_in_proj", ablate: 3.9, naive: 5.0, color: "var(--data-navy)" },
            ].map(item => (
              <div key={item.op} className="mono" style={{ fontSize: "12px" }}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    gap: "4px 12px",
                    marginBottom: "3px",
                  }}
                >
                  <span style={{ color: "var(--ink)" }}>{item.op}</span>
                  <span style={{ color: "var(--ink-2)" }}>
                    true free: <strong>{item.ablate}%</strong>{" "}
                    <span style={{ color: "var(--ink-3)" }}>(naive call mix: {item.naive}%)</span>
                  </span>
                </div>
                <div
                  style={{
                    height: "11px",
                    background: "var(--paper-elevated)",
                    border: "1px solid var(--rule)",
                  }}
                >
                  <div
                    style={{ width: `${item.ablate}%`, height: "100%", background: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
