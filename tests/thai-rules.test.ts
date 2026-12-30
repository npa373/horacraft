import { describe, expect, it } from "vitest";
import {
  BHUMI,
  PLANET_YEARS,
  ageOn,
  analyseName,
  bhumiOf,
  buddhistToGregorianYear,
  dateAtAge,
  dignityOf,
  gregorianToBuddhistYear,
  isValidDate,
  lifePeriods,
  periodAt,
  relationOf,
  thaiBirthDay,
  thaksaTable,
  zonedToUtc,
  type ThaksaPlanet,
} from "@/lib/astrology";

const at = (hour: number, minute = 0) => ({ hour, minute });
const WED = { year: 1990, month: 5, day: 16 };
const THU = { year: 1990, month: 5, day: 17 };

describe("วันเกิดแบบไทย", () => {
  it("เปลี่ยนวันเวลา 06:00 น.", () => {
    const monday = { year: 1990, month: 5, day: 14 };
    expect(thaiBirthDay(monday, at(5, 59))).toMatchObject({ planet: 1, rolledBack: true, label: "วันอาทิตย์" });
    expect(thaiBirthDay(monday, at(6))).toMatchObject({ planet: 2, rolledBack: false, label: "วันจันทร์" });
    expect(thaiBirthDay(monday, at(23, 59)).planet).toBe(2);
  });

  it("แยกพุธกลางวันกับพุธกลางคืน", () => {
    expect(thaiBirthDay(WED, at(5, 59)).planet).toBe(3); // ยังเป็นวันอังคาร
    expect(thaiBirthDay(WED, at(6)).label).toBe("วันพุธกลางวัน");
    expect(thaiBirthDay(WED, at(17, 59)).planet).toBe(4);
    expect(thaiBirthDay(WED, at(18))).toMatchObject({ planet: 8, label: "วันพุธกลางคืน" });
    expect(thaiBirthDay(THU, at(5, 59))).toMatchObject({ planet: 8, isWednesdayNight: true });
    expect(thaiBirthDay(THU, at(6)).planet).toBe(5);
  });

  it("ข้ามเดือนและข้ามปีได้", () => {
    // 1 ม.ค. 2543 เป็นวันเสาร์ ก่อนหกโมงเช้าจึงเป็นวันศุกร์
    expect(thaiBirthDay({ year: 2000, month: 1, day: 1 }, at(2)).label).toBe("วันศุกร์");
  });

  it("ไม่ทราบเวลา ใช้วันตามปฏิทิน", () => {
    expect(thaiBirthDay(WED, null)).toMatchObject({ planet: 4, rolledBack: false });
  });
});

describe("พ.ศ. / ค.ศ.", () => {
  it("แปลงปีทั่วไป", () => {
    expect(buddhistToGregorianYear(2533, 5)).toEqual({ ok: true, year: 1990, oldNewYear: false });
    expect(gregorianToBuddhistYear(1990, 1)).toBe(2533);
  });

  it("ก่อน พ.ศ. 2484 ปีใหม่เริ่ม 1 เมษายน", () => {
    expect(buddhistToGregorianYear(2480, 2)).toEqual({ ok: true, year: 1938, oldNewYear: true });
    expect(buddhistToGregorianYear(2480, 4)).toEqual({ ok: true, year: 1937, oldNewYear: false });
    expect(buddhistToGregorianYear(2483, 1)).toEqual({ ok: false, reason: "missing-months-2483" });
    expect(buddhistToGregorianYear(2484, 1)).toEqual({ ok: true, year: 1941, oldNewYear: false });
  });

  it("แปลงไปกลับได้ค่าเดิม", () => {
    for (let year = 1930; year <= 1950; year++) {
      for (const month of [1, 3, 4, 12]) {
        expect(buddhistToGregorianYear(gregorianToBuddhistYear(year, month), month)).toMatchObject({ year });
      }
    }
  });

  it("ตรวจวันที่ไม่มีจริง", () => {
    expect(isValidDate({ year: 2023, month: 2, day: 29 })).toBe(false);
    expect(isValidDate({ year: 2024, month: 2, day: 29 })).toBe(true);
    expect(isValidDate({ year: 2024, month: 4, day: 31 })).toBe(false);
  });
});

describe("เขตเวลา", () => {
  it("รองรับ DST ชั่วโมงที่ถูกข้ามและชั่วโมงที่ซ้ำ", () => {
    const ny = "America/New_York";
    expect(zonedToUtc({ year: 2021, month: 3, day: 14 }, at(2, 30), ny).resolution).toBe("skipped");
    const twice = zonedToUtc({ year: 2021, month: 11, day: 7 }, at(1, 30), ny);
    expect(twice).toMatchObject({ resolution: "ambiguous", offsetMinutes: -240 });
    expect(zonedToUtc({ year: 2021, month: 7, day: 1 }, at(12), ny)).toMatchObject({
      resolution: "exact",
      offsetMinutes: -240,
    });
  });
});

