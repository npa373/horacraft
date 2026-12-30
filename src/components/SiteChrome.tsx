import Link from "next/link";
import { DISCLAIMER, SITE_TAGLINE } from "@/lib/site";
import { Logo } from "./Logo";

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="shell flex h-16 items-center">
        <Link href="/" aria-label="HoraCraft หน้าแรก" className="-ml-1 flex rounded p-1">
          <Logo />
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="shell grid gap-6 py-10 md:grid-cols-[1fr_2fr] md:gap-12">
        <div>
          <Logo />
          <p className="mt-3 text-[0.9375rem] text-mist">{SITE_TAGLINE}</p>
        </div>
        <div className="text-[0.9375rem] leading-relaxed text-mist">
          <p>{DISCLAIMER}</p>
          <p className="mt-3">
            พิกัดเมืองจาก{" "}
            <a href="https://www.geonames.org/" className="underline underline-offset-4 hover:text-ivory">
              GeoNames
            </a>{" "}
            (CC BY 4.0)
          </p>
        </div>
      </div>
    </footer>
  );
}
