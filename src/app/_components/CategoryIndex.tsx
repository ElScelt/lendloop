// The landing page's "what can I borrow here" index: every category as an illustrated link that opens
// the board filtered to it (visitors sign in first, then land on that filter).
// Same pictograms as on the board.
import { TOOL_CATEGORIES } from "@convex/model/validators";
import Link from "next/link";
import { CategoryIcon } from "@/client/components/tools/CategoryIcon";
import { ROUTES } from "@/lib/constants";
import styles from "./CategoryIndex.module.css";

export function CategoryIndex() {
  return (
    <nav aria-label="Browse by category">
      <ul className={styles.index}>
        {TOOL_CATEGORIES.map((category) => (
          <li key={category} className={styles.item}>
            <Link href={`${ROUTES.tools}?${new URLSearchParams({ category })}`} className={styles.tile}>
              <CategoryIcon category={category} className={styles.icon} />
              <span className={styles.name}>{category}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
