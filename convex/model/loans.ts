// Creating borrow requests and moving them through their statuses, one checked step at a time.
import { ConvexError } from "convex/values";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { findOverlappingLoan } from "./availability";
import { LIST_LIMIT } from "./constants";
import { dayFromTimestamp, type DayRange } from "./dates";
import { canChangeStatus, checkLoanDates } from "./loanRules";
import { queueLoanNotification } from "./notifications";
import { requireTool } from "./tools";
import type { LoanStatus } from "./validators";

type LoanChange = Exclude<LoanStatus, "requested">;
type RequestInput = DayRange & { toolId: Id<"tools"> };

/** Who may make each change: the lender answers and confirms the return, the borrower cancels. */
const PARTY_FOR_CHANGE: Record<LoanChange, "lender" | "borrower"> = {
  approved: "lender",
  declined: "lender",
  returned: "lender",
  cancelled: "borrower",
};

const WHY_NOT_ALLOWED: Record<LoanStatus, string> = {
  requested: "This request is still waiting for the lender's answer.",
  approved: "This request was already approved.",
  declined: "This request was already declined.",
  cancelled: "This request was cancelled by the borrower.",
  returned: "This tool was already returned.",
};

export async function createLoanRequest(
  ctx: MutationCtx,
  borrower: Doc<"users">,
  input: RequestInput,
  today: string,
) {
  const tool = await requireTool(ctx, input.toolId);
  if (tool.ownerId === borrower._id) throw new ConvexError("You can't borrow your own tool.");
  const datesProblem = checkLoanDates(input, today);
  if (datesProblem) throw new ConvexError(datesProblem);
  if (await findOverlappingLoan(ctx, tool._id, input)) {
    throw new ConvexError("The tool is already lent out on some of those days. Try other dates.");
  }

  const sameRequest = await findOpenRequest(ctx, borrower._id, input);
  if (sameRequest) return sameRequest._id; // a double click or retry creates nothing new

  const loanId = await ctx.db.insert("loans", {
    ...input,
    toolName: tool.name,
    toolCategory: tool.category,
    lenderId: tool.ownerId,
    borrowerId: borrower._id,
    status: "requested",
  });
  await queueLoanNotification(ctx, loanId, "requested");
  return loanId;
}

/** A change made by one of the two neighbors: checks that they are the right party first. */
export async function changeLoanStatus(
  ctx: MutationCtx,
  user: Doc<"users">,
  loanId: Id<"loans">,
  to: LoanChange,
) {
  const loan = await ctx.db.get("loans", loanId);
  if (loan === null) throw new ConvexError("This request no longer exists.");
  const party = PARTY_FOR_CHANGE[to];
  const partyId = party === "lender" ? loan.lenderId : loan.borrowerId;
  if (partyId !== user._id) throw new ConvexError(`Only the ${party} can do this.`);
  await applyStatusChange(ctx, loan, to);
}

/** Applies a status change if the rules allow it. Repeating the same change does nothing. */
export async function applyStatusChange(ctx: MutationCtx, loan: Doc<"loans">, to: LoanChange) {
  if (loan.status === to) return;
  if (!canChangeStatus(loan.status, to)) throw new ConvexError(WHY_NOT_ALLOWED[loan.status]);
  if (to === "approved") {
    await requireTool(ctx, loan.toolId);
    if (loan.endDate < dayFromTimestamp(Date.now())) {
      throw new ConvexError("This borrowing period has ended. Ask for a new request.");
    }
    if (await findOverlappingLoan(ctx, loan.toolId, loan)) {
      throw new ConvexError("These dates overlap a loan you already approved for this tool.");
    }
  }
  await ctx.db.patch("loans", loan._id, { status: to });
  await queueLoanNotification(ctx, loan._id, to);
}

async function findOpenRequest(ctx: MutationCtx, borrowerId: Id<"users">, input: RequestInput) {
  const open = await ctx.db
    .query("loans")
    .withIndex("by_tool_status", (q) => q.eq("toolId", input.toolId).eq("status", "requested"))
    .take(LIST_LIMIT);
  return open.find(
    (loan) =>
      loan.borrowerId === borrowerId && loan.startDate === input.startDate && loan.endDate === input.endDate,
  );
}
