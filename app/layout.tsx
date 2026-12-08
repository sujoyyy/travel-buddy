import type { Metadata } from "next";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { LenisProvider } from "@/components/layout/LenisProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "TravelBuddy — Your Personal AI Travel Companion",
  description:
    "Plan thoughtful, personalized journeys across India and beyond with TravelBuddy, your AI-powered travel planning companion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-cream text-navy font-sans antialiased selection:bg-forest/15 selection:text-forest">
        <LenisProvider />
        <SiteNavbar />
        {children}
      </body>
    </html>
  );
}
