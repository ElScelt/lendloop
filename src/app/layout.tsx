// Root layout: fonts, page metadata, and the providers every page needs.
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AppProviders } from "@/client/providers/AppProviders";
import { APP_NAME, TAGLINE } from "@/lib/constants";
import "./globals.css";

// Self-hosted fonts (no request to a font CDN). Archivo has a width axis: the same family gives
// a wide, heavy display style and a normal body style. IBM Plex Mono is for labels and dates.
const bodyFont = localFont({
  src: "./fonts/archivo-latin-wdth-normal.woff2",
  variable: "--font-body",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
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

// "cover" lets the phone tab bar reach the screen edge; it pads itself for the home indicator.
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bodyFont.variable} ${monoFont.variable}`}>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
