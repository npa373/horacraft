import { gregorianToBuddhistYear, type CalendarDate } from "./astrology/time";

export const THAI_MONTHS = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
] as const;

export const WEEKDAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"] as const;

/** 14 พฤษภาคม 2533 */
export const formatThaiDate = (d: CalendarDate) =>
  `${d.day} ${THAI_MONTHS[d.month - 1]} ${gregorianToBuddhistYear(d.year, d.month)}`;

export const formatMonthYear = (d: CalendarDate) =>
  `${THAI_MONTHS[d.month - 1]} ${gregorianToBuddhistYear(d.year, d.month)}`;

/** 23.5 → "23 ปี 6 เดือน" */
export function formatAge(age: number): string {
  let years = Math.floor(age + 1e-6);
  let months = Math.round((age - years) * 12);
  if (months === 12) {
    years++;
    months = 0;
  }
  if (years === 0 && months > 0) return `${months} เดือน`;
  return months > 0 ? `${years} ปี ${months} เดือน` : `${years} ปี`;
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
