// Three short steps, so a first-time visitor knows how borrowing works before signing in.
import { CalendarCheck, Undo2, Wrench } from "lucide-react";
import styles from "./HowItWorks.module.css";

const STEPS = [
  { icon: Wrench, title: "List what you can spare", text: "Add a tool with its condition and a short note." },
  {
    icon: CalendarCheck,
    title: "Ask for the days you need",
    text: "The lender approves or declines, and you both get a message.",
  },
  {
    icon: Undo2,
    title: "Bring it back",
    text: "The lender marks it returned. Late? You'll get a friendly reminder.",
  },
] as const;

export function HowItWorks() {
  return (
    <ol className={styles.steps} aria-label="How it works">
      {STEPS.map((step, index) => (
        <li key={step.title} className={styles.step}>
          <span className={styles.number} aria-hidden>
            {index + 1}
          </span>
          <step.icon className={styles.icon} aria-hidden />
          <h2 className={styles.title}>{step.title}</h2>
          <p className={styles.text}>{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
