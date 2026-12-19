// HMAC-SHA256 signing for webhooks in both directions (OWASP Webhook Security Cheat Sheet).
// The signature covers "<timestamp>.<raw body>", so neither the body nor the time can be changed.
import { WEBHOOK } from "./constants";

type SignInput = { secret: string; timestamp: number; body: string };
type VerifyInput = { secret: string; headers: Headers; body: string; nowSeconds: number };

export async function signBody({ secret, timestamp, body }: SignInput): Promise<string> {
  const key = await importHmacKey(secret);
  const signature = await crypto.subtle.sign("HMAC", key, signedContent(timestamp, body));
  return WEBHOOK.signaturePrefix + toHex(new Uint8Array(signature));
}

/** Checks the timestamp window first, then the signature in constant time (crypto.subtle.verify). */
export async function verifySignedRequest({ secret, headers, body, nowSeconds }: VerifyInput) {
  const timestamp = Number(headers.get(WEBHOOK.headers.timestamp));
  const signatureBytes = parseSignature(headers.get(WEBHOOK.headers.signature));
  if (!Number.isInteger(timestamp) || signatureBytes === null) return false;
  if (Math.abs(nowSeconds - timestamp) > WEBHOOK.maxAgeSeconds) return false;

  const key = await importHmacKey(secret);
  return crypto.subtle.verify("HMAC", key, signatureBytes, signedContent(timestamp, body));
}

function signedContent(timestamp: number, body: string): Uint8Array<ArrayBuffer> {
  return new TextEncoder().encode(`${timestamp}.${body}`);
}

function importHmacKey(secret: string): Promise<CryptoKey> {
  const keyBytes = new TextEncoder().encode(secret);
  return crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

function parseSignature(header: string | null): Uint8Array<ArrayBuffer> | null {
  if (!header?.startsWith(WEBHOOK.signaturePrefix)) return null;
  const hex = header.slice(WEBHOOK.signaturePrefix.length);
  if (!/^[0-9a-f]{64}$/.test(hex)) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index++) {
    bytes[index] = parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
