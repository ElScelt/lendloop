"use client";
// Category filter kept in the URL (?category=Garden), so a filtered view can be shared or reloaded.
import { Select } from "@/client/components/ui/Select";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { TOOL_CATEGORIES, type ToolCategory } from "@convex/model/validators";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { categorySlug } from "@/lib/categories";
import styles from "./CategoryFilter.module.css";

const ALL = "all";
const OPTIONS = [
  { value: ALL, label: "All categories" },
  ...TOOL_CATEGORIES.map((category) => ({ value: category, label: category })),
];

export function useCategoryFromUrl(): ToolCategory | null {
  const value = useSearchParams().get("category");
  return TOOL_CATEGORIES.find((category) => category === value) ?? null;
}

export function CategoryFilter({ category }: { category: ToolCategory | null }) {
  const router = useRouter();
  const pathname = usePathname();

  function choose(value: string) {
    const query = value === ALL ? "" : `?${new URLSearchParams({ category: value })}`;
    router.replace(`${pathname}${query}`, { scroll: false });
  }

  return (
    <>
      <div className={styles.compact}>
        <Select
          label="Filter by category"
          isLabelHidden
          options={OPTIONS}
          value={category ?? ALL}
          onValueChange={choose}
        />
      </div>
      <ToggleGroup
        aria-label="Filter by category"
        className={styles.group}
        value={[category ?? ALL]}
        onValueChange={(values) => choose(values[0] ?? ALL)}
      >
        <Toggle value={ALL} className={styles.chip}>
          All
        </Toggle>
        {TOOL_CATEGORIES.map((option) => (
          <Toggle key={option} value={option} className={styles.chip} data-category={categorySlug(option)}>
            <span className={styles.swatch} aria-hidden />
            {option}
          </Toggle>
        ))}
      </ToggleGroup>
    </>
  );
}
