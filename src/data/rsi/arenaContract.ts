import { z } from "astro/zod";
import {
  ARENA_CONTESTANTS,
  ARENA_DATE,
  ARENA_IDS,
  ARENA_MATCHES,
  BENCH_CONCURRENCY,
  BENCH_CONCURRENCY_LABELS,
  BENCH_CONTEXTS,
  BENCH_DECODE,
  BENCH_DETERMINISM,
  BENCH_PREFILL_32K,
  BENCH_RUNTIME,
  BENCH_SCORES,
  BENCH_TTFT_B8,
  BUILD_METRICS,
  BUILD_STOPPING,
  OUTPUT_MIX,
} from "./arena";
import { ARENA_TIMELINE } from "./arenaTimeline";

const CssVarSchema = z
  .string()
  .regex(/^var\(--[a-z0-9-]+\)$/, "Arena colors must reference a CSS custom property");
const IsoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date format");
const ArenaIdSchema = z.enum(["astra", "neon", "flash"]);
const NumberRecordSchema = z.object({
  astra: z.number(),
  neon: z.number(),
  flash: z.number(),
});
const StringRecordSchema = z.object({
  astra: z.string().min(1),
  neon: z.string().min(1),
  flash: z.string().min(1),
});
const StringListRecordSchema = z.object({
  astra: z.array(z.string().min(1)).min(1),
  neon: z.array(z.string().min(1)).min(1),
  flash: z.array(z.string().min(1)).min(1),
});

const ContestantSchema = z.object({
  id: ArenaIdSchema,
  model: z.string().min(1),
  shortModel: z.string().min(1),
  tool: z.string().min(1),
  color: CssVarSchema,
  tag: z.string().min(1),
  tagline: z.string().min(1),
  approach: z.string().min(1),
});

const MatchSummarySchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Arena slugs must be kebab-case"),
  title: z.string().min(1),
  date: IsoDateSchema,
  hardwareShort: z.string().min(1),
  promptSummary: z.string().min(1),
  summary: z.string().min(1),
});

const BuildMetricSchema = z.object({
  id: z.enum(["wall", "tokens", "calls", "loc"]),
  label: z.string().min(1),
  values: NumberRecordSchema,
  display: StringRecordSchema,
  note: z.string().min(1),
});

const OutputMixSchema = z.object({
  totalK: z.number().positive(),
  thinkingK: z.number().nonnegative(),
  visibleK: z.number().nonnegative(),
  thinkingPct: z.number().min(0).max(100),
});

const DeterminismSchema = z.object({
  lengths: z.array(z.number().int().positive()).length(15),
  summary: z.string().min(1),
  detail: z.string().min(1),
});

const ScoreSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  values: NumberRecordSchema,
  emphasize: z.boolean().optional(),
});

const RuntimeSchema = z.object({
  coldStartSec: z.number().positive(),
  idleGiB: z.number().positive(),
  suiteLabel: z.string().min(1),
});

const TimelineLaneSchema = z.enum(["read", "edit", "run", "profile"]);
const TimelineEntrySchema = z.object({
  durationSec: z.number().positive(),
  finalStatus: z.string().min(1),
  events: z
    .array(
      z.tuple([
        z.number().nonnegative(),
        z.number().nonnegative(),
        TimelineLaneSchema,
        z.string().min(1),
      ])
    )
    .min(1),
  milestones: z
    .array(
      z.object({
        t: z.number().nonnegative(),
        label: z.string().min(1),
        detail: z.string().min(1),
      })
    )
    .min(1),
});
const FORBIDDEN_PUBLIC_TEXT =
  /(zinfer|ginfer|dinfer|lucas|\/home\/|~\/|sachi|workbench|data\/models)/i;

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach(item => collectStrings(item, out));
  else if (value && typeof value === "object") {
    Object.values(value).forEach(item => collectStrings(item, out));
  }
  return out;
}

