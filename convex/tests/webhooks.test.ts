import { describe, expect, it } from "vitest";
import { WEBHOOK } from "../model/constants";
import { signBody, verifySignedRequest } from "../model/webhooks";

const secret = "test-secret-only-for-tests";
const body = JSON.stringify({ loanId: "abc", reminderKey: "abc:2026-12-19" });
const now = 1_766_102_400; // a fixed "now" in unix seconds

async function signedHeaders(overrides: Partial<Record<string, string>> = {}) {
  const signature = await signBody({ secret, timestamp: now, body });
  return new Headers({
    [WEBHOOK.headers.timestamp]: String(now),
    [WEBHOOK.headers.eventId]: "event-1",
    [WEBHOOK.headers.signature]: signature,
    ...overrides,
  });
}

describe("verifySignedRequest", () => {
  it("accepts a body signed with the shared secret", async () => {
    const headers = await signedHeaders();

    expect(await verifySignedRequest({ secret, headers, body, nowSeconds: now })).toBe(true);
  });

  it("rejects a body signed with another secret", async () => {
    const signature = await signBody({ secret: "wrong-secret", timestamp: now, body });
    const headers = await signedHeaders({ [WEBHOOK.headers.signature]: signature });

    expect(await verifySignedRequest({ secret, headers, body, nowSeconds: now })).toBe(false);
  });

  it("rejects a body that was changed after signing", async () => {
    const headers = await signedHeaders();

    expect(await verifySignedRequest({ secret, headers, body: body + " ", nowSeconds: now })).toBe(false);
  });

  it("rejects a signature older than five minutes", async () => {
    const headers = await signedHeaders();
    const later = now + WEBHOOK.maxAgeSeconds + 1;

    expect(await verifySignedRequest({ secret, headers, body, nowSeconds: later })).toBe(false);
  });

  it("rejects a request without signature headers", async () => {
    const headers = new Headers();

    expect(await verifySignedRequest({ secret, headers, body, nowSeconds: now })).toBe(false);
  });

  it("rejects a signature that is not valid hex", async () => {
    const headers = await signedHeaders({ [WEBHOOK.headers.signature]: "sha256=not-hex" });

    expect(await verifySignedRequest({ secret, headers, body, nowSeconds: now })).toBe(false);
  });
});

describe("signBody", () => {
  it("produces the sha256= prefix and 64 hex characters", async () => {
    const signature = await signBody({ secret, timestamp: now, body });

    expect(signature).toMatch(/^sha256=[0-9a-f]{64}$/);
  });
});
