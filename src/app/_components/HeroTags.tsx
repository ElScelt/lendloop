// Decoration for the landing page: three example tool tags, slightly fanned out like on a hook.
// Hidden from screen readers, because the examples are not real listings.
import { ToolTag } from "@/client/components/tools/ToolTag";
import { Badge } from "@/client/components/ui/Badge";
import type { ToolCategory } from "@convex/model/validators";
import styles from "./HeroTags.module.css";

const EXAMPLES: { name: string; category: ToolCategory; lender: string }[] = [
  { name: "Cordless drill", category: "Power tools", lender: "Mari, 2 doors down" },
  { name: "Extension ladder", category: "Ladders", lender: "Jaan, across the street" },
  { name: "Hedge trimmer", category: "Garden", lender: "Kati, at number 12" },
];

export function HeroTags() {
  return (
    <div className={styles.stack} aria-hidden>
      {EXAMPLES.map((example) => (
        <div key={example.name} className={styles.tag}>
          <ToolTag
            name={example.name}
            category={example.category}
            status={<Badge tone="good">Free today</Badge>}
            meta={`Lent by ${example.lender}`}
          />
        </div>
      ))}
    </div>
  );
}
