// Day helpers. Loan dates are plain "YYYY-MM-DD" strings, so they compare and sort as text.

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type DayRange = { startDate: string; endDate: string };

export function isValidDay(day: string): boolean {
  if (!DAY_PATTERN.test(day)) return false;
  return dayFromTimestamp(Date.parse(`${day}T00:00:00Z`)) === day;
}

/** The UTC calendar day of a timestamp. The server uses UTC as "today". */
export function dayFromTimestamp(timestamp: number): string {
  if (Number.isNaN(timestamp)) return "";
  return new Date(timestamp).toISOString().slice(0, 10);
}

export function addDays(day: string, days: number): string {
  return dayFromTimestamp(Date.parse(`${day}T00:00:00Z`) + days * MS_PER_DAY);
}

export function daysBetween(fromDay: string, toDay: string): number {
  return Math.round((Date.parse(`${toDay}T00:00:00Z`) - Date.parse(`${fromDay}T00:00:00Z`)) / MS_PER_DAY);
}

/** True when two inclusive day ranges share at least one day. */
export function rangesOverlap(first: DayRange, second: DayRange): boolean {
  return first.startDate <= second.endDate && second.startDate <= first.endDate;
}
