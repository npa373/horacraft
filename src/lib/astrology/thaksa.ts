import type { ThaksaPlanet } from "./constants";

export type BhumiId =
  | "boriwan"
  | "ayu"
  | "det"
  | "sri"
  | "mula"
  | "utsaha"
  | "montri"
  | "kalakini";

/** ลำดับดาวรอบทักษา (เวียนขวาจากอาทิตย์) */
export const THAKSA_ORDER: readonly ThaksaPlanet[] = [1, 2, 3, 4, 7, 5, 8, 6];

export const BHUMI_ORDER: readonly BhumiId[] = [
  "boriwan",
  "ayu",
  "det",
  "sri",
  "mula",
  "utsaha",
  "montri",
  "kalakini",
];

export const BHUMI: Record<BhumiId, { name: string; meaning: string }> = {
  boriwan: { name: "บริวาร", meaning: "คนรอบตัว ครอบครัว ผู้ช่วยเหลือ" },
  ayu: { name: "อายุ", meaning: "ความเป็นอยู่ สุขภาพ การดำเนินชีวิต" },
  det: { name: "เดช", meaning: "อำนาจ ชื่อเสียง ความน่าเชื่อถือ" },
  sri: { name: "ศรี", meaning: "เสน่ห์ โชคลาภ ความเจริญ" },
  mula: { name: "มูละ", meaning: "หลักทรัพย์ รากฐาน มรดก" },
  utsaha: { name: "อุตสาหะ", meaning: "ความเพียร ผลงาน ความรับผิดชอบ" },
  montri: { name: "มนตรี", meaning: "ผู้ใหญ่อุปถัมภ์ ที่ปรึกษา" },
  kalakini: { name: "กาลกิณี", meaning: "อุปสรรคและสิ่งที่ควรระวัง" },
};

/** อักษรประจำดาวแต่ละดวง */
export const PLANET_LETTERS: Record<ThaksaPlanet, string> = {
  1: "สระทั้งหมด",
  2: "ก ข ค ฆ ง",
  3: "จ ฉ ช ซ ฌ ญ",
  4: "ฎ ฏ ฐ ฑ ฒ ณ",
  5: "บ ป ผ ฝ พ ฟ ภ ม",
  6: "ศ ษ ส ห ฬ ฮ",
  7: "ด ต ถ ท ธ น",
  8: "ย ร ล ว",
};

/** ภูมิของดาวดวงหนึ่ง เมื่อเริ่มนับบริวารที่ดาววันเกิด */
export function bhumiOf(birthPlanet: ThaksaPlanet, planet: ThaksaPlanet): BhumiId {
  const steps = THAKSA_ORDER.indexOf(planet) - THAKSA_ORDER.indexOf(birthPlanet);
  return BHUMI_ORDER[(steps + 8) % 8];
}

export interface ThaksaRow {
  bhumi: BhumiId;
  planet: ThaksaPlanet;
  letters: string;
}

/** ทักษาเดิมครบทั้ง 8 ภูมิ เรียงจากบริวารถึงกาลกิณี */
export function thaksaTable(birthPlanet: ThaksaPlanet): ThaksaRow[] {
  const start = THAKSA_ORDER.indexOf(birthPlanet);
  return BHUMI_ORDER.map((bhumi, i) => {
    const planet = THAKSA_ORDER[(start + i) % 8];
    return { bhumi, planet, letters: PLANET_LETTERS[planet] };
  });
}

/* ---------- ความสัมพันธ์คู่ดาว ---------- */

export type PlanetRelation = "same" | "friend" | "enemy" | "element" | "ally" | "mixed" | "neutral";

const pairs = (list: readonly [ThaksaPlanet, ThaksaPlanet][]) =>
  new Set(list.flatMap(([a, b]) => [`${a}${b}`, `${b}${a}`]));

const FRIENDS = pairs([[1, 5], [2, 4], [3, 6], [7, 8]]);
const ENEMIES = pairs([[1, 3], [4, 8], [6, 7], [2, 5]]);
const ELEMENT = pairs([[1, 7], [2, 5], [3, 8], [4, 6]]);
const ALLIES = pairs([[1, 6], [2, 8], [3, 5], [4, 7]]);

/** จันทร์–พฤหัสบดีเป็นทั้งคู่ศัตรูและคู่ธาตุ จึงแยกเป็น mixed */
export function relationOf(a: ThaksaPlanet, b: ThaksaPlanet): PlanetRelation {
  if (a === b) return "same";
  const key = `${a}${b}`;
  if (ENEMIES.has(key)) return ELEMENT.has(key) ? "mixed" : "enemy";
  if (FRIENDS.has(key)) return "friend";
  if (ELEMENT.has(key)) return "element";
  if (ALLIES.has(key)) return "ally";
  return "neutral";
}

export const RELATION_NAMES: Record<PlanetRelation, string> = {
  same: "ดาวเดียวกัน",
  friend: "คู่มิตร",
  enemy: "คู่ศัตรู",
  element: "คู่ธาตุ",
  ally: "คู่สมพล",
  mixed: "คู่ศัตรูและคู่ธาตุ",
  neutral: "เป็นกลาง",
};
