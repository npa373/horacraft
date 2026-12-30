import {
  CYCLE_YEARS,
  PLANETS,
  ageOn,
  dateAtAge,
  gregorianToBuddhistYear,
  lifePeriods,
  periodAt,
  planetIn,
  rhythmScores,
  type LifePeriod,
  type NatalChart,
  type ThaksaPlanet,
} from "@/lib/astrology";
import { formatMonthYear } from "@/lib/format";
import {
  BAND_TEXT,
  BHUMI_PERIOD,
  HOUSE_FOCUS,
  PERIOD_TEXT,
  RELATION_TEXT,
  SUB_PLANET_TEXT,
  type Stage,
  type Trend,
} from "./corpus/timeline";
import type {
  BandPeriod,
  CurrentPeriod,
  LifeBand,
  ReadingContext,
  RhythmPoint,
  TimelineReading,
} from "./types";

export const TREND_LABEL: Record<Trend, string> = {
  rise: "จังหวะขาขึ้น",
  steady: "จังหวะทรงตัว",
  guard: "จังหวะตั้งรับ",
};

const BANDS: readonly { label: string; stage: string; from: number; to: number; age: Stage }[] = [
  { label: "0–20 ปี", stage: "วัยวางราก", from: 0, to: 21, age: "youth" },
  { label: "21–30 ปี", stage: "วัยเริ่มต้นชีวิต", from: 21, to: 31, age: "adult" },
  { label: "31–40 ปี", stage: "วัยสร้างตัว", from: 31, to: 41, age: "adult" },
  { label: "41–50 ปี", stage: "วัยเก็บเกี่ยว", from: 41, to: 51, age: "adult" },
  { label: "51–60 ปี", stage: "วัยบารมี", from: 51, to: 61, age: "adult" },
  { label: "61 ปีขึ้นไป", stage: "วัยบั้นปลาย", from: 61, to: 90, age: "elder" },
];

export const trendOf = (score: number): Trend =>
  score >= 55 ? "rise" : score <= 47 ? "guard" : "steady";

/** ระดับจังหวะของทุกช่วงดาวแทรกตลอด 108 ปี */
const rhythmPoints = (chart: NatalChart, periods: LifePeriod[]): RhythmPoint[] =>
  rhythmScores(chart, periods).map(({ main, sub, score }) => ({
    startAge: sub.startAge,
    endAge: sub.endAge,
    score,
    planet: main.planet,
    sub: sub.planet,
  }));

const overlap = (a: { startAge: number; endAge: number }, from: number, to: number) =>
  Math.max(0, Math.min(a.endAge, to) - Math.max(a.startAge, from));

function averageScore(points: RhythmPoint[], from: number, to: number): number {
  let sum = 0;
  for (const p of points) sum += p.score * overlap(p, from, to);
  return Math.round(sum / (to - from));
}

const houseFocus = (chart: NatalChart, planet: LifePeriod["planet"], trend: Trend) => {
  const focus = HOUSE_FOCUS[planetIn(chart, planet).house];
  return { topic: focus.topic, text: trend === "guard" ? focus.guard : focus.rise };
};

const longest = <T extends { startAge: number; endAge: number }>(list: T[], from: number, to: number) =>
  list.reduce((a, b) => (overlap(b, from, to) > overlap(a, from, to) ? b : a));

/**
 * ดาวที่ใช้เล่าเรื่องของช่วงวัย ปกติคือดาวที่เสวยอายุนานที่สุดในช่วงนั้น
 * ถ้าดาวดวงนั้นเล่าไปแล้ว (เช่น ศุกร์เสวย 21 ปี คร่อมหลายช่วง) หรือสถิตภพที่เล่าไปแล้ว
 * จะหาเรื่องเด่นจากดาวที่แทรกนานที่สุดซึ่งยังไม่ซ้ำ เพื่อให้แต่ละช่วงบอกสิ่งที่ต่างกันจริง
 */
function leadPlanets(
  inside: LifePeriod[],
  [from, to]: [number, number],
  told: { planets: Set<ThaksaPlanet>; houses: Set<number> },
  houseOf: (planet: ThaksaPlanet) => number,
) {
  const fresh = inside.filter((p) => !told.planets.has(p.planet) && overlap(p, from, to) >= 2);
  const main = longest(inside, from, to);
  const primary = told.planets.has(main.planet) && fresh.length ? longest(fresh, from, to) : main;
  const isNew = !told.planets.has(primary.planet);
  if (isNew && !told.houses.has(houseOf(primary.planet))) return { primary, isNew, sub: null };

  const subs = primary.subs.filter((s) => s.planet !== primary.planet && overlap(s, from, to) > 0.3);
  const unseen = subs.filter((s) => !told.houses.has(houseOf(s.planet)));
  const pool = unseen.length ? unseen : isNew ? [] : subs;
  return { primary, isNew, sub: pool.length ? longest(pool, from, to).planet : null };
}

