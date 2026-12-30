import {
  CYCLE_YEARS,
  ageOn,
  dateAtAge,
  lifePeriods,
  periodAt,
  planetIn,
  rhythmScores,
  type LifePeriod,
  type NatalChart,
  type ThaksaPlanet,
} from "@/lib/astrology";
import { formatMonthYear, yearIn } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { kitOf, type Kit } from "./kit";
import type { Stage, Trend } from "./corpus/timeline";
import type {
  BandPeriod,
  CurrentPeriod,
  LifeBand,
  ReadingContext,
  RhythmPoint,
  TimelineReading,
} from "./types";

export function trendLabel(trend: Trend, lang?: Lang): string {
  const k = kitOf(lang);
  return { rise: k.t("จังหวะขาขึ้น", "Rising phase"), steady: k.t("จังหวะทรงตัว", "Steady phase"), guard: k.t("จังหวะตั้งรับ", "Guarded phase") }[trend];
}

const bandsOf = (k: Kit): { label: string; stage: string; from: number; to: number; age: Stage }[] => [
  { label: k.t("0–20 ปี", "Ages 0–20"), stage: k.t("วัยวางราก", "Laying roots"), from: 0, to: 21, age: "youth" },
  { label: k.t("21–30 ปี", "Ages 21–30"), stage: k.t("วัยเริ่มต้นชีวิต", "Starting out"), from: 21, to: 31, age: "adult" },
  { label: k.t("31–40 ปี", "Ages 31–40"), stage: k.t("วัยสร้างตัว", "Building up"), from: 31, to: 41, age: "adult" },
  { label: k.t("41–50 ปี", "Ages 41–50"), stage: k.t("วัยเก็บเกี่ยว", "Harvest"), from: 41, to: 51, age: "adult" },
  { label: k.t("51–60 ปี", "Ages 51–60"), stage: k.t("วัยบารมี", "Authority"), from: 51, to: 61, age: "adult" },
  { label: k.t("61 ปีขึ้นไป", "Age 61 and over"), stage: k.t("วัยบั้นปลาย", "Later life"), from: 61, to: 90, age: "elder" },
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

const houseFocus = (k: Kit, chart: NatalChart, planet: LifePeriod["planet"], trend: Trend) => {
  const focus = k.c.HOUSE_FOCUS[planetIn(chart, planet).house];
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

export function buildTimeline({ chart, today, lang }: ReadingContext): TimelineReading {
  const k = kitOf(lang);
  const BANDS = bandsOf(k);
  const birth = chart.input.date;
  const age = Math.max(0, ageOn(birth, today));
  const periods = lifePeriods(chart.day.planet);
  const points = rhythmPoints(chart, periods);
  const lastAge = age > 88 ? CYCLE_YEARS : 90;
  const yearAt = (a: number) => {
    const d = dateAtAge(birth, a);
    return yearIn(k.lang, d);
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
    const focus = houseFocus(k, chart, lead, trend);
    const text = k.c.BAND_TEXT[i][trend];
    const isLast = i === BANDS.length - 1;

    return {
      label: band.label,
      stage: band.stage,
      startAge: band.from,
      endAge: to,
      years: isLast ? k.t(`พ.ศ. ${yearAt(band.from)} เป็นต้นไป`, `From ${yearAt(band.from)}`) : k.t(`พ.ศ. ${yearAt(band.from)}–${yearAt(band.to)}`, `${yearAt(band.from)}–${yearAt(band.to)}`),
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
          title: k.c.PERIOD_TEXT[p.planet].title,
        })),
      paragraphs: [
        text.open,
        isNew
          ? `${k.c.PERIOD_TEXT[primary.planet].nature} ${k.c.PERIOD_TEXT[primary.planet].byStage[band.age]}`
          : k.t(`ดาว${k.n.planet(primary.planet)}ยังเสวยอายุต่อเนื่องจากช่วงก่อน แต่ดาวที่เข้ามาแทรกเปลี่ยนไป น้ำหนักของเรื่องในชีวิตจึงเปลี่ยนตาม`, `${k.n.planet(primary.planet)} still rules from the previous stage, but the sub-period planets change, so the weight of life shifts with them.`),
        sub === null ? focus.text : `${k.c.SUB_PLANET_TEXT[sub]} ${focus.text}`,
      ],
      closing:
        status === "past"
          ? { label: k.t("มองย้อนกลับไป", "Looking back"), text: text.reflect || text.advice }
          : { label: k.t("แนวทาง", "Guidance"), text: text.advice },
      status,
    };
  });

  const { main, sub } = periodAt(periods, age);
  const cycle = Math.floor(age / CYCLE_YEARS) * CYCLE_YEARS;
  const score = points.find((p) => p.planet === main.planet && p.sub === sub.planet)!.score;
  const trend = trendOf(score);
  const focus = houseFocus(k, chart, main.planet, trend);
  const stage = BANDS.find((b) => age < b.to)?.age ?? "elder";
  const current: CurrentPeriod = {
    age: Math.floor(age),
    planet: main.planet,
    title: k.c.PERIOD_TEXT[main.planet].title,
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
      `${k.c.PERIOD_TEXT[main.planet].nature} ${k.c.PERIOD_TEXT[main.planet].byStage[stage]}`,
      k.c.BHUMI_PERIOD[main.bhumi],
      `${k.c.SUB_PLANET_TEXT[sub.planet]} ${k.c.RELATION_TEXT[sub.relation]}`,
      focus.text,
    ],
  };

  const best = bands.reduce((a, b) => (b.score > a.score ? b : a));
  return {
    summary: k.t(`ช่วงอายุที่ดวงส่งแรงที่สุดคือ ${best.label} เด่นเรื่อง${best.topic} ส่วนตอนนี้อายุ ${current.age} ปี เป็น${current.title} อยู่ใน${trendLabel(trend, lang)}จนถึง${formatMonthYear(current.subEnds, k.lang)}`, `Your strongest stage is ${best.label.toLowerCase()}, with a focus on ${best.topic}. You are ${current.age} now, in ${current.title.replace(/^A/, "a")}, and in a ${trendLabel(trend, lang).toLowerCase()} until ${formatMonthYear(current.subEnds, k.lang)}.`),
    bands,
    rhythm: points.filter((p) => p.startAge < lastAge),
    current,
  };
}
