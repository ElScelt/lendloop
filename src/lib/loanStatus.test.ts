import { describe, expect, it } from "vitest";
import { actionsFor, displayStatus } from "./loanStatus";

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