describe("ทักษา", () => {
  const planetsFor = (p: ThaksaPlanet) => thaksaTable(p).map((r) => r.planet).join("");

  it("เรียงภูมิถูกต้องสำหรับคนเกิดวันอาทิตย์", () => {
    expect(thaksaTable(1).map((r) => `${BHUMI[r.bhumi].name}${r.planet}`)).toEqual([
      "บริวาร1", "อายุ2", "เดช3", "ศรี4", "มูละ7", "อุตสาหะ5", "มนตรี8", "กาลกิณี6",
    ]);
  });

  it("กาลกิณีของแต่ละวันตรงตามตำรา", () => {
    const kalakini: Record<ThaksaPlanet, ThaksaPlanet> = { 1: 6, 2: 1, 3: 2, 4: 3, 7: 4, 5: 7, 8: 5, 6: 8 };
    for (const [birth, bad] of Object.entries(kalakini)) {
      expect(bhumiOf(Number(birth) as ThaksaPlanet, bad)).toBe("kalakini");
    }
  });

  it("ทุกวันเกิดมีดาวครบแปดดวง", () => {
    for (const p of [1, 2, 3, 4, 5, 6, 7, 8] as const) expect(new Set(planetsFor(p)).size).toBe(8);
  });

  it("คู่ดาว", () => {
    expect(relationOf(1, 5)).toBe("friend");
    expect(relationOf(3, 1)).toBe("enemy");
    expect(relationOf(2, 5)).toBe("mixed");
    expect(relationOf(4, 6)).toBe("element");
    expect(relationOf(2, 8)).toBe("ally");
    expect(relationOf(7, 7)).toBe("same");
  });
});

describe("นามศาสตร์", () => {
  it("จัดหมวดอักษรไทยและไม่นับวรรณยุกต์หรือการันต์", () => {
    const a = analyseName("ศักดิ์", "", 1);
    expect(a.first.map((l) => l.text).join("")).toBe("ศักดิ");
    expect(a.kalakiniLetters).toEqual(["ศ"]);
    expect(a.initial).toMatchObject({ text: "ศ", bhumi: "kalakini" });
  });

  it("อักษรนำข้ามสระหน้า", () => {
    expect(analyseName("เกษม", "", 2).initial).toMatchObject({ text: "ก", bhumi: "boriwan" });
    expect(analyseName("อรุณ", "", 2).initial).toMatchObject({ text: "อ", bhumi: "kalakini" });
  });

  it("เทียบเสียงอักษรโรมัน", () => {
    const letters = analyseName("Phichai", "Thongkham", 4).first.concat(
      analyseName("Phichai", "Thongkham", 4).last,
    );
    expect(letters.map((l) => `${l.text}${l.planet}`)).toEqual([
      "Ph5", "i1", "ch3", "a1", "i1", "Th7", "o1", "ng2", "kh2", "a1", "m5",
    ]);
    expect(analyseName("Phichai", "Thongkham", 4).kalakiniLetters).toEqual(["ch"]);
    expect(analyseName("Cécile", "", 1).script).toBe("latin");
    expect(analyseName("Cécile", "", 1).first).toHaveLength(6);
  });

  it("ชื่อไม่มีอักษรที่รู้จัก", () => {
    expect(analyseName("山田", "", 1)).toMatchObject({ script: "none", total: 0, initial: null });
  });
});

describe("มาตรฐานดาว", () => {
  it("เกษตร อุจจ์ ประ นิจ", () => {
    expect(dignityOf(1, 4)).toBe("kaset");
    expect(dignityOf(1, 0)).toBe("uch");
    expect(dignityOf(1, 10)).toBe("pra");
    expect(dignityOf(1, 6)).toBe("nich");
    expect(dignityOf(8, 10)).toBe("kaset");
    expect(dignityOf(8, 7)).toBe("uch");
    expect(dignityOf(4, 5)).toBe("uch");
    expect(dignityOf(9, 0)).toBe("none");
  });
});

describe("ดาวเสวยอายุและดาวแทรก", () => {
  it("รวมครบ 108 ปี เริ่มที่ดาววันเกิด", () => {
    expect(Object.values(PLANET_YEARS).reduce((a, b) => a + b)).toBe(108);
    const sunday = lifePeriods(1);
    expect(sunday.map((p) => [p.planet, p.startAge, p.endAge])).toEqual([
      [1, 0, 6], [2, 6, 21], [3, 21, 29], [4, 29, 46], [7, 46, 56], [5, 56, 75], [8, 75, 87], [6, 87, 108],
    ]);
  });

  it("ดาวแทรกเริ่มที่ดาวเสวยเองและต่อเนื่องไม่มีช่องว่าง", () => {
    for (const birth of [1, 2, 3, 4, 5, 6, 7, 8] as const) {
      for (const p of lifePeriods(birth)) {
        expect(p.subs[0].planet).toBe(p.planet);
        expect(p.subs[0].startAge).toBeCloseTo(p.startAge, 9);
        expect(p.subs[7].endAge).toBeCloseTo(p.endAge, 9);
        for (let i = 1; i < 8; i++) expect(p.subs[i].startAge).toBeCloseTo(p.subs[i - 1].endAge, 9);
      }
    }
    // อาทิตย์เสวย 6 ปี อาทิตย์แทรกเอง 4 เดือน จันทร์แทรก 10 เดือน
    const [own, moon] = lifePeriods(1)[0].subs;
    expect((own.endAge - own.startAge) * 12).toBeCloseTo(4, 9);
    expect((moon.endAge - moon.startAge) * 12).toBeCloseTo(10, 9);
  });

  it("หาช่วงตามอายุ และเริ่มรอบใหม่หลัง 108 ปี", () => {
    const p = lifePeriods(5);
    expect(periodAt(p, 0).main.planet).toBe(5);
    expect(periodAt(p, 19).main.planet).toBe(8);
    expect(periodAt(p, 109).main.planet).toBe(5);
  });

  it("แปลงอายุกับวันที่", () => {
    const birth = { year: 1990, month: 5, day: 14 };
    expect(ageOn(birth, { year: 2026, month: 5, day: 14 })).toBe(36);
    expect(ageOn(birth, { year: 2026, month: 5, day: 13 })).toBeCloseTo(35.997, 2);
    expect(dateAtAge(birth, 21)).toEqual({ year: 2011, month: 5, day: 14 });
  });
});
