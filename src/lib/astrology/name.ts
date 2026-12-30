import type { ThaksaPlanet } from "./constants";
import { BHUMI_ORDER, bhumiOf, type BhumiId } from "./thaksa";

export interface NameLetter {
  text: string;
  planet: ThaksaPlanet;
  bhumi: BhumiId;
}

export interface NameAnalysis {
  script: "thai" | "latin" | "mixed" | "none";
  first: NameLetter[];
  last: NameLetter[];
  counts: Record<BhumiId, number>;
  total: number;
  kalakiniLetters: string[];
  /** ภูมิที่มีอักษรมากที่สุด ไม่นับกาลกิณี เรียงมากไปน้อย */
  dominant: BhumiId[];
  /** ภูมิของอักษรแรกในชื่อ */
  initial: NameLetter | null;
}

const THAI_GROUPS: readonly [ThaksaPlanet, string][] = [
  [1, "อฤฦะัาำิีึืุูเแโใไๅ"],
  [2, "กขฃคฅฆง"],
  [3, "จฉชซฌญ"],
  [4, "ฎฏฐฑฒณ"],
  [5, "บปผฝพฟภม"],
  [6, "ศษสหฬฮ"],
  [7, "ดตถทธน"],
  [8, "ยรลว"],
];

const THAI_LETTER = new Map<string, ThaksaPlanet>(
  THAI_GROUPS.flatMap(([planet, letters]) =>
    Array.from(letters, (ch) => [ch, planet] as [string, ThaksaPlanet]),
  ),
);

/** สระหน้าในไทยเขียนก่อนพยัญชนะต้น เวลาหา "อักษรนำ" จึงต้องข้ามไป */
const LEADING_VOWELS = new Set("เแโใไ");

/**
 * อักษรโรมันเทียบตามเสียงพยัญชนะไทย ตรวจพยัญชนะควบก่อนตัวเดี่ยว
 * หมวด ฎ–ณ (พุธ) ไม่มีเสียงเฉพาะในอักษรโรมัน จึงไม่ปรากฏในชื่ออังกฤษ
 */
const LATIN_DIGRAPHS: readonly [string, ThaksaPlanet][] = [
  ["ng", 2],
  ["kh", 2],
  ["gh", 2],
  ["ch", 3],
  ["sh", 3],
  ["ph", 5],
  ["bh", 5],
  ["th", 7],
  ["dh", 7],
];

const LATIN_LETTER: Record<string, ThaksaPlanet> = {
  a: 1, e: 1, i: 1, o: 1, u: 1,
  g: 2, k: 2, q: 2, c: 2,
  j: 3, z: 3, x: 3,
  b: 5, p: 5, m: 5, f: 5,
  s: 6, h: 6,
  d: 7, t: 7, n: 7,
  r: 8, l: 8, w: 8, v: 8, y: 8,
};

const isVowel = (ch: string | undefined) => ch !== undefined && "aeiou".includes(ch);

export function analyseLetters(name: string, birthPlanet: ThaksaPlanet): NameLetter[] {
  const out: NameLetter[] = [];
  const push = (text: string, planet: ThaksaPlanet) =>
    out.push({ text, planet, bhumi: bhumiOf(birthPlanet, planet) });

  // ตัดเครื่องหมายกำกับอักษรโรมัน (é → e) โดยไม่แตะสระและวรรณยุกต์ไทย
  const source = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
  const lower = source.toLowerCase();

  for (let i = 0; i < source.length; i++) {
    const thai = THAI_LETTER.get(source[i]);
    if (thai) {
      push(source[i], thai);
      continue;
    }
    if (!/[a-z]/.test(lower[i])) continue;

    const pair = lower.slice(i, i + 2);
    const digraph = LATIN_DIGRAPHS.find(([d]) => d === pair);
    // "ng" ที่ตามด้วยสระ เช่น "Tangerine" ถือเป็นสองเสียง
    if (digraph && !(pair === "ng" && isVowel(lower[i + 2]) && i > 0)) {
      push(source.slice(i, i + 2), digraph[1]);
      i++;
      continue;
    }
    let planet = LATIN_LETTER[lower[i]];
    if (lower[i] === "c" && "eiy".includes(lower[i + 1] ?? " ")) planet = 3;
    // y หลังพยัญชนะหรือท้ายคำออกเสียงเป็นสระ
    if (lower[i] === "y" && !isVowel(lower[i + 1])) planet = 1;
    push(source[i], planet);
  }
  return out;
}

export function analyseName(
  firstName: string,
  lastName: string,
  birthPlanet: ThaksaPlanet,
): NameAnalysis {
  const first = analyseLetters(firstName, birthPlanet);
  const last = analyseLetters(lastName, birthPlanet);
  const all = [...first, ...last];

  const counts = Object.fromEntries(BHUMI_ORDER.map((b) => [b, 0])) as Record<BhumiId, number>;
  for (const l of all) counts[l.bhumi]++;

  const joined = firstName + lastName;
  const hasThai = /[\u0e01-\u0e4e]/.test(joined);
  const hasLatin = /[a-z]/i.test(joined.normalize("NFD"));

  return {
    script: hasThai && hasLatin ? "mixed" : hasThai ? "thai" : hasLatin ? "latin" : "none",
    first,
    last,
    counts,
    total: all.length,
    kalakiniLetters: [...new Set(all.filter((l) => l.bhumi === "kalakini").map((l) => l.text))],
    dominant: BHUMI_ORDER.filter((b) => b !== "kalakini" && counts[b] > 0).sort(
      (a, b) => counts[b] - counts[a],
    ),
    initial: first.find((l) => !LEADING_VOWELS.has(l.text)) ?? null,
  };
}
