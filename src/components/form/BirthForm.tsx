"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { gregorianToBuddhistYear, weekdayOf } from "@/lib/astrology/time";
import {
  EMPTY_FORM,
  formFromRecord,
  parseFormDate,
  switchEra,
  validateBirthForm,
  type BirthFormErrors,
  type BirthFormValues,
  type Era,
} from "@/lib/birth-form";
import { MIN_YEAR, NAME_MAX, decodeBirth, encodeBirth } from "@/lib/birth-params";
import { THAI_MONTHS, WEEKDAYS } from "@/lib/format";
import { parseDayKey, useHash, useTodayKey } from "@/lib/hooks";
import { CITIES, COUNTRIES, citiesOf, findCity } from "@/lib/places";
import { Combobox } from "./Combobox";

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({
  id: c.code,
  label: c.th,
  detail: c.en,
  terms: [c.th, c.en, c.code],
}));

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

const SEXES = [
  { id: "", label: "ไม่ระบุ" },
  { id: "male", label: "ชาย" },
  { id: "female", label: "หญิง" },
] as const;

const labelClass = "mb-1.5 block text-[0.9375rem] text-mist";

export function BirthForm() {
  const hash = useHash();
  // เปลี่ยน key เมื่อ hash เปลี่ยน เพื่อเติมข้อมูลเดิมตอนกลับมาแก้ไข
  return <BirthFormFields key={hash ?? ""} hash={hash ?? ""} />;
}

