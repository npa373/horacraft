import type {
  BhumiId,
  CalendarDate,
  NatalChart,
  PlanetRelation,
  ThaksaPlanet,
} from "@/lib/astrology";
import type { Trend } from "./corpus/timeline";

export type { Trend };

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
  /** ช่วงปี พ.ศ. */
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

export interface Reading {
  overview: OverviewReading;
  finance: ThemeReading;
  love: ThemeReading;
  health: ThemeReading;
  family: ThemeReading;
  timeline: TimelineReading;
}

export interface ReadingContext {
  chart: NatalChart;
  /** วันที่ของผู้อ่าน ใช้หาอายุปัจจุบัน */
  today: CalendarDate;
}

/**
 * จุดต่อสำหรับเปลี่ยนแหล่งคำทำนาย ผลลัพธ์เป็นข้อมูลล้วน (JSON) หน้าจอจึงไม่ต้องแก้
 * เมื่อสลับจากคลังคำทำนายในโค้ดไปเป็น AI API
 */
export interface ReadingProvider {
  id: string;
  generate(context: ReadingContext): Promise<Reading>;
}
