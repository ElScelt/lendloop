// Borrowing permissions, transitions and approval boundaries.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../_generated/api";
import {
  listTool,
  NOW,
  requestLoan,
  setupBackend,
  signUp,
  signUpAdmin,
  type TestBackend,
} from "./setup.helpers";

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
});

/** Mari lends a drill, Jaan asks to borrow it. */
async function setupRequest(t: TestBackend) {
  const mari = await signUp(t, "Mari");
  const jaan = await signUp(t, "Jaan");
  const toolId = await listTool(mari);
  const loanId = await requestLoan(jaan, toolId);
  return { mari, jaan, toolId, loanId };
}

function statusOf(t: TestBackend, loanId: Awaited<ReturnType<typeof setupRequest>>["loanId"]) {
  return t.run(async (ctx) => (await ctx.db.get("loans", loanId))?.status);
}

describe("loans.request", () => {
  it("creates a request with the tool name and both neighbors", async () => {
    const t = setupBackend();

    const { loanId, mari, jaan } = await setupRequest(t);

    const loan = await t.run((ctx) => ctx.db.get("loans", loanId));
    expect(loan).toMatchObject({
      status: "requested",
      toolName: "Cordless drill",
      lenderId: mari.userId,
      borrowerId: jaan.userId,
    });
  });

  it("returns the same request when the same dates are sent twice", async () => {
    const t = setupBackend();
    const { loanId, jaan, toolId } = await setupRequest(t);

    expect(await requestLoan(jaan, toolId)).toBe(loanId);
  });

  it("does not let an owner borrow their own tool", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");
    const toolId = await listTool(mari);

    await expect(requestLoan(mari, toolId)).rejects.toThrow(/your own/i);
  });

  it("rejects dates in the past", async () => {
    const t = setupBackend();
    const { jaan, toolId } = await setupRequest(t);

    await expect(
      requestLoan(jaan, toolId, { startDate: "2026-12-01", endDate: "2026-12-02" }),
    ).rejects.toThrow(/past/);
  });

  it("rejects dates that overlap an approved loan", async () => {
    const t = setupBackend();
    const { mari, loanId, toolId } = await setupRequest(t);
    await mari.as.mutation(api.loans.approve, { loanId });
    const kati = await signUp(t, "Kati");

    await expect(requestLoan(kati, toolId)).rejects.toThrow(/already lent/i);
  });
});

describe("loans.approve and loans.decline", () => {
  it("lets the tool owner approve a request", async () => {
    const t = setupBackend();
    const { mari, loanId } = await setupRequest(t);

    await mari.as.mutation(api.loans.approve, { loanId });

    expect(await statusOf(t, loanId)).toBe("approved");
  });

  it("rejects an approval from someone who is not the owner", async () => {
    const t = setupBackend();
    const { jaan, loanId } = await setupRequest(t);

    await expect(jaan.as.mutation(api.loans.approve, { loanId })).rejects.toThrow(/lender/i);
  });

  it("does nothing harmful when approve is clicked twice", async () => {
    const t = setupBackend();
    const { mari, loanId } = await setupRequest(t);
    await mari.as.mutation(api.loans.approve, { loanId });

    await mari.as.mutation(api.loans.approve, { loanId });

    expect(await statusOf(t, loanId)).toBe("approved");
  });

  it("refuses to approve two loans for overlapping dates", async () => {
    const t = setupBackend();
    const { mari, toolId, loanId } = await setupRequest(t);
    const otherLoanId = await requestLoan(await signUp(t, "Kati"), toolId);
    await mari.as.mutation(api.loans.approve, { loanId });

    await expect(mari.as.mutation(api.loans.approve, { loanId: otherLoanId })).rejects.toThrow(/overlap/i);
  });

  it("lets the owner decline, and a declined request can't be approved later", async () => {
    const t = setupBackend();
    const { mari, loanId } = await setupRequest(t);

    await mari.as.mutation(api.loans.decline, { loanId });

    await expect(mari.as.mutation(api.loans.approve, { loanId })).rejects.toThrow(/declined/i);
  });
});

