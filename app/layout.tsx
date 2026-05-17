import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { MobileNotice } from "@/components/MobileNotice";

const display = Fredoka({
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Nunito({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Keebo — a friendly typing playground",
  description:
    "Learn to touch-type the right way, one key at a time. Keebo only lets you move on when you hit the correct key — so every habit you build is a good one.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Nav />
        <main className="shell">{children}</main>
        <footer className="app-foot">
          Made for happy hands · one key at a time
        </footer>
        <MobileNotice />
      </body>
    </html>
  );
}
