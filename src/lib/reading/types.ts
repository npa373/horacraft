import type {
  BhumiId,
  CalendarDate,
  NatalChart,
  Pillar,
  PlanetRelation,
  ThaksaPlanet,
} from "@/lib/astrology";
import type { Lang } from "@/lib/i18n";
import type { Trend } from "./corpus/timeline";
import type { TransitReading } from "./transits";

export type { Trend, TransitReading };

export interface ReadingBlock {
  heading: string;
  /** ที่มาทางโหราศาสตร์ของคำทำนายย่อหน้านี้ */
  basis?: string;
  paragraphs: string[];
  items?: string[];
}

export interface ThemeReading {
  /** หนึ่งย่อหน้าสรุป ใช้ตอนคัดลอก */
  summary: string;
  blocks: ReadingBlock[];
  note?: string;
}

export interface NameReading {
  dominant: { bhumi: BhumiId; text: string }[];
  initial: string | null;
  kalakini: { level: "none" | "light" | "heavy" | "vowel"; text: string };
  scriptNote: string | null;
}

export interface OverviewReading extends ThemeReading {
  epithet: string;
  definition: string;
  strengths: string[];
  cautions: string[];
  name: NameReading | null;
}

export interface BandPeriod {
  planet: ThaksaPlanet;
  startAge: number;
  endAge: number;
}

export interface LifeBand {
  label: string;
  stage: string;
  startAge: number;
  endAge: number;
  /** ช่วงปี พ.ศ. (ไทย) หรือ ค.ศ. (อังกฤษ) */
  years: string;
  score: number;
  trend: Trend;
  topic: string;
  periods: BandPeriod[];
  turningPoints: { age: number; year: number; planet: ThaksaPlanet; title: string }[];
  paragraphs: string[];
  closing: { label: string; text: string };
  status: "past" | "current" | "future";
}

export interface RhythmPoint {
  startAge: number;
  endAge: number;
  score: number;
  planet: ThaksaPlanet;
  sub: ThaksaPlanet;
}

export interface CurrentPeriod {
  age: number;
  planet: ThaksaPlanet;
  title: string;
  startAge: number;
  endAge: number;
  sub: ThaksaPlanet;
  relation: PlanetRelation;
  subEnds: CalendarDate;
  mainEnds: CalendarDate;
  nextPlanet: ThaksaPlanet;
  score: number;
  trend: Trend;
  paragraphs: string[];
}

export interface TimelineReading {
  summary: string;
  bands: LifeBand[];
  rhythm: RhythmPoint[];
  current: CurrentPeriod;
}

/** โหมดการอ่าน: โหราศาสตร์ไทย (นิรายนะ) สากล (สายนะ) หรือจีน (ซื่อจู่ปาจื้อ) */
export type SystemMode = "thai" | "western" | "chinese";

export interface WesternEvent {
  kind: "jupiter" | "saturn" | "uranus";
  title: string;
  /** ช่วงอายุโดยประมาณ */
  startAge: number;
  endAge: number;
  text: string;
  status: "past" | "current" | "future";
}

export interface WesternStage {
  label: string;
  startAge: number;
  endAge: number;
  text: string;
  status: "past" | "current" | "future";
}

export interface WesternTimelineReading {
  summary: string;
  /** อายุจริงของผู้อ่านตามวันที่วันนี้ */
  age: number;
  stages: WesternStage[];
  events: WesternEvent[];
}

/** โหราศาสตร์สากล มีโครงสร้างเดียวกับโหมดไทย เพื่อให้หน้าจอใช้ส่วนประกอบเดิมได้ */
export interface WesternReading {
  overview: OverviewReading;
  finance: ThemeReading;
  love: ThemeReading;
  health: ThemeReading;
  family: ThemeReading;
  timeline: WesternTimelineReading;
}

/** ปีจรแบบจีน เริ่มราว 4 กุมภาพันธ์ของปีนั้น */
export interface ChineseYear {
  /** ปี ค.ศ. */
  year: number;
  pillar: Pillar;
  title: string;
  text: string;
  /** ความสัมพันธ์ของนักษัตรปีจรกับดวง เช่น ปีชง */
  relations: string[];
  status: "current" | "future";
}

/** วัยจรสิบปี (大運) */
export interface ChineseDecade {
  pillar: Pillar;
  startAge: number;
  endAge: number;
  starts: CalendarDate;
  ends: CalendarDate;
  title: string;
  /** แรงหนุนต่อดวง นับจากก้านและกิ่งที่เป็นธาตุเสริม */
  support: string;
  /** ห้าปีแรกอ่านจากก้าน ห้าปีหลังอ่านจากกิ่ง */
  firstHalf: string;
  secondHalf: string;
  relations: string[];
  status: "past" | "current" | "future";
}

export interface ChineseTimelineReading {
  summary: string;
  age: number;
  /** null เมื่อไม่ได้ระบุเพศกำเนิด */
  luck: { summary: string; decades: ChineseDecade[] } | null;
  stages: WesternStage[];
  years: ChineseYear[];
}

export interface ChineseReading {
  overview: OverviewReading;
  finance: ThemeReading;
  love: ThemeReading;
  health: ThemeReading;
  family: ThemeReading;
  timeline: ChineseTimelineReading;
}

export interface Reading {
  overview: OverviewReading;
  finance: ThemeReading;
  love: ThemeReading;
  health: ThemeReading;
  family: ThemeReading;
  timeline: TimelineReading;
  transits: TransitReading;
  western: WesternReading;
  chinese: ChineseReading;
}

export interface ReadingContext {
  chart: NatalChart;
  /** วันที่ของผู้อ่าน ใช้หาอายุปัจจุบัน */
  today: CalendarDate;
  /** ภาษาของคำทำนาย ค่าเริ่มต้นคือไทย */
  lang?: Lang;
}

/**
 * จุดต่อสำหรับเปลี่ยนแหล่งคำทำนาย ผลลัพธ์เป็นข้อมูลล้วน (JSON) หน้าจอจึงไม่ต้องแก้
 * เมื่อสลับจากคลังคำทำนายในโค้ดไปเป็น AI API
 */
export interface ReadingProvider {
  id: string;
  generate(context: ReadingContext): Promise<Reading>;
}