export function buildTimeline({ chart, today }: ReadingContext): TimelineReading {
  const birth = chart.input.date;
  const age = Math.max(0, ageOn(birth, today));
  const periods = lifePeriods(chart.day.planet);
  const points = rhythmPoints(chart, periods);
  const lastAge = age > 88 ? CYCLE_YEARS : 90;
  const yearAt = (a: number) => {
    const d = dateAtAge(birth, a);
    return gregorianToBuddhistYear(d.year, d.month);
  };

  const houseOf = (planet: ThaksaPlanet) => planetIn(chart, planet).house;
  const told = { planets: new Set<ThaksaPlanet>(), houses: new Set<number>() };
  const bands = BANDS.map((band, i): LifeBand => {
    const to = i === BANDS.length - 1 ? lastAge : band.to;
    const score = averageScore(points, band.from, to);
    const trend = trendOf(score);
    const inside = periods.filter((p) => overlap(p, band.from, to) > 0.05);
    const { primary, isNew, sub } = leadPlanets(inside, [band.from, to], told, houseOf);
    const lead = sub ?? primary.planet;
    told.planets.add(primary.planet);
    told.houses.add(houseOf(lead));
    const status =
      age >= to ? "past" : age >= band.from ? "current" : "future";
    const focus = houseFocus(chart, lead, trend);
    const text = BAND_TEXT[i][trend];
    const isLast = i === BANDS.length - 1;

    return {
      label: band.label,
      stage: band.stage,
      startAge: band.from,
      endAge: to,
      years: isLast ? `พ.ศ. ${yearAt(band.from)} เป็นต้นไป` : `พ.ศ. ${yearAt(band.from)}–${yearAt(band.to)}`,
      score,
      trend,
      topic: focus.topic,
      periods: inside.map(
        (p): BandPeriod => ({
          planet: p.planet,
          startAge: Math.max(p.startAge, band.from),
          endAge: Math.min(p.endAge, to),
        }),
      ),
      turningPoints: inside
        .filter((p) => p.startAge >= band.from && p.startAge > 0)
        .map((p) => ({
          age: p.startAge,
          year: yearAt(p.startAge),
          planet: p.planet,
          title: PERIOD_TEXT[p.planet].title,
        })),
      paragraphs: [
        text.open,
        isNew
          ? `${PERIOD_TEXT[primary.planet].nature} ${PERIOD_TEXT[primary.planet].byStage[band.age]}`
          : `ดาว${PLANETS[primary.planet].name}ยังเสวยอายุต่อเนื่องจากช่วงก่อน แต่ดาวที่เข้ามาแทรกเปลี่ยนไป น้ำหนักของเรื่องในชีวิตจึงเปลี่ยนตาม`,
        sub === null ? focus.text : `${SUB_PLANET_TEXT[sub]} ${focus.text}`,
      ],
      closing:
        status === "past"
          ? { label: "มองย้อนกลับไป", text: text.reflect || text.advice }
          : { label: "แนวทาง", text: text.advice },
      status,
    };
  });

  const { main, sub } = periodAt(periods, age);
  const cycle = Math.floor(age / CYCLE_YEARS) * CYCLE_YEARS;
  const score = points.find((p) => p.planet === main.planet && p.sub === sub.planet)!.score;
  const trend = trendOf(score);
  const focus = houseFocus(chart, main.planet, trend);
  const stage = BANDS.find((b) => age < b.to)?.age ?? "elder";
  const current: CurrentPeriod = {
    age: Math.floor(age),
    planet: main.planet,
    title: PERIOD_TEXT[main.planet].title,
    startAge: main.startAge + cycle,
    endAge: main.endAge + cycle,
    sub: sub.planet,
    relation: sub.relation,
    subEnds: dateAtAge(birth, sub.endAge + cycle),
    mainEnds: dateAtAge(birth, main.endAge + cycle),
    nextPlanet: periods[(periods.indexOf(main) + 1) % 8].planet,
    score,
    trend,
    paragraphs: [
      `${PERIOD_TEXT[main.planet].nature} ${PERIOD_TEXT[main.planet].byStage[stage]}`,
      BHUMI_PERIOD[main.bhumi],
      `${SUB_PLANET_TEXT[sub.planet]} ${RELATION_TEXT[sub.relation]}`,
      focus.text,
    ],
  };

  const best = bands.reduce((a, b) => (b.score > a.score ? b : a));
  return {
    summary: `ช่วงอายุที่ดวงส่งแรงที่สุดคือ ${best.label} เด่นเรื่อง${best.topic} ส่วนตอนนี้อายุ ${current.age} ปี เป็น${current.title} อยู่ใน${TREND_LABEL[trend]}จนถึง${formatMonthYear(current.subEnds)}`,
    bands,
    rhythm: points.filter((p) => p.startAge < lastAge),
    current,
  };
}
