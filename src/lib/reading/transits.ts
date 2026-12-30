import {
  mod,
  transitSky,
  type CalendarDate,
  type NatalChart,
  type PlanetId,
  type SlowPlanet,
} from "@/lib/astrology";
import { kitOf } from "./kit";
import type { ReadingContext } from "./types";

export interface TransitMove {
  sign: number;
  house: number;
  date: CalendarDate;
  retrograde: boolean;
}

export interface SlowTransitReading {
  planet: SlowPlanet;
  sign: number;
  house: number;
  theme: string;
  text: string;
  entered: CalendarDate;
  upcoming: TransitMove[];
}

export interface TransitReading {
  date: CalendarDate;
  summary: string;
  month: string;
  slow: SlowTransitReading[];
  positions: { planet: PlanetId; sign: number; degree: number; house: number }[];
}

const houseIn = (chart: NatalChart, sign: number) => mod(sign - chart.lagna.sign, 12);

/** ดาวจรวันนี้เทียบกับภพของดวงกำเนิด */
export function readTransits({ chart, today, lang }: ReadingContext): TransitReading {
  const k = kitOf(lang);
  const sky = transitSky(today);
  const slow = sky.slow.map((t): SlowTransitReading => {
    const house = houseIn(chart, t.sign);
    return {
      planet: t.planet,
      sign: t.sign,
      house,
      theme: k.c.TRANSIT_THEME[t.planet],
      text: k.c.TRANSIT_HOUSE[t.planet][house],
      entered: t.entered,
      upcoming: t.upcoming.map((u) => ({ ...u, house: houseIn(chart, u.sign) })),
    };
  });
  const positions = sky.planets.map((p) => ({ ...p, house: houseIn(chart, p.sign) }));
  const sun = positions.find((p) => p.planet === 1)!;
  return {
    date: today,
    summary: k.t(`ตอนนี้${slow
      .map((t) => `${k.n.planet(t.planet)}จรอยู่ราศี${k.n.sign(t.sign)} ภพ${k.n.house(t.house)}`)
      .join(" ")}`, `Right now ${slow.map((t) => `${k.n.planet(t.planet)} is in ${k.n.sign(t.sign)}, your House of ${k.n.house(t.house)}`).join("; ")}.`),
    month: k.c.SUN_HOUSE[sun.house],
    slow,
    positions,
  };
}
