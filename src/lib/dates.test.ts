import { describe, expect, it } from "vitest";
import { formatDay, localToday, timeAgo } from "./dates";

const DAY = 24 * 60 * 60 * 1000;

describe("localToday", () => {
  it("formats the local date as YYYY-MM-DD", () => {
    expect(localToday(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
  });
});

describe("formatDay", () => {
  it("shows a stored day in a short, readable form", () => {
    expect(formatDay("2026-12-19", "en-GB")).toBe("19 Dec");
  });
});

describe("timeAgo", () => {
  const now = Date.UTC(2026, 11, 19, 12);

  it("says today for something from a few hours ago", () => {
    expect(timeAgo(now - 3 * 60 * 60 * 1000, now, "en")).toBe("today");
  });

  it("says yesterday for one day ago", () => {
    expect(timeAgo(now - DAY, now, "en")).toBe("yesterday");
  });

  it("counts whole days after that", () => {
    expect(timeAgo(now - 2 * DAY, now, "en")).toBe("2 days ago");
  });
});
