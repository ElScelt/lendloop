// Admin-only API. Every function starts with requireAdmin, so the role is checked on the server.
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./model/auth";
import { LIST_LIMIT } from "./model/constants";
import { toLoanView } from "./model/loanViews";
import { toolsOwnedBy } from "./model/tools";

export const listAllLoans = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const loans = await ctx.db.query("loans").order("desc").take(LIST_LIMIT);
    return Promise.all(loans.map((loan) => toLoanView(ctx, loan)));
  },
});

/** Everyone who has listed at least one tool, so the admin can mark them as trusted. */
export const listLenders = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const users = await ctx.db.query("users").take(LIST_LIMIT);
    const lenders = [];
    for (const user of users) {
      const tools = await toolsOwnedBy(ctx, user._id);
      if (tools.length === 0) continue;
      lenders.push({
        id: user._id,
        name: user.name,
        toolCount: tools.length,
        isTrustedLender: user.isTrustedLender,
      });
    }
    return lenders;
  },
});

export const setTrustedLender = mutation({
  args: { userId: v.id("users"), isTrusted: v.boolean() },
  handler: async (ctx, { userId, isTrusted }) => {
    await requireAdmin(ctx);
    await ctx.db.patch("users", userId, { isTrustedLender: isTrusted });
  },
});