describe("loans.cancel", () => {
  it("lets the borrower cancel their own request", async () => {
    const t = setupBackend();
    const { jaan, loanId } = await setupRequest(t);

    await jaan.as.mutation(api.loans.cancel, { loanId });

    expect(await statusOf(t, loanId)).toBe("cancelled");
  });

  it("rejects a cancel from the lender", async () => {
    const t = setupBackend();
    const { mari, loanId } = await setupRequest(t);

    await expect(mari.as.mutation(api.loans.cancel, { loanId })).rejects.toThrow(/borrower/i);
  });
});

describe("loans.markReturned", () => {
  it("lets the lender mark an approved loan as returned", async () => {
    const t = setupBackend();
    const { mari, loanId } = await setupRequest(t);
    await mari.as.mutation(api.loans.approve, { loanId });

    await mari.as.mutation(api.loans.markReturned, { loanId });

    expect(await statusOf(t, loanId)).toBe("returned");
  });

  it("rejects marking a request returned before it was approved", async () => {
    const t = setupBackend();
    const { mari, loanId } = await setupRequest(t);

    await expect(mari.as.mutation(api.loans.markReturned, { loanId })).rejects.toThrow(/waiting/i);
  });
});

describe("loan lists", () => {
  it("shows the borrower their requests and the lender their incoming requests", async () => {
    const t = setupBackend();
    const { mari, jaan, loanId } = await setupRequest(t);

    const myRequests = await jaan.as.query(api.loans.listMyRequests, {});
    const incoming = await mari.as.query(api.loans.listIncoming, {});

    expect(myRequests).toEqual([expect.objectContaining({ id: loanId, lenderName: "Mari" })]);
    expect(incoming).toEqual([expect.objectContaining({ id: loanId, borrowerName: "Jaan" })]);
  });

  it("does not show a neighbor requests that are not theirs", async () => {
    const t = setupBackend();
    await setupRequest(t);
    const kati = await signUp(t, "Kati");

    expect(await kati.as.query(api.loans.listIncoming, {})).toEqual([]);
    expect(await kati.as.query(api.loans.listMyRequests, {})).toEqual([]);
  });

  it("shows all loans to an admin only", async () => {
    const t = setupBackend();
    const { jaan } = await setupRequest(t);
    const admin = await signUpAdmin(t);

    expect(await admin.as.query(api.admin.listAllLoans, {})).toHaveLength(1);
    await expect(jaan.as.query(api.admin.listAllLoans, {})).rejects.toThrow(/admin/i);
  });
});

describe("approval eligibility", () => {
  it("rejects approval after the requested end date", async () => {
    const t = setupBackend();
    const { mari, loanId } = await setupRequest(t);

    vi.setSystemTime(Date.UTC(2026, 11, 22));

    await expect(mari.as.mutation(api.loans.approve, { loanId })).rejects.toThrow(/ended/);
    expect(await statusOf(t, loanId)).toBe("requested");
  });

  it("allows approval on the last day", async () => {
    const t = setupBackend();
    const { mari, loanId } = await setupRequest(t);

    vi.setSystemTime(Date.UTC(2026, 11, 21, 23, 59));
    await mari.as.mutation(api.loans.approve, { loanId });

    expect(await statusOf(t, loanId)).toBe("approved");
  });

  it("rejects a pending request left behind after listing removal", async () => {
    const t = setupBackend();
    const { mari, loanId, toolId } = await setupRequest(t);

    await t.run((ctx) => ctx.db.delete("tools", toolId));

    await expect(mari.as.mutation(api.loans.approve, { loanId })).rejects.toThrow(/no longer listed/);
    expect(await statusOf(t, loanId)).toBe("requested");
  });
});
