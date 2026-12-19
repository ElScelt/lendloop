// Rules for tool listings: clean input, ownership checks, and removal.
import { ConvexError } from "convex/values";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";
import { LIST_LIMIT, TEXT_LIMITS } from "./constants";
import { applyStatusChange } from "./loans";
import type { ToolCategory, ToolInput } from "./validators";

type DbCtx = Pick<QueryCtx, "db">;

/** Trims the text fields and checks their length. Convex already checked category and condition. */
export function cleanToolInput(input: ToolInput): ToolInput {
  const name = input.name.trim();
  const description = input.description.trim();
  if (name === "") throw new ConvexError("Please give the tool a name.");
  if (name.length > TEXT_LIMITS.toolName) {
    throw new ConvexError(`The name can be at most ${TEXT_LIMITS.toolName} characters.`);
  }
  if (description.length > TEXT_LIMITS.toolDescription) {
    throw new ConvexError(`The description can be at most ${TEXT_LIMITS.toolDescription} characters.`);
  }
  return { ...input, name, description };
}

export async function requireTool(ctx: DbCtx, toolId: Id<"tools">): Promise<Doc<"tools">> {
  const tool = await ctx.db.get("tools", toolId);
  if (tool === null) throw new ConvexError("This tool is no longer listed.");
  return tool;
}

/** Owners manage their own listings. Admins may only remove, never edit, someone else's. */
export function assertCanManageTool(tool: Doc<"tools">, user: Doc<"users">, action: "edit" | "remove") {
  const isOwner = tool.ownerId === user._id;
  const isAdminRemoval = action === "remove" && user.role === "admin";
  if (!isOwner && !isAdminRemoval) throw new ConvexError("You can only change your own listings.");
}

/** Removes the listing and declines its open requests, so no borrower is left waiting. */
export async function removeTool(ctx: MutationCtx, tool: Doc<"tools">) {
  const openRequests = await ctx.db
    .query("loans")
    .withIndex("by_tool_status", (q) => q.eq("toolId", tool._id).eq("status", "requested"))
    .take(LIST_LIMIT);
  for (const loan of openRequests) {
    await applyStatusChange(ctx, loan, "declined");
  }
  await ctx.db.delete("tools", tool._id);
}

/** Newest tools first, optionally only one category. */
export function recentTools(ctx: DbCtx, category?: ToolCategory) {
  const tools = category
    ? ctx.db.query("tools").withIndex("by_category", (q) => q.eq("category", category))
    : ctx.db.query("tools");
  return tools.order("desc").take(LIST_LIMIT);
}

export function toolsOwnedBy(ctx: DbCtx, ownerId: Id<"users">) {
  return ctx.db
    .query("tools")
    .withIndex("by_owner", (q) => q.eq("ownerId", ownerId))
    .order("desc")
    .take(LIST_LIMIT);
}
