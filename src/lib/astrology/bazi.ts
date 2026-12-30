import { SearchSunLongitude, AstroTime, SunPosition } from "astronomy-engine";
import { mod } from "./constants";
import { addDays, zoneOffsetMs, zonedToUtc, type CalendarDate, type ClockTime } from "./time";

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
  elementCount: Record<BaziElement, number>;
  strength: BaziStrength;
  /** ธาตุที่ช่วยให้ดวงสมดุล เรียงตามลำดับการใช้ */
  favourable: BaziElement[];
  /** เวลาเกิดหลังหักเวลาออมแสง ต่างจากนาฬิกากี่นาที (0 = ไม่มีเวลาออมแสง) */
  dstMinutes: number;
  /** กิ่งของเสายามหากใช้เวลาสุริยะตามลองจิจูด มีค่าเฉพาะเมื่อต่างจากเสายามที่ใช้ */
  solarHourBranch: number | null;
  /** ไม่ทราบเวลาเกิด และวันนั้นเป็นวันเปลี่ยนสารทพอดี เสาเดือน (หรือปี) จึงอาจเป็นเสาก่อนหน้าหรือถัดไป */
  termUncertain: boolean;
}

export type BaziElement = "wood" | "fire" | "earth" | "metal" | "water";
export type BaziStrength = "strong" | "balanced" | "weak";

/** เรียงตามวงจรก่อเกิด ไม้ → ไฟ → ดิน → ทอง → น้ำ */
export const BAZI_ELEMENTS: readonly BaziElement[] = ["wood", "fire", "earth", "metal", "water"];
export const BAZI_ELEMENT_NAMES: Record<BaziElement, string> = {
  wood: "ไม้",
  fire: "ไฟ",
  earth: "ดิน",
  metal: "ทอง",
  water: "น้ำ",
};

/** ก้านแฝงในกิ่ง ตัวแรกคือพลังหลัก */
const HIDDEN_STEMS: readonly (readonly number[])[] = [
  [9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 6, 4], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0],
];
const HIDDEN_WEIGHTS: Record<number, readonly number[]> = { 1: [1], 2: [0.7, 0.3], 3: [0.6, 0.3, 0.1] };

/** ความสัมพันธ์ของธาตุอื่นต่อธาตุเจ้าชะตา (ย่อจากสิบเทพเป็นห้ากลุ่ม) */
export type GodGroup = "companion" | "output" | "wealth" | "officer" | "resource";
const GROUPS: readonly GodGroup[] = ["companion", "output", "wealth", "officer", "resource"];

export const groupOf = (dayMaster: number, element: BaziElement): GodGroup =>
  GROUPS[mod(BAZI_ELEMENTS.indexOf(element) - BAZI_ELEMENTS.indexOf(STEMS[dayMaster].element), 5)];

export const elementOfGroup = (dayMaster: number, group: GodGroup): BaziElement =>
  BAZI_ELEMENTS[mod(BAZI_ELEMENTS.indexOf(STEMS[dayMaster].element) + GROUPS.indexOf(group), 5)];

/** ก้านหลักที่แฝงในกิ่ง ใช้แทนพลังของกิ่งนั้น */
export const mainStemOf = (branch: number): number => HIDDEN_STEMS[branch][0];

/** สิบเทพ [ขั้วเดียวกับเจ้าชะตา, ขั้วต่างกัน] */
const GODS: Record<GodGroup, readonly [{ han: string; thai: string }, { han: string; thai: string }]> = {
  companion: [{ han: "比肩", thai: "เพื่อนเสมอไหล่" }, { han: "劫財", thai: "คู่แข่งแบ่งทรัพย์" }],
  output: [{ han: "食神", thai: "ผลงานและความสุข" }, { han: "傷官", thai: "ความคิดแหวกกรอบ" }],
  wealth: [{ han: "偏財", thai: "ลาภจร" }, { han: "正財", thai: "ทรัพย์ประจำ" }],
  officer: [{ han: "七殺", thai: "แรงกดดันและอำนาจ" }, { han: "正官", thai: "ตำแหน่งและวินัย" }],
  resource: [{ han: "偏印", thai: "ปัญญาเฉพาะทาง" }, { han: "正印", thai: "ผู้อุปถัมภ์" }],
};

export function tenGod(dayMaster: number, stem: number): { group: GodGroup; han: string; thai: string } {
  const group = groupOf(dayMaster, STEMS[stem].element);
  return { group, ...GODS[group][dayMaster % 2 === stem % 2 ? 0 : 1] };
}

