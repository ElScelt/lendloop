// A small pictogram per category, shown next to the category name on cards and in the filter.
import type { ToolCategory } from "@convex/model/validators";
import { Drill, Hammer, Package, PaintRoller, Shovel, SprayCan, Tent, type LucideProps } from "lucide-react";

/** lucide has no ladder, so this one is drawn in the same 24px, 2px-stroke style. */
function Ladder(props: LucideProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M7 2v20M17 2v20M7 6h10M7 11h10M7 16h10" />
    </svg>
  );
}

const ICONS: Record<ToolCategory, React.ComponentType<LucideProps>> = {
  "Power tools": Drill,
  "Hand tools": Hammer,
  Garden: Shovel,
  Ladders: Ladder,
  Cleaning: SprayCan,
  Painting: PaintRoller,
  "Outdoor & camping": Tent,
  Other: Package,
};

export function CategoryIcon({ category, className }: { category: ToolCategory; className?: string }) {
  const Icon = ICONS[category];
  return <Icon className={className} aria-hidden />;
}
