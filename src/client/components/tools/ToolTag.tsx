// A tool shown as a hardware-store tag. Every tool list uses it; each list adds its own
// "meta" line (who lends it, waiting requests) and its own buttons.
import type { ToolCategory, ToolCondition } from "@convex/model/validators";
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
    <article className={styles.tag}>
      <div className={styles.top}>
        <span className={styles.category}>{category}</span>
        {status}
      </div>
      <h3 className={styles.name}>{name}</h3>
      {condition && <p className={styles.condition}>Condition: {condition}</p>}
      {description && <p className={styles.description}>{description}</p>}
      {(meta || actions) && (
        <div className={styles.footer}>
          {meta && <div className={styles.meta}>{meta}</div>}
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      )}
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
