// Test setup: Convex functions run in the edge runtime, like on Convex itself.
// The aliases match tsconfig.json, so src/lib tests can import shared Convex rules.
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@convex": fileURLToPath(new URL("./convex", import.meta.url)),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "edge-runtime",
    server: { deps: { inline: ["convex-test"] } },
    include: ["convex/tests/**/*.test.ts", "src/lib/**/*.test.ts", "n8n/*.test.ts"],
  },
});
