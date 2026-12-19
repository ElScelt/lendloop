// The whole LendLoop data model: tables, fields and the indexes every query reads through.
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { loanStatus, notificationStatus, toolCategory, toolCondition, userRole } from "./model/validators";

export default defineSchema({
  // One row per signed-in person. Only a first name is stored: no email, no phone.
  users: defineTable({
    tokenIdentifier: v.string(),
    name: v.string(),
    role: userRole,
    isTrustedLender: v.boolean(),
  }).index("by_token", ["tokenIdentifier"]),

  tools: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    category: toolCategory,
    condition: toolCondition,
    description: v.string(),
  })
    .index("by_owner", ["ownerId"])
    .index("by_category", ["category"]),

  // A borrow request and, once approved, the loan itself. toolName, toolCategory and lenderId are
  // copied from the tool, so a loan stays readable and returnable even if the listing is removed.
  loans: defineTable({
    toolId: v.id("tools"),
    toolName: v.string(),
    toolCategory: toolCategory,
    lenderId: v.id("users"),
    borrowerId: v.id("users"),
    startDate: v.string(), // YYYY-MM-DD
    endDate: v.string(), // YYYY-MM-DD, the day the tool is due back
    status: loanStatus,
  })
    .index("by_tool_status", ["toolId", "status"])
    .index("by_lender", ["lenderId"])
    .index("by_borrower", ["borrowerId"])
    .index("by_status_end", ["status", "endDate"]),

  // Overdue reminders that n8n reported as sent. reminderKey = "<loanId>:<YYYY-MM-DD>" makes
  // the write-back idempotent: a retried call finds the key and writes nothing.
  reminders: defineTable({
    loanId: v.id("loans"),
    reminderKey: v.string(),
    sentAt: v.number(),
  })
    .index("by_key", ["reminderKey"])
    .index("by_loan", ["loanId"]),

  // Every event Convex sends to n8n, with its delivery state, so a failure is never silent.
  notifications: defineTable({
    eventId: v.string(), // "<loanId>:<status>", the same on every retry
    loanId: v.id("loans"),
    // Older rows predate snapshots. Never reconstruct their messages from a later loan state.
    event: v.optional(
      v.object({
        eventId: v.string(),
        type: v.string(),
        loan: v.object({
          id: v.id("loans"),
          toolName: v.string(),
          startDate: v.string(),
          endDate: v.string(),
          status: loanStatus,
        }),
        recipient: v.object({
          role: v.union(v.literal("lender"), v.literal("borrower")),
          firstName: v.string(),
        }),
        otherPerson: v.object({ firstName: v.string() }),
      }),
    ),
    status: notificationStatus,
    attempts: v.number(),
    lastError: v.optional(v.string()),
    updatedAt: v.number(),
  })
    .index("by_event", ["eventId"])
    .index("by_loan", ["loanId"]),
});
