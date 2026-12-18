import { z } from "astro/zod";

export const SwimlaneKindSchema = z.enum(["read", "edit", "run", "profile"]);
export type SwimlaneKind = z.infer<typeof SwimlaneKindSchema>;

const CssVarColorSchema = z.string().regex(/^var\(--[a-z0-9-]+\)$/, "Must use a CSS color token");

export const EfficiencyCategorySchema = z.object({
  label: z.string(),
  seconds: z.number().nonnegative(),
  pct: z.number().min(0).max(100),
  color: CssVarColorSchema,
});

export const EfficiencySegmentSchema = z.object({
  label: z.string(),
  category: z.string(),
  color: CssVarColorSchema.optional(),
  seconds: z.number().nonnegative(),
  pct: z.number().min(0).max(100),
  tools: z.number().int().nonnegative(),
  turns: z.number().int().nonnegative(),
  uncachedK: z.number().nonnegative(),
  outputK: z.number().nonnegative(),
  note: z.string(),
  isSubagent: z.boolean().optional(),
});

export const EfficiencySchema = z.object({
  totalSec: z.number().positive(),
  agentSec: z.number().positive().optional(),
  wallBreakdown: z.string().optional(),
  unitYieldLabel: z.string().optional(),
  rejectedCount: z.number().int().nonnegative().optional(),
  nonCachedM: z.number().nonnegative(),
  compactions: z.number().int().nonnegative(),
  telemetry: z.object({
    sessions: z.number().int().positive().optional(),
    turns: z.number().int().nonnegative(),
    rawToolCalls: z.number().int().nonnegative(),
    failedTools: z.number().int().nonnegative().optional(),
    gpuLockWaitSec: z.number().nonnegative().optional(),
    uncachedInputM: z.number().nonnegative(),
    cacheReadM: z.number().nonnegative(),
    outputK: z.number().nonnegative(),
    cacheHitPct: z.number().min(0).max(100),
  }),
  categories: z.array(EfficiencyCategorySchema).min(1),
  segments: z.array(EfficiencySegmentSchema).min(1),
});

export type RunEfficiency = z.infer<typeof EfficiencySchema>;

export const BringupEventSchema = z.object({
  t: z.number().nonnegative(),
  d: z.number().positive(),
  lane: SwimlaneKindSchema,
  cmd: z.string(),
  sub: z.boolean().optional(),
  subRole: z.string().optional(),
});

export const PhaseSpanSchema = z.object({
  startSec: z.number().nonnegative(),
  endSec: z.number().nonnegative(),
  title: z.string(),
});

export const BringupMilestoneSchema = z.object({
  idx: z.number().int().positive(),
  tSec: z.number().nonnegative(),
  timeLabel: z.string(),
  gate: z.string(),
  metric: z.string(),
  detail: z.string(),
});

export const BringupTraceSchema = z.object({
  track: z.literal("bringup"),
  durationSec: z.number().positive(),
  durationLabel: z.string(),
  activeSplitLabel: z.string(),
  workloadSpec: z.string(),
  headlineVerdict: z.string(),
  headlineUnit: z.string(),
  sparkline: z.array(z.number().min(0).max(1)).min(2),
  loggedActions: z.number().int().nonnegative(),
  laneCounts: z.object({
    read: z.number().int().nonnegative(),
    edit: z.number().int().nonnegative(),
    run: z.number().int().nonnegative(),
    profile: z.number().int().nonnegative(),
  }),
  phases: z.array(PhaseSpanSchema),
  milestones: z.array(BringupMilestoneSchema).min(1),
  events: z.array(BringupEventSchema).min(1),
  efficiency: EfficiencySchema,
});

export const OptimizeLaneSchema = z.object({
  id: z.string(),
  label: z.string(),
  color: CssVarColorSchema,
});

export const OptimizePointSchema = z.object({
  t: z.number().nonnegative(),
  durSec: z.number().nonnegative().optional(),
  lane: z.string(),
  origLane: z.string().optional(),
  status: z.enum(["landed", "rejected", "probe"]),
  value: z.number(),
  deltaPct: z.number(),
  stepIdx: z.number().int().positive().optional(),
  commit: z.string().optional(),
  title: z.string(),
  guardNote: z.string().optional(),
});

