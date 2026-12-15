import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ZINNUR — Оби нӯшокӣ",
  description: "Оби нӯшокии ZINNUR барои хона ва кор.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tg"><body>{children}</body></html>;
}
