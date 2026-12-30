import { mod, type PlanetId } from "./constants";
import { siderealLongitude } from "./ephemeris";
import type { CalendarDate } from "./time";

/** ดาวเดินช้าที่ใช้อ่านแนวโน้มรายปี */
export type SlowPlanet = 5 | 7 | 8;
const SLOW: readonly SlowPlanet[] = [5, 7, 8];
const ALL: readonly PlanetId[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

export interface Ingress {
  sign: number;
  /** วันที่ตามเวลาไทย */
  date: CalendarDate;
  /** พฤหัสบดีหรือเสาร์พักรถอยกลับเข้าราศีเดิม (ราหูเดินถอยหลังเป็นปกติ จึงเป็น false) */
  retrograde: boolean;
}

export interface SlowTransit {
  planet: SlowPlanet;
  sign: number;
  entered: CalendarDate;
  /** การย้ายราศีในสองปีข้างหน้า ไม่เกินสามครั้ง */
  upcoming: Ingress[];
}

export interface TransitSky {
  planets: { planet: PlanetId; sign: number; degree: number }[];
  slow: SlowTransit[];
}

const signOf = (longitude: number) => Math.floor(mod(longitude, 360) / 30);

const DAY_MS = 86_400_000;
const BANGKOK_MS = 7 * 3_600_000;
const STEP_MS = 3 * DAY_MS;
const HORIZON_MS = 730 * DAY_MS;

const bangkokDate = (utcMs: number): CalendarDate => {
  const d = new Date(utcMs + BANGKOK_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
};

const signAt = (planet: PlanetId, utcMs: number) => signOf(siderealLongitude(planet, utcMs));

/** ขณะที่ราศีเปลี่ยนระหว่าง a กับ b แม่นยำระดับนาที */
function crossing(planet: PlanetId, a: number, b: number): number {
  const before = signAt(planet, a);
  while (b - a > 60_000) {
    const mid = (a + b) / 2;
    if (signAt(planet, mid) === before) a = mid;
    else b = mid;
  }
  return b;
}

function slowTransit(planet: SlowPlanet, now: number): SlowTransit {
  const sign = signAt(planet, now);
  let past = now;
  while (signAt(planet, past - STEP_MS) === sign) past -= STEP_MS;
  const entered = bangkokDate(crossing(planet, past - STEP_MS, past));

  const upcoming: Ingress[] = [];
  let current = sign;
  for (let t = now; t < now + HORIZON_MS && upcoming.length < 3; t += STEP_MS) {
    const next = signAt(planet, t + STEP_MS);
    if (next === current) continue;
    upcoming.push({
      sign: next,
      date: bangkokDate(crossing(planet, t, t + STEP_MS)),
      retrograde: planet !== 8 && mod(next - current, 12) === 11,
    });
    current = next;
  }
  return { planet, sign, entered, upcoming };
}

let cache: { key: string; sky: TransitSky } | null = null;

/** ตำแหน่งดาวจรของวันนั้น ณ เที่ยงวันเวลาไทย เหมือนกันทุกดวงจึงเก็บผลล่าสุดไว้ใช้ซ้ำ */
export function transitSky(date: CalendarDate): TransitSky {
  const key = `${date.year}-${date.month}-${date.day}`;
  if (cache?.key === key) return cache.sky;
  const now = Date.UTC(date.year, date.month - 1, date.day, 12) - BANGKOK_MS;
  const sky: TransitSky = {
    planets: ALL.map((planet) => {
      const longitude = siderealLongitude(planet, now);
      return { planet, sign: signOf(longitude), degree: mod(longitude, 30) };
    }),
    slow: SLOW.map((p) => slowTransit(p, now)),
  };
  cache = { key, sky };
  return sky;
}
