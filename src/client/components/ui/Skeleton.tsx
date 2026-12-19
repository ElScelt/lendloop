// Grey placeholder shapes shown while data loads, shaped like the content that will replace them.
import styles from "./Skeleton.module.css";

type Props = { width?: string; height?: string; className?: string };

export function Skeleton({ width = "100%", height = "1rem", className }: Props) {
  return <span className={`${styles.skeleton} ${className ?? ""}`} style={{ width, height }} aria-hidden />;
}

/** Wraps a group of placeholders and tells screen readers that content is loading. */
export function LoadingRegion({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-label={label} aria-busy="true">
      {children}
    </div>
  );
}
