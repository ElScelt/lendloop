// Signed HTTP requests and reminder write-backs.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import { HTTP_PATHS, WEBHOOK } from "../model/constants";
import { signBody } from "../model/webhooks";
import { listTool, NOW, setupBackend, signUp, TODAY, type TestBackend } from "./setup.helpers";

const SECRET = "convex-secret-for-tests";

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  vi.stubEnv("CONVEX_WEBHOOK_SECRET", SECRET);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

async function signedPost(t: TestBackend, path: string, payload: object, secret = SECRET) {
  const body = JSON.stringify(payload);
  const timestamp = Math.floor(NOW / 1000);
  const signature = await signBody({ secret, timestamp, body });
  const headers = {
    [WEBHOOK.headers.timestamp]: String(timestamp),
    [WEBHOOK.headers.eventId]: "n8n-run-1",
    [WEBHOOK.headers.signature]: signature,
  };
  return t.fetch(path, { method: "POST", headers, body });
}

/** Jaan borrowed Mari's drill and it was due back two days ago. */
async function setupOverdueLoan(t: TestBackend) {
  const mari = await signUp(t, "Mari");
  const jaan = await signUp(t, "Jaan");
  const toolId = await listTool(mari);
  const loanId: Id<"loans"> = await t.run((ctx) =>
    ctx.db.insert("loans", {
      toolId,
      toolName: "Cordless drill",
      toolCategory: "Power tools",
      lenderId: mari.userId,
      borrowerId: jaan.userId,
      startDate: "2026-12-10",
      endDate: "2026-12-17",
      status: "approved",
    }),
  );
  return { jaan, loanId, reminderKey: `${loanId}:${TODAY}` };
}

describe("POST /n8n/overdue-loans", () => {
  it("continues past a full page of already reminded loans", async () => {
    const t = setupBackend();
    const { loanId } = await setupOverdueLoan(t);
    await t.run(async (ctx) => {
      const first = await ctx.db.get("loans", loanId);
      if (!first) throw new Error("Missing test loan");
      const { toolId, toolName, toolCategory, lenderId, borrowerId, startDate, endDate, status } = first;
      for (let index = 0; index < 100; index++) {
        const id = await ctx.db.insert("loans", {
          toolId,
          toolName,
          toolCategory,
          lenderId,
          borrowerId,
          startDate,
          endDate,
          status,
        });
        await ctx.db.insert("reminders", { loanId: id, reminderKey: `${id}:${TODAY}`, sentAt: NOW });
      }
      await ctx.db.patch("loans", loanId, { endDate: "2026-12-18" });
    });

    const response = await signedPost(t, HTTP_PATHS.overdueLoans, {});

    expect((await response.json()).loans).toEqual([expect.objectContaining({ loanId })]);
  });

  it("returns overdue loans with only the fields a reminder needs", async () => {
    const t = setupBackend();
    const { loanId, reminderKey } = await setupOverdueLoan(t);

    const response = await signedPost(t, HTTP_PATHS.overdueLoans, {});

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      today: TODAY,
      loans: [
        {
          loanId,
          toolName: "Cordless drill",
          borrowerFirstName: "Jaan",
          dueDate: "2026-12-17",
          daysOverdue: 2,
          reminderKey,
          lastReminderAt: null,
        },
      ],
    });
  });

  it("leaves out a loan that was already reminded today, so a re-run sends nothing twice", async () => {
    const t = setupBackend();
    const { loanId, reminderKey } = await setupOverdueLoan(t);
    await signedPost(t, HTTP_PATHS.reminders, { loanId, reminderKey });

    const response = await signedPost(t, HTTP_PATHS.overdueLoans, {});

    expect((await response.json()).loans).toEqual([]);
  });

  it("rejects a request signed with the wrong secret", async () => {
    const t = setupBackend();

    const response = await signedPost(t, HTTP_PATHS.overdueLoans, {}, "wrong-secret");

    expect(response.status).toBe(401);
  });

  it("rejects a request without any signature", async () => {
    const t = setupBackend();

    const response = await t.fetch(HTTP_PATHS.overdueLoans, { method: "POST", body: "{}" });

    expect(response.status).toBe(401);
  });

  it("rejects a GET request", async () => {
    const t = setupBackend();

    const response = await t.fetch(HTTP_PATHS.overdueLoans, { method: "GET" });

    expect(response.status).toBe(405);
  });

  it("rejects a body that is too large", async () => {
    const t = setupBackend();

    const response = await signedPost(t, HTTP_PATHS.overdueLoans, {
      padding: "x".repeat(WEBHOOK.maxBodyBytes),
    });

    expect(response.status).toBe(413);
  });
});

describe("POST /n8n/reminders", () => {
  it("records a sent reminder and shows it on the borrower's loan", async () => {
    const t = setupBackend();
    const { jaan, loanId, reminderKey } = await setupOverdueLoan(t);

    const response = await signedPost(t, HTTP_PATHS.reminders, { loanId, reminderKey });

    expect(await response.json()).toEqual({ result: "recorded" });
    const [loan] = await jaan.as.query(api.loans.listMyRequests, {});
    expect(loan.activity.lastReminderAt).toBe(NOW);
  });

  it("does not create a duplicate when n8n retries the same write-back", async () => {
    const t = setupBackend();
    const { loanId, reminderKey } = await setupOverdueLoan(t);
    await signedPost(t, HTTP_PATHS.reminders, { loanId, reminderKey });

    const retry = await signedPost(t, HTTP_PATHS.reminders, { loanId, reminderKey });

    expect(retry.status).toBe(200);
    expect(await retry.json()).toEqual({ result: "duplicate" });
    expect(await t.run((ctx) => ctx.db.query("reminders").collect())).toHaveLength(1);
  });

  it("rejects a reminder key that belongs to another loan", async () => {
    const t = setupBackend();
    const { loanId } = await setupOverdueLoan(t);

    const response = await signedPost(t, HTTP_PATHS.reminders, { loanId, reminderKey: `other:${TODAY}` });

    expect(response.status).toBe(400);
  });

  it("answers 404 for a loan that does not exist", async () => {
    const t = setupBackend();

    const response = await signedPost(t, HTTP_PATHS.reminders, {
      loanId: "not-an-id",
      reminderKey: `not-an-id:${TODAY}`,
    });

    expect(response.status).toBe(404);
  });

  it("rejects a body that is not valid JSON", async () => {
    const t = setupBackend();
    const timestamp = Math.floor(NOW / 1000);
    const body = "{not json";
    const signature = await signBody({ secret: SECRET, timestamp, body });

    const response = await t.fetch(HTTP_PATHS.reminders, {
      method: "POST",
      headers: { [WEBHOOK.headers.timestamp]: String(timestamp), [WEBHOOK.headers.signature]: signature },
      body,
    });

    expect(response.status).toBe(400);
  });
});
