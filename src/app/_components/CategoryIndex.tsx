// The landing page's "what can I borrow here" index: every category as a flat colour tile,
// numbered like the sections of a printed hardware catalogue. Same colours as on the board.
import { TOOL_CATEGORIES } from "@convex/model/validators";
import { categorySlug } from "@/lib/categories";
import styles from "./CategoryIndex.module.css";

export function CategoryIndex() {
  return (
    <ol className={styles.index} aria-label="What neighbors lend">
      {TOOL_CATEGORIES.map((category, index) => (
        <li key={category} className={styles.tile} data-category={categorySlug(category)}>
          <span className={styles.number} aria-hidden>
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className={styles.name}>{category}</span>
        </li>
      ))}
    </ol>
  );
}
