"use client";
// Category filter kept in the URL (?category=Garden), so a filtered view can be shared or reloaded.
import { TOOL_CATEGORIES, type ToolCategory } from "@convex/model/validators";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/client/components/ui/Select";

const ALL = "all";
const OPTIONS = [
  { value: ALL, label: "All categories" },
  ...TOOL_CATEGORIES.map((value) => ({ value, label: value })),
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
    <Select label="Category" isLabelHidden value={category ?? ALL} options={OPTIONS} onValueChange={choose} />
  );
}
