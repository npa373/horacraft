/** ภาษาของเว็บ ไทยอยู่ที่ / และอังกฤษอยู่ที่ /en */
export type Lang = "th" | "en";

/** เลือกข้อความตามภาษา เขียนสองภาษาไว้คู่กันตรงจุดที่ใช้ เช่น t("การเงิน", "Money") */
export type Translate = (th: string, en: string) => string;

const TRANSLATE: Record<Lang, Translate> = {
  th: (th) => th,
  en: (_, en) => en,
};

export const translator = (lang: Lang): Translate => TRANSLATE[lang];

export const homePath = (lang: Lang) => (lang === "en" ? "/en" : "/");
export const readingPath = (lang: Lang) => (lang === "en" ? "/en/reading" : "/reading");

/** หน้าเดียวกันในอีกภาษา */
export function switchPath(pathname: string, to: Lang): string {
  const base = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  if (to === "th") return base;
  return base === "/" ? "/en" : `/en${base}`;
}
