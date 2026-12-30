import { describe, expect, it } from "vitest";
import { isValidTimeZone } from "@/lib/astrology";
import {
  EMPTY_FORM,
  formFromRecord,
  parseFormDate,
  switchEra,
  validateBirthForm,
  type BirthFormValues,
} from "@/lib/birth-form";
import { decodeBirth, encodeBirth, parseTime, toBirthInput, type BirthRecord } from "@/lib/birth-params";
import { CITIES, COUNTRIES, citiesOf, findCity, matchRank } from "@/lib/places";
import { wrapThai } from "@/lib/share/card";

const today = { year: 2026, month: 12, day: 30 };

const form = (over: Partial<BirthFormValues> = {}): BirthFormValues => ({
  ...EMPTY_FORM,
  firstName: "ณัฐวุฒิ",
  day: "15",
  month: "5",
  year: "2538",
  hour: "08",
  minute: "30",
  cityId: "th-nakhon-ratchasima",
  ...over,
});

const errorsOf = (over: Partial<BirthFormValues>) => {
  const result = validateBirthForm(form(over), today);
  return result.ok ? {} : result.errors;
};

describe("ฐานข้อมูลสถานที่", () => {
  it("มีครบ 77 จังหวัดของไทยและเมืองหลักของโลก", () => {
    const thai = citiesOf("TH");
    expect(thai).toHaveLength(77);
    expect(new Set(thai.map((c) => c.th)).size).toBe(77);
    expect(thai.every((c) => c.timezone === "Asia/Bangkok")).toBe(true);
    const names = new Set(CITIES.map((c) => c.en));
    for (const n of ["Tokyo", "London", "New York", "Los Angeles", "Sydney", "Singapore", "Seoul"]) {
      expect(names, n).toContain(n);
    }
  });

  it("ทุกเมืองมีรหัสไม่ซ้ำ พิกัดในช่วง เขตเวลาที่ใช้ได้ และประเทศที่มีจริง", () => {
    const codes = new Set(COUNTRIES.map((c) => c.code));
    expect(new Set(CITIES.map((c) => c.id)).size).toBe(CITIES.length);
    for (const c of CITIES) {
      expect(Math.abs(c.lat), c.id).toBeLessThanOrEqual(90);
      expect(Math.abs(c.lng), c.id).toBeLessThanOrEqual(180);
      expect(isValidTimeZone(c.timezone), c.id).toBe(true);
      expect(codes.has(c.country), c.id).toBe(true);
    }
    for (const code of codes) expect(citiesOf(code).length, code).toBeGreaterThan(0);
  });

  it("ค้นหาได้ด้วยชื่อเรียกอื่นและไม่สนเครื่องหมายกำกับ", () => {
    const korat = findCity("th-nakhon-ratchasima")!;
    expect(matchRank([korat.th, korat.en, ...(korat.alias ?? [])], "โคราช")).toBe(0);
    expect(matchRank(["São Paulo"], "sao paulo")).toBe(0);
    expect(matchRank(["Tokyo"], "london")).toBe(-1);
  });
});

describe("ข้อมูลเกิดใน URL", () => {
  const record: BirthRecord = {
    firstName: "ณัฐวุฒิ",
    lastName: "O'Neil & ลูก",
    date: { year: 1995, month: 5, day: 15 },
    time: { hour: 0, minute: 5 },
    cityId: "th-nakhon-ratchasima",
    custom: { lat: -14.5, lng: 101.25, timezone: "Asia/Bangkok" },
  };

  it("เข้ารหัสแล้วถอดกลับได้ค่าเดิม", () => {
    expect(decodeBirth(`#${encodeBirth(record)}`)).toEqual(record);
    const unknown = { ...record, time: null, custom: null, lastName: "" };
    expect(decodeBirth(encodeBirth(unknown))).toEqual(unknown);
  });

  it("พิกัดที่กรอกเองมีผลเหนือพิกัดเมือง", () => {
    expect(toBirthInput(record).place).toMatchObject({ lat: -14.5, lng: 101.25 });
  });

  it.each([
    "",
    "#d=1995-05-15&t=08:30&p=th-bangkok",
    "#n=a&d=1995-02-30&p=th-bangkok",
    "#n=a&d=1995-05-15&t=25:00&p=th-bangkok",
    "#n=a&d=1995-05-15&p=no-such-city",
    "#n=a&d=1995-05-15&lat=95&lng=0&tz=UTC",
    "#n=a&d=1995-05-15&lat=10&lng=0&tz=Mars/Base",
    "#n=a&d=1850-05-15&p=th-bangkok",
  ])("ปฏิเสธข้อมูลที่ไม่ครบหรือผิด: %s", (hash) => {
    expect(decodeBirth(hash)).toBeNull();
  });
});

