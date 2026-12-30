"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { gregorianToBuddhistYear, weekdayOf } from "@/lib/astrology/time";
import {
  emptyForm,
  formFromRecord,
  parseFormDate,
  switchEra,
  validateBirthForm,
  type BirthFormErrors,
  type BirthFormValues,
  type Era,
} from "@/lib/birth-form";
import { MIN_YEAR, NAME_MAX, decodeBirth, encodeBirth } from "@/lib/birth-params";
import { MONTHS, WEEKDAYS } from "@/lib/format";
import { parseDayKey, useHash, useTodayKey } from "@/lib/hooks";
import { CITIES, COUNTRIES, citiesOf, findCity } from "@/lib/places";
import { Combobox } from "./Combobox";
import { useLang } from "../Lang";
import { readingPath, type Lang, type Translate } from "@/lib/i18n";

/** ตัวเลือกในรายการ ภาษาอังกฤษเรียงตามตัวอักษรโรมัน ไทยใช้ลำดับในไฟล์ข้อมูล */
function toOptions(lang: Lang, places: readonly { id: string; th: string; en: string; terms: string[] }[]) {
  const options = places.map(({ id, th, en, terms }) =>
    lang === "th" ? { id, label: th, detail: en, terms } : { id, label: en, terms },
  );
  return lang === "th" ? options : options.sort((a, b) => a.label.localeCompare(b.label, "en"));
}

const countryOptions = (lang: Lang) =>
  toOptions(lang, COUNTRIES.map((c) => ({ id: c.code, th: c.th, en: c.en, terms: [c.th, c.en, c.code] })));

const TIME_ZONES = (() => {
  const known = CITIES.map((c) => c.timezone);
  const all = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [];
  return [...new Set([...known, ...all])].sort();
})();

const ERROR_FIELD: Record<keyof BirthFormErrors, string> = {
  firstName: "first-name",
  date: "birth-day",
  time: "birth-hour",
  place: "birth-city",
  coordinates: "latitude",
};

const pad2 = (n: number) => String(n).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, i) => pad2(i));
const MINUTES = Array.from({ length: 60 }, (_, i) => pad2(i));

function FieldError({ id, children }: { id: string; children?: string }) {
  return children ? (
    <p id={id} className="mt-2 text-[0.9375rem] leading-relaxed text-alert">
      {children}
    </p>
  ) : null;
}

function Group({ legend, hint, children }: { legend: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="font-serif text-lg font-medium">{legend}</legend>
      {hint && <p className="mt-0.5 text-[0.9375rem] leading-relaxed text-mist">{hint}</p>}
      <div className="mt-3">{children}</div>
    </fieldset>
  );
}

const sexesOf = (t: Translate) => [
  { id: "", label: t("ไม่ระบุ", "Skip") },
  { id: "male", label: t("ชาย", "Male") },
  { id: "female", label: t("หญิง", "Female") },
] as const;

const labelClass = "mb-1.5 block text-[0.9375rem] text-mist";

export function BirthForm() {
  const hash = useHash();
  // เปลี่ยน key เมื่อ hash เปลี่ยน เพื่อเติมข้อมูลเดิมตอนกลับมาแก้ไข
  return <BirthFormFields key={hash ?? ""} hash={hash ?? ""} />;
}

