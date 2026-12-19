"use client";
// Every listing in one table, so an admin moderates here instead of on the Browse cards.
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { CategoryIcon } from "@/client/components/tools/CategoryIcon";
import { RemoveToolButton } from "@/client/components/tools/RemoveToolButton";
import { LoadingRegion, Skeleton } from "@/client/components/ui/Skeleton";
import listingStyles from "./ListingsTable.module.css";
import styles from "./AdminDashboard.module.css";

export function ListingsTable() {
  const tools = useQuery(api.admin.listAllTools);
  if (tools === undefined)
    return (
      <LoadingRegion label="Loading listings">
        <Skeleton height="8rem" />
      </LoadingRegion>
    );
  if (tools.length === 0) return <p className={styles.quiet}>Nobody has listed a tool yet.</p>;

  return (
    <div className={styles.scroller}>
      <table className={`${styles.table} ${listingStyles.listings}`}>
        <thead>
          <tr>
            <th scope="col">Tool</th>
            <th scope="col">Lender</th>
            <th scope="col">Requests</th>
            <th scope="col" className={styles.end}>
              <span className={styles.hidden}>Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {tools.map((tool) => (
            <tr key={tool.id}>
              <td>
                <span className={styles.tool}>
                  <CategoryIcon category={tool.category} className={styles.icon} />
                  <span>
                    {tool.name}
                    <span className={styles.subtle}>{tool.category}</span>
                  </span>
                </span>
              </td>
              <td>
                <span className={listingStyles.label} aria-hidden>
                  Lender{" "}
                </span>
                {tool.ownerName}
              </td>
              <td className={styles.number}>
                <span className={listingStyles.label} aria-hidden>
                  Requests{" "}
                </span>
                {tool.openRequestCount}
              </td>
              <td className={styles.end}>
                <RemoveToolButton toolId={tool.id} toolName={tool.name} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
