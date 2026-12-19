"use client";
// Top bar of the signed-in area: logo, the four views (plus Admin for admins), and the account menu.
// On phones the views move to a fixed tab bar at the bottom, so every one is visible and in thumb reach.
import { UserButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { Inbox, LayoutGrid, Send, ShieldCheck, Wrench, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@convex/_generated/api";
import { ADMIN_NAV_ITEM, NAV_ITEMS, ROUTES } from "@/lib/constants";
import { Logo } from "./Logo";
import styles from "./AppHeader.module.css";

const ICONS: Record<string, LucideIcon> = {
  [ROUTES.tools]: LayoutGrid,
  [ROUTES.myListings]: Wrench,
  [ROUTES.myRequests]: Send,
  [ROUTES.incoming]: Inbox,
  [ROUTES.admin]: ShieldCheck,
};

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
        {items.map((item) => {
          const Icon = ICONS[item.href];
          return (
            <Link
              key={item.href}
              href={item.href}
              className={styles.link}
              aria-current={pathname === item.href ? "page" : undefined}
            >
              {Icon && <Icon className={styles.icon} aria-hidden />}
              <span className={styles.short}>{item.shortLabel}</span>
              <span className={styles.full}>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