/** กิ่งที่ปะทะกัน (六沖) อยู่ตรงข้ามกันหกตำแหน่ง */
export const clashes = (a: number, b: number) => mod(a - b, 12) === 6;
/** กิ่งคู่มิตร (六合) */
export const harmonyOf = (branch: number) => mod(1 - branch, 12);
/** กิ่งสามประสาน (三合) อีกสองกิ่ง */
export const trineOf = (branch: number): readonly [number, number] => [mod(branch + 4, 12), mod(branch + 8, 12)];

/**
 * ดิถีแข็งหรืออ่อน: เทียบน้ำหนักธาตุที่หนุน (ธาตุเดียวกันและธาตุที่ก่อเกิด) กับทั้งดวง
 * กิ่งเดือนมีน้ำหนักมากที่สุดเพราะเป็นฤดูที่เกิด เกณฑ์ตัวเลขเป็นของ HoraCraft
 */
function strengthOf(dayMaster: number, stems: number[], branches: { branch: number; weight: number }[]): BaziStrength {
  let support = 0;
  let total = 0;
  const add = (stem: number, weight: number) => {
    total += weight;
    const group = groupOf(dayMaster, STEMS[stem].element);
    if (group === "companion" || group === "resource") support += weight;
  };
  for (const s of stems) add(s, 1);
  for (const { branch, weight } of branches) {
    const hidden = HIDDEN_STEMS[branch];
    hidden.forEach((s, i) => add(s, weight * HIDDEN_WEIGHTS[hidden.length][i]));
  }
  const share = support / total;
  return share >= 0.5 ? "strong" : share <= 0.36 ? "weak" : "balanced";
}

const FAVOURABLE_GROUPS: Record<BaziStrength, readonly GodGroup[]> = {
  strong: ["output", "wealth", "officer"],
  balanced: ["output", "wealth"],
  weak: ["resource", "companion"],
};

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

/** ส่วนเวลาออมแสงที่บวกอยู่ ณ ขณะนั้น เทียบกับเวลามาตรฐานของปีเดียวกัน */
function dstOffsetMs(utcMs: number, year: number, timeZone: string): number {
  const now = zoneOffsetMs(utcMs, timeZone);
  const winter = zoneOffsetMs(Date.UTC(year, 0, 1), timeZone);
  const summer = zoneOffsetMs(Date.UTC(year, 6, 1), timeZone);
  // ผลต่างต่ำกว่า 20 นาทีคือการปรับเวลามาตรฐานถาวร (เช่น ไทย พ.ศ. 2463) ไม่ใช่เวลาออมแสง
  const diff = now - Math.min(winter, summer);
  return winter !== summer && diff >= 1_200_000 && diff <= 7_200_000 ? diff : 0;
}

const monthIndexAt = (utcMs: number) => Math.floor(mod(sunLongitude(utcMs) - TERM_OFFSET, 360) / 30);

const hourBranchOf = (hour: number) => Math.floor(mod(hour + 1, 24) / 2);

export function computeFourPillars(
  date: CalendarDate,
  time: ClockTime | null,
  timeZone: string,
  lng?: number,
): FourPillars {
  // ขณะเกิดจริงตามเวลาสากล ใช้เทียบกับสารทของปีและเดือน
  const instant = zonedToUtc(date, time ?? { hour: 12, minute: 0 }, timeZone).utcMs;

  // ปีเปลี่ยนที่ 立春 ไม่ใช่วันที่ 1 มกราคม
  const yearCode = instant < lichunInstant(date.year) ? date.year - 1 : date.year;
  const year: Pillar = { stem: mod(yearCode - 4, 10), branch: mod(yearCode - 4, 12) };

  // เดือนตามช่วงลองจิจูดดวงอาทิตย์ เดือนที่ 0 = ขาล ก้านเดือนตามสูตรห้าเสือ (五虎遁)
  const monthIndex = monthIndexAt(instant);
  const month: Pillar = {
    stem: mod((year.stem % 5) * 2 + 2 + monthIndex, 10),
    branch: mod(2 + monthIndex, 12),
  };

  // เสาวันและเสายามใช้เวลามาตรฐานของพื้นที่ คือหักเวลาออมแสงออกก่อน
  const dst = time ? dstOffsetMs(instant, date.year, timeZone) : 0;
  const clock = new Date(
    Date.UTC(date.year, date.month - 1, date.day, time?.hour ?? 12, time?.minute ?? 0) - dst,
  );
  const localDate = { year: clock.getUTCFullYear(), month: clock.getUTCMonth() + 1, day: clock.getUTCDate() };
  const localHour = clock.getUTCHours();

  // วันใหม่เริ่มยามจื่อ 23:00 น. และก้านยามตามสูตรห้าหนู (五鼠遁)
  const day = dayPillar(time && localHour >= 23 ? addDays(localDate, 1) : localDate);
  const hourBranch = hourBranchOf(localHour);
  const hour: Pillar | null = time ? { stem: mod((day.stem % 5) * 2 + hourBranch, 10), branch: hourBranch } : null;

  let solarHourBranch: number | null = null;
  if (time && lng !== undefined) {
    const solar = hourBranchOf(new Date(instant + lng * 240_000).getUTCHours());
    if (solar !== hourBranch) solarHourBranch = solar;
  }

  const pillars = [year, month, day, ...(hour ? [hour] : [])];
  const elementCount: Record<BaziElement, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  for (const p of pillars) {
    elementCount[STEMS[p.stem].element]++;
    elementCount[BRANCHES[p.branch].element]++;
  }

  const strength = strengthOf(
    day.stem,
    [year.stem, month.stem, ...(hour ? [hour.stem] : [])],
    pillars.map((p, i) => ({ branch: p.branch, weight: i === 1 ? 2.5 : 1 })),
  );

  return {
    year,
    month,
    day,
    hour,
    dayMaster: day.stem,
    elementCount,
    strength,
    favourable: FAVOURABLE_GROUPS[strength].map((g) => elementOfGroup(day.stem, g)),
    dstMinutes: dst / 60_000,
    solarHourBranch,
    termUncertain: !time && monthIndexAt(instant - 43_200_000) !== monthIndexAt(instant + 43_200_000),
  };
}

