// Internal functions behind the n8n HTTP endpoints. Only convex/http.ts calls them.
import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import { listLoansToRemind, recordReminder } from "./model/reminders";

export const listOverdue = internalQuery({
  args: { today: v.string() },
  handler: (ctx, { today }) => listLoansToRemind(ctx, today),
});

export const record = internalMutation({
  args: { loanId: v.string(), reminderKey: v.string(), sentAt: v.number() },
  handler: (ctx, input) => recordReminder(ctx, input),
});
