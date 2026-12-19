// Test setup: Convex functions run in the edge runtime, like on Convex itself.
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "edge-runtime",
    server: { deps: { inline: ["convex-test"] } },
    include: ["convex/tests/**/*.test.ts", "src/lib/**/*.test.ts"],
  },
});