export type BirthSex = "male" | "female";

export interface LuckPillar {
  pillar: Pillar;
  /** อายุจริงเป็นปี (มีเศษ) */
  startAge: number;
  endAge: number;
}

/** วัยจรสิบปี (大運) */
export interface LuckCycle {
  forward: boolean;
  startAge: number;
  pillars: LuckPillar[];
}

const DAY_MS = 86_400_000;
const LUCK_COUNT = 9;

/**
 * วัยจรนับจากเสาเดือน เดินหน้าเมื่อชายเกิดปีหยางหรือหญิงเกิดปีหยิน นอกนั้นถอยหลัง
 * อายุเริ่ม = จำนวนวันจากเกิดถึงสารทถัดไป (หรือสารทก่อนหน้า) โดยสามวันเท่ากับหนึ่งปี
 */
export function computeLuckCycle(pillars: FourPillars, utcMs: number, sex: BirthSex): LuckCycle {
  const forward = (pillars.year.stem % 2 === 0) === (sex === "male");
  const target = mod(TERM_OFFSET + 30 * (monthIndexAt(utcMs) + (forward ? 1 : 0)), 360);
  // เดือนสุริยคติยาวไม่เกิน 32 วัน จึงพบสารทเพียงครั้งเดียวในช่วงที่ค้น
  const from = forward ? utcMs : utcMs - 33 * DAY_MS;
  const term = SearchSunLongitude(target, new AstroTime(new Date(from)), 34);
  if (!term) throw new Error("solar-term-not-found");
  const startAge = Math.abs(term.date.getTime() - utcMs) / (3 * DAY_MS);
  const step = forward ? 1 : -1;
  return {
    forward,
    startAge,
    pillars: Array.from({ length: LUCK_COUNT }, (_, i) => ({
      pillar: {
        stem: mod(pillars.month.stem + step * (i + 1), 10),
        branch: mod(pillars.month.branch + step * (i + 1), 12),
      },
      startAge: startAge + i * 10,
      endAge: startAge + (i + 1) * 10,
    })),
  };
}

/** ปีนักษัตรแบบปาจื้อที่กำลังอยู่ ณ วันนั้น ถ้ายังไม่ถึง 立春 นับเป็นปีก่อน */
export const baziYearOf = (date: CalendarDate): number =>
  Date.UTC(date.year, date.month - 1, date.day, 12) < lichunInstant(date.year) ? date.year - 1 : date.year;

/** เช่น 丙午 */
export const pillarHan = (p: Pillar) => STEMS[p.stem].han + BRANCHES[p.branch].han;

/** เช่น "ไฟหยาง" */
export const stemNature = (stem: number) => `${STEMS[stem].elementThai}${stem % 2 === 0 ? "หยาง" : "หยิน"}`;

/** เสาปีจรของปี ค.ศ. นั้น (เริ่มที่ 立春 ราว 4 กุมภาพันธ์) */
export const annualPillar = (year: number): Pillar => ({ stem: mod(year - 4, 10), branch: mod(year - 4, 12) });
