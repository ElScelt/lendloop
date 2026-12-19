// A small status label. Tone adds colour, but the text always says the meaning too.
import styles from "./Badge.module.css";

export type BadgeTone = "neutral" | "good" | "warn" | "bad" | "outline";

type Props = { tone?: BadgeTone; icon?: React.ReactNode; children: React.ReactNode };

export function Badge({ tone = "neutral", icon, children }: Props) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      {icon}
      {children}
    </span>
  );
}
