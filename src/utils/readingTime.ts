const WORDS_PER_MINUTE = 220;

/**
 * Estimates reading time from raw Markdown/MDX body text.
 * Strips MDX imports/exports, fenced code, JSX/HTML tags, and URLs before counting.
 */
export function estimateReadingTime(body: string | undefined): string {
  if (!body) return "2 min read";
  const cleaned = body
    .replace(/^import\s+.*$/gm, "")
    .replace(/^export\s+.*$/gm, "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[A-Z][^>]*\/?>/g, " ")
    .replace(/<\/?[a-z][^>]*>/gi, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[`*_~#|>[\]()]/g, " ");
  const words = cleaned
    .trim()
    .split(/\s+/)
    .filter(token => /[A-Za-z0-9]/.test(token)).length;
  const minutes = Math.max(2, Math.round(words / WORDS_PER_MINUTE));
  return `${minutes} min read`;
}
