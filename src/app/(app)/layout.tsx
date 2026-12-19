// Layout for every signed-in page: the app shell, then the page once the visitor is known to be signed in.
import { Suspense } from "react";
import { AppHeader } from "@/client/components/layout/AppHeader";
import { SignedInGate } from "@/client/components/layout/SignedInGate";
import { LoadingRegion, Skeleton } from "@/client/components/ui/Skeleton";
import { protectPage } from "@/server/protectPage";
import styles from "./layout.module.css";

export default function SignedInLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      <main className={styles.main}>
        {/* Reading the session is request-time work, so it streams in behind this boundary. */}
        <Suspense fallback={<PageSkeleton />}>
          <ProtectedContent>{children}</ProtectedContent>
        </Suspense>
      </main>
    </>
  );
}

async function ProtectedContent({ children }: { children: React.ReactNode }) {
  await protectPage();
  return <SignedInGate>{children}</SignedInGate>;
}

function PageSkeleton() {
  return (
    <LoadingRegion label="Loading page">
      <Skeleton width="16rem" height="2.25rem" />
    </LoadingRegion>
  );
}
