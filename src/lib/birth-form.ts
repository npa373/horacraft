import type { BirthSex } from "./astrology/bazi";
import {
  buddhistToGregorianYear,
  gregorianToBuddhistYear,
  isValidDate,
  isValidTimeZone,
  type CalendarDate,
} from "./astrology/time";
import { MIN_YEAR, parseTime, type BirthRecord } from "./birth-params";
import { yearIn } from "./format";
import { translator, type Lang } from "./i18n";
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

const EMPTY_FORM: BirthFormValues = {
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

/** ฟอร์มเปล่า ภาษาอังกฤษเริ่มที่ปี ค.ศ. */
export const emptyForm = (lang: Lang = "th"): BirthFormValues => ({ ...EMPTY_FORM, era: lang === "th" ? "BE" : "CE" });

export function formFromRecord(r: BirthRecord, lang: Lang = "th"): BirthFormValues {
  const city = r.cityId ? findCity(r.cityId) : undefined;
  return {
    ...emptyForm(lang),
    firstName: r.firstName,
    lastName: r.lastName,
    day: String(r.date.day),
    month: String(r.date.month),
    year: String(yearIn(lang, r.date)),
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

export function parseFormDate(values: BirthFormValues, today: CalendarDate, lang: Lang = "th"): ParsedDate {
  const t = translator(lang);
  const { era, day, month, year } = values;
  if (!day || !month || !/^\d{4}$/.test(year)) return { status: "incomplete" };
  const m = Number(month);
  let ceYear = Number(year);
  let oldNewYear = false;

  if (era === "BE") {
    if (ceYear < 2400) {
      return { status: "invalid", message: t("ปีนี้ดูเหมือน ค.ศ. ลองสลับปุ่มเป็น ค.ศ. หรือกรอกเป็น พ.ศ. เช่น 2538", "This looks like a CE year. Switch the button to CE, or enter a Buddhist Era year such as 2538.") };
    }
    const converted = buddhistToGregorianYear(ceYear, m);
    if (!converted.ok) {
      return {
        status: "invalid",
        message: t("พ.ศ. 2483 มีเพียงเดือนเมษายนถึงธันวาคม เพราะไทยเปลี่ยนวันขึ้นปีใหม่ หากเกิดต้นปีให้ลองใช้ พ.ศ. 2482 หรือ 2484", "BE 2483 only had April to December, because Thailand changed its New Year. If you were born early in the year, try BE 2482 or 2484."),
      };
    }
    ceYear = converted.year;
    oldNewYear = converted.oldNewYear;
  } else if (ceYear > 2400) {
    return { status: "invalid", message: t("ปีนี้ดูเหมือน พ.ศ. ลองสลับปุ่มเป็น พ.ศ. หรือกรอกเป็น ค.ศ. เช่น 1995", "This looks like a Buddhist Era year. Switch the button to BE, or enter a CE year such as 1995.") };
  }

  const date = { year: ceYear, month: m, day: Number(day) };
  if (!isValidDate(date)) return { status: "invalid", message: t("เดือนนี้ไม่มีวันที่ที่เลือก ลองตรวจวันและปีอีกครั้ง", "This month does not have the day you chose. Please check the day and year.") };
  if (ceYear < MIN_YEAR) return { status: "invalid", message: t(`รองรับปีเกิดตั้งแต่ พ.ศ. ${MIN_YEAR + 543} (ค.ศ. ${MIN_YEAR}) เป็นต้นไป`, `Birth years from ${MIN_YEAR} (BE ${MIN_YEAR + 543}) onwards are supported.`) };
  if (Date.UTC(date.year, m - 1, date.day) > Date.UTC(today.year, today.month - 1, today.day)) {
    return { status: "invalid", message: t("วันเกิดยังมาไม่ถึง ลองตรวจปีอีกครั้ง", "This birth date is in the future. Please check the year.") };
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
  lang: Lang = "th",
): { ok: true; record: BirthRecord } | { ok: false; errors: BirthFormErrors } {
  const t = translator(lang);
  const errors: BirthFormErrors = {};
  const firstName = values.firstName.trim();

  const parsed = parseFormDate(values, today, lang);
  if (parsed.status === "incomplete") errors.date = t("เลือกวัน เดือน และกรอกปีเกิดเป็นตัวเลข 4 หลัก", "Choose a day and month, and a 4-digit birth year.");
  else if (parsed.status === "invalid") errors.date = parsed.message;

  const time = values.timeUnknown ? null : parseTime(`${values.hour}:${values.minute}`);
  if (!values.timeUnknown && !time) {
    errors.time =
      values.hour || values.minute
        ? t("เลือกทั้งชั่วโมงและนาทีให้ครบ หรือเลือก “ไม่ทราบเวลาเกิดที่แน่นอน”", "Choose both the hour and the minute, or tick “I don't know the exact time”.")
        : t("กรอกเวลาเกิด หรือเลือก “ไม่ทราบเวลาเกิดที่แน่นอน”", "Enter the time of birth, or tick “I don't know the exact time”.");
  }

  const city = findCity(values.cityId);
  const hasCoordinates = values.lat.trim() !== "" || values.lng.trim() !== "";
  const timezone = values.timezone || city?.timezone || "";
  let custom: BirthRecord["custom"] = null;
  if (hasCoordinates) {
    const lat = parseCoordinate(values.lat, 90);
    const lng = parseCoordinate(values.lng, 180);
    if (lat === null || lng === null) {
      errors.coordinates = t("กรอกทั้งสองช่องเป็นเลขทศนิยม ละติจูด −90 ถึง 90 และลองจิจูด −180 ถึง 180", "Fill in both fields as decimals: latitude −90 to 90 and longitude −180 to 180.");
    } else if (!timezone || !isValidTimeZone(timezone)) {
      errors.coordinates = t("เลือกเขตเวลาของพิกัดนี้ หรือเลือกเมืองที่ใกล้ที่สุดด้านบน", "Choose the time zone for these coordinates, or pick the nearest city above.");
    } else {
      custom = { lat, lng, timezone };
    }
  } else if (values.timezone && city && values.timezone !== city.timezone) {
    custom = { lat: city.lat, lng: city.lng, timezone };
  }
  if (!city && !hasCoordinates) errors.place = t("เลือกจังหวัดหรือเมืองที่เกิดจากรายการ", "Choose your province or city of birth from the list.");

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
