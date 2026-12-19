import { beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "../_generated/api";
import { NOW, setupBackend, signUp } from "./setup.helpers";

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
});

describe("users.store", () => {
  it("saves only the first name of a new neighbor", async () => {
    const t = setupBackend();

    const { userId } = await signUp(t, "Mari");

    const user = await t.run((ctx) => ctx.db.get("users", userId));
    expect(user).toMatchObject({ name: "Mari", role: "user", isTrustedLender: false });
  });

  it("returns the same user when called again", async () => {
    const t = setupBackend();
    const first = await signUp(t, "Mari");

    const secondId = await first.as.mutation(api.users.store, {});

    expect(secondId).toBe(first.userId);
  });

  it("rejects a caller who is not signed in", async () => {
    const t = setupBackend();

    await expect(t.mutation(api.users.store, {})).rejects.toThrow(/sign in/i);
  });
});

describe("users.current", () => {
  it("returns null when nobody is signed in", async () => {
    const t = setupBackend();

    expect(await t.query(api.users.current, {})).toBeNull();
  });

  it("returns the caller's name and role", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");

    const me = await mari.as.query(api.users.current, {});

    expect(me).toEqual({ id: mari.userId, name: "Mari", role: "user", isTrustedLender: false });
  });
});

describe("users.setRole", () => {
  it("lets the server make someone an admin", async () => {
    const t = setupBackend();
    const mari = await signUp(t, "Mari");

    await t.mutation(internal.users.setRole, { userId: mari.userId, role: "admin" });

    const me = await mari.as.query(api.users.current, {});
    expect(me?.role).toBe("admin");
  });
});
