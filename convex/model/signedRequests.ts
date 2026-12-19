// Shared steps for every n8n -> Convex endpoint: size limit, signature check, JSON parsing.
import { ENV, WEBHOOK } from "./constants";
import { requireEnv } from "./env";
import { verifySignedRequest } from "./webhooks";

export type SignedRead = { body: string; response?: never } | { response: Response; body?: never };

/** Returns the raw body if the request is signed correctly, otherwise the error response to send. */
export async function readSignedBody(request: Request): Promise<SignedRead> {
  const declaredSize = Number(request.headers.get("content-length") ?? 0);
  if (declaredSize > WEBHOOK.maxBodyBytes)
    return { response: jsonResponse(413, { error: "Body too large" }) };
  const body = await request.text();
  if (new TextEncoder().encode(body).length > WEBHOOK.maxBodyBytes) {
    return { response: jsonResponse(413, { error: "Body too large" }) };
  }

  const isSigned = await verifySignedRequest({
    secret: requireEnv(ENV.convexWebhookSecret),
    headers: request.headers,
    body,
    nowSeconds: Math.floor(Date.now() / 1000),
  });
  // Generic message on purpose: never tell a caller which check failed.
  if (!isSigned) return { response: jsonResponse(401, { error: "Unauthorized" }) };
  return { body };
}

export function parseJsonObject(body: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(body);
    return typeof value === "object" && value !== null && !Array.isArray(value) ? { ...value } : null;
  } catch {
    return null;
  }
}

export function jsonResponse(status: number, data: object): Response {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });
}
