import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://inner-monologue.psyverse.fun"),
  title: "Inner Monologue · 心声 — What everyone secretly thought",
  description:
    "Describe a social moment. AI generates the unspoken thoughts of every person in the room — the parts they would never say out loud.",
  keywords: [
    "inner monologue",
    "unspoken thoughts",
    "social anxiety",
    "AI",
    "what they were really thinking",
    "心声",
    "潜台词",
    "社交焦虑",
  ],
  authors: [{ name: "Gewenbo", url: "https://psyverse.fun" }],
  alternates: {
    canonical: "/",
    languages: { en: "/", "zh-CN": "/", "x-default": "/" },
  },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "Inner Monologue · 心声" }],
    title: "Inner Monologue — What everyone secretly thought",
    description:
      "Describe a social moment. AI reveals the unspoken thoughts of every person in the room.",
    url: "https://inner-monologue.psyverse.fun/",
    siteName: "Psyverse",
    type: "website",
    locale: "en_US",
    alternateLocale: ["zh_CN"],
  },
  twitter: {
    images: ["/twitter-image.png"],
    card: "summary_large_image",
    title: "Inner Monologue · 心声",
    description: "What everyone secretly thought during this moment.",
  },
  robots: { index: true, follow: true },
  other: { "theme-color": "#8a6aff" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Noto+Serif+SC:wght@400;500&family=Noto+Sans+SC:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="grain">
        {children}
        <Script
          src="https://analytics-dashboard-two-blue.vercel.app/tracker.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
