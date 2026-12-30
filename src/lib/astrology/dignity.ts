import type { PlanetId, ThaksaPlanet } from "./constants";

/** มาตรฐานดาวหลัก: เกษตร อุจจ์ ประ นิจ */
export type Dignity = "kaset" | "uch" | "pra" | "nich" | "none";

export const DIGNITY_NAMES: Record<Exclude<Dignity, "none">, string> = {
  kaset: "เกษตร",
  uch: "อุจจ์",
  pra: "ประ",
  nich: "นิจ",
};

const KASET: Record<ThaksaPlanet, readonly number[]> = {
  1: [4],
  2: [3],
  3: [0, 7],
  4: [2, 5],
  5: [8, 11],
  6: [1, 6],
  7: [9, 10],
  8: [10],
};

const UCH: Record<ThaksaPlanet, number> = { 1: 0, 2: 1, 3: 9, 4: 5, 5: 3, 6: 11, 7: 6, 8: 7 };

/** อุจจ์และนิจมาก่อนเกษตรและประ (พุธในกันย์เป็นทั้งอุจจ์และเกษตร ให้ถืออุจจ์) */
export function dignityOf(planet: PlanetId, sign: number): Dignity {
  if (planet === 9 || planet === 0) return "none";
  if (UCH[planet] === sign) return "uch";
  if ((UCH[planet] + 6) % 12 === sign) return "nich";
  if (KASET[planet].includes(sign)) return "kaset";
  if (KASET[planet].some((s) => (s + 6) % 12 === sign)) return "pra";
  return "none";
}
