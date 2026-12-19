import { TOOL_CATEGORIES } from "@convex/model/validators";
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { CATEGORY_SLUG } from "./categories";

describe("category colours", () => {
  test("every category has its own slug", () => {
    const slugs = TOOL_CATEGORIES.map((category) => CATEGORY_SLUG[category]);
    expect(new Set(slugs).size).toBe(TOOL_CATEGORIES.length);
  });

  test("every slug has a colour in globals.css", () => {
    const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
    for (const slug of Object.values(CATEGORY_SLUG)) {
      expect(css).toContain(`[data-category="${slug}"]`);
    }
  });
});
