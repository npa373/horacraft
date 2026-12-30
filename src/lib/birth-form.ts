import type { BirthSex } from "./astrology/bazi";
import {
  buddhistToGregorianYear,
  gregorianToBuddhistYear,
  isValidDate,
  isValidTimeZone,
  type CalendarDate,
} from "./astrology/time";
import { MIN_YEAR, parseTime, type BirthRecord } from "./birth-params";
import { findCity } from "./places";

export type Era = "BE" | "CE";

const pad2 = (n: number) => String(n).padStart(2, "0");

export interface BirthFormValues {
  firstName: string;
  lastName: string;
  era: Era;
  day: string;
  month: string;
  year: string;
  /** ชั่วโมง 00–23 และนาที 00–59 เป็นสองสตริงเลขสองหลัก หรือ "" เมื่อยังไม่เลือก */
  hour: string;
  minute: string;
  timeUnknown: boolean;
  country: string;
  cityId: string;
  lat: string;
  lng: string;
  timezone: string;
  /** "" = ไม่ระบุ */
  sex: BirthSex | "";
}

export type BirthFormErrors = Partial<
  Record<"firstName" | "date" | "time" | "place" | "coordinates", string>
>;

export const EMPTY_FORM: BirthFormValues = {
  firstName: "",
  lastName: "",
  era: "BE",
  day: "",
  month: "",
  year: "",
  hour: "",
  minute: "",
  timeUnknown: false,
  country: "TH",
  cityId: "",
  lat: "",
  lng: "",
  timezone: "",
  sex: "",
};

export function formFromRecord(r: BirthRecord): BirthFormValues {
  const city = r.cityId ? findCity(r.cityId) : undefined;
  return {
    ...EMPTY_FORM,
    firstName: r.firstName,
    lastName: r.lastName,
    day: String(r.date.day),
    month: String(r.date.month),
    year: String(gregorianToBuddhistYear(r.date.year, r.date.month)),
    hour: r.time ? pad2(r.time.hour) : "",
    minute: r.time ? pad2(r.time.minute) : "",
    timeUnknown: r.time === null,
    country: city?.country ?? "TH",
    cityId: city?.id ?? "",
    lat: r.custom ? String(r.custom.lat) : "",
    lng: r.custom ? String(r.custom.lng) : "",
    timezone: r.custom && r.custom.timezone !== city?.timezone ? r.custom.timezone : "",
    sex: r.sex ?? "",
  };
}

/** สลับโหมดปีโดยยังเป็นวันเดียวกัน */
export function switchEra(values: BirthFormValues, era: Era): BirthFormValues {
  if (era === values.era) return values;
  const year = Number(values.year);
  const month = Number(values.month) || 12;
  if (!/^\d{4}$/.test(values.year)) return { ...values, era };
  if (era === "BE") return { ...values, era, year: String(gregorianToBuddhistYear(year, month)) };
  const converted = buddhistToGregorianYear(year, month);
  return { ...values, era, year: String(converted.ok ? converted.year : year - 543) };
}

export type ParsedDate =
  | { status: "incomplete" }
  | { status: "invalid"; message: string }
  | { status: "ok"; date: CalendarDate; oldNewYear: boolean };

