// The LendLoop wordmark: a loop drawn like a key ring, then the name.
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import styles from "./Logo.module.css";

export function Logo({ href }: { href: string }) {
  return (
    <Link href={href} className={styles.logo}>
      <svg className={styles.mark} viewBox="0 0 32 32" aria-hidden>
        <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="3.5" />
        <circle cx="16" cy="5" r="3" className={styles.dot} />
      </svg>
      {APP_NAME}
    </Link>
  );
}
