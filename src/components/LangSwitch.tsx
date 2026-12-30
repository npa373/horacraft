"use client";

import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { switchPath, type Lang } from "@/lib/i18n";
import { useLang } from "./Lang";

const OPTIONS: readonly { lang: Lang; label: string; name: string }[] = [
  { lang: "th", label: "ไทย", name: "ภาษาไทย" },
  { lang: "en", label: "EN", name: "English" },
];

/** สลับภาษาโดยอยู่หน้าเดิม พาข้อมูลเกิดใน #hash ไปด้วย */
export function LangSwitch() {
  const { lang: current } = useLang();
  const pathname = usePathname();

  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !window.location.hash) return;
    e.preventDefault();
    window.location.assign(e.currentTarget.href + window.location.hash);
  };

  return (
    <nav aria-label="ภาษา / Language" className="flex rounded border border-[#4a5468] p-0.5 text-[0.9375rem]">
      {OPTIONS.map(({ lang, label, name }) =>
        lang === current ? (
          <span
            key={lang}
            lang={lang}
            aria-current="true"
            className="grid min-h-9 min-w-12 place-content-center rounded-sm bg-gold px-3 font-medium text-midnight"
          >
            {label}
          </span>
        ) : (
          <a
            key={lang}
            href={switchPath(pathname, lang)}
            lang={lang}
            hrefLang={lang}
            aria-label={name}
            onClick={go}
            className="grid min-h-9 min-w-12 place-content-center rounded-sm px-3 text-mist hover:text-ivory"
          >
            {label}
          </a>
        ),
      )}
    </nav>
  );
}
