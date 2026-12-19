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
              <Skeleton width="6rem" height="0.8rem" />
              <Skeleton width="75%" height="1.4rem" />
              <Skeleton width="45%" />
              <Skeleton width="90%" height="0.875rem" />
              <Skeleton width="60%" height="0.875rem" />
            </div>
          </li>
        ))}
      </ToolGrid>
    </LoadingRegion>
  );
}
