// Internal functions behind the n8n HTTP endpoints. Only convex/http.ts calls them.
import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import { listLoansToRemind, recordReminder } from "./model/reminders";

export const listOverdue = internalQuery({
  args: { today: v.string(), cursor: v.union(v.null(), v.string()) },
  handler: (ctx, { today, cursor }) => listLoansToRemind(ctx, today, cursor),
});

export const record = internalMutation({
  args: { loanId: v.string(), reminderKey: v.string(), sentAt: v.number() },
  handler: (ctx, input) => recordReminder(ctx, input),
});
