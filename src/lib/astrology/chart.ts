import {
  ELEMENTS,
  HOUSES,
  PLANET_IDS,
  SIGNS,
  WESTERN_SIGNS,
  mod,
  type ElementId,
  type PlanetId,
  type ThaksaPlanet,
} from "./constants";
import { dignityOf, type Dignity } from "./dignity";
import {
  lahiriAyanamsa,
  siderealAscendant,
  siderealLongitude,
  tropicalAscendant,
  tropicalLongitude,
} from "./ephemeris";
import { analyseName, type NameAnalysis } from "./name";
import {
  computeFourPillars,
  computeLuckCycle,
  type BirthSex,
  type FourPillars,
  type LuckCycle,
} from "./bazi";
import { thaksaTable, type ThaksaRow } from "./thaksa";
import {
  thaiBirthDay,
  zonedToUtc,
  type CalendarDate,
  type ClockTime,
  type ThaiBirthDay,
  type ZonedInstant,
} from "./time";

export interface BirthPlace {
  label: string;
  lat: number;
  lng: number;
  timezone: string;
}

export interface BirthInput {
  firstName: string;
  lastName: string;
  /** วันที่แบบ ค.ศ. */
  date: CalendarDate;
  /** null = ไม่ทราบเวลาเกิด */
  time: ClockTime | null;
  place: BirthPlace;
  /** เพศกำเนิด ใช้เฉพาะหาทิศทางวัยจรแบบจีน ไม่บังคับ */
  sex?: BirthSex;
}

export interface PlanetPosition {
  planet: PlanetId;
  longitude: number;
  sign: number;
  degree: number;
  /** ภพนับจากลัคนา 0 = ตนุ … 11 = วินาศ */
  house: number;
  dignity: Dignity;
}

export interface House {
  index: number;
  sign: number;
  lord: ThaksaPlanet;
}

/** โหราศาสตร์สากล: ใช้ลองจิจูดสายนะ (อิงฤดูกาล) ไม่หักอายนางศะ */
export interface WesternChart {
  sun: { sign: number; degree: number };
  moon: { sign: number; degree: number };
  /** null เมื่อไม่ทราบเวลาเกิด เพราะลัคนาต้องใช้เวลาและพิกัด */
  rising: { sign: number; degree: number } | null;
  /** ธาตุของราศีอาทิตย์ */
  element: ElementId;
  /** นับธาตุจาก Sun, Moon และ Rising */
  elementBalance: Record<ElementId, number>;
}

export interface NatalChart {
  input: BirthInput;
  instant: ZonedInstant;
  ayanamsa: number;
  day: ThaiBirthDay;
  lagna: {
    sign: number;
    degree: number;
    /** sun = ไม่ทราบเวลาเกิด ใช้ราศีอาทิตย์แทน */
    source: "ascendant" | "sun";
    /** องศาอยู่ห่างรอยต่อราศีไม่ถึง 1° (เวลาเกิดคลาดราว 4 นาทีก็เปลี่ยนราศีได้) */
    nearBoundary: boolean;
  };
  /** ไม่ทราบเวลาเกิด และอาทิตย์ย้ายราศีในวันนั้นพอดี */
  sunSignUncertain: boolean;
  element: ElementId;
  elementBalance: Record<ElementId, number>;
  planets: PlanetPosition[];
  houses: House[];
  thaksa: ThaksaRow[];
  name: NameAnalysis;
  western: WesternChart;
  /** ซื่อจู่ปาจื้อ คำนวณจากเวลาท้องถิ่นของสถานที่เกิด */
  bazi: FourPillars;
  /** null เมื่อไม่ได้ระบุเพศกำเนิด */
  luck: LuckCycle | null;
}

const signOf = (longitude: number) => Math.floor(mod(longitude, 360) / 30);
const NOON: ClockTime = { hour: 12, minute: 0 };

