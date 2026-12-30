import { SearchSunLongitude, AstroTime, SunPosition } from "astronomy-engine";
import { mod } from "./constants";
import { zonedToUtc, type CalendarDate, type ClockTime } from "./time";

/**
 * ซื่อจู่ปาจื้อ (四柱八字) เสาทั้งสี่จากวัน เดือน ปี และเวลาเกิด
 * ปีและเดือนเปลี่ยนตามเทอมสุริยคติ (ลองจิจูดดวงอาทิตย์) ไม่ใช่วันปฏิทิน
 */

export const STEMS = [
  { han: "甲", thai: "เจี่ย", element: "wood", elementThai: "ไม้" },
  { han: "乙", thai: "อี่", element: "wood", elementThai: "ไม้" },
  { han: "丙", thai: "ปิ่ง", element: "fire", elementThai: "ไฟ" },
  { han: "丁", thai: "ติง", element: "fire", elementThai: "ไฟ" },
  { han: "戊", thai: "อู้", element: "earth", elementThai: "ดิน" },
  { han: "己", thai: "จี่", element: "earth", elementThai: "ดิน" },
  { han: "庚", thai: "เกิง", element: "metal", elementThai: "ทอง" },
  { han: "辛", thai: "ซิน", element: "metal", elementThai: "ทอง" },
  { han: "壬", thai: "เหริน", element: "water", elementThai: "น้ำ" },
  { han: "癸", thai: "กุ่ย", element: "water", elementThai: "น้ำ" },
] as const;

export const BRANCHES = [
  { han: "子", thai: "จื่อ", animal: "ชวด", element: "water", elementThai: "น้ำ" },
  { han: "丑", thai: "โฉ่ว", animal: "ฉลู", element: "earth", elementThai: "ดิน" },
  { han: "寅", thai: "หยิน", animal: "ขาล", element: "wood", elementThai: "ไม้" },
  { han: "卯", thai: "เหม่า", animal: "เถาะ", element: "wood", elementThai: "ไม้" },
  { han: "辰", thai: "เฉิน", animal: "มะโรง", element: "earth", elementThai: "ดิน" },
  { han: "巳", thai: "ซื่อ", animal: "มะเส็ง", element: "fire", elementThai: "ไฟ" },
  { han: "午", thai: "อู่", animal: "มะเมีย", element: "fire", elementThai: "ไฟ" },
  { han: "未", thai: "เว่ย", animal: "มะแม", element: "earth", elementThai: "ดิน" },
  { han: "申", thai: "เซิน", animal: "วอก", element: "metal", elementThai: "ทอง" },
  { han: "酉", thai: "โหย่ว", animal: "ระกา", element: "metal", elementThai: "ทอง" },
  { han: "戌", thai: "ซวี", animal: "จอ", element: "earth", elementThai: "ดิน" },
  { han: "亥", thai: "ไห้", animal: "กุน", element: "water", elementThai: "น้ำ" },
] as const;

export interface Pillar {
  stem: number;
  branch: number;
}

export interface FourPillars {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  /** null เมื่อไม่ทราบเวลาเกิด */
  hour: Pillar | null;
  /** ธาตุของเจ้าชะตา คือธาตุของเสาวัน */
  dayMaster: number;
  /** นับธาตุจากตัวอักษรทั้งแปดตัว (ทุกเสาที่ทราบเวลา) */
  elementCount: Record<"wood" | "fire" | "earth" | "metal" | "water", number>;
}

/** ลองจิจูดดวงอาทิตย์ (ตามฤดูกาล) หน่วยองศา 0–360 */
const sunLongitude = (utcMs: number) => mod(SunPosition(new AstroTime(new Date(utcMs))).elon, 360);

/** เริ่มเดือนที่ลองจิจูด 315° (立春) เดือนนั้นคือเดือนเสือ = กิ่งที่ 2 */
const TERM_OFFSET = 315;

