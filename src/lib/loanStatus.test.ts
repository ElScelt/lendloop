import { describe, expect, it } from "vitest";
import { actionsFor, displayStatus, sortByUrgency } from "./loanStatus";

describe("actionsFor", () => {
  it("lets the lender answer a new request", () => {
    expect(actionsFor("requested", "lender")).toEqual(["approve", "decline"]);
  });

  it("lets the borrower cancel a request that is still waiting", () => {
    expect(actionsFor("requested", "borrower")).toEqual(["cancel"]);
  });

  it("lets the lender mark an approved loan as returned", () => {
    expect(actionsFor("approved", "lender")).toEqual(["markReturned"]);
  });

  it("offers nothing once a request is finished", () => {
    expect(actionsFor("returned", "lender")).toEqual([]);
    expect(actionsFor("declined", "borrower")).toEqual([]);
  });
});

describe("displayStatus", () => {
  it("shows an approved loan past its return date as overdue", () => {
    expect(displayStatus({ status: "approved", endDate: "2026-12-18" }, "2026-12-19")).toBe("overdue");
  });

  it("keeps the stored status otherwise", () => {
    expect(displayStatus({ status: "approved", endDate: "2026-12-19" }, "2026-12-19")).toBe("approved");
  });
});

describe("sortByUrgency", () => {
  const today = "2026-12-19";

  it("puts waiting requests first, then overdue and current loans, then finished ones", () => {
    const loans = [
      { id: "returned", status: "returned" as const, endDate: "2026-12-10" },
      { id: "current", status: "approved" as const, endDate: "2026-12-25" },
      { id: "waiting", status: "requested" as const, endDate: "2026-12-22" },
      { id: "overdue", status: "approved" as const, endDate: "2026-12-17" },
    ];

    const sorted = sortByUrgency(loans, today);

    expect(sorted.map((loan) => loan.id)).toEqual(["waiting", "overdue", "current", "returned"]);
  });
});
