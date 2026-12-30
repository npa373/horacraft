import Link from "next/link";
import { homePath, translator, type Lang } from "@/lib/i18n";
import { DISCLAIMER, SITE_TAGLINE } from "@/lib/site";
import { LangSwitch } from "./LangSwitch";
import { Logo } from "./Logo";

export function SiteHeader({ lang }: { lang: Lang }) {
  return (
    <header className="border-b border-line">
      <div className="shell flex h-16 items-center justify-between gap-4">
        <Link href={homePath(lang)} aria-label={translator(lang)("HoraCraft หน้าแรก", "HoraCraft home")} className="-ml-1 flex rounded p-1">
          <Logo />
        </Link>
        <LangSwitch />
      </div>
    </header>
  );
}

export function SiteFooter({ lang }: { lang: Lang }) {
  const t = translator(lang);
  return (
    <footer className="mt-auto border-t border-line">
      <div className="shell grid gap-6 py-10 md:grid-cols-[1fr_2fr] md:gap-12">
        <div>
          <Logo />
          <p className="mt-3 text-[0.9375rem] text-mist">{SITE_TAGLINE[lang]}</p>
        </div>
        <div className="text-[0.9375rem] leading-relaxed text-mist">
          <p>{DISCLAIMER[lang]}</p>
          <p className="mt-3">{t("พิกัดเมืองจาก", "City coordinates from")}{" "}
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
