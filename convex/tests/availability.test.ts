import { describe, expect, it } from "vitest";
import { firstFreeDay } from "../model/availability";

describe("firstFreeDay", () => {
  it("is the day itself when no loan covers it", () => {
    expect(firstFreeDay([{ startDate: "2026-12-22", endDate: "2026-12-24" }], "2026-12-19")).toBe(
      "2026-12-19",
    );
  });

  it("is the day after the loan running now", () => {
    expect(firstFreeDay([{ startDate: "2026-12-18", endDate: "2026-12-21" }], "2026-12-19")).toBe(
      "2026-12-22",
    );
  });

  it("skips loans that follow each other with no free day between", () => {
    const loans = [
      { startDate: "2026-12-22", endDate: "2026-12-23" },
      { startDate: "2026-12-18", endDate: "2026-12-21" },
    ];
    expect(firstFreeDay(loans, "2026-12-19")).toBe("2026-12-24");
  });
});
