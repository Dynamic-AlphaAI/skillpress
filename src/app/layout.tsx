import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Serif, Newsreader } from "next/font/google";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const serif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const book = Newsreader({
  variable: "--font-book",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Skill Press", template: "%s · Skill Press" },
  description: "The most-installed AI agent skills, typeset and bound as books you can page through.",
  referrer: "strict-origin",
  openGraph: { siteName: "Skill Press", type: "website", locale: "en_US" },
};

export const viewport: Viewport = {
  themeColor: "#ebe8df",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${book.variable} ${mono.variable}`}>
      <body>
        {children}
        {process.env.VERCEL_ENV === "production" && <SiteAnalytics />}
      </body>
    </html>
  );
}
