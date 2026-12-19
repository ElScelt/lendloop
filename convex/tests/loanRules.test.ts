import { describe, expect, it } from "vitest";
import { canChangeStatus, checkLoanDates, isOverdue } from "../model/loanRules";

describe("canChangeStatus", () => {
  it("lets a request be approved, declined or cancelled", () => {
    expect(canChangeStatus("requested", "approved")).toBe(true);
    expect(canChangeStatus("requested", "declined")).toBe(true);
    expect(canChangeStatus("requested", "cancelled")).toBe(true);
  });

  it("lets only an approved loan be returned", () => {
    expect(canChangeStatus("approved", "returned")).toBe(true);
    expect(canChangeStatus("requested", "returned")).toBe(false);
  });

  it("never reopens a finished request", () => {
    expect(canChangeStatus("declined", "approved")).toBe(false);
    expect(canChangeStatus("returned", "approved")).toBe(false);
  });
});

describe("checkLoanDates", () => {
  const today = "2026-12-19";

  it("accepts a short loan that starts today", () => {
    expect(checkLoanDates({ startDate: today, endDate: "2026-12-21" }, today)).toBeNull();
  });

  it("rejects a start date in the past", () => {
    expect(checkLoanDates({ startDate: "2026-12-18", endDate: "2026-12-21" }, today)).toMatch(/past/);
  });

  it("rejects a return date before the start date", () => {
    expect(checkLoanDates({ startDate: "2026-12-21", endDate: "2026-12-20" }, today)).toMatch(/after/);
  });

  it("rejects a loan longer than the limit", () => {
    expect(checkLoanDates({ startDate: today, endDate: "2027-02-01" }, today)).toMatch(/30 days/);
  });

  it("rejects a day that is not a real date", () => {
    expect(checkLoanDates({ startDate: "soon", endDate: "2026-12-21" }, today)).toMatch(/date/);
  });
});

describe("isOverdue", () => {
  it("is overdue the day after the return date", () => {
    expect(isOverdue({ status: "approved", endDate: "2026-12-18" }, "2026-12-19")).toBe(true);
  });

  it("is not overdue on the return date itself", () => {
    expect(isOverdue({ status: "approved", endDate: "2026-12-19" }, "2026-12-19")).toBe(false);
  });

  it("is never overdue once returned", () => {
    expect(isOverdue({ status: "returned", endDate: "2026-12-01" }, "2026-12-19")).toBe(false);
  });
});
