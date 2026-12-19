// Root layout: fonts, page metadata, and the providers every page needs.
import type { Metadata } from "next";
import localFont from "next/font/local";
import { AppProviders } from "@/client/providers/AppProviders";
import { APP_NAME, TAGLINE } from "@/lib/constants";
import "./globals.css";

// Self-hosted fonts (no request to a font CDN): a characterful display face, a calm body face, a mono for labels.
const displayFont = localFont({
  src: "./fonts/bricolage-grotesque-latin-wght-normal.woff2",
  variable: "--font-display",
  weight: "200 800",
});
const bodyFont = localFont({
  src: "./fonts/instrument-sans-latin-wght-normal.woff2",
  variable: "--font-body",
  weight: "400 700",
});
const monoFont = localFont({
  src: "./fonts/ibm-plex-mono-latin-500-normal.woff2",
  variable: "--font-mono",
  weight: "500",
});

export const metadata: Metadata = {
  title: { default: `${APP_NAME} · ${TAGLINE}`, template: `%s · ${APP_NAME}` },
  description: "A neighborhood board for lending and borrowing tools.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
