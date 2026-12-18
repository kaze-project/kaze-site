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
 * Formats an ISO date ("2026-12-17") into publication typography ("Dec 17, 2026").
 */
export function formatDate(raw: string): string {
  const m = raw.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return raw.trim();
  const [, year, mm, dd] = m;
  const month = MONTHS[Number(mm) - 1];
  return month ? `${month} ${Number(dd)}, ${year}` : raw.trim();
}
