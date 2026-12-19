import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../_generated/api";
import { listTool, NOW, requestLoan, setupBackend, signUp, signUpAdmin, TODAY } from "./setup.helpers";

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
});

describe("admin.setTrustedLender", () => {
  it("lets an admin mark a lender as trusted", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");
    await listTool(mari);
    const admin = await signUpAdmin(t);

    await admin.as.mutation(api.admin.setTrustedLender, { userId: mari.userId, isTrusted: true });

    const [tool] = await admin.as.query(api.tools.list, { today: TODAY });
    expect(tool.isTrustedLender).toBe(true);
  });

  it("rejects a neighbor who tries to mark themselves trusted", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");

    const attempt = mari.as.mutation(api.admin.setTrustedLender, { userId: mari.userId, isTrusted: true });

    await expect(attempt).rejects.toThrow(/admin/i);
  });
});

describe("admin.listLenders", () => {
  it("lists people who have listed tools, with their tool count", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");
    await listTool(mari);
    await listTool(mari, { name: "Saw" });
    await signUp(t, "Jaan");
    const admin = await signUpAdmin(t);

    const lenders = await admin.as.query(api.admin.listLenders, {});

    expect(lenders).toEqual([{ id: mari.userId, name: "Mari", toolCount: 2, isTrustedLender: false }]);
  });
});

describe("admin.listAllTools", () => {
  it("lists every listing with its lender and waiting requests", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");
    const toolId = await listTool(mari);
    await requestLoan(await signUp(t, "Jaan"), toolId);
    const admin = await signUpAdmin(t);

    const tools = await admin.as.query(api.admin.listAllTools, {});

    expect(tools).toEqual([
      { id: toolId, name: "Cordless drill", category: "Power tools", ownerName: "Mari", openRequestCount: 1 },
    ]);
  });

  it("is closed to neighbors who are not admins", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");

    await expect(mari.as.query(api.admin.listAllTools, {})).rejects.toThrow(/admin/i);
  });
});