function BirthFormFields({ hash }: { hash: string }) {
  const router = useRouter();
  const { lang, t } = useLang();
  const countries = useMemo(() => countryOptions(lang), [lang]);
  const todayKey = useTodayKey();
  const [values, setValues] = useState<BirthFormValues>(() => {
    const record = decodeBirth(hash);
    return record ? formFromRecord(record, lang) : emptyForm(lang);
  });
  const [errors, setErrors] = useState<BirthFormErrors>({});
  const [advancedOpen, setAdvancedOpen] = useState(() => values.lat !== "" || values.timezone !== "");
  const [submitting, setSubmitting] = useState(false);

  const update = (patch: Partial<BirthFormValues>, clears?: keyof BirthFormErrors) => {
    setValues((v) => ({ ...v, ...patch }));
    if (clears) setErrors((e) => ({ ...e, [clears]: undefined }));
  };

  const cityOptions = useMemo(
    () =>
      toOptions(
        lang,
        citiesOf(values.country).map((c) => ({ id: c.id, th: c.th, en: c.en, terms: [c.th, c.en, ...(c.alias ?? [])] })),
      ),
    [lang, values.country],
  );

  // ปีเริ่มจากปีปัจจุบันลงไปถึงปีขั้นต่ำ เลือกจากรายการแบบเลื่อนได้
  const yearOptions = useMemo(() => {
    const maxCE = todayKey ? parseDayKey(todayKey).year : 2100;
    const be = values.era === "BE";
    return Array.from({ length: maxCE - MIN_YEAR + 1 }, (_, i) => String(maxCE - i + (be ? 543 : 0)));
  }, [todayKey, values.era]);

  const parsedDate = todayKey ? parseFormDate(values, parseDayKey(todayKey), lang) : null;
  const city = findCity(values.cityId);

  const chooseCountry = (country: string) => {
    if (country === values.country) return;
    const cities = citiesOf(country);
    update({ country, cityId: cities.length === 1 ? cities[0].id : "" }, "place");
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!todayKey) return;
    const result = validateBirthForm(values, parseDayKey(todayKey), lang);
    if (!result.ok) {
      setErrors(result.errors);
      if (result.errors.coordinates) setAdvancedOpen(true);
      const first = (Object.keys(ERROR_FIELD) as (keyof BirthFormErrors)[]).find((k) => result.errors[k]);
      if (first) requestAnimationFrame(() => document.getElementById(ERROR_FIELD[first])?.focus());
      return;
    }
    setSubmitting(true);
    router.push(`${readingPath(lang)}#${encodeBirth(result.record)}`);
    setTimeout(() => setSubmitting(false), 1500);
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-8">
      <Group legend={t("ชื่อ - นามสกุล (ไม่บังคับ)", "Name (optional)")} hint={t("ใส่ไว้เพื่อดูผลวิเคราะห์ชื่อตามหลักทักษา กรอกได้ทั้งไทยและอังกฤษ ภาษาไทยจะแม่นกว่า ถ้าเว้นว่างจะดูดวงได้ตามปกติ", "Add it to see a name analysis by the Thai Thaksa system. Thai or English both work, and Thai is more accurate. You can leave it blank and still get your reading.")}>
        <div className="grid gap-4 xs:grid-cols-2">
          <div>
            <label htmlFor="first-name" className={labelClass}>{t("ชื่อ (ไม่บังคับ)", "First name (optional)")}</label>
            <input
              id="first-name"
              className="field"
              autoComplete="given-name"
              maxLength={NAME_MAX}
              placeholder={t("เช่น ณัฐวุฒิ", "e.g. Emma")}
              value={values.firstName}
              onChange={(e) => update({ firstName: e.target.value }, "firstName")}
            />
          </div>
          <div>
            <label htmlFor="last-name" className={labelClass}>{t("นามสกุล (ไม่บังคับ)", "Last name (optional)")}</label>
            <input
              id="last-name"
              className="field"
              autoComplete="family-name"
              maxLength={NAME_MAX}
              placeholder={t("เช่น รุ่งเรือง", "e.g. Carter")}
              value={values.lastName}
              onChange={(e) => update({ lastName: e.target.value })}
            />
          </div>
        </div>
      </Group>

      <Group legend={t("วันเดือนปีเกิด", "Date of birth")}>
        <div className="mb-4 inline-grid grid-cols-2 rounded border border-[#4a5468] p-1" role="radiogroup" aria-label={t("รูปแบบปี", "Year format")}>
          {((lang === "th" ? ["BE", "CE"] : ["CE", "BE"]) as Era[]).map((era) => (
            <label
              key={era}
              className={`flex min-h-10 cursor-pointer items-center justify-center rounded-sm px-5 has-focus-visible:outline-2 has-focus-visible:outline-gold ${
                values.era === era ? "bg-gold font-medium text-midnight" : "text-mist hover:text-ivory"
              }`}
            >
              <input
                type="radio"
                name="era"
                className="sr-only"
                checked={values.era === era}
                onChange={() => {
                  setValues((v) => switchEra(v, era));
                  setErrors((x) => ({ ...x, date: undefined }));
                }}
              />
              {era === "BE" ? t("พ.ศ.", "BE") : t("ค.ศ.", "CE")}
            </label>
          ))}
        </div>
        <div className="grid grid-cols-[4.25rem_1fr_5.25rem] gap-2 xs:grid-cols-[4.75rem_1fr_6rem] xs:gap-4">
          <div>
            <label htmlFor="birth-day" className={labelClass}>{t("วันที่", "Day")}</label>
            <select
              id="birth-day"
              className="field px-2.5"
              value={values.day}
              onChange={(e) => update({ day: e.target.value }, "date")}
              aria-invalid={Boolean(errors.date) || undefined}
              aria-describedby="birth-date-note"
            >
              <option value="">–</option>
              {Array.from({ length: 31 }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="birth-month" className={labelClass}>{t("เดือน", "Month")}</label>
            <select
              id="birth-month"
              className="field px-2.5"
              value={values.month}
              onChange={(e) => update({ month: e.target.value }, "date")}
              aria-invalid={Boolean(errors.date) || undefined}
            >
              <option value="">{t("เลือก", "Select")}</option>
              {MONTHS[lang].map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="birth-year" className={labelClass}>{t("ปี ", "Year ")}{values.era === "BE" ? t("พ.ศ.", "BE") : t("ค.ศ.", "CE")}
            </label>
            <select
              id="birth-year"
              className="field px-2.5 tabular-nums"
              value={values.year}
              onChange={(e) => update({ year: e.target.value }, "date")}
              aria-invalid={Boolean(errors.date) || undefined}
            >
              <option value="">{t("ปี", "Year")}</option>
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div id="birth-date-note" aria-live="polite">
          {errors.date || parsedDate?.status === "invalid" ? (
            <FieldError id="birth-date-error">
              {errors.date ?? (parsedDate?.status === "invalid" ? parsedDate.message : undefined)}
            </FieldError>
          ) : (
            parsedDate?.status === "ok" && (
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-mist">{t("ตรงกับวัน", "That is a ")}{WEEKDAYS[lang][weekdayOf(parsedDate.date)]}{t("ที่ ", ", ")}{parsedDate.date.day}{" "}
                {MONTHS[lang][parsedDate.date.month - 1]}{" "}
                {values.era === "BE"
                  ? t(`ค.ศ. ${parsedDate.date.year}`, `${parsedDate.date.year}`)
                  : t(`พ.ศ. ${gregorianToBuddhistYear(parsedDate.date.year, parsedDate.date.month)}`, `${parsedDate.date.year} (Buddhist Era ${gregorianToBuddhistYear(parsedDate.date.year, parsedDate.date.month)})`)}
                {parsedDate.oldNewYear &&
                  t(" (ก่อน พ.ศ. 2484 ไทยขึ้นปีใหม่วันที่ 1 เมษายน เดือนมกราคมถึงมีนาคมจึงอยู่ใน ค.ศ. ถัดไป)", " (Before BE 2484 the Thai New Year was 1 April, so January to March fall in the following CE year.)")}
              </p>
            )
          )}
        </div>
      </Group>

      <Group
        legend={t("เวลาเกิด", "Time of birth")}
        hint={t("แบบ 24 ชั่วโมง ใช้เวลาท้องถิ่นของสถานที่เกิดตามสูติบัตร ระบบปรับเขตเวลาให้เอง", "24-hour clock. Use the local time at the place of birth, as on the birth certificate. Time zones are handled for you.")}
      >
        <div className="flex items-center gap-2.5">
          <label htmlFor="birth-hour" className="sr-only">{t("ชั่วโมง", "Hour")}</label>
          <select
            id="birth-hour"
            className="field w-28 px-2.5 tabular-nums"
            value={values.timeUnknown ? "" : values.hour}
            disabled={values.timeUnknown}
            onChange={(e) => update({ hour: e.target.value }, "time")}
            aria-invalid={Boolean(errors.time) || undefined}
            aria-describedby={errors.time ? "birth-time-error" : undefined}
          >
            <option value="">{t("ชั่วโมง", "Hour")}</option>
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
          <span aria-hidden="true" className="text-lg text-mist">
            :
          </span>
          <label htmlFor="birth-minute" className="sr-only">{t("นาที", "Minute")}</label>
          <select
            id="birth-minute"
            className="field w-28 px-2.5 tabular-nums"
            value={values.timeUnknown ? "" : values.minute}
            disabled={values.timeUnknown}
            onChange={(e) => update({ minute: e.target.value }, "time")}
            aria-invalid={Boolean(errors.time) || undefined}
            aria-describedby={errors.time ? "birth-time-error" : undefined}
          >
            <option value="">{t("นาที", "Minute")}</option>
            {MINUTES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <label className="mt-3 flex min-h-11 w-fit cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            className="size-5 accent-gold"
            checked={values.timeUnknown}
            onChange={(e) => update({ timeUnknown: e.target.checked }, "time")}
          />{t("ไม่ทราบเวลาเกิดที่แน่นอน", "I don't know the exact time")}</label>
        {values.timeUnknown && (
          <p className="text-[0.9375rem] leading-relaxed text-mist">{t("ระบบจะอ่านจากราศีเกิด (ราศีที่อาทิตย์สถิต) แทนลัคนา", "The Thai reading will use your birth sign (the sign the Sun was in) instead of the Ascendant.")}</p>
        )}
        <FieldError id="birth-time-error">{errors.time}</FieldError>
      </Group>

      <Group legend={t("สถานที่เกิด", "Place of birth")} hint={t("พิมพ์ค้นหาได้ทั้งไทยและอังกฤษ เช่น โคราช, Tokyo", "Type to search, e.g. London, Chiang Mai")}>
        <div className="grid gap-4 xs:grid-cols-2">
          <div>
            <label htmlFor="birth-country" className={labelClass}>{t("ประเทศ", "Country")}</label>
            <Combobox
              id="birth-country"
              options={countries}
              value={values.country}
              onChange={chooseCountry}
              placeholder={t("ค้นหาประเทศ", "Search countries")}
              emptyText={t("ไม่พบประเทศนี้ เลือกประเทศใกล้เคียง แล้วกรอกพิกัดเองด้านล่าง", "Country not found. Choose a nearby one, then enter coordinates below.")}
            />
          </div>
          <div>
            <label htmlFor="birth-city" className={labelClass}>
              {values.country === "TH" ? t("จังหวัด", "Province") : t("เมือง", "City")}
            </label>
            <Combobox
              key={values.country}
              id="birth-city"
              options={cityOptions}
              value={values.cityId}
              onChange={(cityId) => update({ cityId }, "place")}
              placeholder={values.country === "TH" ? t("ค้นหาจังหวัด", "Search provinces") : t("ค้นหาเมือง", "Search cities")}
              emptyText={t("ไม่พบชื่อนี้ เลือกเมืองที่ใกล้ที่สุด หรือกรอกพิกัดเองด้านล่าง", "Not found. Choose the nearest city, or enter coordinates below.")}
              invalid={Boolean(errors.place)}
              describedBy={errors.place ? "birth-city-error" : undefined}
            />
          </div>
        </div>
        <FieldError id="birth-city-error">{errors.place}</FieldError>

        <details
          className="group mt-4 border-t border-line"
          open={advancedOpen}
          onToggle={(e) => setAdvancedOpen(e.currentTarget.open)}
        >
          <summary className="flex min-h-12 items-center gap-2.5 text-mist hover:text-ivory">
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className="size-3.5 fill-none stroke-gold transition-transform group-open:rotate-90"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5.5 3 10.5 8 5.5 13" />
            </svg>{t("กรอกพิกัดเอง (ไม่บังคับ)", "Enter coordinates (optional)")}</summary>
          <p className="mb-3 text-[0.9375rem] leading-relaxed text-mist">{t("สำหรับผู้ที่เกิดนอกเมืองหลักและทราบพิกัด ใช้เลขทศนิยม ทิศใต้และตะวันตกใส่เครื่องหมายลบ", "For births outside the main cities, if you know the coordinates. Use decimals, with a minus sign for south and west.")}</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="latitude" className={labelClass}>{t("ละติจูด", "Latitude")}</label>
              <input
                id="latitude"
                className="field"
                inputMode="text"
                placeholder={city ? String(city.lat) : "13.754"}
                value={values.lat}
                onChange={(e) => update({ lat: e.target.value }, "coordinates")}
                aria-invalid={Boolean(errors.coordinates) || undefined}
                aria-describedby={errors.coordinates ? "coordinates-error" : undefined}
              />
            </div>
            <div>
              <label htmlFor="longitude" className={labelClass}>{t("ลองจิจูด", "Longitude")}</label>
              <input
                id="longitude"
                className="field"
                inputMode="text"
                placeholder={city ? String(city.lng) : "100.501"}
                value={values.lng}
                onChange={(e) => update({ lng: e.target.value }, "coordinates")}
                aria-invalid={Boolean(errors.coordinates) || undefined}
              />
            </div>
            <div className="col-span-2">
              <label htmlFor="timezone" className={labelClass}>{t("เขตเวลา", "Time zone")}</label>
              <select
                id="timezone"
                className="field"
                value={values.timezone}
                onChange={(e) => update({ timezone: e.target.value }, "coordinates")}
              >
                <option value="">{city ? t(`ตามเมืองที่เลือก (${city.timezone})`, `Same as the chosen city (${city.timezone})`) : t("ตามเมืองที่เลือก", "Same as the chosen city")}</option>
                {TIME_ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <FieldError id="coordinates-error">{errors.coordinates}</FieldError>
        </details>
      </Group>

      <Group
        legend={t("เพศกำเนิด (ไม่บังคับ)", "Sex at birth (optional)")}
        hint={t("ใช้เฉพาะโหมดจีน เพื่อหาทิศทางของวัยจร 10 ปี ไม่มีผลกับคำทำนายส่วนอื่น", "Used only in the Chinese reading, to find the direction of the ten-year luck pillars. It does not affect anything else.")}
      >
        <div
          className="inline-grid grid-cols-3 rounded border border-[#4a5468] p-1"
          role="radiogroup"
          aria-label={t("เพศกำเนิด", "Sex at birth")}
        >
          {sexesOf(t).map(({ id, label }) => (
            <label
              key={id}
              className={`flex min-h-10 cursor-pointer items-center justify-center rounded-sm px-5 has-focus-visible:outline-2 has-focus-visible:outline-gold ${
                values.sex === id ? "bg-gold font-medium text-midnight" : "text-mist hover:text-ivory"
              }`}
            >
              <input
                type="radio"
                name="sex"
                className="sr-only"
                checked={values.sex === id}
                onChange={() => update({ sex: id })}
              />
              {label}
            </label>
          ))}
        </div>
      </Group>

      <div>
        <button type="submit" className="btn btn-gold w-full text-lg" disabled={submitting}>
          {submitting ? t("กำลังผูกดวง", "Casting your chart") : t("อ่านดวงของฉัน", "Read my chart")}
        </button>
        <p className="mt-3 text-center text-[0.9375rem] leading-relaxed text-mist">{t("คำนวณในเครื่องของคุณทั้งหมด ไม่มีการส่งหรือบันทึกข้อมูล", "Everything is calculated on your device. Nothing is sent or saved.")}</p>
      </div>
    </form>
  );
}
