// What each screen may see about a tool. The public view has no owner details at all.
import type { Doc } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { availabilityToday } from "./availability";
import { DEFAULT_USER_NAME, LIST_LIMIT } from "./constants";

type DbCtx = Pick<QueryCtx, "db">;

export function toPublicTool(tool: Doc<"tools">) {
  return { id: tool._id, name: tool.name, category: tool.category };
}

/** A tool on the signed-in board: details, its lender's first name and whether it is free today. */
export async function toBoardTool(ctx: DbCtx, tool: Doc<"tools">, viewer: Doc<"users">, today: string) {
  const owner = await ctx.db.get("users", tool.ownerId);
  return {
    ...toolDetails(tool),
    ownerName: owner?.name ?? DEFAULT_USER_NAME,
    isTrustedLender: owner?.isTrustedLender ?? false,
    isMine: tool.ownerId === viewer._id,
    availability: await availabilityToday(ctx, tool._id, today),
  };
}

/** A tool on "My listings": details, whether it is free today, and how many requests wait for an answer. */
export async function toMyTool(ctx: DbCtx, tool: Doc<"tools">, today: string) {
  const openRequests = await ctx.db
    .query("loans")
    .withIndex("by_tool_status", (q) => q.eq("toolId", tool._id).eq("status", "requested"))
    .take(LIST_LIMIT);
  return {
    ...toolDetails(tool),
    availability: await availabilityToday(ctx, tool._id, today),
    openRequestCount: openRequests.length,
  };
}

function toolDetails(tool: Doc<"tools">) {
  return {
    id: tool._id,
    name: tool.name,
    category: tool.category,
    condition: tool.condition,
    description: tool.description,
  };
}
