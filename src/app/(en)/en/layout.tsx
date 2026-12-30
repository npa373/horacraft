import type { ReactNode } from "react";
import { SiteDocument } from "@/components/pages/SiteDocument";
import { siteMetadata, siteViewport } from "@/components/pages/metadata";

export const metadata = siteMetadata("en");
export const viewport = siteViewport;

export default function RootLayout({ children }: { children: ReactNode }) {
  return <SiteDocument lang="en">{children}</SiteDocument>;
}
