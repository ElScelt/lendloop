// Creating the users row from the sign-in token. Only a first name is kept (data minimization).
import { ConvexError } from "convex/values";
import type { UserIdentity } from "convex/server";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { DEFAULT_USER_NAME, TEXT_LIMITS } from "./constants";

export async function storeCurrentUser(ctx: MutationCtx): Promise<Id<"users">> {
  const identity = await ctx.auth.getUserIdentity();
  if (identity === null) throw new ConvexError("Please sign in to continue.");

  const existing = await ctx.db
    .query("users")
    .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
    .unique();
  const name = firstNameOf(identity);
  if (existing === null) return insertNewUser(ctx, identity.tokenIdentifier, name);

  if (existing.name !== name) await ctx.db.patch("users", existing._id, { name });
  return existing._id;
}

/** What the app shows about the signed-in person. */
export function toCurrentUserView(user: Doc<"users">) {
  return { id: user._id, name: user.name, role: user.role, isTrustedLender: user.isTrustedLender };
}

function insertNewUser(ctx: MutationCtx, tokenIdentifier: string, name: string) {
  // New users are never admins. Roles change only through the internal setRole mutation.
  return ctx.db.insert("users", { tokenIdentifier, name, role: "user", isTrustedLender: false });
}

function firstNameOf(identity: UserIdentity): string {
  const candidate = identity.givenName ?? identity.name?.split(" ")[0] ?? "";
  const trimmed = candidate.trim().slice(0, TEXT_LIMITS.userName);
  return trimmed || DEFAULT_USER_NAME;
}
