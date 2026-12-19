// Placeholder cards while a tool list loads, shaped like the real catalogue card.
import { SKELETON_COUNT } from "@/lib/constants";
import { LoadingRegion, Skeleton } from "../ui/Skeleton";
import { ToolGrid } from "./ToolTag";
import styles from "./ToolTag.module.css";

export function ToolGridSkeleton({ label }: { label: string }) {
  return (
    <LoadingRegion label={label}>
      <ToolGrid label={label}>
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <li key={index}>
            <div className={styles.tag}>
              <div className={styles.skeletonHead}>
                <Skeleton width="6rem" height="0.75rem" />
                <Skeleton width="75%" height="1.5rem" />
              </div>
              <div className={styles.body}>
                <Skeleton width="100%" height="1rem" />
                <Skeleton width="85%" />
                <Skeleton width="40%" height="2.25rem" />
              </div>
            </div>
          </li>
        ))}
      </ToolGrid>
    </LoadingRegion>
  );
}
