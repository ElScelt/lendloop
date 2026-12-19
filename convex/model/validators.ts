// Convex validators for the fixed lists, the single source for runtime checks, types and UI options.
import { v, type Infer } from "convex/values";

// To add a category or condition, add one line here; forms and filters pick it up.
export const toolCategory = v.union(
  v.literal("Power tools"),
  v.literal("Hand tools"),
  v.literal("Garden"),
  v.literal("Ladders"),
  v.literal("Cleaning"),
  v.literal("Painting"),
  v.literal("Outdoor & camping"),
  v.literal("Other"),
);

export const toolCondition = v.union(
  v.literal("Like new"),
  v.literal("Good"),
  v.literal("Fair"),
  v.literal("Well used"),
);

export const loanStatus = v.union(
  v.literal("requested"),
  v.literal("approved"),
  v.literal("declined"),
  v.literal("cancelled"),
  v.literal("returned"),
);

export const userRole = v.union(v.literal("user"), v.literal("admin"));

export const notificationStatus = v.union(
  v.literal("pending"),
  v.literal("sent"),
  v.literal("failed"),
);

export const toolInput = v.object({
  name: v.string(),
  category: toolCategory,
  condition: toolCondition,
  description: v.string(),
});

export const TOOL_CATEGORIES = toolCategory.members.map((member) => member.value);
export const TOOL_CONDITIONS = toolCondition.members.map((member) => member.value);

export type ToolCategory = Infer<typeof toolCategory>;
export type ToolCondition = Infer<typeof toolCondition>;
export type LoanStatus = Infer<typeof loanStatus>;
export type UserRole = Infer<typeof userRole>;
export type NotificationStatus = Infer<typeof notificationStatus>;
export type ToolInput = Infer<typeof toolInput>;
