import { gregorianToBuddhistYear, type CalendarDate } from "./astrology/time";
import type { Lang } from "./i18n";

export const MONTHS: Record<Lang, readonly string[]> = {
  th: [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
  ],
  en: [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ],
};

export const WEEKDAYS: Record<Lang, readonly string[]> = {
  th: ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};

/** ปีตามปฏิทินของภาษานั้น ไทยใช้ พ.ศ. อังกฤษใช้ ค.ศ. */
export const yearIn = (lang: Lang, d: Pick<CalendarDate, "year" | "month">): number =>
  lang === "th" ? gregorianToBuddhistYear(d.year, d.month) : d.year;

/** 14 พฤษภาคม 2533 หรือ 14 May 1990 */
export const formatDate = (d: CalendarDate, lang: Lang = "th") => `${d.day} ${formatMonthYear(d, lang)}`;

export const formatMonthYear = (d: CalendarDate, lang: Lang = "th") =>
  `${MONTHS[lang][d.month - 1]} ${yearIn(lang, d)}`;

/** 23.5 → "23 ปี 6 เดือน" หรือ "23 years 6 months" */
export function formatAge(age: number, lang: Lang = "th"): string {
  let years = Math.floor(age + 1e-6);
  let months = Math.round((age - years) * 12);
  if (months === 12) {
    years++;
    months = 0;
  }
  const count = (n: number, th: string, en: string) => (lang === "th" ? `${n} ${th}` : `${n} ${en}${n === 1 ? "" : "s"}`);
  if (years === 0 && months > 0) return count(months, "เดือน", "month");
  const y = count(years, "ปี", "year");
  return months > 0 ? `${y} ${count(months, "เดือน", "month")}` : y;
}

/** 29.28 → 29°17′ */
export function formatDegree(degree: number): string {
  const total = Math.floor(degree * 60);
  return `${Math.floor(total / 60)}°${String(total % 60).padStart(2, "0")}′`;
}

export function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? "−" : "+";
  const total = Math.round(Math.abs(minutes) * 60);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `UTC${sign}${h}:${String(m).padStart(2, "0")}${s ? `:${String(s).padStart(2, "0")}` : ""}`;
}
