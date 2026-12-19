// Each tool category has one flat colour, like the colour-coded sections of a hardware catalogue.
// Components put the slug on `data-category`; globals.css turns it into `--cat` and `--cat-ink`.
import type { ToolCategory } from "@convex/model/validators";

export const CATEGORY_SLUG = {
  "Power tools": "power",
  "Hand tools": "hand",
  Garden: "garden",
  Ladders: "ladders",
  Cleaning: "cleaning",
  Painting: "painting",
  "Outdoor & camping": "outdoor",
  Other: "other",
} as const satisfies Record<ToolCategory, string>;

export type CategorySlug = (typeof CATEGORY_SLUG)[ToolCategory];

export function categorySlug(category: ToolCategory): CategorySlug {
  return CATEGORY_SLUG[category];
}
