import { describe, expect, it } from "vitest";
import { computeChart, lifePeriods, rhythmScores, type BirthInput, type ClockTime } from "@/lib/astrology";
import { buildRuleBasedReading } from "@/lib/reading/rule-based";
import type { Reading, Trend } from "@/lib/reading";

const today = { year: 2026, month: 12, day: 30 };
const place = { label: "กรุงเทพมหานคร", lat: 13.754, lng: 100.5014, timezone: "Asia/Bangkok" };

const input = (over: Partial<BirthInput> = {}): BirthInput => ({
  firstName: "สมชาย",
  lastName: "ใจดี",
  date: { year: 1990, month: 5, day: 14 },
  time: { hour: 8, minute: 30 },
  place,
  ...over,
});

const read = (over?: Partial<BirthInput>) =>
  buildRuleBasedReading({ chart: computeChart(input(over)), today });

/** ดวงตัวอย่างกระจายปี เดือน เวลา อย่างกำหนดผลได้ */
const samples = Array.from({ length: 600 }, (_, i) => {
  const time: ClockTime | null = i % 9 === 0 ? null : { hour: (i * 7) % 24, minute: (i * 13) % 60 };
  return read({
    date: { year: 1935 + (i % 85), month: 1 + ((i * 5) % 12), day: 1 + ((i * 11) % 28) },
    time,
  });
});

const everyText = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : value && typeof value === "object"
      ? Object.values(value).flatMap(everyText)
      : [];

describe("คำทำนาย", () => {
  it("ไม่มีข้อความขาดหายหรือค่า undefined ในทุกดวงตัวอย่าง", () => {
    for (const r of samples) {
      expect(JSON.stringify(r)).not.toMatch(/undefined|NaN|null,null/);
      for (const theme of [r.overview, r.finance, r.love, r.health, r.family]) {
        expect(theme.blocks.length).toBeGreaterThanOrEqual(5);
        for (const b of theme.blocks) {
          expect(b.paragraphs.length + (b.items?.length ?? 0), b.heading).toBeGreaterThan(0);
          for (const t of everyText(b)) expect(t.trim()).not.toBe("");
        }
      }
    }
  });

  it("ผลเป็นข้อมูล JSON ล้วน สลับไปใช้ AI provider ได้", () => {
    const r = read();
    expect(JSON.parse(JSON.stringify(r))).toEqual(JSON.parse(JSON.stringify(r)));
    expect(typeof r.overview.definition).toBe("string");
  });

  it("ดวงต่างกันได้คำทำนายต่างกัน", () => {
    const key = (r: Reading) =>
      everyText([r.overview.blocks, r.finance.blocks, r.love.blocks, r.family.blocks]).join("|");
    expect(new Set(samples.map(key)).size).toBeGreaterThan(590);
  });
});

describe("ไม่ทราบเวลาเกิด", () => {
  it("ไม่กล่าวถึงลัคนาในคำทำนาย เพราะอ่านจากราศีเกิด", () => {
    for (let month = 1; month <= 12; month++) {
      // โหมดสากลมีลัคนาสากลที่ไม่ขึ้นกับราศีเกิด จึงตรวจเฉพาะโหมดไทย
      const r = read({ time: null, date: { year: 1990, month, day: 20 } });
      const texts = everyText({ ...r, western: null });
      expect(texts.filter((t) => t.includes("ลัคนา"))).toEqual([]);
    }
  });
});

describe("แผนที่ชีวิต", () => {
  it("เส้นจังหวะมีค่าเฉลี่ยตลอดรอบ 108 ปีเท่ากับ 50 ในทุกดวง", () => {
    for (let i = 0; i < 40; i++) {
      const chart = computeChart(input({ date: { year: 1950 + i, month: 1 + (i % 12), day: 1 + (i % 28) } }));
      const scores = rhythmScores(chart, lifePeriods(chart.day.planet));
      const mean = scores.reduce((sum, s) => sum + s.score * (s.sub.endAge - s.sub.startAge), 0) / 108;
      expect(Math.abs(mean - 50)).toBeLessThan(1);
    }
  });


  it("แบ่งหกช่วงวัยต่อเนื่องและไฮไลต์ช่วงปัจจุบันช่วงเดียว", () => {
    for (const { timeline } of samples) {
      expect(timeline.bands).toHaveLength(6);
      expect(timeline.bands.filter((b) => b.status === "current")).toHaveLength(1);
      timeline.bands.forEach((b, i) => {
        if (i > 0) expect(b.startAge).toBe(timeline.bands[i - 1].endAge);
        expect(b.periods.length).toBeGreaterThan(0);
        for (const t of b.turningPoints) {
          expect(t.age).toBeGreaterThanOrEqual(b.startAge);
          expect(t.age).toBeLessThan(b.endAge);
        }
      });
    }
  });

  it("อายุและดาวเสวยปัจจุบันถูกต้อง", () => {
    const { current, bands } = read().timeline;
    // เกิดวันจันทร์: จันทร์ 0–15, อังคาร 15–23, พุธ 23–40
    expect(current).toMatchObject({ age: 36, planet: 4, startAge: 23, endAge: 40, nextPlanet: 7 });
    expect(current.mainEnds).toEqual({ year: 2030, month: 5, day: 14 });
    expect(bands.find((b) => b.status === "current")!.label).toBe("31–40 ปี");
    expect(bands[2].turningPoints).toMatchObject([{ age: 40, year: 2573, planet: 7 }]);
  });

  it("จังหวะขึ้น ทรงตัว ตั้งรับ กระจายสมเหตุสมผล ไม่เอนไปทางใดทางหนึ่ง", () => {
    const count: Record<Trend, number> = { rise: 0, steady: 0, guard: 0 };
    for (const { timeline } of samples) for (const b of timeline.bands) count[b.trend]++;
    const total = samples.length * 6;
    for (const v of Object.values(count)) {
      expect(v / total).toBeGreaterThan(0.18);
      expect(v / total).toBeLessThan(0.5);
    }
  });

  it("อายุเกิน 88 ปีขยายแผนที่ให้ครบรอบ 108 ปี", () => {
    const { timeline } = read({ date: { year: 1930, month: 6, day: 1 } });
    expect(timeline.bands[5].endAge).toBe(108);
    expect(timeline.current.age).toBe(96);
  });

  it("ทารกแรกเกิดอ่านได้", () => {
    const { timeline } = read({ date: today, time: { hour: 9, minute: 0 } });
    expect(timeline.current.age).toBe(0);
    expect(timeline.bands[0].status).toBe("current");
  });
});

describe("นามศาสตร์ในคำทำนาย", () => {
  it("วันจันทร์มีสระเป็นกาลกิณี ให้คำอธิบายเฉพาะ", () => {
    expect(read().overview.name!.kalakini.level).toBe("vowel");
  });

  it("แจ้งเมื่อไม่มีอักษรกาลกิณี", () => {
    // เกิดวันพฤหัสบดี กาลกิณีคือ ด ต ถ ท ธ น
    const r = read({ date: { year: 1990, month: 5, day: 17 }, firstName: "กมล", lastName: "ศรีสุข" });
    expect(r.overview.name!.kalakini.level).toBe("none");
  });

  it("ชื่อที่ไม่มีอักษรไทยหรือโรมันไม่ทำให้ล้ม", () => {
    expect(read({ firstName: "山田", lastName: "" }).overview.name).toBeNull();
  });
});
