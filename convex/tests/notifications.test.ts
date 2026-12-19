// Delivery, retries and failures for signed loan events.
import { api } from "../_generated/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WEBHOOK } from "../model/constants";
import { verifySignedRequest } from "../model/webhooks";
import { listTool, NOW, requestLoan, setupBackend, signUp, type TestBackend } from "./setup.helpers";

const N8N_URL = "https://n8n.example.test/webhook/lendloop-loan-events";
const N8N_SECRET = "n8n-secret-for-tests";

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  vi.stubEnv("N8N_WEBHOOK_URL", N8N_URL);
  vi.stubEnv("N8N_WEBHOOK_SECRET", N8N_SECRET);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

async function requestAndDeliver(t: TestBackend) {
  const loanId = await requestLoan(await signUp(t, "Jaan"), await listTool(await signUp(t, "Mari")));
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  const [notification] = await t.run((ctx) => ctx.db.query("notifications").collect());
  return { loanId, notification };
}

function stubN8nAnswers(...statuses: number[]) {
  const fetchMock = vi.fn<typeof fetch>(async () => new Response("", { status: statuses.shift() ?? 200 }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("loan notifications to n8n", () => {
  it("sends a signed event with only the fields the workflow needs", async () => {
    const fetchMock = stubN8nAnswers(200);
    const t = setupBackend();

    const { loanId, notification } = await requestAndDeliver(t);

    const [url, init] = fetchMock.mock.calls[0];
    const body = String(init?.body);
    const headers = new Headers(init?.headers);
    expect(String(url)).toBe(N8N_URL);
    expect(await verifySignedRequest({ secret: N8N_SECRET, headers, body, nowSeconds: NOW / 1000 })).toBe(
      true,
    );
    expect(headers.get(WEBHOOK.headers.eventId)).toBe(`${loanId}:requested`);
    expect(JSON.parse(body)).toEqual({
      eventId: `${loanId}:requested`,
      type: "loan.requested",
      loan: {
        id: loanId,
        toolName: "Cordless drill",
        startDate: "2026-12-19",
        endDate: "2026-12-21",
        status: "requested",
      },
      recipient: { role: "lender", firstName: "Mari" },
      otherPerson: { firstName: "Jaan" },
    });
    expect(notification).toMatchObject({ status: "sent", attempts: 1 });
  });

  it("retries a failed delivery and records it as sent when a retry works", async () => {
    stubN8nAnswers(500, 200);
    const t = setupBackend();

    const { notification } = await requestAndDeliver(t);

    expect(notification).toMatchObject({ status: "sent", attempts: 2 });
  });

  it("gives up after the last retry and records the failure", async () => {
    const fetchMock = stubN8nAnswers(500, 500, 500, 500);
    const t = setupBackend();

    const { notification } = await requestAndDeliver(t);

    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(notification).toMatchObject({ status: "failed", attempts: 4, lastError: "n8n answered 500" });
  });

  it("records a failure without retrying when n8n is not configured", async () => {
    const fetchMock = stubN8nAnswers();
    vi.stubEnv("N8N_WEBHOOK_URL", "");
    const t = setupBackend();

    const { notification } = await requestAndDeliver(t);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(notification).toMatchObject({ status: "failed", attempts: 1 });
    expect(notification.lastError).toMatch(/N8N_WEBHOOK_URL/);
  });
});

describe("queued loan events", () => {
  it("retries the original request even after approval and a name change", async () => {
    const t = setupBackend();
    const lender = await signUp(t, "Mari");
    const loanId = await requestLoan(await signUp(t, "Jaan"), await listTool(lender));
    const fetchMock = stubN8nAnswers(500, 200, 200);

    vi.runAllTimers();
    await t.finishInProgressScheduledFunctions();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await lender.as.mutation(api.loans.approve, { loanId });
    await t.run((ctx) => ctx.db.patch("users", lender.userId, { name: "Anna" }));
    await t.finishAllScheduledFunctions(vi.runAllTimers);

    const bodies = fetchMock.mock.calls.map(([, init]) => String(init?.body));
    expect(bodies.filter((body) => body === bodies[0])).toHaveLength(2);
    expect(JSON.parse(bodies[0])).toMatchObject({ type: "loan.requested", recipient: { firstName: "Mari" } });
  });

  it.each(["loan", "lender", "borrower"])("fails permanently for a missing %s", async (missing) => {
    const t = setupBackend();
    const lender = await signUp(t, "Mari");
    const borrower = await signUp(t, "Jaan");
    const loanId = await requestLoan(borrower, await listTool(lender));
    const fetchMock = stubN8nAnswers();

    await t.run(async (ctx) => {
      if (missing === "loan") await ctx.db.delete("loans", loanId);
      else await ctx.db.delete("users", missing === "lender" ? lender.userId : borrower.userId);
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);

    expect(fetchMock).not.toHaveBeenCalled();
    const row = await t.run((ctx) => ctx.db.query("notifications").unique());
    expect(row).toMatchObject({
      status: "failed",
      attempts: 1,
      lastError: expect.stringMatching(/missing/i),
    });
  });
});
