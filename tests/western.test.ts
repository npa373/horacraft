import { describe, expect, it } from "vitest";
import { computeChart, SIGNS, WESTERN_SIGNS, type BirthInput } from "@/lib/astrology";
import { decodeBirth, toBirthInput } from "@/lib/birth-params";
import { buildRuleBasedReading } from "@/lib/reading/rule-based";
import { WESTERN_MOON, WESTERN_RISING, WESTERN_SUN } from "@/lib/reading/corpus/western";
import { displayName, summaryText } from "@/lib/share/summary";

const BANGKOK = { label: "กรุงเทพฯ", lat: 13.7563, lng: 100.5018, timezone: "Asia/Bangkok" };
const LOS_ANGELES = { label: "Los Angeles", lat: 34.0522, lng: -118.2437, timezone: "America/Los_Angeles" };
const today = { year: 2026, month: 6, day: 1 };

const input = (over: Partial<BirthInput> = {}): BirthInput => ({
  firstName: "ทดสอบ",
  lastName: "ระบบ",
  date: { year: 1995, month: 5, day: 15 },
  time: { hour: 12, minute: 0 },
  place: BANGKOK,
  ...over,
});

describe("เวลาออมแสงของต่างประเทศ", () => {
  // 9 มิ.ย. 1992 21:00 ที่ Los Angeles อยู่ในเวลาออมแสง (UTC-7) จึงเป็นเที่ยงคืนวันที่ 10 ตาม UTC
  const chart = computeChart(
    input({ firstName: "", lastName: "", date: { year: 1992, month: 6, day: 9 }, time: { hour: 21, minute: 0 }, place: LOS_ANGELES }),
  );

  it("แปลงเวลาท้องถิ่นเป็น UTC ตามเวลาออมแสงของวันนั้น", () => {
    expect(new Date(chart.instant.utcMs).toISOString()).toBe("1992-06-10T04:00:00.000Z");
    expect(chart.instant.offsetMinutes).toBe(-420);
  });

  it("ลัคนาไทยเป็นธนู และราศีอาทิตย์สากลเป็นเมถุน", () => {
    expect(SIGNS[chart.lagna.sign].name).toBe("ธนู");
    expect(WESTERN_SIGNS[chart.western.sun.sign].name).toBe("Gemini");
  });

  it("ราศีลัคนาสากลคือมกร เพราะตรงกับลัคนาไทยเมื่อหักอายนางศะแล้ว", () => {
    expect(chart.western.rising).not.toBeNull();
    expect(WESTERN_SIGNS[chart.western.rising!.sign].name).toBe("Capricorn");
  });
});

describe("โหราศาสตร์สากล", () => {
  it("ราศีอาทิตย์ตามช่วงวันเกิดเขตร้อน", () => {
    const expected: [string, number, number][] = [
      ["Taurus", 1995, 5],
      ["Aries", 1990, 4],
      ["Libra", 1990, 10],
      ["Capricorn", 2000, 1],
    ];
    for (const [name, year, month] of expected) {
      const day = name === "Capricorn" ? 5 : 15;
      const chart = computeChart(input({ date: { year, month, day } }));
      expect(WESTERN_SIGNS[chart.western.sun.sign].name, name).toBe(name);
    }
  });

  it("ไม่ทราบเวลาเกิดแล้วไม่มีราศีลัคนาสากล", () => {
    const chart = computeChart(input({ time: null }));
    expect(chart.western.rising).toBeNull();
    expect(chart.western.sun.sign).toBeGreaterThanOrEqual(0);
  });

  it("ธาตุของดวงนับจากสามตำแหน่งหลัก", () => {
    const chart = computeChart(input());
    const total = Object.values(chart.western.elementBalance).reduce((a, b) => a + b, 0);
    expect(total).toBe(3);
  });

  it("คลังข้อความครบทั้ง 12 ราศี และไม่มีข้อความว่าง", () => {
    for (const list of [WESTERN_MOON, WESTERN_RISING]) expect(list).toHaveLength(12);
    expect(WESTERN_SUN).toHaveLength(12);
    for (const s of WESTERN_SUN) {
      for (const t of [s.epithet, s.definition, s.essence, s.growth, s.finance, s.love, s.health, s.family]) {
        expect(t.trim()).not.toBe("");
      }
      expect(s.strengths).toHaveLength(3);
      expect(s.cautions).toHaveLength(2);
    }
  });

  it("แผนที่ชีวิตสากลมีเหตุการณ์ของดาวเสาร์และดาวยูเรนัสตามอายุ", () => {
    const chart = computeChart(input());
    const r = buildRuleBasedReading({ chart, today });
    const titles = r.western.timeline.events.map((e) => e.title);
    expect(titles.filter((t) => t.includes("Saturn")).length).toBe(2);
    expect(titles.some((t) => t.includes("Uranus"))).toBe(true);
    expect(r.western.timeline.stages.filter((s) => s.status === "current")).toHaveLength(1);
  });
});

describe("ชื่อเป็นข้อมูลที่ไม่บังคับ", () => {
  it("เว้นชื่อและนามสกุลได้ และแสดงว่าเจ้าชะตา", () => {
    const record = decodeBirth("#d=1995-05-15&t=08:30&p=th-bangkok");
    expect(record).not.toBeNull();
    const chart = computeChart(toBirthInput(record!));
    expect(displayName(chart)).toBe("เจ้าชะตา");
    expect(chart.name.total).toBe(0);
  });

  it("กรอกเฉพาะชื่อจะวิเคราะห์เฉพาะชื่อนั้น", () => {
    const record = decodeBirth("#n=สมชาย&d=1995-05-15&p=th-bangkok");
    const chart = computeChart(toBirthInput(record!));
    expect(chart.name.last).toHaveLength(0);
    expect(chart.name.first.length).toBeGreaterThan(0);
    expect(displayName(chart)).toBe("สมชาย");
  });
});

describe("ข้อความสรุปตามโหมด", () => {
  it("โหมดสากลไม่ใช้คำว่าลัคนาไทย และมีราศีทั้งสามตำแหน่ง", () => {
    const chart = computeChart(input());
    const text = summaryText(chart, buildRuleBasedReading({ chart, today }), "https://example.test", "western");
    expect(text).toContain("Sun Taurus (วัว)");
    expect(text).toContain("【แผนที่ชีวิต】");
    expect(text).not.toContain("ลัคนาราศี");
    expect(text).toContain("วัยวางรากฐาน");
  });
});
