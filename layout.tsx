import type { Metadata } from "next";
import "./globals.css";
import {Providers} from "@/components/providers";
export const metadata: Metadata = {
  metadataBase: new URL("https://dfinaxvest.com"),
  title: "DFINAXVEST | Online Banking",
  description: "DFINAXVEST digital platform. Contact: info@dfinaxvest.com.",
  alternates: { canonical: "https://dfinaxvest.com" },
  openGraph: { title: "DFINAXVEST | Online Banking", description: "DFINAXVEST digital platform", url: "https://dfinaxvest.com", siteName: "DFINAXVEST", type: "website" },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><Providers>{children}</Providers></body></html>; }
