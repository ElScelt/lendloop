// What a list shows when there is nothing in it (what this place is for, and the next step),
// and, with tone="error", what a page shows when it could not load.
import styles from "./EmptyState.module.css";

type Props = {
  heading?: "h1" | "h2";
  icon: React.ReactNode;
  title: string;
  text: string;
  action?: React.ReactNode;
  tone?: "neutral" | "error";
};

export function EmptyState({ heading: Heading = "h2", icon, title, text, action, tone = "neutral" }: Props) {
  return (
    <div className={styles.empty} data-tone={tone}>
      <span className={styles.icon} aria-hidden>
        {icon}
      </span>
      <Heading className={styles.title}>{title}</Heading>
      <p className={styles.text}>{text}</p>
      {action}
    </div>
  );
}
