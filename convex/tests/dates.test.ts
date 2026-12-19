import { describe, expect, it } from "vitest";
import { addDays, dayFromTimestamp, daysBetween, isValidDay, rangesOverlap } from "../model/dates";

describe("isValidDay", () => {
  it("accepts a real calendar day", () => {
    expect(isValidDay("2026-02-28")).toBe(true);
  });

  it("rejects a day that does not exist", () => {
    expect(isValidDay("2026-02-30")).toBe(false);
  });

  it("rejects text in another format", () => {
    expect(isValidDay("28.02.2026")).toBe(false);
  });
});

describe("dayFromTimestamp", () => {
  it("turns a timestamp into its UTC day", () => {
    expect(dayFromTimestamp(Date.UTC(2026, 11, 19, 23, 59))).toBe("2026-12-19");
  });
});

describe("addDays and daysBetween", () => {
  it("moves across a month end", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });

  it("counts the days from one day to another", () => {
    expect(daysBetween("2026-12-19", "2026-12-24")).toBe(5);
  });
});

describe("rangesOverlap", () => {
  const booked = { startDate: "2026-12-10", endDate: "2026-12-15" };

  it("finds an overlap when one range starts inside the other", () => {
    expect(rangesOverlap(booked, { startDate: "2026-12-15", endDate: "2026-12-20" })).toBe(true);
  });

  it("finds no overlap for back-to-back ranges", () => {
    expect(rangesOverlap(booked, { startDate: "2026-12-16", endDate: "2026-12-20" })).toBe(false);
  });
});
