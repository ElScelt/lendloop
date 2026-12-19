// Public API for borrowing: request, answer, cancel, return, and the two personal lists.
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireUser } from "./model/auth";
import { LIST_LIMIT } from "./model/constants";
import { dayFromTimestamp } from "./model/dates";
import { toLoanView } from "./model/loanViews";
import { changeLoanStatus, createLoanRequest } from "./model/loans";

export const request = mutation({
  args: { toolId: v.id("tools"), startDate: v.string(), endDate: v.string() },
  handler: async (ctx, input) => {
    const borrower = await requireUser(ctx);
    return createLoanRequest(ctx, borrower, input, dayFromTimestamp(Date.now()));
  },
});

const loanAction = { args: { loanId: v.id("loans") } };

export const approve = mutation({
  ...loanAction,
  handler: async (ctx, { loanId }) => changeLoanStatus(ctx, await requireUser(ctx), loanId, "approved"),
});

export const decline = mutation({
  ...loanAction,
  handler: async (ctx, { loanId }) => changeLoanStatus(ctx, await requireUser(ctx), loanId, "declined"),
});

export const cancel = mutation({
  ...loanAction,
  handler: async (ctx, { loanId }) => changeLoanStatus(ctx, await requireUser(ctx), loanId, "cancelled"),
});

export const markReturned = mutation({
  ...loanAction,
  handler: async (ctx, { loanId }) => changeLoanStatus(ctx, await requireUser(ctx), loanId, "returned"),
});

/** "My requests": what the caller asked to borrow. */
export const listMyRequests = query({
  args: {},
  handler: async (ctx) => {
    const borrower = await requireUser(ctx);
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_borrower", (q) => q.eq("borrowerId", borrower._id))
      .order("desc")
      .take(LIST_LIMIT);
    return Promise.all(loans.map((loan) => toLoanView(ctx, loan)));
  },
});

/** "Incoming requests": what others asked to borrow from the caller. */
export const listIncoming = query({
  args: {},
  handler: async (ctx) => {
    const lender = await requireUser(ctx);
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_lender", (q) => q.eq("lenderId", lender._id))
      .order("desc")
      .take(LIST_LIMIT);
    return Promise.all(loans.map((loan) => toLoanView(ctx, loan)));
  },
});
