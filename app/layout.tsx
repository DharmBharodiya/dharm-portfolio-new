import type { Metadata } from "next";
import { Geist_Mono, Instrument_Serif, Inter_Tight } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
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
    // The inline script may change data-theme before React hydrates.
    <html
      lang="en"
      data-theme="dark"
      className={`${interTight.variable} ${instrumentSerif.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
