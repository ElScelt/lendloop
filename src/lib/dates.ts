// Date helpers for the screens. Stored loan days are "YYYY-MM-DD"; people see them in their locale.

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Today's date on this device, in the stored format. Queries get it as an argument. */
export function localToday(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** "19 Dec" (or the order the reader's locale uses). */
export function formatDay(day: string, locale?: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" }).format(date);
}

export function formatDayRange(startDate: string, endDate: string, locale?: string): string {
  return `${formatDay(startDate, locale)} – ${formatDay(endDate, locale)}`;
}

/** "today", "yesterday", "3 days ago": used for "Reminder sent 2 days ago". */
export function timeAgo(timestamp: number, now: number, locale?: string): string {
  const daysAgo = Math.floor((now - timestamp) / MS_PER_DAY);
  return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(-daysAgo, "day");
}