const ArenaDatasetSchema = z.object({
  date: IsoDateSchema,
  matches: z.array(MatchSummarySchema).min(1),
  contestants: z.array(ContestantSchema).length(3),
  buildMetrics: z.array(BuildMetricSchema).length(4),
  outputMix: z.object({
    astra: OutputMixSchema,
    neon: OutputMixSchema,
    flash: OutputMixSchema,
  }),
  buildStopping: StringListRecordSchema,
  benchContexts: z
    .array(z.object({ label: z.string().min(1), tokens: z.string().min(1) }))
    .length(3),
  benchDecode: z.object({
    astra: z.array(z.number().positive()).length(3),
    neon: z.array(z.number().positive()).length(3),
    flash: z.array(z.number().positive()).length(3),
  }),
  benchPrefill32k: NumberRecordSchema,
  benchConcurrencyLabels: z.array(z.string().min(1)).length(4),
  benchConcurrency: z.object({
    astra: z.array(z.number().positive()).length(4),
    neon: z.array(z.number().positive()).length(4),
    flash: z.array(z.number().positive()).length(4),
  }),
  benchTtftB8: z.object({
    astra: z.object({ p50Ms: z.number().positive(), p99Ms: z.number().positive() }),
    neon: z.object({ p50Ms: z.number().positive(), p99Ms: z.number().positive() }),
    flash: z.object({ p50Ms: z.number().positive(), p99Ms: z.number().positive() }),
  }),
  benchDeterminism: z.object({
    astra: DeterminismSchema,
    neon: DeterminismSchema,
    flash: DeterminismSchema,
  }),
  benchScores: z.array(ScoreSchema).min(1),
  benchRuntime: z.object({
    astra: RuntimeSchema,
    neon: RuntimeSchema,
    flash: RuntimeSchema,
  }),
  timeline: z.object({
    astra: TimelineEntrySchema,
    neon: TimelineEntrySchema,
    flash: TimelineEntrySchema,
  }),
});

export function assertArenaContract(): void {
  const data = ArenaDatasetSchema.parse({
    date: ARENA_DATE,
    matches: ARENA_MATCHES,
    contestants: ARENA_CONTESTANTS,
    buildMetrics: BUILD_METRICS,
    outputMix: OUTPUT_MIX,
    buildStopping: BUILD_STOPPING,
    benchContexts: BENCH_CONTEXTS,
    benchDecode: BENCH_DECODE,
    benchPrefill32k: BENCH_PREFILL_32K,
    benchConcurrencyLabels: BENCH_CONCURRENCY_LABELS,
    benchConcurrency: BENCH_CONCURRENCY,
    benchTtftB8: BENCH_TTFT_B8,
    benchDeterminism: BENCH_DETERMINISM,
    benchScores: BENCH_SCORES,
    benchRuntime: BENCH_RUNTIME,
    timeline: ARENA_TIMELINE,
  });

  if (collectStrings(data).some(text => FORBIDDEN_PUBLIC_TEXT.test(text))) {
    throw new Error("Arena data contains an unsanitized path, username, or codename");
  }

  const contestantIds = data.contestants.map(c => c.id);
  if (contestantIds.join(",") !== ARENA_IDS.join(",")) {
    throw new Error("Arena contestants must match the canonical astra,neon,flash order");
  }
  if (new Set(data.contestants.map(c => c.color)).size !== data.contestants.length) {
    throw new Error("Arena contestants must use distinct CSS color tokens");
  }
  if (new Set(data.matches.map(m => m.slug)).size !== data.matches.length) {
    throw new Error("Arena match slugs must be unique");
  }
  if (new Set(data.buildMetrics.map(m => m.id)).size !== data.buildMetrics.length) {
    throw new Error("Arena build metric ids must be unique");
  }

  const wallMetric = data.buildMetrics.find(metric => metric.id === "wall");
  if (!wallMetric) throw new Error("Arena build metrics are incomplete");

  for (const contestant of data.contestants) {
    const mix = data.outputMix[contestant.id];
    if (Math.abs(mix.thinkingK + mix.visibleK - mix.totalK) > 0.25) {
      throw new Error(`Arena output mix does not sum to total for ${contestant.id}`);
    }
    const computedPct = (mix.thinkingK / mix.totalK) * 100;
    if (Math.abs(computedPct - mix.thinkingPct) > 0.2) {
      throw new Error(`Arena thinking percentage disagrees with token counts for ${contestant.id}`);
    }
    const ttft = data.benchTtftB8[contestant.id];
    if (ttft.p99Ms < ttft.p50Ms) {
      throw new Error(`Arena p99 TTFT must be >= p50 TTFT for ${contestant.id}`);
    }

    const timeline = data.timeline[contestant.id];
    if (Math.abs(timeline.durationSec / 60 - wallMetric.values[contestant.id]) > 0.05) {
      throw new Error(
        `Arena timeline duration disagrees with build wall-clock for ${contestant.id}`
      );
    }
    timeline.events.forEach((event, index) => {
      const [t, d] = event;
      if (t > timeline.durationSec + 0.2 || d < 0) {
        throw new Error(`Arena timeline event is outside the run window for ${contestant.id}`);
      }
      if (index > 0 && t < timeline.events[index - 1][0] - 0.01) {
        throw new Error(`Arena timeline events must be sorted by time for ${contestant.id}`);
      }
    });
    timeline.milestones.forEach((milestone, index) => {
      if (milestone.t > timeline.durationSec + 0.2) {
        throw new Error(`Arena timeline milestone is outside the run window for ${contestant.id}`);
      }
      if (index > 0 && milestone.t < timeline.milestones[index - 1].t - 0.01) {
        throw new Error(`Arena timeline milestones must be sorted by time for ${contestant.id}`);
      }
    });
  }
}
