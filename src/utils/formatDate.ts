const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/**
 * Formats an ISO date ("2026-12-17") or cross-day run span ("2026-12-09 → 10")
 * into publication-grade typography ("Dec 17, 2026" / "Dec 9–10, 2026").
 */
export function formatDate(raw: string): string {
  const trimmed = raw.trim();

  // Same-month span: "YYYY-MM-DD → DD" or "YYYY-MM-DD–DD"
  const spanMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})\s*(?:→|->|–|-)\s*(\d{1,2})$/);
  if (spanMatch) {
    const [, year, mm, dd1, dd2] = spanMatch;
    const month = MONTHS[Number(mm) - 1];
    if (month) {
      return `${month} ${Number(dd1)}–${Number(dd2)}, ${year}`;
    }
  }

  // Single ISO date: "YYYY-MM-DD"
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, year, mm, dd] = isoMatch;
    const month = MONTHS[Number(mm) - 1];
    if (month) {
      return `${month} ${Number(dd)}, ${year}`;
    }
  }

  return trimmed;
}

/**
 * Extracts the leading ISO date ("YYYY-MM-DD") for semantic <time datetime>.
 */
export function isoDateStart(raw: string): string | undefined {
  const m = raw.trim().match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : undefined;
}
