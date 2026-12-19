// A tool on a catalogue card. A band in the category colour ties it to the filter and the
// landing page; the first thing under the name is whether it is free (the deciding fact).
// Each list adds its own "meta" (who lends it, waiting requests) and its own buttons.
import type { ToolCategory, ToolCondition } from "@convex/model/validators";
import { categorySlug } from "@/lib/categories";
import { CategoryIcon } from "./CategoryIcon";
import styles from "./ToolTag.module.css";

type Props = {
  name: string;
  category: ToolCategory;
  condition?: ToolCondition;
  description?: string;
  status?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
};

export function ToolTag({ name, category, condition, description, status, meta, actions }: Props) {
  return (
    <article className={styles.tag} data-category={categorySlug(category)}>
      <p className={styles.category}>
        <CategoryIcon category={category} className={styles.icon} />
        {category}
      </p>
      <h3 className={styles.name}>{name}</h3>
      {status}
      {description && <p className={styles.description}>{description}</p>}
      {(condition || meta) && (
        <p className={styles.meta}>
          {condition && <span>{condition} condition</span>}
          {condition && meta && <span aria-hidden>·</span>}
          {meta}
        </p>
      )}
      {actions && <div className={styles.actions}>{actions}</div>}
    </article>
  );
}

export function ToolGrid({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <ul className={styles.grid} aria-label={label}>
      {children}
    </ul>
  );
}
