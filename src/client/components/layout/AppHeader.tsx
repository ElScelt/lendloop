"use client";
// Top bar of the signed-in area: logo, the four views (plus Admin for admins), and the account menu.
import { UserButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@convex/_generated/api";
import { ADMIN_NAV_ITEM, NAV_ITEMS, ROUTES } from "@/lib/constants";
import { Logo } from "./Logo";
import styles from "./AppHeader.module.css";

export function AppHeader() {
  const pathname = usePathname();
  const me = useQuery(api.users.current);
  const items = me?.role === "admin" ? [...NAV_ITEMS, ADMIN_NAV_ITEM] : NAV_ITEMS;

  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        <Logo href={ROUTES.tools} />
      </div>
      <div className={styles.account}>
        <UserButton />
      </div>
      <nav aria-label="Main" className={styles.nav}>
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={styles.link}
            aria-current={pathname === item.href ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
