import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { SiteShell } from "@/components/layout/site-shell";
import { ViewerProvider } from "@/components/viewer-provider";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: { default: "DevCommunity", template: "%s | DevCommunity" },
  description: "Technical writing from developers, organised by community and topic.",
};

/**
 * Reads no cookies or headers on purpose. If it did, every page below would
 * become dynamic and none could be static or ISR.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body className="font-sans antialiased">
        <ViewerProvider>
          <SiteShell>{children}</SiteShell>
        </ViewerProvider>
      </body>
    </html>
  );
}
