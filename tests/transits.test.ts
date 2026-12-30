import { describe, expect, it } from "vitest";
import {
  LUNAR_MANSIONS,
  computeChart,
  lunarMansion,
  navamsa,
  siderealLongitude,
  transitSky,
  trianga,
  type CalendarDate,
} from "@/lib/astrology";
import { decodeBirth, toBirthInput } from "@/lib/birth-params";
import { MANSION_GROUP_TEXT, MANSION_TEXT, SUN_HOUSE, TRANSIT_HOUSE } from "@/lib/reading/corpus/transits";
import { buildRuleBasedReading } from "@/lib/reading/rule-based";

const today: CalendarDate = { year: 2026, month: 12, day: 30 };
const chartOf = (hash: string) => computeChart(toBirthInput(decodeBirth(hash)!));

describe("ดาวจร", () => {
  it("วันย้ายราศีตรงกับตำแหน่งดาวก่อนและหลังวันนั้น", () => {
    for (const t of transitSky(today).slow) {
      let from = t.sign;
      for (const u of t.upcoming) {
        const midnight = Date.UTC(u.date.year, u.date.month - 1, u.date.day) - 7 * 3_600_000;
        const sign = (ms: number) => Math.floor(siderealLongitude(t.planet, ms) / 30);
        expect(sign(midnight - 60_000)).toBe(from);
        expect(sign(midnight + 86_400_000 + 60_000)).toBe(u.sign);
        from = u.sign;
      }
    }
  });

  it("ปลายปี 2026 พฤหัสบดีอยู่สิงห์แล้วพักรกลับกรกฎ ส่วนเสาร์อยู่มีน", () => {
    const [jupiter, saturn, rahu] = transitSky(today).slow;
    expect(jupiter.sign).toBe(4);
    expect(jupiter.upcoming[0]).toMatchObject({ sign: 3, retrograde: true, date: { year: 2027, month: 1 } });
    expect(saturn.sign).toBe(11);
    expect(saturn.upcoming[0]).toMatchObject({ sign: 0, retrograde: false, date: { year: 2027, month: 6 } });
    // ราหูเดินถอยหลังเป็นปกติ
    expect((rahu.sign - rahu.upcoming[0].sign + 12) % 12).toBe(1);
    expect(rahu.upcoming[0].retrograde).toBe(false);
  });

  it("ภพนับจากลัคนาของแต่ละดวง และคลังข้อความครบ", () => {
    const chart = chartOf("#d=1992-06-09&t=21:00&p=us-los-angeles");
    const { transits } = buildRuleBasedReading({ chart, today });
    // ลัคนาธนู พฤหัสจรสิงห์ = ภพศุภะ
    expect(transits.slow[0].house).toBe(8);
    for (const list of Object.values(TRANSIT_HOUSE)) expect(new Set(list).size).toBe(12);
    expect(new Set(SUN_HOUSE).size).toBe(12);
    expect(new Set(MANSION_TEXT).size).toBe(27);
    expect(MANSION_GROUP_TEXT).toHaveLength(9);
  });
});

describe("นักษัตรฤกษ์และดวงย่อย", () => {
  it("ขอบเขตของฤกษ์และบาท", () => {
    expect(lunarMansion(0)).toEqual({ index: 0, pada: 1, group: 0 });
    expect(lunarMansion(13.34)).toEqual({ index: 1, pada: 1, group: 1 });
    expect(LUNAR_MANSIONS[lunarMansion(45).index]).toBe("โรหิณี");
    expect(lunarMansion(359.99)).toEqual({ index: 26, pada: 4, group: 8 });
  });

  it("นวางค์เริ่มที่เมษ มังกร ตุล กรกฎ ตามธาตุ และตรียางค์อยู่ธาตุเดิม", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((s) => navamsa(s * 30 + 0.1).sign)).toEqual([0, 9, 6, 3, 0, 9, 6, 3]);
    expect([5, 15, 25].map((d) => trianga(30 + d).sign)).toEqual([1, 5, 9]);
    expect(trianga(355).sign).toBe(7);
  });

  it("ไม่ทราบเวลาเกิด จะบอกฤกษ์อื่นที่เป็นไปได้และไม่แสดงบาท", () => {
    const { overview } = buildRuleBasedReading({ chart: chartOf("#d=1995-05-15&p=th-bangkok"), today });
    const block = overview.blocks.find((b) => b.heading.startsWith("นักษัตรฤกษ์"))!;
    expect(block.basis).not.toContain("บาท");
    expect(block.paragraphs.join()).toContain("อาจเป็นฤกษ์");
  });
});
