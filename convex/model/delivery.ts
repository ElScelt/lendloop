// Delivers one signed event to n8n and reports what happened. Never throws: every outcome is recorded.
import { ENV, NOTIFICATION_RETRY, WEBHOOK } from "./constants";
import { requireEnv } from "./env";
import { signBody } from "./webhooks";

export type DeliveryOutcome = { isDelivered: boolean; canRetry: boolean; error?: string };

export async function deliverToN8n(eventId: string, payload: object, now: number): Promise<DeliveryOutcome> {
  let url: string;
  let secret: string;
  try {
    url = requireEnv(ENV.n8nWebhookUrl);
    secret = requireEnv(ENV.n8nWebhookSecret);
  } catch (error) {
    return { isDelivered: false, canRetry: false, error: messageOf(error) }; // retrying won't fix config
  }

  try {
    const response = await postSigned(url, secret, eventId, JSON.stringify(payload), now);
    if (response.ok) return { isDelivered: true, canRetry: false };
    // 4xx means n8n refused the event itself (e.g. bad signature): a retry would fail the same way.
    return { isDelivered: false, canRetry: response.status >= 500, error: `n8n answered ${response.status}` };
  } catch (error) {
    return { isDelivered: false, canRetry: true, error: messageOf(error) }; // network error or timeout
  }
}

async function postSigned(url: string, secret: string, eventId: string, body: string, now: number) {
  const timestamp = Math.floor(now / 1000);
  const signature = await signBody({ secret, timestamp, body });
  return fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      [WEBHOOK.headers.timestamp]: String(timestamp),
      [WEBHOOK.headers.eventId]: eventId,
      [WEBHOOK.headers.signature]: signature,
    },
    body,
    signal: AbortSignal.timeout(NOTIFICATION_RETRY.requestTimeoutMs),
  });
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
