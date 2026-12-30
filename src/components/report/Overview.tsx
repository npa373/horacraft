"use client";

import Link from "next/link";
import { useState } from "react";
import { ELEMENTS, WESTERN_SIGNS, type NatalChart } from "@/lib/astrology";
import { formatDegree, formatOffset } from "@/lib/format";
import type { Reading, SystemMode } from "@/lib/reading";
import { birthLine, displayName, lagnaTitle, modeTitle } from "@/lib/share/summary";
import { houseOf } from "@/lib/wheel";
import { NatalWheel } from "../NatalWheel";
import { Notice } from "./Blocks";
import { FourPillarsPanel } from "./FourPillars";
import { ShareActions } from "./ShareActions";
import { useLang } from "../Lang";
import { SignCell } from "./PlanetCells";

type Lingo = ReturnType<typeof useLang>;

function westernNotices(chart: NatalChart, { t }: Lingo): string[] {
  if (chart.input.time) return [];
  return [
    t("ยังไม่ทราบเวลาเกิด ดวงอาทิตย์และดวงจันทร์ยังใช้ได้ แต่ลัคนาต้องใช้เวลาเกิดที่แน่นอน และตำแหน่งดวงจันทร์อาจคลาดได้ราว 7° เมื่อทราบเวลาแล้วกลับมากรอกใหม่", "Birth time unknown. The Sun and Moon signs still work, but the Rising sign needs an exact birth time, and the Moon's position may be off by about 7°. Once you know the time, come back and enter it."),
  ];
}

function chineseNotices({ input, bazi }: NatalChart, { t, n }: Lingo): string[] {
  const out: string[] = [];
  if (!input.time) {
    out.push(
      t("ยังไม่ทราบเวลาเกิด จึงอ่านจากสามเสา (ปี เดือน วัน) หากเกิดตั้งแต่ 23:00 น. ตำรานับเสาวันเป็นวันถัดไป ซึ่งจะทำให้ดิถีเปลี่ยน", "Birth time unknown, so this is read from three pillars (year, month, day). For births from 23:00 onwards, tradition counts the day pillar as the next day, which would change the day master."),
    );
  }
  if (bazi.termUncertain) {
    out.push(t("วันเกิดของคุณเป็นวันเปลี่ยนสารทพอดี เสาเดือน (และเสาปีหากเกิดต้นกุมภาพันธ์) อาจเปลี่ยนได้เมื่อทราบเวลาเกิด", "You were born on the day a solar term changed. The month pillar (and the year pillar for early February births) may change once the birth time is known."));
  }
  if (bazi.dstMinutes > 0) {
    out.push(t(`ขณะเกิดพื้นที่นั้นใช้เวลาออมแสง เสาวันและเสายามจึงคำนวณจากเวลามาตรฐาน คือหักออก ${bazi.dstMinutes} นาที`, `Daylight saving time was in use when and where you were born, so the day and hour pillars are calculated from standard time, ${bazi.dstMinutes} minutes earlier.`));
  }
  if (bazi.solarHourBranch !== null) {
    out.push(
      t(`เสายามใช้เวลามาตรฐานของพื้นที่ หากใช้เวลาดวงอาทิตย์จริงตามลองจิจูดอย่างที่บางสำนักทำ จะได้ยาม${n.animal(bazi.solarHourBranch)}แทน`, `The hour pillar uses the area's standard time. With true solar time by longitude, as some schools do, it would be the hour of the ${n.animal(bazi.solarHourBranch)} instead.`),
    );
  }
  return out;
}

