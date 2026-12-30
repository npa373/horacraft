import { mod, type ThaksaPlanet } from "./constants";
import { planetIn, type NatalChart } from "./chart";
import type { Dignity } from "./dignity";
import {
  THAKSA_ORDER,
  bhumiOf,
  relationOf,
  type BhumiId,
  type PlanetRelation,
} from "./thaksa";
import { addDays, type CalendarDate } from "./time";

/** กำลังพระเคราะห์ = จำนวนปีที่ดาวเสวยอายุ รวม 108 ปี */
export const PLANET_YEARS: Record<ThaksaPlanet, number> = {
  1: 6,
  2: 15,
  3: 8,
  4: 17,
  7: 10,
  5: 19,
  8: 12,
  6: 21,
};

export const CYCLE_YEARS = 108;

export interface SubPeriod {
  planet: ThaksaPlanet;
  startAge: number;
  endAge: number;
  relation: PlanetRelation;
}

export interface LifePeriod {
  planet: ThaksaPlanet;
  bhumi: BhumiId;
  startAge: number;
  endAge: number;
  subs: SubPeriod[];
}

const orderFrom = (planet: ThaksaPlanet): ThaksaPlanet[] => {
  const start = THAKSA_ORDER.indexOf(planet);
  return THAKSA_ORDER.map((_, i) => THAKSA_ORDER[(start + i) % 8]);
};

/**
 * ดาวเสวยอายุตามมหาทักษา เริ่มที่ดาววันเกิดแล้วเวียนตามลำดับทักษา
 * ดาวแทรกเริ่มที่ดาวเสวยเอง ยาว = ปีดาวเสวย × ปีดาวแทรก ÷ 108
 */
export function lifePeriods(birthPlanet: ThaksaPlanet): LifePeriod[] {
  let age = 0;
  return orderFrom(birthPlanet).map((planet) => {
    const startAge = age;
    const years = PLANET_YEARS[planet];
    let elapsed = 0;
    const subs = orderFrom(planet).map((sub): SubPeriod => {
      const from = startAge + (years * elapsed) / CYCLE_YEARS;
      elapsed += PLANET_YEARS[sub];
      return {
        planet: sub,
        startAge: from,
        endAge: startAge + (years * elapsed) / CYCLE_YEARS,
        relation: relationOf(planet, sub),
      };
    });
    age += years;
    return { planet, bhumi: bhumiOf(birthPlanet, planet), startAge, endAge: age, subs };
  });
}

/** ช่วงเสวยและแทรก ณ อายุหนึ่ง (ครบ 108 ปีแล้วเริ่มรอบใหม่) */
export function periodAt(periods: LifePeriod[], age: number) {
  const a = mod(age, CYCLE_YEARS);
  const main = periods.find((p) => a >= p.startAge && a < p.endAge)!;
  const sub = main.subs.find((s) => a >= s.startAge && a < s.endAge) ?? main.subs[7];
  return { main, sub };
}

/* ---------- อายุกับวันที่ ---------- */

/** อายุแบบทศนิยม เช่น 32.5 = 32 ปีครึ่ง */
export function ageOn(birth: CalendarDate, on: CalendarDate): number {
  const day = (d: CalendarDate) => Date.UTC(d.year, d.month - 1, d.day);
  const target = day(on);
  let years = on.year - birth.year;
  if (Date.UTC(birth.year + years, birth.month - 1, birth.day) > target) years--;
  const last = Date.UTC(birth.year + years, birth.month - 1, birth.day);
  const next = Date.UTC(birth.year + years + 1, birth.month - 1, birth.day);
  return years + (target - last) / (next - last);
}

export function dateAtAge(birth: CalendarDate, age: number): CalendarDate {
  const years = Math.floor(age + 1e-9);
  const base = { ...birth, year: birth.year + years };
  return addDays(base, Math.round(Math.max(0, age - years) * 365.2425));
}

/* ---------- กำลังของดาวในดวง และระดับจังหวะชีวิต ---------- */

const DIGNITY_WEIGHT: Record<Dignity, number> = {
  uch: 3,
  kaset: 2.5,
  none: 0,
  pra: -2,
  nich: -2.5,
};
const HOUSE_WEIGHT = [1.5, 1, 0.5, 1, 1.5, -1.5, 1, -2, 2, 2, 2, -2];
const BHUMI_WEIGHT: Record<BhumiId, number> = {
  boriwan: 0.5,
  ayu: 0.5,
  det: 1.5,
  sri: 2.5,
  mula: 1.5,
  utsaha: 0,
  montri: 1.5,
  kalakini: -2,
};
const RELATION_WEIGHT: Record<PlanetRelation, number> = {
  same: 0,
  friend: 1.5,
  ally: 1,
  element: 0.7,
  neutral: 0,
  mixed: -0.3,
  enemy: -1.5,
};
/** ศุภเคราะห์ (จันทร์ พุธ พฤหัสบดี ศุกร์) ให้คุณง่ายกว่าบาปเคราะห์ */
const isBenefic = (p: ThaksaPlanet) => p === 2 || p === 4 || p === 5 || p === 6;

/** กำลังของดาวในดวงนี้ จากมาตรฐานดาว ภพที่สถิต ภูมิทักษา และธรรมชาติของดาว */
export function planetStrength(chart: NatalChart, planet: ThaksaPlanet): number {
  const pos = planetIn(chart, planet);
  return (
    DIGNITY_WEIGHT[pos.dignity] +
    HOUSE_WEIGHT[pos.house] +
    BHUMI_WEIGHT[bhumiOf(chart.day.planet, planet)] +
    (isBenefic(planet) ? 1 : -0.5)
  );
}

export interface RhythmScore {
  main: LifePeriod;
  sub: SubPeriod;
  score: number;
}

/**
 * ระดับจังหวะชีวิต 0–100 ของทุกช่วงดาวแทรก เป็นการถ่วงน้ำหนักของ HoraCraft เองจากปัจจัยข้างต้น
 * ค่า 50 คือค่าเฉลี่ยตลอดรอบ 108 ปีของดวงนั้นเอง จึงบอกได้เพียงว่าช่วงไหนแรงหรือเบากว่าปกติของเจ้าชะตา
 * ไม่ใช่การเทียบว่าดวงใครดีกว่าใคร
 */
export function rhythmScores(chart: NatalChart, periods: LifePeriod[]): RhythmScore[] {
  const all = periods.flatMap((main) =>
    main.subs.map((sub) => ({
      main,
      sub,
      raw:
        planetStrength(chart, main.planet) * 0.62 +
        planetStrength(chart, sub.planet) * 0.38 +
        RELATION_WEIGHT[sub.relation],
    })),
  );
  const mean =
    all.reduce((sum, { sub, raw }) => sum + raw * (sub.endAge - sub.startAge), 0) / CYCLE_YEARS;
  return all.map(({ main, sub, raw }) => ({
    main,
    sub,
    score: Math.round(Math.max(5, Math.min(95, 50 + (raw - mean) * 8))),
  }));
}
