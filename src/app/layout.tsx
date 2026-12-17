import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "./globals.css";
import { Providers } from "@/components/providers";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Chandni Halls",
  description: "Banquet hall management prototype with sample data.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-CA" className={geist.variable}>
      <body>
        <a href="#main" className="no-print" style={{ position: "absolute", left: 8, top: 8 }}>
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