export function computeChart(input: BirthInput): NatalChart {
  const { date, time, place } = input;
  const instant = zonedToUtc(date, time ?? NOON, place.timezone);
  const day = thaiBirthDay(date, time);

  const longitudes = new Map(
    PLANET_IDS.map((p) => [p, siderealLongitude(p, instant.utcMs)] as const),
  );
  const sunLongitude = longitudes.get(1)!;
  const lagnaLongitude = time
    ? siderealAscendant(instant.utcMs, place.lat, place.lng)
    : sunLongitude;
  const lagnaSign = signOf(lagnaLongitude);
  const lagnaDegree = mod(lagnaLongitude, 30);

  const planets = PLANET_IDS.map((planet): PlanetPosition => {
    const longitude = longitudes.get(planet)!;
    const sign = signOf(longitude);
    return {
      planet,
      longitude,
      sign,
      degree: mod(longitude, 30),
      house: mod(sign - lagnaSign, 12),
      dignity: dignityOf(planet, sign),
    };
  });

  const elementBalance = Object.fromEntries(
    Object.keys(ELEMENTS).map((e) => [e, 0]),
  ) as Record<ElementId, number>;
  elementBalance[SIGNS[lagnaSign].element]++;
  for (const p of planets) {
    if (p.planet >= 1 && p.planet <= 8) elementBalance[SIGNS[p.sign].element]++;
  }

  const westernSun = tropicalLongitude(1, instant.utcMs);
  const westernMoon = tropicalLongitude(2, instant.utcMs);
  const westernRising = time ? tropicalAscendant(instant.utcMs, place.lat, place.lng) : null;
  const westernBalance = Object.fromEntries(Object.keys(ELEMENTS).map((e) => [e, 0])) as Record<ElementId, number>;
  const westernSigns = [westernSun, westernMoon, ...(westernRising === null ? [] : [westernRising])];
  for (const longitude of westernSigns) westernBalance[WESTERN_SIGNS[signOf(longitude)].element]++;

  const bazi = computeFourPillars(date, time, place.timezone, place.lng);

  let sunSignUncertain = false;
  if (!time) {
    const start = zonedToUtc(date, { hour: 0, minute: 0 }, place.timezone).utcMs;
    sunSignUncertain =
      signOf(siderealLongitude(1, start)) !== signOf(siderealLongitude(1, start + 86_340_000));
  }

  return {
    input,
    instant,
    ayanamsa: lahiriAyanamsa(instant.utcMs),
    day,
    lagna: {
      sign: lagnaSign,
      degree: lagnaDegree,
      source: time ? "ascendant" : "sun",
      nearBoundary: time !== null && (lagnaDegree < 1 || lagnaDegree > 29),
    },
    sunSignUncertain,
    element: SIGNS[lagnaSign].element,
    elementBalance,
    planets,
    houses: HOUSES.map((_, index) => {
      const sign = mod(lagnaSign + index, 12);
      return { index, sign, lord: SIGNS[sign].lord };
    }),
    thaksa: thaksaTable(day.planet),
    name: analyseName(input.firstName, input.lastName, day.planet),
    bazi,
    luck: input.sex ? computeLuckCycle(bazi, instant.utcMs, input.sex) : null,
    western: {
      sun: { sign: signOf(westernSun), degree: mod(westernSun, 30) },
      moon: { sign: signOf(westernMoon), degree: mod(westernMoon, 30) },
      rising:
        westernRising === null ? null : { sign: signOf(westernRising), degree: mod(westernRising, 30) },
      element: WESTERN_SIGNS[signOf(westernSun)].element,
      elementBalance: westernBalance,
    },
  };
}

export function planetIn(chart: NatalChart, planet: PlanetId): PlanetPosition {
  return chart.planets.find((p) => p.planet === planet)!;
}

/** ดาวที่สถิตในภพนั้น เรียงตามเลขดาว */
export function planetsInHouse(chart: NatalChart, house: number): PlanetPosition[] {
  return chart.planets.filter((p) => p.house === house);
}

/** ตำแหน่งของดาวเจ้าเรือนประจำภพ */
export function lordOfHouse(chart: NatalChart, house: number): PlanetPosition {
  return planetIn(chart, chart.houses[house].lord);
}