function notices(chart: NatalChart, { t, n }: Lingo): string[] {
  const out: string[] = [];
  const { time } = chart.input;
  if (!time) {
    out.push(
      t("คำทำนายนี้อ่านจากราศีเกิด (ราศีที่อาทิตย์สถิต) เพราะยังไม่ทราบเวลาเกิด ภาพรวมยังใช้ได้ดี หากพบเวลาเกิดในสูติบัตรภายหลัง กลับมาอ่านใหม่จะได้รายละเอียดที่ตรงขึ้น", "This reading is based on your birth sign (the sign the Sun was in), because the birth time is unknown. The overall picture still works well. If you find the time on your birth certificate later, come back for a more precise reading."),
    );
    if (chart.sunSignUncertain) {
      out.push(t("อาทิตย์ย้ายราศีในวันเกิดของคุณพอดี ราศีเกิดจึงอาจเป็นราศีที่ติดกันได้ เวลาเกิดจะช่วยยืนยันเรื่องนี้", "The Sun changed signs on the day you were born, so your birth sign could be the neighbouring one. A birth time would settle it."));
    }
    if (chart.day.weekday === 3) {
      out.push(t("ทักษาและดาวเสวยอายุนี้อ่านแบบพุธกลางวัน หากเกิดหลัง 18:00 น. จะเป็นพุธกลางคืน ซึ่งให้ผลต่างออกไป", "The Thaksa table and ruling planets here are read for Wednesday daytime. If you were born after 18:00, it counts as Wednesday night, which gives a different result."));
    }
  }
  if (chart.lagna.nearBoundary) {
    out.push(
      t(`ลัคนาอยู่ใกล้รอยต่อราศี (${formatDegree(chart.lagna.degree)}) หากเวลาเกิดคลาดเคลื่อนเพียงไม่กี่นาที ลัคนาอาจเปลี่ยนเป็นราศีข้างเคียง`, `Your Ascendant is close to the edge of a sign (${formatDegree(chart.lagna.degree)}). If the birth time is off by only a few minutes, it could move into the neighbouring sign.`),
    );
  }
  if (chart.day.rolledBack) {
    out.push(t(`คุณเกิดก่อน 06:00 น. ตามการนับวันแบบไทยจึงถือเป็น${n.birthDay(chart.day)}`, `You were born before 06:00, so by the Thai way of counting days this is ${n.birthDay(chart.day)}.`));
  }
  if (chart.instant.resolution === "ambiguous") {
    out.push(t("เวลาเกิดตรงกับชั่วโมงที่เกิดซ้ำสองครั้งตอนสิ้นสุดเวลาออมแสง ระบบใช้ครั้งแรกในการคำนวณ", "Your birth time falls in the hour that occurred twice when daylight saving time ended. The first one is used here."));
  }
  if (chart.instant.resolution === "skipped") {
    out.push(t("เวลาเกิดตรงกับชั่วโมงที่ถูกข้ามไปตอนเริ่มเวลาออมแสงของเมืองนั้น ลองตรวจเวลาในสูติบัตรอีกครั้ง", "Your birth time falls in the hour that was skipped when daylight saving time began in that city. Please check the time on your birth certificate."));
  }
  return out;
}

