import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./redesign.css";

const sans = localFont({
  src: "./fonts/dm-sans.woff2",
  weight: "400 700",
  variable: "--font-dm-sans",
  display: "swap",
});

const serif = localFont({
  src: [
    { path: "./fonts/instrument-serif.woff2", style: "normal", weight: "400" },
    { path: "./fonts/instrument-serif-italic.woff2", style: "italic", weight: "400" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

const description = "A journal to write about your day, track your mood, and revisit what you’ve written.";

export const metadata: Metadata = {
  title: { template: "%s | Daybook", default: "Daybook — A place to reflect" },
  description,
  openGraph: { type: "website", title: "Daybook — A place to reflect", siteName: "Daybook", description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
        <ClerkProvider
          signInUrl="/sign-in"
          signUpUrl="/sign-up"
          signInFallbackRedirectUrl="/new-user"
          signUpFallbackRedirectUrl="/new-user"
        >
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
