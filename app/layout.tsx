import type { Metadata } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const instrument = Instrument_Serif({ subsets: ["latin"], weight: ["400"], variable: "--font-instrument", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: { default: "RinnAPI — Payment infrastructure, routed clearly", template: "%s — RinnAPI" },
  description: "Payment API untuk bisnis Indonesia. Satu integrasi untuk QRIS, virtual account, kartu, dan e-wallet.",
  applicationName: "RinnAPI",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className={`${instrument.variable} ${inter.variable} ${mono.variable}`}>
        <a className="skip-link" href="#main">Lewati ke konten</a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
