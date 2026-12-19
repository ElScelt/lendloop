import { ConvexError } from "convex/values";
import { describe, expect, it } from "vitest";
import { GENERIC_ERROR_MESSAGE } from "./constants";
import { errorMessage } from "./errors";

describe("errorMessage", () => {
  it("shows the server's own message for a ConvexError", () => {
    expect(errorMessage(new ConvexError("You can't borrow your own tool."))).toBe(
      "You can't borrow your own tool.",
    );
  });

  it("shows a generic message for an unexpected error, never its details", () => {
    expect(errorMessage(new Error("db connection reset at 10.0.0.3"))).toBe(GENERIC_ERROR_MESSAGE);
  });
});
