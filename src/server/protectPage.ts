// Server-only: sends signed-out visitors to sign-in before a private page renders.
// This is for a clean redirect. The real security is in the Convex functions.
import "server-only";
import { auth } from "@clerk/nextjs/server";

export async function protectPage() {
  await auth.protect();
}
