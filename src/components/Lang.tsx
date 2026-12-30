"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { translator, type Lang } from "@/lib/i18n";
import { namesOf } from "@/lib/i18n/names";

const LangContext = createContext<Lang>("th");

/** ภาษาของทั้งหน้า กำหนดครั้งเดียวที่ root layout ของแต่ละภาษา */
export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext value={lang}>{children}</LangContext>;
}

/** t เลือกข้อความ, n ให้ชื่อดาว ราศี ภพ ตามภาษาของหน้า */
export function useLang() {
  const lang = useContext(LangContext);
  return useMemo(() => ({ lang, t: translator(lang), n: namesOf(lang) }), [lang]);
}
