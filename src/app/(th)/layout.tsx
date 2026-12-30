import type { ReactNode } from "react";
import { SiteDocument } from "@/components/pages/SiteDocument";
import { siteMetadata, siteViewport } from "@/components/pages/metadata";

export const metadata = siteMetadata("th");
export const viewport = siteViewport;

export default function RootLayout({ children }: { children: ReactNode }) {
  return <SiteDocument lang="th">{children}</SiteDocument>;
}
