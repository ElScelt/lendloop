// Public landing page: what LendLoop is, sign-in, and the tools free to borrow today.
import { Show, SignInButton } from "@clerk/nextjs";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/client/components/layout/Logo";
import { buttonClassName } from "@/client/components/ui/Button";
import { ROUTES, TAGLINE } from "@/lib/constants";
import { HowItWorks } from "./_components/HowItWorks";
import { PublicToolList } from "./_components/PublicToolList";
import styles from "./page.module.css";

export default function LandingPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Logo href={ROUTES.home} />
        <AuthAction variant="ghost" signedOutLabel="Sign in" signedInLabel="Open the board" />
      </header>
      <main>
        <section className={styles.hero}>
          <p className={styles.eyebrow}>A tool library for your street</p>
          <h1 className={styles.title}>{TAGLINE}</h1>
          <p className={styles.lead}>
            Neighbors lend drills, ladders and garden tools they rarely use. Ask for the days you need one,
            pick it up, bring it back.
          </p>
          <AuthAction
            variant="primary"
            signedOutLabel="Sign in to lend or borrow"
            signedInLabel="Go to the board"
          />
        </section>
        <HowItWorks />
        <section className={styles.section} aria-labelledby="free-today">
          <h2 id="free-today" className={styles.sectionTitle}>
            Free to borrow today
          </h2>
          <PublicToolList />
        </section>
      </main>
      <footer className={styles.footer}>LendLoop · a neighborhood tool-lending board</footer>
    </div>
  );
}

type AuthActionProps = { variant: "primary" | "ghost"; signedOutLabel: string; signedInLabel: string };

/** Sign-in for visitors, a link to the board for neighbors. Reading the session happens at request
 * time, so it streams in; until then a plain link (which also leads to sign-in) holds its place. */
function AuthAction(props: AuthActionProps) {
  const fallback = (
    <Link href={ROUTES.tools} className={buttonClassName(props.variant)}>
      {props.signedOutLabel}
    </Link>
  );
  return (
    <Suspense fallback={fallback}>
      <SessionAuthAction {...props} />
    </Suspense>
  );
}

function SessionAuthAction({ variant, signedOutLabel, signedInLabel }: AuthActionProps) {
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
