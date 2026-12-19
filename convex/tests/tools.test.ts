// Tool permissions and the data returned to each audience.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../_generated/api";
import { DRILL, listTool, NOW, requestLoan, setupBackend, signUp, signUpAdmin, TODAY } from "./setup.helpers";

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
});

describe("tools.create", () => {
  it("lists a tool for the signed-in neighbor", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");

    const toolId = await listTool(mari, { name: "  Hedge trimmer  " });

    const tool = await t.run((ctx) => ctx.db.get("tools", toolId));
    expect(tool).toMatchObject({ ownerId: mari.userId, name: "Hedge trimmer" });
  });

  it("rejects a caller who is not signed in", async () => {
    const t = setupBackend();

    await expect(t.mutation(api.tools.create, DRILL)).rejects.toThrow(/sign in/i);
  });

  it("rejects an empty name", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");

    await expect(listTool(mari, { name: "   " })).rejects.toThrow(/name/i);
  });

  it("rejects a description over the length limit", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");

    await expect(listTool(mari, { description: "x".repeat(281) })).rejects.toThrow(/280/);
  });
});

describe("tools.update", () => {
  it("lets the owner edit their tool", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");
    const toolId = await listTool(mari);

    await mari.as.mutation(api.tools.update, { toolId, ...DRILL, condition: "Fair" });

    const tool = await t.run((ctx) => ctx.db.get("tools", toolId));
    expect(tool?.condition).toBe("Fair");
  });

  it("rejects an edit from someone who is not the owner", async () => {
    const t = setupBackend();
    const toolId = await listTool(await signUp(t, "Mari"));
    const jaan = await signUp(t, "Jaan");

    await expect(jaan.as.mutation(api.tools.update, { toolId, ...DRILL })).rejects.toThrow(/your own/i);
  });

  it("does not let an admin edit someone else's tool", async () => {
    const t = setupBackend();
    const toolId = await listTool(await signUp(t, "Mari"));
    const admin = await signUpAdmin(t);

    await expect(admin.as.mutation(api.tools.update, { toolId, ...DRILL })).rejects.toThrow(/your own/i);
  });
});

describe("tools.remove", () => {
  it("lets the owner remove their tool", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");
    const toolId = await listTool(mari);

    await mari.as.mutation(api.tools.remove, { toolId });

    expect(await t.run((ctx) => ctx.db.get("tools", toolId))).toBeNull();
  });

  it("rejects removal by another neighbor", async () => {
    const t = setupBackend();
    const toolId = await listTool(await signUp(t, "Mari"));
    const jaan = await signUp(t, "Jaan");

    await expect(jaan.as.mutation(api.tools.remove, { toolId })).rejects.toThrow(/your own/i);
  });

  it("lets an admin remove any listing", async () => {
    const t = setupBackend();
    const toolId = await listTool(await signUp(t, "Mari"));
    const admin = await signUpAdmin(t);

    await admin.as.mutation(api.tools.remove, { toolId });

    expect(await t.run((ctx) => ctx.db.get("tools", toolId))).toBeNull();
  });

  it("declines the open requests for a removed tool", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");
    const toolId = await listTool(mari);
    const loanId = await requestLoan(await signUp(t, "Jaan"), toolId);

    await mari.as.mutation(api.tools.remove, { toolId });

    const loan = await t.run((ctx) => ctx.db.get("loans", loanId));
    expect(loan?.status).toBe("declined");
  });
});

describe("tools.listPublic", () => {
  it("shows only the name and category, with no owner details", async () => {
    const t = setupBackend();
    await listTool(await signUp(t, "Mari"));

    const tools = await t.query(api.tools.listPublic, { today: TODAY });

    expect(tools).toEqual([{ name: "Cordless drill", category: "Power tools" }]);
  });

  it("leaves out a tool that is lent out today", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");
    const toolId = await listTool(mari);
    const loanId = await requestLoan(await signUp(t, "Jaan"), toolId);
    await mari.as.mutation(api.loans.approve, { loanId });

    expect(await t.query(api.tools.listPublic, { today: TODAY })).toEqual([]);
  });
});

describe("tools.list", () => {
  it("rejects a caller who is not signed in", async () => {
    const t = setupBackend();

    await expect(t.query(api.tools.list, { today: TODAY })).rejects.toThrow(/sign in/i);
  });

  it("filters by category", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");
    await listTool(mari);
    await listTool(mari, { name: "Rake", category: "Garden" });

    const tools = await mari.as.query(api.tools.list, { today: TODAY, category: "Garden" });

    expect(tools.map((tool) => tool.name)).toEqual(["Rake"]);
  });

  it("shows a lent-out tool as unavailable until its return date", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");
    const toolId = await listTool(mari);
    const jaan = await signUp(t, "Jaan");
    await mari.as.mutation(api.loans.approve, { loanId: await requestLoan(jaan, toolId) });

    const [tool] = await jaan.as.query(api.tools.list, { today: TODAY });

    expect(tool).toMatchObject({
      ownerName: "Mari",
      isMine: false,
      availability: { isAvailable: false, lentUntil: "2026-12-21", freeFrom: "2026-12-22" },
    });
  });
});

describe("tools.listMine", () => {
  it("shows only the caller's tools with their open request count", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");
    const toolId = await listTool(mari);
    await listTool(await signUp(t, "Jaan"), { name: "Ladder", category: "Ladders" });
    await requestLoan(await signUp(t, "Kati"), toolId);

    const mine = await mari.as.query(api.tools.listMine, { today: TODAY });

    expect(mine).toEqual([expect.objectContaining({ name: "Cordless drill", openRequestCount: 1 })]);
  });
});
