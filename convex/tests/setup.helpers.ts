// Small helpers so every test can set up signed-in neighbors and tools in one line.
// The file name has two dots, so Convex never deploys it (it only runs in tests).
import { convexTest } from "convex-test";
import { api, internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import schema from "../schema";
import type { ToolInput } from "../model/validators";

export type TestBackend = ReturnType<typeof setupBackend>;

/** A fixed "now" for every test: 19 Dec 2026, 10:00 UTC. */
export const NOW = Date.UTC(2026, 11, 19, 10, 0);
export const TODAY = "2026-12-19";

export function setupBackend() {
  return convexTest(schema);
}

export async function signUp(t: TestBackend, givenName: string) {
  const neighbor = t.withIdentity({ subject: `user_${givenName}`, givenName, name: `${givenName} Tamm` });
  const userId = await neighbor.mutation(api.users.store, {});
  return { as: neighbor, userId };
}

export async function signUpAdmin(t: TestBackend, givenName = "Ada") {
  const admin = await signUp(t, givenName);
  await t.mutation(internal.users.setRole, { userId: admin.userId, role: "admin" });
  return admin;
}

export const DRILL: ToolInput = {
  name: "Cordless drill",
  category: "Power tools",
  condition: "Good",
  description: "18V with two batteries.",
};

export function listTool(owner: Awaited<ReturnType<typeof signUp>>, tool: Partial<ToolInput> = {}) {
  return owner.as.mutation(api.tools.create, { ...DRILL, ...tool });
}

export function requestLoan(
  borrower: Awaited<ReturnType<typeof signUp>>,
  toolId: Id<"tools">,
  dates = { startDate: TODAY, endDate: "2026-12-21" },
) {
  return borrower.as.mutation(api.loans.request, { toolId, ...dates });
}
