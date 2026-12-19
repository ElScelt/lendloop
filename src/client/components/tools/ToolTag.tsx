// Availability and the complete lender note stay visible before a borrower chooses dates.
import type { ToolCategory, ToolCondition } from "@convex/model/validators";
import { categorySlug } from "@/lib/categories";
import { CategoryIcon } from "./CategoryIcon";
import styles from "./ToolTag.module.css";

type Props = {
  heading?: "h2" | "h3";
  name: string;
  category: ToolCategory;
  condition?: ToolCondition;
  description?: string;
  status?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
};

export function ToolTag({
  heading: Heading = "h2",
  name,
  category,
  condition,
  description,
  status,
  meta,
  actions,
}: Props) {
  return (
    <article className={styles.tag} data-category={categorySlug(category)}>
      <p className={styles.category}>
        <CategoryIcon category={category} className={styles.icon} />
        {category}
      </p>
      <Heading className={styles.name}>{name}</Heading>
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