function BirthFormFields({ hash }: { hash: string }) {
  const router = useRouter();
  const todayKey = useTodayKey();
  const [values, setValues] = useState<BirthFormValues>(() => {
    const record = decodeBirth(hash);
    return record ? formFromRecord(record) : EMPTY_FORM;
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
      citiesOf(values.country).map((c) => ({
        id: c.id,
        label: c.th,
        detail: c.en,
        terms: [c.th, c.en, ...(c.alias ?? [])],
      })),
    [values.country],
  );

  // ปีเริ่มจากปีปัจจุบันลงไปถึงปีขั้นต่ำ เลือกจากรายการแบบเลื่อนได้
  const yearOptions = useMemo(() => {
    const maxCE = todayKey ? parseDayKey(todayKey).year : 2100;
    const be = values.era === "BE";
    return Array.from({ length: maxCE - MIN_YEAR + 1 }, (_, i) => String(maxCE - i + (be ? 543 : 0)));
  }, [todayKey, values.era]);

  const parsedDate = todayKey ? parseFormDate(values, parseDayKey(todayKey)) : null;
  const city = findCity(values.cityId);

  const chooseCountry = (country: string) => {
    if (country === values.country) return;
    const cities = citiesOf(country);
    update({ country, cityId: cities.length === 1 ? cities[0].id : "" }, "place");
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!todayKey) return;
    const result = validateBirthForm(values, parseDayKey(todayKey));
    if (!result.ok) {
      setErrors(result.errors);
      if (result.errors.coordinates) setAdvancedOpen(true);
      const first = (Object.keys(ERROR_FIELD) as (keyof BirthFormErrors)[]).find((k) => result.errors[k]);
      if (first) requestAnimationFrame(() => document.getElementById(ERROR_FIELD[first])?.focus());
      return;
    }
    setSubmitting(true);
    router.push(`/reading#${encodeBirth(result.record)}`);
    setTimeout(() => setSubmitting(false), 1500);
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-8">
      <Group legend="ชื่อ - นามสกุล (ไม่บังคับ)" hint="ใส่ไว้เพื่อดูผลวิเคราะห์ชื่อตามหลักทักษา กรอกได้ทั้งไทยและอังกฤษ ภาษาไทยจะแม่นกว่า ถ้าเว้นว่างจะดูดวงได้ตามปกติ">
        <div className="grid gap-4 xs:grid-cols-2">
          <div>
            <label htmlFor="first-name" className={labelClass}>
              ชื่อ (ไม่บังคับ)
            </label>
            <input
              id="first-name"
              className="field"
              autoComplete="given-name"
              maxLength={NAME_MAX}
              placeholder="เช่น ณัฐวุฒิ"
              value={values.firstName}
              onChange={(e) => update({ firstName: e.target.value }, "firstName")}
            />
          </div>
          <div>
            <label htmlFor="last-name" className={labelClass}>
              นามสกุล (ไม่บังคับ)
            </label>
            <input
              id="last-name"
              className="field"
              autoComplete="family-name"
              maxLength={NAME_MAX}
              placeholder="เช่น รุ่งเรือง"
              value={values.lastName}
              onChange={(e) => update({ lastName: e.target.value })}
            />
          </div>
        </div>
      </Group>

      <Group legend="วันเดือนปีเกิด">
        <div className="mb-4 inline-grid grid-cols-2 rounded border border-[#4a5468] p-1" role="radiogroup" aria-label="รูปแบบปี">
          {(["BE", "CE"] as Era[]).map((era) => (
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
              {era === "BE" ? "พ.ศ." : "ค.ศ."}
            </label>
          ))}
        </div>
        <div className="grid grid-cols-[4.25rem_1fr_5.25rem] gap-2 xs:grid-cols-[4.75rem_1fr_6rem] xs:gap-4">
          <div>
            <label htmlFor="birth-day" className={labelClass}>
              วันที่
            </label>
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
            <label htmlFor="birth-month" className={labelClass}>
              เดือน
            </label>
            <select
              id="birth-month"
              className="field px-2.5"
              value={values.month}
              onChange={(e) => update({ month: e.target.value }, "date")}
              aria-invalid={Boolean(errors.date) || undefined}
            >
              <option value="">เลือก</option>
              {THAI_MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="birth-year" className={labelClass}>
              ปี {values.era === "BE" ? "พ.ศ." : "ค.ศ."}
            </label>
            <select
              id="birth-year"
              className="field px-2.5 tabular-nums"
              value={values.year}
              onChange={(e) => update({ year: e.target.value }, "date")}
              aria-invalid={Boolean(errors.date) || undefined}
            >
              <option value="">ปี</option>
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
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-mist">
                ตรงกับวัน{WEEKDAYS[weekdayOf(parsedDate.date)]}ที่ {parsedDate.date.day}{" "}
                {THAI_MONTHS[parsedDate.date.month - 1]}{" "}
                {values.era === "BE"
                  ? `ค.ศ. ${parsedDate.date.year}`
                  : `พ.ศ. ${gregorianToBuddhistYear(parsedDate.date.year, parsedDate.date.month)}`}
                {parsedDate.oldNewYear &&
                  " (ก่อน พ.ศ. 2484 ไทยขึ้นปีใหม่วันที่ 1 เมษายน เดือนมกราคมถึงมีนาคมจึงอยู่ใน ค.ศ. ถัดไป)"}
              </p>
            )
          )}
        </div>
      </Group>

      <Group
        legend="เวลาเกิด"
        hint="แบบ 24 ชั่วโมง ใช้เวลาท้องถิ่นของสถานที่เกิดตามสูติบัตร ระบบปรับเขตเวลาให้เอง"
      >
        <div className="flex items-center gap-2.5">
          <label htmlFor="birth-hour" className="sr-only">
            ชั่วโมง
          </label>
          <select
            id="birth-hour"
            className="field w-28 px-2.5 tabular-nums"
            value={values.timeUnknown ? "" : values.hour}
            disabled={values.timeUnknown}
            onChange={(e) => update({ hour: e.target.value }, "time")}
            aria-invalid={Boolean(errors.time) || undefined}
            aria-describedby={errors.time ? "birth-time-error" : undefined}
          >
            <option value="">ชั่วโมง</option>
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
          <span aria-hidden="true" className="text-lg text-mist">
            :
          </span>
          <label htmlFor="birth-minute" className="sr-only">
            นาที
          </label>
          <select
            id="birth-minute"
            className="field w-28 px-2.5 tabular-nums"
            value={values.timeUnknown ? "" : values.minute}
            disabled={values.timeUnknown}
            onChange={(e) => update({ minute: e.target.value }, "time")}
            aria-invalid={Boolean(errors.time) || undefined}
            aria-describedby={errors.time ? "birth-time-error" : undefined}
          >
            <option value="">นาที</option>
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
          />
          ไม่ทราบเวลาเกิดที่แน่นอน
        </label>
        {values.timeUnknown && (
          <p className="text-[0.9375rem] leading-relaxed text-mist">
            ระบบจะอ่านจากราศีเกิด (ราศีที่อาทิตย์สถิต) แทนลัคนา
          </p>
        )}
        <FieldError id="birth-time-error">{errors.time}</FieldError>
      </Group>

      <Group legend="สถานที่เกิด" hint="พิมพ์ค้นหาได้ทั้งไทยและอังกฤษ เช่น โคราช, Tokyo">
        <div className="grid gap-4 xs:grid-cols-2">
          <div>
            <label htmlFor="birth-country" className={labelClass}>
              ประเทศ
            </label>
            <Combobox
              id="birth-country"
              options={COUNTRY_OPTIONS}
              value={values.country}
              onChange={chooseCountry}
              placeholder="ค้นหาประเทศ"
              emptyText="ไม่พบประเทศนี้ เลือกประเทศใกล้เคียง แล้วกรอกพิกัดเองด้านล่าง"
            />
          </div>
          <div>
            <label htmlFor="birth-city" className={labelClass}>
              {values.country === "TH" ? "จังหวัด" : "เมือง"}
            </label>
            <Combobox
              key={values.country}
              id="birth-city"
              options={cityOptions}
              value={values.cityId}
              onChange={(cityId) => update({ cityId }, "place")}
              placeholder={values.country === "TH" ? "ค้นหาจังหวัด" : "ค้นหาเมือง"}
              emptyText="ไม่พบชื่อนี้ เลือกเมืองที่ใกล้ที่สุด หรือกรอกพิกัดเองด้านล่าง"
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
            </svg>
            กรอกพิกัดเอง (ไม่บังคับ)
          </summary>
          <p className="mb-3 text-[0.9375rem] leading-relaxed text-mist">
            สำหรับผู้ที่เกิดนอกเมืองหลักและทราบพิกัด ใช้เลขทศนิยม ทิศใต้และตะวันตกใส่เครื่องหมายลบ
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="latitude" className={labelClass}>
                ละติจูด
              </label>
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
              <label htmlFor="longitude" className={labelClass}>
                ลองจิจูด
              </label>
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
              <label htmlFor="timezone" className={labelClass}>
                เขตเวลา
              </label>
              <select
                id="timezone"
                className="field"
                value={values.timezone}
                onChange={(e) => update({ timezone: e.target.value }, "coordinates")}
              >
                <option value="">{city ? `ตามเมืองที่เลือก (${city.timezone})` : "ตามเมืองที่เลือก"}</option>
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
        legend="เพศกำเนิด (ไม่บังคับ)"
        hint="ใช้เฉพาะโหมดจีน เพื่อหาทิศทางของวัยจร 10 ปี ไม่มีผลกับคำทำนายส่วนอื่น"
      >
        <div
          className="inline-grid grid-cols-3 rounded border border-[#4a5468] p-1"
          role="radiogroup"
          aria-label="เพศกำเนิด"
        >
          {SEXES.map(({ id, label }) => (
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
          {submitting ? "กำลังผูกดวง" : "อ่านดวงของฉัน"}
        </button>
        <p className="mt-3 text-center text-[0.9375rem] leading-relaxed text-mist">
          คำนวณในเครื่องของคุณทั้งหมด ไม่มีการส่งหรือบันทึกข้อมูล
        </p>
      </div>
    </form>
  );
}
