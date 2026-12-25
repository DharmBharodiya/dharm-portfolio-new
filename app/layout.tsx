import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { Geist_Mono, Instrument_Serif, Inter_Tight } from "next/font/google";
import EasterEggs from "@/components/EasterEggs";
import GardenFooter from "@/components/GardenFooter";
import Header from "@/components/Header";
import Snow from "@/components/Snow";
import Sprout from "@/components/sprout/Sprout";
import { socials } from "@/content/site";
import { introScript } from "@/lib/intro";
import { siteUrl } from "@/lib/site-url";
import { themeScript } from "@/lib/theme";
import "./tokens.css";
import "./symbols.css";
import "./globals.css";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "dharm®", template: "dharm® — %s" },
  description:
    "Dharm Bharodiya: software engineer (full-stack + applied AI) and visual artist.",
  authors: [{ name: "Dharm Bharodiya" }],
  openGraph: { type: "website", siteName: "dharm®", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

const socialLinks = socials.map(({ name, href }) => ({ label: name, href }));

/** For the © line. Prerendered pages may only read the clock through a cache. */
async function currentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const year = await currentYear();

  return (
    // The inline scripts may change <html> attributes before React hydrates.
    <html
      lang="en"
      data-theme="dark"
      className={`${interTight.variable} ${instrumentSerif.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <Header />
        {children}
        <GardenFooter socials={socialLinks} year={year} />
        <Snow />
        <Sprout />
        <EasterEggs />
      </body>
    </html>
  );
}
