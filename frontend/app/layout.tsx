import type { Metadata } from "next";
import "../styles/globals.css";
import { ReactNode } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { AppProviders } from "./providers";

export const metadata: Metadata = {
  title: "LinkedIn Jobs Scraper Dashboard",
  description: "Modern dashboard for managing scraped LinkedIn jobs."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProviders>
          <div className="page-wrapper">
            <Sidebar />
            <main className="page-content">{children}</main>
          </div>
        </AppProviders>
      </body>
    </html>
  );
}

