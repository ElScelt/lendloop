// Turns any error into words a person can act on, without leaking technical details.
import { ConvexError } from "convex/values";
import { GENERIC_ERROR_MESSAGE } from "./constants";

export function errorMessage(error: unknown): string {
  if (error instanceof ConvexError && typeof error.data === "string") return error.data;
  return GENERIC_ERROR_MESSAGE;
}
