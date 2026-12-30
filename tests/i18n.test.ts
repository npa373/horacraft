import { describe, expect, it } from "vitest";
import { computeChart, type NatalChart } from "@/lib/astrology";
import { emptyForm, formFromRecord, validateBirthForm } from "@/lib/birth-form";
import { decodeBirth, encodeBirth, toBirthInput } from "@/lib/birth-params";
import { formatAge, formatDate } from "@/lib/format";
import { switchPath } from "@/lib/i18n";
import { CORPUS } from "@/lib/reading/corpus";
import { buildRuleBasedReading } from "@/lib/reading/rule-based";
import { wrapThai } from "@/lib/share/card";
import { summaryText } from "@/lib/share/summary";

const today = { year: 2026, month: 12, day: 30 };
const THAI = /[\u0e00-\u0e7f]/;
const MODES = ["thai", "western", "chinese"] as const;

const english = (hash: string) => {
  const chart = computeChart(toBirthInput(decodeBirth(hash)!, "en"));
  return { chart, reading: buildRuleBasedReading({ chart, today, lang: "en" }) };
};

/** ทุกข้อความในโครงสร้าง พร้อมเส้นทาง */
function strings(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([k, v]) => strings(v, `${path}.${k}`));
}

const PLACES = ["th-bangkok", "th-chiang-mai", "gb-london", "us-new-york-city", "au-sydney"];
const samples = Array.from({ length: 240 }, (_, i) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  const date = `${1925 + ((i * 7) % 100)}-${pad(1 + (i % 12))}-${pad(1 + ((i * 5) % 28))}`;
  const time = i % 4 === 0 ? "" : `&t=${pad((i * 5) % 24)}:${pad((i * 13) % 60)}`;
  return `#n=${i % 3 ? "Emma" : ""}&s=${i % 3 ? "Carter" : ""}&d=${date}${time}&p=${PLACES[i % PLACES.length]}${i % 2 ? "&g=f" : ""}`;
});

describe("คลังคำทำนายภาษาอังกฤษ", () => {
  it("มีโครงสร้างและจำนวนข้อความตรงกับภาษาไทย และไม่มีอักษรไทยหลงเหลือ", () => {
    const th = strings(CORPUS.th);
    const en = strings(CORPUS.en);
    expect(en.map(([path]) => path)).toEqual(th.map(([path]) => path));
    expect(en.length).toBeGreaterThan(1200);
    expect(en.filter(([, text]) => THAI.test(text) || text !== text.trim())).toEqual([]);
    // ข้อความที่ว่างในไทยเท่านั้นที่ว่างในอังกฤษได้
    expect(en.filter(([, text], i) => (text === "") !== (th[i][1] === ""))).toEqual([]);
  });
});

describe("คำทำนายภาษาอังกฤษทั้งสามระบบ", () => {
  const results = samples.map(english);

  it("ไม่มีอักษรไทย undefined หรือ NaN ทั้งในคำทำนายและข้อความแชร์", () => {
    for (const { chart, reading } of results) {
      const texts = [
        ...strings(reading).map(([, text]) => text),
        ...MODES.map((mode) => summaryText(chart, reading, "https://example.test/en", mode, "en")),
      ];
      for (const text of texts) {
        expect(text).not.toMatch(THAI);
        expect(text).not.toMatch(/undefined|NaN|\[object/);
      }
    }
  });

  it("ไม่ทราบเวลาเกิด โหมดไทยไม่กล่าวถึงลัคนา", () => {
    const unknown = results.filter(({ chart }) => !chart.input.time);
    expect(unknown.length).toBeGreaterThan(20);
    for (const { chart, reading } of unknown) {
      const text = JSON.stringify({ ...reading, western: null, chinese: null }) + summaryText(chart, reading, "", "thai", "en");
      expect(text).not.toMatch(/ascendant|lagna|rising sign/i);
    }
  });

  it("ภาษาไม่เปลี่ยนผลคำนวณ", () => {
    const numbers = (hash: string, lang: "th" | "en") => {
      const chart = computeChart(toBirthInput(decodeBirth(hash)!, lang)) as NatalChart;
      const { timeline, transits, chinese } = buildRuleBasedReading({ chart, today, lang });
      return [
        chart.planets,
        timeline.rhythm,
        timeline.bands.map((b) => [b.score, b.trend, b.status, b.periods]),
        transits.positions,
        chinese.timeline.years.map((y) => [y.year, y.pillar]),
      ];
    };
    for (const hash of samples.slice(0, 20)) expect(numbers(hash, "en")).toEqual(numbers(hash, "th"));
  });
});

describe("หน้าเว็บภาษาอังกฤษ", () => {
  it("สลับที่อยู่ของหน้าเดิมไปอีกภาษาได้ทั้งไปและกลับ", () => {
    expect(switchPath("/", "en")).toBe("/en");
    expect(switchPath("/reading", "en")).toBe("/en/reading");
    expect(switchPath("/en", "th")).toBe("/");
    expect(switchPath("/en/reading", "th")).toBe("/reading");
    expect(switchPath("/en/reading", "en")).toBe("/en/reading");
  });

  it("ใช้ปี ค.ศ. และหน่วยภาษาอังกฤษ", () => {
    expect(formatDate({ year: 1990, month: 5, day: 14 }, "en")).toBe("14 May 1990");
    expect(formatAge(23.5, "en")).toBe("23 years 6 months");
    expect(formatAge(1 + 1 / 12, "en")).toBe("1 year 1 month");
  });

  it("ฟอร์มเริ่มที่ ค.ศ. เติมข้อมูลเดิมกลับได้ และแจ้งข้อผิดพลาดเป็นอังกฤษ", () => {
    expect(emptyForm("en").era).toBe("CE");
    const record = decodeBirth("#n=Emma&d=1995-02-15&t=08:30&p=gb-london")!;
    const values = formFromRecord(record, "en");
    expect(values).toMatchObject({ era: "CE", year: "1995" });
    const back = validateBirthForm(values, today, "en");
    expect(back.ok && encodeBirth(back.record)).toBe(encodeBirth(record));

    const cases = [emptyForm("en"), { ...values, year: "2538" }, { ...values, day: "31" }, { ...values, lat: "999" }];
    for (const bad of cases) {
      const result = validateBirthForm(bad, today, "en");
      expect(result.ok).toBe(false);
      if (!result.ok) expect(JSON.stringify(result.errors)).not.toMatch(THAI);
    }
  });

  it("สถานที่เกิดใช้ชื่ออังกฤษ", () => {
    expect(toBirthInput(decodeBirth("#d=1995-02-15&p=th-bangkok")!, "en").place.label).toBe("Bangkok, Thailand");
  });

  it("การ์ดภาษาอังกฤษตัดบรรทัดที่ช่องไฟ ไม่มีเครื่องหมายวรรคตอนขึ้นต้นบรรทัด", () => {
    const text = "Starts what others are still hesitating over, and learns best by actually doing it";
    const lines = wrapThai(text, 24, (s) => s.length, "en");
    expect(lines.join(" ")).toBe(text);
    expect(lines.every((l) => l.length <= 25 && /^\w/.test(l))).toBe(true);
  });
});
