// Layout for every signed-in page: redirect signed-out visitors, then show the app shell.
import { AppHeader } from "@/client/components/layout/AppHeader";
import { SignedInGate } from "@/client/components/layout/SignedInGate";
import { protectPage } from "@/server/protectPage";
import styles from "./layout.module.css";

export default async function SignedInLayout({ children }: LayoutProps<"/">) {
  await protectPage();
  return (
    <>
      <AppHeader />
      <main className={styles.main}>
        <SignedInGate>{children}</SignedInGate>
      </main>
    </>
  );
}
