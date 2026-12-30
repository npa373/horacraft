import cities from "@/data/cities.json";
import countries from "@/data/countries.json";
import type { Lang } from "./i18n";

export interface City {
  id: string;
  country: string;
  th: string;
  en: string;
  lat: number;
  lng: number;
  timezone: string;
  alias?: string[];
}

export interface Country {
  code: string;
  th: string;
  en: string;
}

export const CITIES: readonly City[] = cities;
export const COUNTRIES: readonly Country[] = countries;

const CITY_BY_ID = new Map(CITIES.map((c) => [c.id, c]));
const COUNTRY_BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c]));

export const findCity = (id: string) => CITY_BY_ID.get(id);
export const findCountry = (code: string) => COUNTRY_BY_CODE.get(code);
export const citiesOf = (code: string) => CITIES.filter((c) => c.country === code);

export function placeLabel(city: City, lang: Lang = "th"): string {
  const country = findCountry(city.country)?.[lang] ?? "";
  if (!country || country === city[lang]) return city[lang];
  return `${city[lang]}${lang === "th" ? " " : ", "}${country}`;
}

/** ตัดช่องว่าง ตัวพิมพ์ และเครื่องหมายกำกับอักษรโรมัน เพื่อให้ค้นหาได้ยืดหยุ่น */
export const normalizeSearch = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\s.\-']/g, "");

/** 0 = ขึ้นต้นตรง, 1 = มีอยู่ในคำ, -1 = ไม่ตรง */
export function matchRank(terms: readonly string[], query: string): number {
  const q = normalizeSearch(query);
  if (!q) return 0;
  let rank = -1;
  for (const term of terms) {
    const t = normalizeSearch(term);
    if (t.startsWith(q)) return 0;
    if (t.includes(q)) rank = 1;
  }
  return rank;
}
