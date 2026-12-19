// The title block at the top of each signed-in page, with its one main action.
import styles from "./PageHeader.module.css";

type Props = { title: string; description: string; action?: React.ReactNode };

export function PageHeader({ title, description, action }: Props) {
  return (
    <div className={styles.header}>
      <div className={styles.text}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.description}>{description}</p>
      </div>
      {action}
    </div>
  );
}
