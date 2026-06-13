import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DAM Risk Assessment | Trust & Safety Platform",
  description:
    "Analyze suspicious messages and claims with DAM's verdict-first risk assessment tool. Instantly detect scam patterns, urgency tactics, and misleading content.",
  keywords: [
    "risk assessment",
    "scam detection",
    "trust and safety",
    "message analysis",
    "fraud detection",
  ],
  authors: [{ name: "DAM Trust & Safety Platform" }],
  robots: "noindex, nofollow",
  openGraph: {
    title: "DAM Risk Assessment",
    description: "Instant trust verdict for suspicious messages and claims.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans" suppressHydrationWarning>{children}</body>
    </html>
  );
}
