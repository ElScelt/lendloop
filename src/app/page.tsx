// Public landing page: what LendLoop is, sign-in, and the tools free to borrow today.
import { Show, SignInButton } from "@clerk/nextjs";
import Link from "next/link";
import { Logo } from "@/client/components/layout/Logo";
import { buttonClassName } from "@/client/components/ui/Button";
import { ROUTES, TAGLINE } from "@/lib/constants";
import { CategoryIndex } from "./_components/CategoryIndex";
import { HowItWorks } from "./_components/HowItWorks";
import { PublicToolList } from "./_components/PublicToolList";
import { Workshop } from "./_components/Workshop";
import styles from "./page.module.css";

export default function LandingPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Logo href={ROUTES.home} />
        <AuthAction variant="secondary" signedOutLabel="Sign in" signedInLabel="Open the board" />
      </header>
      <main>
        <section className={styles.hero}>
          <div className={styles.heroText}>
            <h1 className={styles.title}>{TAGLINE}</h1>
            <p className={styles.lead}>
              Find a tool in your neighborhood, ask for the days you need it, and bring it back when you’re
              done.
            </p>
            <AuthAction
              variant="primary"
              signedOutLabel="Sign in to lend or borrow"
              signedInLabel="Go to the board"
            />
          </div>
          <div className={styles.art}>
            <Workshop />
          </div>
        </section>
        <CategoryIndex />
        <section className={styles.section} aria-labelledby="free-today">
          <div className={styles.sectionHead}>
            <h2 id="free-today" className={styles.sectionTitle}>
              Free to borrow today
            </h2>
            <p className={styles.sectionNote}>
              <Show when="signed-out">Sign in to see who’s lending.</Show>
            </p>
          </div>
          <PublicToolList />
        </section>
        <HowItWorks />
      </main>
      <footer className={styles.footer}>LendLoop · a neighborhood tool-lending board</footer>
    </div>
  );
}

type AuthActionProps = { variant: "primary" | "secondary"; signedOutLabel: string; signedInLabel: string };

/** Sign-in for visitors, a link to the board for neighbors who are already signed in. */
function AuthAction({ variant, signedOutLabel, signedInLabel }: AuthActionProps) {
  return (
    <>
      <Show when="signed-out">
        <SignInButton mode="modal" forceRedirectUrl={ROUTES.tools}>
          <button type="button" className={buttonClassName(variant)}>
            {signedOutLabel}
          </button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <Link href={ROUTES.tools} className={buttonClassName(variant)}>
          {signedInLabel}
        </Link>
      </Show>
    </>
  );
}