export function parseFormDate(values: BirthFormValues, today: CalendarDate): ParsedDate {
  const { era, day, month, year } = values;
  if (!day || !month || !/^\d{4}$/.test(year)) return { status: "incomplete" };
  const m = Number(month);
  let ceYear = Number(year);
  let oldNewYear = false;

  if (era === "BE") {
    if (ceYear < 2400) {
      return { status: "invalid", message: "ปีนี้ดูเหมือน ค.ศ. ลองสลับปุ่มเป็น ค.ศ. หรือกรอกเป็น พ.ศ. เช่น 2538" };
    }
    const converted = buddhistToGregorianYear(ceYear, m);
    if (!converted.ok) {
      return {
        status: "invalid",
        message: "พ.ศ. 2483 มีเพียงเดือนเมษายนถึงธันวาคม เพราะไทยเปลี่ยนวันขึ้นปีใหม่ หากเกิดต้นปีให้ลองใช้ พ.ศ. 2482 หรือ 2484",
      };
    }
    ceYear = converted.year;
    oldNewYear = converted.oldNewYear;
  } else if (ceYear > 2400) {
    return { status: "invalid", message: "ปีนี้ดูเหมือน พ.ศ. ลองสลับปุ่มเป็น พ.ศ. หรือกรอกเป็น ค.ศ. เช่น 1995" };
  }

  const date = { year: ceYear, month: m, day: Number(day) };
  if (!isValidDate(date)) return { status: "invalid", message: "เดือนนี้ไม่มีวันที่ที่เลือก ลองตรวจวันและปีอีกครั้ง" };
  if (ceYear < MIN_YEAR) return { status: "invalid", message: `รองรับปีเกิดตั้งแต่ พ.ศ. ${MIN_YEAR + 543} (ค.ศ. ${MIN_YEAR}) เป็นต้นไป` };
  if (Date.UTC(date.year, m - 1, date.day) > Date.UTC(today.year, today.month - 1, today.day)) {
    return { status: "invalid", message: "วันเกิดยังมาไม่ถึง ลองตรวจปีอีกครั้ง" };
  }
  return { status: "ok", date, oldNewYear };
}

const parseCoordinate = (text: string, max: number): number | null => {
  const n = Number(text.trim().replace("−", "-"));
  return text.trim() !== "" && Number.isFinite(n) && Math.abs(n) <= max ? n : null;
};

export function validateBirthForm(
  values: BirthFormValues,
  today: CalendarDate,
): { ok: true; record: BirthRecord } | { ok: false; errors: BirthFormErrors } {
  const errors: BirthFormErrors = {};
  const firstName = values.firstName.trim();

  const parsed = parseFormDate(values, today);
  if (parsed.status === "incomplete") errors.date = "เลือกวัน เดือน และกรอกปีเกิดเป็นตัวเลข 4 หลัก";
  else if (parsed.status === "invalid") errors.date = parsed.message;

  const time = values.timeUnknown ? null : parseTime(`${values.hour}:${values.minute}`);
  if (!values.timeUnknown && !time) {
    errors.time =
      values.hour || values.minute
        ? "เลือกทั้งชั่วโมงและนาทีให้ครบ หรือเลือก “ไม่ทราบเวลาเกิดที่แน่นอน”"
        : "กรอกเวลาเกิด หรือเลือก “ไม่ทราบเวลาเกิดที่แน่นอน”";
  }

  const city = findCity(values.cityId);
  const hasCoordinates = values.lat.trim() !== "" || values.lng.trim() !== "";
  const timezone = values.timezone || city?.timezone || "";
  let custom: BirthRecord["custom"] = null;
  if (hasCoordinates) {
    const lat = parseCoordinate(values.lat, 90);
    const lng = parseCoordinate(values.lng, 180);
    if (lat === null || lng === null) {
      errors.coordinates = "กรอกทั้งสองช่องเป็นเลขทศนิยม ละติจูด −90 ถึง 90 และลองจิจูด −180 ถึง 180";
    } else if (!timezone || !isValidTimeZone(timezone)) {
      errors.coordinates = "เลือกเขตเวลาของพิกัดนี้ หรือเลือกเมืองที่ใกล้ที่สุดด้านบน";
    } else {
      custom = { lat, lng, timezone };
    }
  } else if (values.timezone && city && values.timezone !== city.timezone) {
    custom = { lat: city.lat, lng: city.lng, timezone };
  }
  if (!city && !hasCoordinates) errors.place = "เลือกจังหวัดหรือเมืองที่เกิดจากรายการ";

  if (Object.keys(errors).length > 0 || parsed.status !== "ok") return { ok: false, errors };
  return {
    ok: true,
    record: {
      firstName,
      lastName: values.lastName.trim(),
      date: parsed.date,
      time,
      cityId: city?.id ?? null,
      custom,
      ...(values.sex && { sex: values.sex }),
    },
  };
}
