// Public and internal functions for the signed-in person.
import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { getCurrentUser } from "./model/auth";
import { storeCurrentUser, toCurrentUserView } from "./model/users";
import { userRole } from "./model/validators";

/** Called by the app right after sign-in: creates or updates the caller's users row. */
export const store = mutation({
  args: {},
  handler: (ctx) => storeCurrentUser(ctx),
});

export const current = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    return user === null ? null : toCurrentUserView(user);
  },
});

/** Server-only: run `npx convex run users:setRole '{"userId":"...","role":"admin"}'`. */
export const setRole = internalMutation({
  args: { userId: v.id("users"), role: userRole },
  handler: async (ctx, { userId, role }) => {
    await ctx.db.patch("users", userId, { role });
  },
});
