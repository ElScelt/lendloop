// The one button used everywhere. While its action runs it is disabled and shows a spinner,
// so a second click can't send the same request twice.
import { LoaderCircle } from "lucide-react";
import styles from "./Button.module.css";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  isPending?: boolean;
  pendingLabel?: string;
  icon?: React.ReactNode;
};

export function Button(props: Props) {
  const {
    variant = "secondary",
    size = "md",
    isPending = false,
    pendingLabel,
    icon,
    children,
    ...rest
  } = props;
  return (
    <button
      type="button"
      {...rest}
      className={buttonClassName(variant, size, rest.className)}
      disabled={rest.disabled || isPending}
      aria-busy={isPending || undefined}
    >
      {isPending ? <LoaderCircle className={styles.spinner} aria-hidden /> : icon}
      <span>{isPending && pendingLabel ? pendingLabel : children}</span>
    </button>
  );
}

/** Lets a link look like a button without copying the styles. */
export function buttonClassName(variant: Variant = "secondary", size: Size = "md", extra?: string): string {
  return [styles.button, styles[variant], styles[size], extra].filter(Boolean).join(" ");
}
