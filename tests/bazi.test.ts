import { describe, expect, it } from "vitest";
import { BRANCHES, STEMS, annualPillar, clashes, computeFourPillars, dayPillar, harmonyOf, tenGod, trineOf } from "@/lib/astrology";

const name = (p: { stem: number; branch: number }) => STEMS[p.stem].han + BRANCHES[p.branch].han;

describe("ซื่อจู่ปาจื้อ", () => {
  it("เสาวันอ้างอิง 2000-01-07 เป็นเจียจื่อ", () => {
    expect(name(dayPillar({ year: 2000, month: 1, day: 7 }))).toBe("甲子");
  });

  it("ปีเปลี่ยนที่ลี่ชุน (立春) ไม่ใช่วันที่ 1 มกราคม", () => {
    // ลี่ชุนปี 2024 ตรงกับราว 15:27 น. ที่กรุงเทพ
    const before = computeFourPillars({ year: 2024, month: 2, day: 4 }, { hour: 14, minute: 0 }, "Asia/Bangkok");
    const after = computeFourPillars({ year: 2024, month: 2, day: 4 }, { hour: 16, minute: 0 }, "Asia/Bangkok");
    expect(name(before.year)).toBe("癸卯");
    expect(name(after.year)).toBe("甲辰");
  });

  it("ปี 1995 เป็นอี่ไห้ และเดือนพฤษภาคมเป็นซินซื่อ", () => {
    const p = computeFourPillars({ year: 1995, month: 5, day: 15 }, { hour: 12, minute: 0 }, "Asia/Bangkok");
    expect(name(p.year)).toBe("乙亥");
    expect(name(p.month)).toBe("辛巳");
  });

  it("ไม่ทราบเวลาเกิดไม่มีเสายามและไม่มีธาตุจากเสานั้น", () => {
    const p = computeFourPillars({ year: 1995, month: 5, day: 15 }, null, "Asia/Bangkok");
    expect(p.hour).toBeNull();
    const total = Object.values(p.elementCount).reduce((a, b) => a + b, 0);
    expect(total).toBe(6);
  });

  it("ตั้งแต่ 23:00 เสาวันเป็นของวันถัดไป", () => {
    const before = computeFourPillars({ year: 2000, month: 1, day: 7 }, { hour: 22, minute: 59 }, "Asia/Bangkok");
    const after = computeFourPillars({ year: 2000, month: 1, day: 7 }, { hour: 23, minute: 0 }, "Asia/Bangkok");
    expect(name(before.day)).toBe("甲子");
    expect(name(after.day)).toBe("乙丑");
    expect(after.hour && BRANCHES[after.hour.branch].thai).toBe("จื่อ");
  });
});

describe("เวลาออมแสงและความสัมพันธ์ของเสา", () => {
  it("หักเวลาออมแสงก่อนหาเสายาม: LA 9 มิ.ย. 1992 21:00 คือ 20:00 เวลามาตรฐาน ยามซวี", () => {
    const p = computeFourPillars({ year: 1992, month: 6, day: 9 }, { hour: 21, minute: 0 }, "America/Los_Angeles", -118.24);
    expect(p.dstMinutes).toBe(60);
    expect([p.year, p.month].map(name)).toEqual(["壬申", "丙午"]);
    expect(p.hour && BRANCHES[p.hour.branch].han).toBe("戌");
    expect(p.solarHourBranch).toBeNull();
  });

  it("เมืองไทยไม่มีเวลาออมแสง และบอกเมื่อเวลาสุริยะให้เสายามต่างกัน", () => {
    const at = (hour: number, minute: number) =>
      computeFourPillars({ year: 1995, month: 5, day: 15 }, { hour, minute }, "Asia/Bangkok", 100.5);
    expect(at(8, 30)).toMatchObject({ dstMinutes: 0, solarHourBranch: null });
    // 09:05 เป็นยามซื่อ แต่ตามดวงอาทิตย์ที่กรุงเทพเพิ่ง 08:47 ยังเป็นยามเฉิน
    expect(at(9, 5).solarHourBranch).toBe(4);
  });

  it("สิบเทพ กิ่งปะทะ และกิ่งคู่มิตร", () => {
    expect(tenGod(0, 0).han).toBe("比肩");
    expect(tenGod(0, 5).han).toBe("正財");
    expect(tenGod(0, 6).han).toBe("七殺");
    expect(tenGod(3, 0).han).toBe("正印");
    expect(clashes(0, 6)).toBe(true);
    expect([0, 2, 3, 4, 5, 6].map(harmonyOf)).toEqual([1, 11, 10, 9, 8, 7]);
    expect(trineOf(8)).toEqual([0, 4]);
    expect(name(annualPillar(2026))).toBe("丙午");
  });
});
