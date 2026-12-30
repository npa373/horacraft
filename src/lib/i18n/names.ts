import {
  BAZI_ELEMENT_NAMES,
  BHUMI,
  BRANCHES,
  DIGNITY_NAMES,
  ELEMENTS,
  HOUSES,
  LUNAR_MANSIONS,
  MANSION_GROUPS,
  PLANETS,
  RELATION_NAMES,
  SIGNS,
  STEMS,
  WESTERN_SIGNS,
  stemNature,
  tenGod,
  type BaziElement,
  type BhumiId,
  type Dignity,
  type ElementId,
  type PlanetId,
  type PlanetRelation,
  type ThaiBirthDay,
} from "@/lib/astrology";
import { WEEKDAYS } from "@/lib/format";
import type { Lang } from "./index";

/** ชื่อเรียกทางโหราศาสตร์ทั้งหมดที่ขึ้นหน้าจอ แยกตามภาษา */
export interface Names {
  planet(id: PlanetId): string;
  /** เครื่องหมายดาวในผังและตาราง */
  mark(id: PlanetId): string;
  /** เครื่องหมายลัคนาในผัง */
  lagnaMark: string;
  /** ขนาดตัวอักษรของเครื่องหมายในผังขนาด 400 */
  markSize: number;
  element(id: ElementId): string;
  sign(index: number): string;
  /** ชื่อราศีแบบสั้นในช่องของผัง */
  signShort(index: number): string;
  /** ราศีสากล เช่น "Gemini (คนคู่)" */
  westernSign(index: number): string;
  house(index: number): string;
  houseMeaning(index: number): string;
  dignity(id: Exclude<Dignity, "none">): string;
  bhumi(id: BhumiId): string;
  relation(id: PlanetRelation): string;
  birthDay(day: ThaiBirthDay): string;
  mansion(index: number): string;
  mansionGroup(index: number): string;
  /** เสียงอ่านก้านฟ้า */
  stem(index: number): string;
  /** เช่น "ไฟหยาง" */
  stemNature(index: number): string;
  animal(branch: number): string;
  baziElement(id: BaziElement): string;
  god(dayMaster: number, stem: number): string;
}

const TH: Names = {
  planet: (id) => PLANETS[id].name,
  mark: (id) => PLANETS[id].numeral,
  lagnaMark: "ล",
  markSize: 21,
  element: (id) => ELEMENTS[id].name,
  sign: (i) => SIGNS[i].name,
  signShort: (i) => SIGNS[i].short,
  westernSign: (i) => `${WESTERN_SIGNS[i].name} (${WESTERN_SIGNS[i].gloss})`,
  house: (i) => HOUSES[i].name,
  houseMeaning: (i) => HOUSES[i].meaning,
  dignity: (id) => DIGNITY_NAMES[id],
  bhumi: (id) => BHUMI[id].name,
  relation: (id) => RELATION_NAMES[id],
  birthDay: (day) => day.label,
  mansion: (i) => LUNAR_MANSIONS[i],
  mansionGroup: (i) => MANSION_GROUPS[i],
  stem: (i) => STEMS[i].thai,
  stemNature,
  animal: (i) => BRANCHES[i].animal,
  baziElement: (id) => BAZI_ELEMENT_NAMES[id],
  god: (dayMaster, stem) => tenGod(dayMaster, stem).thai,
};

const EN_PLANETS: Record<PlanetId, string> = {
  1: "Sun", 2: "Moon", 3: "Mars", 4: "Mercury", 5: "Jupiter",
  6: "Venus", 7: "Saturn", 8: "Rahu", 9: "Ketu", 0: "Uranus",
};
const EN_ELEMENTS: Record<ElementId, string> = { fire: "Fire", earth: "Earth", air: "Air", water: "Water" };
const EN_HOUSES: readonly [name: string, meaning: string][] = [
  ["Self", "identity and personality"],
  ["Wealth", "money and assets"],
  ["Communication", "friends, communication and short trips"],
  ["Home", "family and where you live"],
  ["Children", "children, creativity and joy"],
  ["Obstacles", "obstacles, burdens and health"],
  ["Partnership", "spouse and business partners"],
  ["Transition", "change and faraway places"],
  ["Blessing", "elders, education and faith"],
  ["Career", "work and honour"],
  ["Gains", "income, good fortune and networks"],
  ["Release", "letting go and what is hidden"],
];
const EN_DIGNITY: Record<Exclude<Dignity, "none">, string> = {
  kaset: "Own sign", uch: "Exalted", pra: "Detriment", nich: "Fall",
};
const EN_BHUMI: Record<BhumiId, string> = {
  boriwan: "Retinue", ayu: "Life", det: "Power", sri: "Fortune",
  mula: "Foundation", utsaha: "Effort", montri: "Patron", kalakini: "Misfortune",
};
const EN_RELATION: Record<PlanetRelation, string> = {
  same: "Same planet", friend: "Friends", enemy: "Rivals", element: "Element partners",
  ally: "Allies", mixed: "Rivals and element partners", neutral: "Neutral",
};
const EN_MANSIONS = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha",
  "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada",
  "Uttara Bhadrapada", "Revati",
];
const EN_MANSION_GROUPS = [
  "Thalitho", "Mahatthano", "Choro", "Phumipalo", "Thesatri", "Thewi", "Phetchakhat", "Racha", "Samano",
];
const EN_STEMS = ["Jia", "Yi", "Bing", "Ding", "Wu", "Ji", "Geng", "Xin", "Ren", "Gui"];
const EN_ANIMALS = [
  "Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig",
];
const EN_BAZI_ELEMENTS: Record<BaziElement, string> = {
  wood: "Wood", fire: "Fire", earth: "Earth", metal: "Metal", water: "Water",
};
const EN_GODS: Record<string, string> = {
  比肩: "equal companion", 劫財: "rival for wealth",
  食神: "output and enjoyment", 傷官: "unconventional thinking",
  偏財: "windfall wealth", 正財: "steady wealth",
  七殺: "pressure and power", 正官: "position and discipline",
  偏印: "specialist insight", 正印: "patron and support",
};

const EN: Names = {
  planet: (id) => EN_PLANETS[id],
  mark: (id) => EN_PLANETS[id].slice(0, 2),
  lagnaMark: "As",
  markSize: 16,
  element: (id) => EN_ELEMENTS[id],
  sign: (i) => WESTERN_SIGNS[i].name,
  signShort: (i) => WESTERN_SIGNS[i].name.slice(0, 3),
  westernSign: (i) => WESTERN_SIGNS[i].name,
  house: (i) => EN_HOUSES[i][0],
  houseMeaning: (i) => EN_HOUSES[i][1],
  dignity: (id) => EN_DIGNITY[id],
  bhumi: (id) => EN_BHUMI[id],
  relation: (id) => EN_RELATION[id],
  birthDay: (day) =>
    day.weekday === 3 ? `Wednesday ${day.isWednesdayNight ? "night" : "daytime"}` : WEEKDAYS.en[day.weekday],
  mansion: (i) => EN_MANSIONS[i],
  mansionGroup: (i) => EN_MANSION_GROUPS[i],
  stem: (i) => EN_STEMS[i],
  stemNature: (i) => `${i % 2 === 0 ? "Yang" : "Yin"} ${EN_BAZI_ELEMENTS[STEMS[i].element]}`,
  animal: (i) => EN_ANIMALS[i],
  baziElement: (id) => EN_BAZI_ELEMENTS[id],
  god: (dayMaster, stem) => EN_GODS[tenGod(dayMaster, stem).han],
};

export const namesOf = (lang: Lang): Names => (lang === "en" ? EN : TH);
