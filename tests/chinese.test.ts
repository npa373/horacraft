import { describe, expect, it } from "vitest";
import { computeChart, pillarHan, type CalendarDate, type ClockTime } from "@/lib/astrology";
import { decodeBirth, encodeBirth, toBirthInput } from "@/lib/birth-params";
import { buildRuleBasedReading } from "@/lib/reading/rule-based";
import { summaryText } from "@/lib/share/summary";

const today: CalendarDate = { year: 2026, month: 12, day: 30 };
const chartOf = (hash: string) => computeChart(toBirthInput(decodeBirth(hash)!));

describe("คำทำนายโหมดจีน", () => {
  it("ครบทุกหมวดสำหรับทุกดิถีและทุกยาม และไม่มีค่าหลุด", () => {
    const masters = new Set<number>();
    for (let i = 0; i < 60; i++) {
      const date = new Date(Date.UTC(1990, 0, 1 + i * 37));
      const time: ClockTime | null = i % 5 === 0 ? null : { hour: (i * 7) % 24, minute: 30 };
      const base = toBirthInput(decodeBirth("#d=1990-01-01&p=th-bangkok")!);
      const chart = computeChart({
        ...base,
        date: { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() },
        time,
      });
      masters.add(chart.bazi.dayMaster);
      const { chinese } = buildRuleBasedReading({ chart, today });
      expect(JSON.stringify(chinese)).not.toMatch(/undefined|NaN|\[object/);
      for (const key of ["overview", "finance", "love", "health", "family"] as const) {
        expect(chinese[key].blocks.length).toBeGreaterThan(0);
        const headings = chinese[key].blocks.map((b) => b.heading);
        expect(new Set(headings).size).toBe(headings.length);
      }
      expect(chinese.timeline.years).toHaveLength(10);
      expect(chinese.timeline.stages.filter((s) => s.status === "current")).toHaveLength(1);
    }
    expect(masters.size).toBe(10);
  });

  it("ปีจรก่อนลี่ชุนยังเป็นปีก่อนหน้า และบอกปีชง", () => {
    // เกิดปีชวด จึงชงกับปีมะเมีย พ.ศ. 2569
    const chart = chartOf("#d=1996-06-15&t=10:00&p=th-bangkok");
    const at = (day: CalendarDate) => buildRuleBasedReading({ chart, today: day }).chinese.timeline.years[0];
    expect(at({ year: 2026, month: 1, day: 15 }).year).toBe(2025);
    const y = at(today);
    expect(pillarHan(y.pillar)).toBe("丙午");
    expect(y.relations.join()).toContain("ปีชง");
  });

  it("ข้อความแชร์มีเสาทั้งสี่ และไม่ใช้คำว่าลัคนา", () => {
    const chart = chartOf("#d=1995-05-15&t=08:30&p=th-bangkok");
    const text = summaryText(chart, buildRuleBasedReading({ chart, today }), "https://example.test", "chinese");
    expect(text).toContain("ปี 乙亥 · เดือน 辛巳 · วัน 丙午 · ยาม 壬辰");
    expect(text).toContain("ดิถีไฟหยาง (丙)");
    expect(text).not.toContain("ลัคนา");
  });

  it("เตือนเมื่อไม่ทราบเวลาและเกิดวันเปลี่ยนสารท", () => {
    expect(chartOf("#d=2024-02-04&p=th-bangkok").bazi.termUncertain).toBe(true);
    expect(chartOf("#d=2024-02-15&p=th-bangkok").bazi.termUncertain).toBe(false);
  });
});

describe("วัยจรสิบปี", () => {
  const birth = "#d=1995-05-15&t=08:30&p=th-bangkok";
  const luckOf = (hash: string) => {
    const { luck } = chartOf(hash);
    return luck && { ...luck, names: luck.pillars.map((p) => pillarHan(p.pillar)) };
  };

  it("ปีหยิน: ชายนับถอยหลัง หญิงนับเดินหน้า จากเสาเดือน 辛巳", () => {
    const male = luckOf(`${birth}&g=m`)!;
    const female = luckOf(`${birth}&g=f`)!;
    expect(male.forward).toBe(false);
    expect(male.names.slice(0, 3)).toEqual(["庚辰", "己卯", "戊寅"]);
    expect(female.forward).toBe(true);
    expect(female.names.slice(0, 3)).toEqual(["壬午", "癸未", "甲申"]);
    // สองทิศรวมกันคือความยาวหนึ่งเดือนสุริยคติ (ราว 31 วัน) หารสาม
    expect(male.startAge + female.startAge).toBeGreaterThan(10);
    expect(male.startAge + female.startAge).toBeLessThan(10.7);
  });

  it("ไม่ระบุเพศหรือค่าผิด จะไม่มีวัยจร และลิงก์เดิมยังใช้ได้", () => {
    expect(luckOf(birth)).toBeNull();
    expect(luckOf(`${birth}&g=x`)).toBeNull();
    const chart = chartOf(birth);
    expect(buildRuleBasedReading({ chart, today }).chinese.timeline.luck).toBeNull();
  });

  it("เพศกำเนิดคงอยู่ใน URL และไม่กระทบคำทำนายส่วนอื่น", () => {
    const record = decodeBirth(`${birth}&g=f`)!;
    expect(decodeBirth(`#${encodeBirth(record)}`)).toEqual(record);
    const a = buildRuleBasedReading({ chart: chartOf(birth), today });
    const b = buildRuleBasedReading({ chart: chartOf(`${birth}&g=f`), today });
    expect({ ...b, chinese: null }).toEqual({ ...a, chinese: null });
    expect(b.chinese.overview).toEqual(a.chinese.overview);
  });

  it("มีวัยจรปัจจุบันหนึ่งช่วง และอยู่ในข้อความแชร์", () => {
    const chart = chartOf(`${birth}&g=m`);
    const reading = buildRuleBasedReading({ chart, today });
    const decades = reading.chinese.timeline.luck!.decades;
    expect(decades.filter((d) => d.status === "current")).toHaveLength(1);
    expect(JSON.stringify(decades)).not.toMatch(/undefined|NaN/);
    expect(summaryText(chart, reading, "https://example.test", "chinese")).toMatch(/วัยจร .+ \(ปัจจุบัน\)/);
  });
});