/** ปีใหม่ของปีปฏิทินตามจีนคือวันที่ดวงอาทิตย์ถึง 315° (立春) */
function lichunInstant(year: number): number {
  const start = new AstroTime(new Date(Date.UTC(year, 0, 1)));
  const found = SearchSunLongitude(TERM_OFFSET, start, 60);
  if (!found) throw new Error("lichun-not-found");
  return found.date.getTime();
}

/** หมายเลขวันแบบ Julian Day ของวันปฏิทินเกรกอเรียน */
const julianDayNumber = (d: CalendarDate) => {
  const a = Math.floor((14 - d.month) / 12);
  const y = d.year + 4800 - a;
  const m = d.month + 12 * a - 3;
  return d.day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
};

/** เสาวันจากหมายเลขวันอ้างอิง 2000-01-07 = 甲子 */
export function dayPillar(date: CalendarDate): Pillar {
  const index = mod(julianDayNumber(date) + 49, 60);
  return { stem: index % 10, branch: index % 12 };
}

export function computeFourPillars(
  date: CalendarDate,
  time: ClockTime | null,
  timeZone: string,
): FourPillars {
  // ช่วงนาทีที่เกิดคือเวลาสากลจริง ใช้เทียบกับเทอม 立春 และเทอมเดือน
  const instant = zonedToUtc(date, time ?? { hour: 12, minute: 0 }, timeZone).utcMs;
  const lambda = sunLongitude(instant);

  // ปีเปลี่ยนที่ 立春 ไม่ใช่วันที่ 1 มกราคม
  const yearCode = instant < lichunInstant(date.year) ? date.year - 1 : date.year;
  const yearStem = mod(yearCode - 4, 10);
  const yearBranch = mod(yearCode - 4, 12);

  // เดือนตามช่วงลองจิจูดดวงอาทิตย์ เดือนที่ 0 = เสือ (กิ่ง 2)
  const monthIndex = Math.floor(mod(lambda - TERM_OFFSET, 360) / 30);
  const monthBranch = mod(2 + monthIndex, 12);
  // ห้าเสือควบห้าปี (五虎遁): ปีที่ลงต้นด้วยกาจะเริ่มเดือนเสือที่ปิ่ง
  const monthStemStart = mod((yearStem % 5) * 2 + 2, 10);
  const monthStem = mod(monthStemStart + monthIndex, 10);

  // เวลาเที่ยงคืนถึงตี 1 เป็นชั่วโมงจื่อ เสาวันเปลี่ยนที่ 23:00 แบบจื่อดึก
  const late = time !== null && time.hour >= 23;
  const dayDate = late ? addOneDay(date) : date;
  const day = dayPillar(dayDate);

  let hour: Pillar | null = null;
  if (time) {
    const hourBranch = Math.floor(((time.hour + 1) % 24) / 2);
    // ห้าหนูควบห้าวัน (五鼠遁): วันที่ลงต้นด้วยกาจะเริ่มชั่วโมงจื่อที่กาจื่อ
    const hourStemStart = mod((day.stem % 5) * 2, 10);
    hour = { stem: mod(hourStemStart + hourBranch, 10), branch: hourBranch };
  }

  const pillars: Pillar[] = [
    { stem: yearStem, branch: yearBranch },
    { stem: monthStem, branch: monthBranch },
    day,
    ...(hour ? [hour] : []),
  ];
  const elementCount = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  for (const p of pillars) {
    elementCount[STEMS[p.stem].element]++;
    elementCount[BRANCHES[p.branch].element]++;
  }

  return {
    year: { stem: yearStem, branch: yearBranch },
    month: { stem: monthStem, branch: monthBranch },
    day,
    hour,
    dayMaster: day.stem,
    elementCount,
  };
}

function addOneDay(d: CalendarDate): CalendarDate {
  const next = new Date(Date.UTC(d.year, d.month - 1, d.day + 1));
  return { year: next.getUTCFullYear(), month: next.getUTCMonth() + 1, day: next.getUTCDate() };
}
