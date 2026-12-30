import type { ThaksaPlanet } from "./constants";

export interface CalendarDate {
  /** ปี ค.ศ. */
  year: number;
  month: number;
  day: number;
}

export interface ClockTime {
  hour: number;
  minute: number;
}

/* ---------- พ.ศ. / ค.ศ. ---------- */

export type YearConversion =
  | { ok: true; year: number; oldNewYear: boolean }
  | { ok: false; reason: "missing-months-2483" };

/**
 * แปลง พ.ศ. เป็น ค.ศ. โดยคำนึงว่าก่อน พ.ศ. 2484 ไทยขึ้นปีใหม่วันที่ 1 เมษายน
 * เดือนมกราคม–มีนาคมของปี พ.ศ. นั้น ๆ จึงตกในปี ค.ศ. ถัดไป
 * ส่วน พ.ศ. 2483 มีเพียงเมษายน–ธันวาคม
 */
export function buddhistToGregorianYear(beYear: number, month: number): YearConversion {
  if (beYear <= 2483 && month <= 3) {
    if (beYear === 2483) return { ok: false, reason: "missing-months-2483" };
    return { ok: true, year: beYear - 542, oldNewYear: true };
  }
  return { ok: true, year: beYear - 543, oldNewYear: false };
}

/** แปลง ค.ศ. เป็น พ.ศ. ตามปีที่ใช้จริงในขณะนั้น */
export function gregorianToBuddhistYear(year: number, month: number): number {
  return year <= 1940 && month <= 3 ? year + 542 : year + 543;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function isValidDate({ year, month, day }: CalendarDate): boolean {
  return (
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth(year, month)
  );
}

export function addDays(date: CalendarDate, days: number): CalendarDate {
  const d = new Date(Date.UTC(date.year, date.month - 1, date.day + days));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

/** 0 = อาทิตย์ … 6 = เสาร์ */
export function weekdayOf(date: CalendarDate): number {
  return new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay();
}

/* ---------- เขตเวลา ---------- */

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone,
      calendar: "gregory",
      numberingSystem: "latn",
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formatters.set(timeZone, f);
  }
  return f;
}

export function isValidTimeZone(timeZone: string): boolean {
  try {
    formatterFor(timeZone);
    return true;
  } catch {
    return false;
  }
}

/** ส่วนต่างจาก UTC (มิลลิวินาที) ของเขตเวลา ณ ขณะ utcMs รวมประวัติ DST และเวลาท้องถิ่นเดิม */
export function zoneOffsetMs(utcMs: number, timeZone: string): number {
  const parts: Record<string, number> = {};
  for (const p of formatterFor(timeZone).formatToParts(new Date(utcMs))) {
    if (p.type !== "literal") parts[p.type] = Number(p.value);
  }
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

export interface ZonedInstant {
  utcMs: number;
  offsetMinutes: number;
  /**
   * exact = เวลาปกติ, ambiguous = เวลาที่เกิดซ้ำสองครั้งตอนหมุนนาฬิกากลับ (ใช้ครั้งแรก),
   * skipped = เวลาที่ถูกข้ามตอนหมุนนาฬิกาไปข้างหน้า
   */
  resolution: "exact" | "ambiguous" | "skipped";
}

const DAY_MS = 86_400_000;

export function zonedToUtc(date: CalendarDate, time: ClockTime, timeZone: string): ZonedInstant {
  const local = Date.UTC(date.year, date.month - 1, date.day, time.hour, time.minute);
  const before = zoneOffsetMs(local - DAY_MS, timeZone);
  const after = zoneOffsetMs(local + DAY_MS, timeZone);
  const matches = [...new Set([before, after])]
    .map((offset) => ({ offset, utcMs: local - offset }))
    .filter((c) => zoneOffsetMs(c.utcMs, timeZone) === c.offset)
    .sort((a, b) => a.utcMs - b.utcMs);

  if (matches.length === 0) {
    return { utcMs: local - before, offsetMinutes: before / 60_000, resolution: "skipped" };
  }
  return {
    utcMs: matches[0].utcMs,
    offsetMinutes: matches[0].offset / 60_000,
    resolution: matches.length > 1 ? "ambiguous" : "exact",
  };
}

/* ---------- วันเกิดแบบไทย ---------- */

export interface ThaiBirthDay {
  /** 0 = อาทิตย์ … 6 = เสาร์ หลังปรับให้วันใหม่เริ่ม 06:00 น. */
  weekday: number;
  /** ดาวประจำวันเกิด พุธกลางคืนคือราหู */
  planet: ThaksaPlanet;
  isWednesdayNight: boolean;
  /** เกิดก่อน 06:00 น. จึงนับเป็นวันก่อนหน้า */
  rolledBack: boolean;
  label: string;
}

const WEEKDAY_PLANET: readonly ThaksaPlanet[] = [1, 2, 3, 4, 5, 6, 7];
const WEEKDAY_NAMES = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];

/** วันใหม่เริ่ม 06:00 น. และวันพุธแบ่งเป็นกลางวัน (06:00–17:59) กับกลางคืน (18:00–05:59) */
export function thaiBirthDay(date: CalendarDate, time: ClockTime | null): ThaiBirthDay {
  const rolledBack = time !== null && time.hour < 6;
  const weekday = weekdayOf(rolledBack ? addDays(date, -1) : date);
  const isNight = time !== null && (time.hour >= 18 || time.hour < 6);
  const isWednesdayNight = weekday === 3 && isNight;
  return {
    weekday,
    planet: isWednesdayNight ? 8 : WEEKDAY_PLANET[weekday],
    isWednesdayNight,
    rolledBack,
    label:
      weekday === 3
        ? isWednesdayNight
          ? "วันพุธกลางคืน"
          : "วันพุธกลางวัน"
        : `วัน${WEEKDAY_NAMES[weekday]}`,
  };
}