/** โหมดสากล: ดวงอาทิตย์ จันทร์ และลัคนา แทนผังดวงราศีจักร */
function BigThree({ chart }: { chart: NatalChart }) {
  const { lang, t, n } = useLang();
  const { western } = chart;
  const rows = [
    { label: t("ดวงอาทิตย์ (Sun)", "Sun"), note: t("ตัวตนแกนหลัก", "your core identity"), sign: western.sun.sign, degree: western.sun.degree },
    { label: t("ดวงจันทร์ (Moon)", "Moon"), note: t("โลกภายในและความต้องการทางใจ", "your inner world and emotional needs"), sign: western.moon.sign, degree: western.moon.degree },
    {
      label: t("ลัคนา (Rising)", "Rising"),
      note: t("ภาพแรกที่คนเห็น", "the first impression you give"),
      sign: western.rising?.sign ?? null,
      degree: western.rising?.degree ?? null,
    },
  ];
  const total = Object.values(western.elementBalance).reduce((a, b) => a + b, 0);
  return (
    <div className="border border-line bg-surface p-6 md:p-8">
      <h2 className="text-xl">{t("ตำแหน่งหลัก (Big 3)", "Main positions (Big 3)")}</h2>
      <ul className="mt-4">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between gap-4 border-b border-line py-4 last:border-0">
            <div>
              <p className="text-[0.9375rem] text-mist">
                {r.label} · {r.note}
              </p>
              <p className="mt-1 font-serif text-2xl">
                {r.sign === null ? t("ยังไม่ทราบเวลาเกิด", "Birth time unknown") : WESTERN_SIGNS[r.sign].name}
                {r.sign !== null && lang === "th" && (
                  <span className="ml-2 font-sans text-base text-mist">({WESTERN_SIGNS[r.sign].gloss})</span>
                )}
              </p>
            </div>
            <p className="shrink-0 tabular-nums text-mist">{r.degree === null ? "–" : formatDegree(r.degree)}</p>
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <p className="text-[0.9375rem] text-mist">{t("สัดส่วนธาตุจากสามตำแหน่งนี้", "Elements across these positions")}</p>
        <ul className="mt-3 grid gap-2">
          {(Object.keys(ELEMENTS) as (keyof typeof ELEMENTS)[]).map((e) => (
            <li key={e} className="flex items-center gap-4">
              <span className="w-12 text-[0.9375rem]">{n.element(e)}</span>
              <span className="flex gap-1.5" aria-label={t(`ธาตุ${n.element(e)} ${western.elementBalance[e]} จาก ${total}`, `${n.element(e)} ${western.elementBalance[e]} of ${total}`)}>
                {Array.from({ length: total }, (_, i) => (
                  <span
                    key={i}
                    aria-hidden="true"
                    className={`size-3 rounded-full border ${
                      i < western.elementBalance[e] ? "border-gold bg-gold" : "border-line"
                    }`}
                  />
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Overview({
  chart,
  reading,
  editHref,
  mode,
}: {
  chart: NatalChart;
  reading: Reading;
  editHref: string;
  mode: SystemMode;
}) {
  const lingo = useLang();
  const { lang, t, n } = lingo;
  const { overview } = mode === "thai" ? reading : reading[mode];
  const [selected, setSelected] = useState<number | null>(null);
  const sign = selected ?? chart.lagna.sign;
  const house = houseOf(sign, chart.lagna.sign);
  const inside = chart.planets.filter((p) => p.sign === sign);
  const title = modeTitle(chart, mode, lang);
  const alerts = { thai: notices, western: westernNotices, chinese: chineseNotices }[mode](chart, lingo);

  return (
    <div className="shell grid gap-x-16 gap-y-10 pt-10 pb-14 md:pt-14 md:pb-20 lg:grid-cols-[minmax(0,1fr)_29rem]">
      <div className="min-w-0">
        <p className="text-lg">{displayName(chart, lang)}</p>
        <p className="text-mist">
          {birthLine(chart, lang)}{" "}
          <Link href={editHref} className="whitespace-nowrap text-gold underline underline-offset-4 hover:text-ivory">{t("แก้ไขข้อมูล", "Edit details")}</Link>
        </p>

        <h1 className="mt-7 text-4xl leading-[1.4] md:text-5xl md:leading-[1.4]">{title}</h1>
        <p className="mt-1 font-serif text-2xl text-gold">{overview.epithet}</p>
        <p className="mt-4 max-w-xl text-lg leading-[1.8]">{overview.definition}</p>

        <dl className="mt-7 grid max-w-xl gap-x-10 gap-y-6 sm:grid-cols-2">
          <div>
            <dt className="text-mist">{t("จุดแข็ง", "Strengths")}</dt>
            <dd>
              <ul>
                {overview.strengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </dd>
          </div>
          <div>
            <dt className="text-mist">{t("สิ่งที่ควรระวัง", "Watch out for")}</dt>
            <dd>
              <ul>
                {overview.cautions.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>

        <div className="mt-9">
          <ShareActions chart={chart} reading={reading} mode={mode} />
        </div>
      </div>

      <div className="mx-auto w-full max-w-md lg:max-w-none">
        {mode === "western" && <BigThree chart={chart} />}
        {mode === "chinese" && <FourPillarsPanel chart={chart} />}
        {mode === "thai" && (
          <>
            <NatalWheel
              planets={chart.planets}
              lagna={chart.lagna.source === "ascendant" ? chart.lagna : null}
              selected={selected}
              onSelect={(s) => setSelected((prev) => (prev === s ? null : s))}
              label={t(`ผังดวงราศีจักร ${lagnaTitle(chart, lang)} รายละเอียดตำแหน่งดาวอยู่ในตารางด้านล่าง`, `Zodiac chart, ${lagnaTitle(chart, lang)}. Planet positions are listed in the table below.`)}
            >
              <g textAnchor="middle">
                <text x={200} y={202} fontSize={24} fontWeight={500} className="font-serif" fill="var(--color-gold)">
                  {n.sign(chart.lagna.sign)}
                </text>
                <text x={200} y={225} fontSize={14} className="font-sans" fill="var(--color-mist)">{t("ธาตุ", "")}{n.element(chart.element)}
                </text>
              </g>
            </NatalWheel>
            <div aria-live="polite" className="mt-4 min-h-20 text-center">
              <p>
                <span className="font-medium">{t("ราศี", "")}{n.sign(sign)}{t(" ภพ", " · House of ")}{n.house(house)}
                </span>{" "}
                <span className="text-mist">{n.houseMeaning(house)}</span>
              </p>
              <p className="text-[0.9375rem] text-mist">
                {inside.length ? t(`มี${inside.map((p) => n.planet(p.planet)).join(" ")}สถิต`, `${inside.map((p) => n.planet(p.planet)).join(", ")} here`) : t("ไม่มีดาวสถิต", "No planets here")}
                {selected === null && t(" · แตะช่องราศีเพื่อดูภพอื่น", " · Tap a sign to see another house")}
              </p>
            </div>
          </>
        )}
      </div>

      {alerts.length > 0 && (
        <div className="grid gap-3 lg:col-span-2">
          {alerts.map((text) => (
            <Notice key={text}>{text}</Notice>
          ))}
        </div>
      )}
    </div>
  );
}

export function PlanetTable({ chart }: { chart: NatalChart }) {
  const { lang, t, n } = useLang();
  // จอแคบภาษาอังกฤษ: ย้ายมาตรฐานดาวไปไว้ใต้ชื่อภพ และซ่อนตัวย่อดาว
  const wideOnly = lang === "en" ? " max-sm:hidden" : "";
  const { place } = chart.input;
  const utc = new Date(chart.instant.utcMs).toISOString().slice(0, 16).replace("T", " ");
  return (
    <div>
      <h3 className="text-xl">{t("ตำแหน่งดาวในดวง", "Planet positions in your chart")}</h3>
      <div className="mt-4 max-w-[42rem]">
        <table className="w-full text-left text-[0.9375rem] tabular-nums">
          <thead className="text-mist">
            <tr className="border-b border-line">
              <th className="py-2 pr-2 font-normal">{t("ดาว", "Planet")}</th>
              <th className="py-2 pr-2 font-normal">{t("ราศี", "Sign")}</th>
              <th className="py-2 pr-2 font-normal">{t("องศา", "Degree")}</th>
              <th className="py-2 pr-2 font-normal">{t("ภพ", "House")}</th>
              <th className={`py-2 font-normal${wideOnly}`}>{t("มาตรฐาน", "Dignity")}</th>
            </tr>
          </thead>
          <tbody>
            {chart.lagna.source === "ascendant" && (
              <tr className="border-b border-line text-gold">
                <th scope="row" className="py-2 pr-2 font-medium">
                  <span className={`mr-2 inline-block min-w-3 font-serif${wideOnly}`}>{n.lagnaMark}</span>{t("ลัคนา", "Ascendant")}</th>
                <td className="py-2 pr-2"><SignCell sign={chart.lagna.sign} /></td>
                <td className="py-2 pr-2">{formatDegree(chart.lagna.degree)}</td>
                <td className="py-2 pr-2">{n.house(0)}</td>
                <td className={`py-2${wideOnly}`}>–</td>
              </tr>
            )}
            {chart.planets.map((p) => (
              <tr key={p.planet} className="border-b border-line">
                <th scope="row" className="py-2 pr-2 font-normal">
                  <span className={`mr-2 inline-block min-w-3 font-serif text-gold${wideOnly}`}>{n.mark(p.planet)}</span>
                  {n.planet(p.planet)}
                </th>
                <td className="py-2 pr-2"><SignCell sign={p.sign} /></td>
                <td className="py-2 pr-2">{formatDegree(p.degree)}</td>
                <td className="py-2 pr-2">
                  {n.house(p.house)}
                  {lang === "en" && p.dignity !== "none" && (
                    <span className="block text-sm text-mist sm:hidden">{n.dignity(p.dignity)}</span>
                  )}
                </td>
                <td className={`py-2${wideOnly}`}>{p.dignity === "none" ? "–" : n.dignity(p.dignity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-mist">{t("คำนวณแบบนิรายนะ อายนางศะลาหิรี ", "Sidereal zodiac, Lahiri ayanamsa ")}{formatDegree(chart.ayanamsa)}{t(" · เวลาสากล ", " · UTC ")}{utc} (
          {formatOffset(chart.instant.offsetMinutes)}{t(") · พิกัด ", ") · Coordinates ")}{place.lat}, {place.lng}
          {!chart.input.time && t(" · ใช้เวลาเที่ยงวันในการวางดาว จันทร์จึงอาจคลาดได้ราว 7°", " · Planets are placed for noon, so the Moon may be off by about 7°")}
        </p>
      </div>
    </div>
  );
}
