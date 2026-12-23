import type { Metadata } from "next";
import { Geist_Mono, Instrument_Serif, Inter_Tight } from "next/font/google";
import EasterEggs from "@/components/EasterEggs";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { introScript } from "@/lib/intro";
import { themeScript } from "@/lib/theme";
import "./tokens.css";
import "./globals.css";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "dharm®", template: "dharm® — %s" },
  description:
    "Dharm Bharodiya: software engineer (full-stack + applied AI) and visual artist.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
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
        <Footer />
        <EasterEggs />
      </body>
    </html>
  );
}
