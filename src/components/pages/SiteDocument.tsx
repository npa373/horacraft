import type { ReactNode } from "react";
import { LangProvider } from "@/components/Lang";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import type { Lang } from "@/lib/i18n";
import { htmlClass } from "./fonts";
import "@/app/globals.css";

/** เอกสาร HTML ทั้งหน้า แต่ละภาษามี root layout ของตัวเองเพื่อให้ <html lang> ถูกต้อง */
export function SiteDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} className={htmlClass}>
      <body className="flex min-h-dvh flex-col">
        <LangProvider lang={lang}>
          <SiteHeader lang={lang} />
          {children}
          <SiteFooter lang={lang} />
        </LangProvider>
      </body>
    </html>
  );
}
