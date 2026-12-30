import { mod, type PlanetId } from "@/lib/astrology/constants";
import type { Names } from "@/lib/i18n/names";

/**
 * เรขาคณิตของผังราศีจักรแบบไทย ใช้ร่วมกันทั้ง SVG บนหน้าเว็บและ canvas ของการ์ด
 * เมษอยู่บนสุด เวียนทวนเข็มนาฬิกา หน่วยอ้างอิงคือกรอบ 400×400
 */
export const WHEEL = {
  size: 400,
  center: 200,
  outer: 188,
  signInner: 150,
  hub: 66,
} as const;

export interface WheelPlanet {
  planet: PlanetId;
  sign: number;
  degree: number;
}

export interface WheelMark {
  key: string;
  label: string;
  isLagna: boolean;
  x: number;
  y: number;
}

/** จุดบนวง มุมแบบคณิตศาสตร์ (0° = ขวา, 90° = บน) */
export function polar(radius: number, degrees: number): { x: number; y: number } {
  const rad = (degrees * Math.PI) / 180;
  // ปัดทศนิยมให้ค่าฝั่งเซิร์ฟเวอร์และเบราว์เซอร์ตรงกันเสมอ
  const round = (n: number) => Math.round(n * 100) / 100;
  return {
    x: round(WHEEL.center + radius * Math.cos(rad)),
    y: round(WHEEL.center - radius * Math.sin(rad)),
  };
}

/** มุมกึ่งกลางของราศี */
export const signAngle = (sign: number) => 90 + sign * 30;

/** มุมจริงของลองจิจูด ขอบราศีอยู่ห่างกึ่งกลาง 15° */
export const longitudeAngle = (longitude: number) => 75 + longitude;

export function sectorPath(sign: number, inner: number, outer: number): string {
  const from = signAngle(sign) - 15;
  const to = from + 30;
  const a = polar(outer, from);
  const b = polar(outer, to);
  const c = polar(inner, to);
  const d = polar(inner, from);
  return `M${a.x} ${a.y}A${outer} ${outer} 0 0 0 ${b.x} ${b.y}L${c.x} ${c.y}A${inner} ${inner} 0 0 1 ${d.x} ${d.y}Z`;
}

/** ตัวย่ออังกฤษสองตัวอักษรกว้างกว่าเลขไทย จึงวางแถวละสองตัว */
function wideRowsFor(count: number): { radius: number; items: number }[] {
  const perRow = count <= 8 ? 2 : 3;
  const radii = [[112], [127, 97], [134, 110, 86], [139, 118, 97, 76]][Math.ceil(count / perRow) - 1] ?? [];
  return radii.map((radius, row) => ({ radius, items: Math.min(perRow, count - row * perRow) }));
}

/** จำนวนเครื่องหมายต่อแถว จากวงนอกเข้าใน */
function rowsFor(count: number): { radius: number; items: number }[] {
  if (count <= 3) return [{ radius: 112, items: count }];
  if (count <= 6) {
    const outer = Math.ceil(count / 2);
    return [
      { radius: 127, items: outer },
      { radius: 97, items: count - outer },
    ];
  }
  return [
    { radius: 134, items: 3 },
    { radius: 110, items: Math.min(3, count - 3) },
    { radius: 86, items: Math.max(0, count - 6) },
  ];
}

/** วางลัคนาและดาวลงในช่องราศี เรียงตามองศา ไม่ให้ทับกัน */
export function placeMarks(
  planets: readonly WheelPlanet[],
  lagna: { sign: number; degree: number } | null,
  names: Pick<Names, "mark" | "lagnaMark">,
): WheelMark[] {
  const marks: WheelMark[] = [];
  for (let sign = 0; sign < 12; sign++) {
    const items = planets
      .filter((p) => p.sign === sign)
      .map((p) => ({ key: `p${p.planet}`, label: names.mark(p.planet), degree: p.degree, isLagna: false }));
    if (lagna?.sign === sign) {
      items.push({ key: "lagna", label: names.lagnaMark, degree: lagna.degree, isLagna: true });
    }
    items.sort((a, b) => a.degree - b.degree);

    const wide = items.some((item) => item.label.length > 1);
    let index = 0;
    for (const row of wide ? wideRowsFor(items.length) : rowsFor(items.length)) {
      const step = ((wide ? 27 : 23) / row.radius) * (180 / Math.PI);
      for (let i = 0; i < row.items; i++) {
        const { key, label, isLagna } = items[index++];
        const angle = signAngle(sign) + (i - (row.items - 1) / 2) * step;
        marks.push({ key, label, isLagna, ...polar(row.radius, angle) });
      }
    }
  }
  return marks;
}

export const houseOf = (sign: number, lagnaSign: number) => mod(sign - lagnaSign, 12);
