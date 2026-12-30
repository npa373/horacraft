import { describe, expect, it } from "vitest";
import { BRANCHES, STEMS, computeFourPillars, dayPillar } from "@/lib/astrology";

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
