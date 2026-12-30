import type { BirthSex } from "./astrology/bazi";
import type { BirthInput } from "./astrology/chart";
import { isValidDate, isValidTimeZone, type CalendarDate, type ClockTime } from "./astrology/time";
import { translator, type Lang } from "./i18n";
import { findCity, placeLabel } from "./places";

/**
 * ข้อมูลเกิดเก็บไว้ในส่วน #hash ของ URL ซึ่งเบราว์เซอร์ไม่ส่งไปที่เซิร์ฟเวอร์
 * จึงรีเฟรชหรือบุ๊กมาร์กผลได้โดยไม่มีการบันทึกข้อมูลส่วนตัวไว้ที่ใด
 */
export interface BirthRecord {
  firstName: string;
  lastName: string;
  date: CalendarDate;
  time: ClockTime | null;
  cityId: string | null;
  /** พิกัดที่กรอกเอง มีผลเหนือพิกัดของเมือง */
  custom: { lat: number; lng: number; timezone: string } | null;
  /** เพศกำเนิด ไม่บังคับ */
  sex?: BirthSex;
}

export const MIN_YEAR = 1900;
export const NAME_MAX = 60;

const pad = (n: number, width = 2) => String(n).padStart(width, "0");

export const formatTime = (t: ClockTime) => `${pad(t.hour)}:${pad(t.minute)}`;

/** รับ 0830, 8:30, 08.30 */
export function parseTime(text: string): ClockTime | null {
  const m = /^(\d{1,2})[:.]?(\d{2})$/.exec(text.trim());
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  return hour <= 23 && minute <= 59 ? { hour, minute } : null;
}

export function encodeBirth(r: BirthRecord): string {
  const p = new URLSearchParams();
  p.set("n", r.firstName);
  if (r.lastName) p.set("s", r.lastName);
  p.set("d", `${pad(r.date.year, 4)}-${pad(r.date.month)}-${pad(r.date.day)}`);
  if (r.time) p.set("t", formatTime(r.time));
  if (r.cityId) p.set("p", r.cityId);
  if (r.custom) {
    p.set("lat", String(r.custom.lat));
    p.set("lng", String(r.custom.lng));
    p.set("tz", r.custom.timezone);
  }
  if (r.sex) p.set("g", r.sex === "male" ? "m" : "f");
  return p.toString();
}

const inRange = (n: number, max: number) => Number.isFinite(n) && Math.abs(n) <= max;

export function decodeBirth(hash: string): BirthRecord | null {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  const firstName = (p.get("n") ?? "").trim().slice(0, NAME_MAX);
  const lastName = (p.get("s") ?? "").trim().slice(0, NAME_MAX);
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.get("d") ?? "");
  if (!d) return null;

  const date = { year: Number(d[1]), month: Number(d[2]), day: Number(d[3]) };
  if (!isValidDate(date) || date.year < MIN_YEAR) return null;

  const rawTime = p.get("t");
  const time = rawTime ? parseTime(rawTime) : null;
  if (rawTime && !time) return null;

  const cityId = p.get("p");
  if (cityId && !findCity(cityId)) return null;

  let custom: BirthRecord["custom"] = null;
  if (p.has("lat") || p.has("lng")) {
    const lat = Number(p.get("lat") || NaN);
    const lng = Number(p.get("lng") || NaN);
    const timezone = p.get("tz") ?? "";
    if (!inRange(lat, 90) || !inRange(lng, 180) || !timezone || !isValidTimeZone(timezone)) return null;
    custom = { lat, lng, timezone };
  }
  if (!cityId && !custom) return null;
  const sex = ({ m: "male", f: "female" } as const)[p.get("g") ?? ""];
  return { firstName, lastName, date, time, cityId, custom, ...(sex && { sex }) };
}

export function toBirthInput(r: BirthRecord, lang: Lang = "th"): BirthInput {
  const city = r.cityId ? findCity(r.cityId) : undefined;
  const label = city
    ? placeLabel(city, lang)
    : `${translator(lang)("พิกัด", "Coordinates")} ${r.custom!.lat}, ${r.custom!.lng}`;
  const { lat, lng, timezone } = r.custom ?? city!;
  return {
    firstName: r.firstName,
    lastName: r.lastName,
    date: r.date,
    time: r.time,
    place: { label, lat, lng, timezone },
    sex: r.sex,
  };
}
