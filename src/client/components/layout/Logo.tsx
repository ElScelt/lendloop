// The LendLoop wordmark: a yellow tag with a key-ring loop, then the name.
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import styles from "./Logo.module.css";

export function Logo({ href }: { href: string }) {
  return (
    <Link href={href} className={styles.logo}>
      <svg className={styles.mark} viewBox="0 0 32 32" aria-hidden>
        <rect x="1" y="1" width="30" height="30" rx="1" strokeWidth="2" className={styles.tag} />
        <circle cx="16" cy="16" r="7.5" fill="none" stroke="currentColor" strokeWidth="3.5" />
      </svg>
      {APP_NAME}
    </Link>
  );
}
