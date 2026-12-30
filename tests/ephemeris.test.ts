import { describe, expect, it } from "vitest";
import {
  SIGNS,
  computeChart,
  siderealAscendant,
  siderealLongitude,
  thaiKetu,
  zonedToUtc,
  type PlanetId,
} from "@/lib/astrology";
import reference from "./swiss-ephemeris.fixture.json";

/** ระยะห่างเชิงมุมที่สั้นที่สุด */
const gap = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

const parse = (local: string) => {
  const [d, t] = local.split("T");
  const [year, month, day] = d.split("-").map(Number);
  const [hour, minute] = t.split(":").map(Number);
  return { date: { year, month, day }, time: { hour, minute } };
};

describe("เทียบกับ Swiss Ephemeris (Lahiri)", () => {
  it.each(reference)("$name", (ref) => {
    const { date, time } = parse(ref.local);
    const { utcMs } = zonedToUtc(date, time, ref.timezone);
    expect(new Date(utcMs).toISOString().replace(".000", "")).toBe(ref.utc);

    expect(gap(siderealAscendant(utcMs, ref.lat, ref.lng), ref.ascendant)).toBeLessThan(0.02);
    for (const [id, expected] of Object.entries(ref.planets)) {
      const actual = siderealLongitude(Number(id) as PlanetId, utcMs);
      expect(gap(actual, expected), `ดาว ${id}`).toBeLessThan(0.02);
    }
  });
});

describe("ลัคนา", () => {
  it("วนครบ 12 ราศีในหนึ่งวันตามลำดับจักรราศี", () => {
    const start = Date.UTC(2000, 0, 1);
    const seen: number[] = [];
    for (let m = 0; m < 24 * 60; m += 5) {
      const sign = Math.floor(siderealAscendant(start + m * 60_000, 13.754, 100.5014) / 30);
      if (seen.at(-1) !== sign) seen.push(sign);
    }
    expect(new Set(seen).size).toBe(12);
    for (let i = 1; i < seen.length; i++) expect(seen[i]).toBe((seen[i - 1] + 1) % 12);
  });

  it("ช่วงพระอาทิตย์ขึ้น ลัคนาอยู่ราศีเดียวกับอาทิตย์หรือติดกัน", () => {
    const { utcMs } = zonedToUtc(
      { year: 1988, month: 3, day: 20 },
      { hour: 6, minute: 22 },
      "Asia/Bangkok",
    );
    expect(gap(siderealAscendant(utcMs, 13.754, 100.5014), siderealLongitude(1, utcMs))).toBeLessThan(2);
  });
});

describe("เกตุไทย", () => {
  it("เดินถอยหลังครบรอบใน 679 วัน", () => {
    const t = Date.UTC(1990, 4, 14);
    const day = 86_400_000;
    expect(gap(thaiKetu(t), thaiKetu(t + 679 * day))).toBeLessThan(1e-6);
    expect((thaiKetu(t) - thaiKetu(t + day) + 360) % 360).toBeCloseTo(360 / 679, 6);
  });
});

describe("computeChart", () => {
  const base = {
    firstName: "สมชาย",
    lastName: "ใจดี",
    date: { year: 1990, month: 5, day: 14 },
    place: { label: "กรุงเทพมหานคร", lat: 13.754, lng: 100.5014, timezone: "Asia/Bangkok" },
  };

  it("นับภพจากลัคนาและให้เจ้าเรือนถูกต้อง", () => {
    const chart = computeChart({ ...base, time: { hour: 8, minute: 30 } });
    expect(chart.lagna.source).toBe("ascendant");
    expect(SIGNS[chart.lagna.sign].name).toBe("เมถุน");
    expect(chart.houses[6].sign).toBe((chart.lagna.sign + 6) % 12);
    for (const p of chart.planets) {
      expect((chart.lagna.sign + p.house) % 12).toBe(p.sign);
      expect(p.degree).toBeGreaterThanOrEqual(0);
      expect(p.degree).toBeLessThan(30);
    }
    expect(Object.values(chart.elementBalance).reduce((a, b) => a + b)).toBe(9);
  });

  it("ไม่ทราบเวลาเกิด ใช้ราศีอาทิตย์เป็นลัคนา", () => {
    const chart = computeChart({ ...base, time: null });
    expect(chart.lagna.source).toBe("sun");
    expect(chart.lagna.sign).toBe(chart.planets.find((p) => p.planet === 1)!.sign);
    expect(chart.lagna.nearBoundary).toBe(false);
    expect(chart.sunSignUncertain).toBe(false);
    // อาทิตย์อยู่ 29.28° เมษ เช้าวันที่ 14 จึงย้ายเข้าพฤษภหลังเที่ยงคืน ในวันที่ 15
    const ingress = computeChart({ ...base, date: { year: 1990, month: 5, day: 15 }, time: null });
    expect(ingress.sunSignUncertain).toBe(true);
  });
});
