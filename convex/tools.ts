// Public API for tool listings. Each function checks the caller, then calls the model.
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireUser } from "./model/auth";
import { availabilityToday } from "./model/availability";
import {
  assertCanManageTool,
  cleanToolInput,
  recentTools,
  removeTool,
  requireTool,
  toolsOwnedBy,
} from "./model/tools";
import { toBoardTool, toMyTool, toPublicTool } from "./model/toolViews";
import { toolCategory, toolInput } from "./model/validators";

// `today` comes from the browser (YYYY-MM-DD): queries must not read the clock, or caching breaks.

/** Landing page, no sign-in: tools free today, name and category only. */
export const listPublic = query({
  args: { today: v.string() },
  handler: async (ctx, { today }) => {
    const tools = await recentTools(ctx);
    const available = [];
    for (const tool of tools) {
      const { isAvailable } = await availabilityToday(ctx, tool._id, today);
      if (isAvailable) available.push(toPublicTool(tool));
    }
    return available;
  },
});

export const list = query({
  args: { today: v.string(), category: v.optional(toolCategory) },
  handler: async (ctx, { today, category }) => {
    const viewer = await requireUser(ctx);
    const tools = await recentTools(ctx, category);
    return Promise.all(tools.map((tool) => toBoardTool(ctx, tool, viewer, today)));
  },
});

export const listMine = query({
  args: { today: v.string() },
  handler: async (ctx, { today }) => {
    const owner = await requireUser(ctx);
    const tools = await toolsOwnedBy(ctx, owner._id);
    return Promise.all(tools.map((tool) => toMyTool(ctx, tool, today)));
  },
});

export const create = mutation({
  args: toolInput,
  handler: async (ctx, input) => {
    const owner = await requireUser(ctx);
    return ctx.db.insert("tools", { ownerId: owner._id, ...cleanToolInput(input) });
  },
});

export const update = mutation({
  args: { toolId: v.id("tools"), ...toolInput.fields },
  handler: async (ctx, { toolId, ...input }) => {
    const user = await requireUser(ctx);
    const tool = await requireTool(ctx, toolId);
    assertCanManageTool(tool, user, "edit");
    await ctx.db.patch("tools", toolId, cleanToolInput(input));
  },
});

/** Owners remove their own listings; admins can remove any listing. */
export const remove = mutation({
  args: { toolId: v.id("tools") },
  handler: async (ctx, { toolId }) => {
    const user = await requireUser(ctx);
    const tool = await ctx.db.get("tools", toolId);
    if (tool === null) return; // already removed: a second click does nothing
    assertCanManageTool(tool, user, "remove");
    await removeTool(ctx, tool);
  },
});
