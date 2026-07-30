import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import AppProviders from "@/components/providers/AppProviders";

export const metadata: Metadata = {
  title: "SocialVerse — Connect. Share. Belong.",
  description: "A Facebook-inspired social platform: feed, stories, groups, marketplace, messenger, watch and more.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased" suppressHydrationWarning>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