describe("ฟอร์ม", () => {
  it("รับเวลาได้หลายรูปแบบ", () => {
    for (const t of ["0830", "8:30", "08.30", " 08:30 "]) expect(parseTime(t)).toEqual({ hour: 8, minute: 30 });
    for (const t of ["24:00", "12:60", "8", "abc"]) expect(parseTime(t)).toBeNull();
  });

  it("แปลง พ.ศ. เป็น ค.ศ. และสลับโหมดไปกลับได้ปีเดิม", () => {
    expect(parseFormDate(form(), today)).toMatchObject({ status: "ok", date: { year: 1995, month: 5, day: 15 } });
    const ce = switchEra(form(), "CE");
    expect(ce.year).toBe("1995");
    expect(switchEra(ce, "BE").year).toBe("2538");
  });

  it("ก่อน พ.ศ. 2484 ปีไทยเริ่มเดือนเมษายน", () => {
    // มกราคม พ.ศ. 2480 ตามปฏิทินเดิมคือ มกราคม ค.ศ. 1938
    expect(parseFormDate(form({ month: "1", year: "2480" }), today)).toMatchObject({
      status: "ok",
      date: { year: 1938 },
      oldNewYear: true,
    });
    expect(parseFormDate(form({ month: "2", day: "1", year: "2483" }), today).status).toBe("invalid");
  });

  it("แจ้งข้อผิดพลาดเฉพาะช่อง", () => {
    expect(Object.keys(errorsOf({ firstName: " " }))).toEqual(["firstName"]);
    expect(Object.keys(errorsOf({ year: "1995" }))).toEqual(["date"]);
    expect(Object.keys(errorsOf({ year: "2538", era: "CE" }))).toEqual(["date"]);
    expect(Object.keys(errorsOf({ year: "2600" }))).toEqual(["date"]);
    expect(Object.keys(errorsOf({ day: "31", month: "2" }))).toEqual(["date"]);
    expect(Object.keys(errorsOf({ hour: "", minute: "" }))).toEqual(["time"]);
    expect(Object.keys(errorsOf({ minute: "" }))).toEqual(["time"]);
    expect(Object.keys(errorsOf({ hour: "25", minute: "00" }))).toEqual(["time"]);
    expect(Object.keys(errorsOf({ cityId: "" }))).toEqual(["place"]);
    expect(Object.keys(errorsOf({ lat: "15" }))).toEqual(["coordinates"]);
    expect(Object.keys(errorsOf({ cityId: "", lat: "15", lng: "100" }))).toEqual(["coordinates"]);
  });

  it("ไม่ทราบเวลาเกิดก็ส่งได้", () => {
    const result = validateBirthForm(form({ hour: "", minute: "", timeUnknown: true }), today);
    expect(result).toMatchObject({ ok: true, record: { time: null } });
  });

  it("กลับมาแก้ไขแล้วได้ค่าเดิมในฟอร์ม", () => {
    const result = validateBirthForm(form({ lat: "15.1", lng: "102.2" }), today);
    if (!result.ok) throw new Error("ควรผ่าน");
    expect(formFromRecord(result.record)).toEqual(form({ lat: "15.1", lng: "102.2" }));
  });
});

describe("ตัดบรรทัดบนการ์ด", () => {
  const measure = (s: string) => s.length;

  it("ตัดที่ช่องไฟระหว่างวรรคก่อน", () => {
    expect(wrapThai("มองเห็นทางที่คนอื่นข้าม และทำเรื่องยากให้ง่าย", 26, measure)).toEqual([
      "มองเห็นทางที่คนอื่นข้าม",
      "และทำเรื่องยากให้ง่าย",
    ]);
  });

  it("ไม่มีบรรทัดใดยาวเกินและข้อความไม่หาย", () => {
    const text = "ความอยากรู้คือเครื่องยนต์ของชีวิตคุณ คุณคุยกับคนได้หลายแบบ ปรับภาษาให้เข้ากับคนฟังได้";
    const lines = wrapThai(text, 24, measure);
    for (const line of lines) expect(line.length).toBeLessThanOrEqual(24);
    expect(lines.join("").replaceAll(" ", "")).toBe(text.replaceAll(" ", ""));
  });
});
