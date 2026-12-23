import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false } };
// These pages ask who is there before they show anything, 404s included.
export const instant = false;

export default function WriteLayout({ children }: LayoutProps<"/write">) {
  return children;
}
