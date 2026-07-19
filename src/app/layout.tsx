import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Space_Grotesk, Inter, IBM_Plex_Mono } from "next/font/google";
import { ToastProvider } from "@/lib/toast";
import { Providers } from "./providers";
import "./globals.css";

const sg = Space_Grotesk({ subsets: ["latin"], variable: "--font-sg", weight: ["400", "500", "600", "700"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", weight: ["400", "500", "600", "700"] });
const plex = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-plex", weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: "FieldSync AI — Field service, synced.",
  description:
    "The AI dispatch board for trades. Bookings, smart routing, live GPS tracking and instant payouts for electricians, plumbers, HVAC and cleaning crews.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sg.variable} ${inter.variable} ${plex.variable}`}>
      <body className="bg-ink font-body text-neutral-200 antialiased">
        <Providers>
          <ToastProvider>{children}</ToastProvider>
        </Providers>
      </body>
    </html>
  );
}
