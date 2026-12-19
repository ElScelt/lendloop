import { beforeEach, describe, expect, it, vi } from "vitest";
import { internal } from "../_generated/api";
import { NOW, setupBackend } from "./setup.helpers";

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
});

describe("seed.demo", () => {
  it("adds demo neighbors and tools to an empty board", async () => {
    const t = setupBackend();

    const result = await t.mutation(internal.seed.demo, {});

    const tools = await t.run((ctx) => ctx.db.query("tools").collect());
    expect(result).toBe("added");
    expect(tools.length).toBeGreaterThan(0);
  });

  it("does nothing when the board already has tools", async () => {
    const t = setupBackend();
    await t.mutation(internal.seed.demo, {});

    const result = await t.mutation(internal.seed.demo, {});

    expect(result).toBe("skipped");
  });
});
