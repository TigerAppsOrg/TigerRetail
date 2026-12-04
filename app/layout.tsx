import type { Metadata } from "next";
import { DM_Mono, Rubik } from "next/font/google";
import "./globals.css";

// everything you read: nav, labels, listing names, forms
const mono = DM_Mono({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

// the chunky type: the PAW in the wordmark and the price tags
const display = Rubik({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "800", "900"],
});

export const metadata: Metadata = {
  title: "dePAWp",
  description: "Buy and sell with Princeton students.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${mono.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