export const OptimizeTraceSchema = z.object({
  track: z.literal("optimize"),
  durationSec: z.number().positive(),
  durationLabel: z.string(),
  activeSplitLabel: z.string(),
  workloadSpec: z.string(),
  headlineVerdict: z.string(),
  headlineUnit: z.string(),
  metricLabel: z.string(),
  metricUnit: z.enum(["tok/s", "ms", "%"]),
  direction: z.enum(["up", "down"]),
  baselineValue: z.number(),
  finalValue: z.number(),
  baselineLabel: z.string(),
  sparkline: z.array(z.number().min(0).max(1)).min(2),
  lanes: z.array(OptimizeLaneSchema).min(1),
  phases: z.array(PhaseSpanSchema).optional(),
  points: z.array(OptimizePointSchema).min(1),
  efficiency: EfficiencySchema.optional(),
});

export const ArenaCompetitorSchema = z.object({
  id: z.string(),
  label: z.string(),
  agent: z.string(),
  color: CssVarColorSchema,
  finalValue: z.number(),
  nonCachedM: z.number().nonnegative(),
  wallSec: z.number().positive(),
  status: z.string(),
  curve: z.array(z.object({ t: z.number().nonnegative(), value: z.number() })).min(1),
});

export const ArenaTraceSchema = z.object({
  track: z.literal("arena"),
  durationSec: z.number().positive(),
  durationLabel: z.string(),
  activeSplitLabel: z.string(),
  workloadSpec: z.string(),
  headlineVerdict: z.string(),
  headlineUnit: z.string(),
  metricLabel: z.string(),
  metricUnit: z.enum(["tok/s", "ms", "%", "gates"]),
  direction: z.enum(["up", "down"]),
  sparkline: z.array(z.number().min(0).max(1)).min(2),
  competitors: z.array(ArenaCompetitorSchema).min(2),
});

export const RsiTraceSchema = z.discriminatedUnion("track", [
  BringupTraceSchema,
  OptimizeTraceSchema,
  ArenaTraceSchema,
]);

export type BringupTrace = z.infer<typeof BringupTraceSchema>;
export type OptimizeTrace = z.infer<typeof OptimizeTraceSchema>;
export type ArenaTrace = z.infer<typeof ArenaTraceSchema>;
export type RsiTrace = z.infer<typeof RsiTraceSchema>;
export type BringupMilestone = z.infer<typeof BringupMilestoneSchema>;
export type OptimizePoint = z.infer<typeof OptimizePointSchema>;

export interface RsiRunMeta {
  slug: string;
  track: "bringup" | "optimize" | "arena";
  title: string;
  shortLabel: string;
  repo: string;
  repoLabel: string;
  runtime: string;
  targetModel: string;
  hardware: string;
  hardwareShort: string;
  agent: string;
  autonomy?: string;
  date: string;
  headlineMetric: string;
  secondaryMetric: string;
  summary: string;
  stats: { value: string; label: string }[];
  blogPost?: { title: string; href: string };
}

export interface BringupRunPayload {
  meta: RsiRunMeta;
  trace: BringupTrace;
}

export interface OptimizeRunPayload {
  meta: RsiRunMeta;
  trace: OptimizeTrace;
}

const rawTraces = import.meta.glob<{ default: unknown }>("../../content/rsi/*/trace.json", {
  eager: true,
});

const parsedTraces = new Map<string, RsiTrace>();

for (const [path, mod] of Object.entries(rawTraces)) {
  const m = path.match(/content\/rsi\/([^/]+)\/trace\.json$/);
  if (!m) continue;
  const slug = m[1];
  const raw = mod && typeof mod === "object" && "default" in mod ? mod.default : mod;
  parsedTraces.set(slug, RsiTraceSchema.parse(raw));
}

export function normalizeRsiSlug(entryId: string): string {
  return entryId.replace(/\/index(?:\.mdx)?$/, "");
}

export function getRsiTrace(slug: string): RsiTrace {
  const found = parsedTraces.get(slug);
  if (!found) {
    throw new Error(`Missing validated trace.json for RSI run "${slug}"`);
  }
  return found;
}
