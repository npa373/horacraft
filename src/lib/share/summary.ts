import { STEMS, WESTERN_SIGNS, pillarHan, type NatalChart } from "@/lib/astrology";
import { trendLabel, type Reading, type SystemMode } from "@/lib/reading";
import { formatDate } from "@/lib/format";
import { formatTime } from "@/lib/birth-params";
import { translator, type Lang } from "@/lib/i18n";
import { namesOf } from "@/lib/i18n/names";
import { DISCLAIMER, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

/** ตัวช่วยเลือกข้อความและชื่อเรียกตามภาษา */
const tools = (lang: Lang) => ({ t: translator(lang), n: namesOf(lang) });

export function lagnaTitle(chart: NatalChart, lang: Lang = "th"): string {
  const { t, n } = tools(lang);
  const sign = n.sign(chart.lagna.sign);
  return chart.lagna.source === "ascendant" ? t(`ลัคนาราศี${sign}`, `${sign} Ascendant`) : t(`ราศีเกิด${sign}`, `${sign} Birth Sign`);
}

/** หัวข้อราศีอาทิตย์ในโหมดสากล เช่น "ราศีคนคู่ (Gemini)" */
export const westernSunTitle = (sign: number, lang: Lang = "th") =>
  translator(lang)(`ราศี${WESTERN_SIGNS[sign].gloss} (${WESTERN_SIGNS[sign].name})`, `${WESTERN_SIGNS[sign].name} Sun`);

/** หัวข้อดิถีในโหมดจีน เช่น "ดิถีไฟหยาง (丙)" */
export function dayMasterTitle({ bazi }: NatalChart, lang: Lang = "th"): string {
  const { t, n } = tools(lang);
  const nature = n.stemNature(bazi.dayMaster);
  return `${t(`ดิถี${nature}`, `${nature} Day Master`)} (${STEMS[bazi.dayMaster].han})`;
}

/** เช่น "ปี 乙亥 · เดือน 辛巳 · วัน 丙午 · ยาม 壬辰" */
export function pillarsLine({ bazi }: NatalChart, lang: Lang = "th"): string {
  const t = translator(lang);
  return [
    `${t("ปี", "Year")} ${pillarHan(bazi.year)}`,
    `${t("เดือน", "Month")} ${pillarHan(bazi.month)}`,
    `${t("วัน", "Day")} ${pillarHan(bazi.day)}`,
    bazi.hour ? `${t("ยาม", "Hour")} ${pillarHan(bazi.hour)}` : t("ไม่ทราบยาม", "Hour unknown"),
  ].join(" · ");
}

/** หัวข้อหลักของรายงานและการ์ดตามโหมด */
export function modeTitle(chart: NatalChart, mode: SystemMode, lang: Lang = "th"): string {
  if (mode === "western") return westernSunTitle(chart.western.sun.sign, lang);
  return mode === "chinese" ? dayMasterTitle(chart, lang) : lagnaTitle(chart, lang);
}

/** ชื่อที่แสดงบนหัวรายงานและการ์ด ถ้าไม่ได้กรอกชื่อใช้คำว่า “เจ้าชะตา” */
export function fullName(chart: NatalChart): string {
  return [chart.input.firstName, chart.input.lastName].filter(Boolean).join(" ");
}

export const displayName = (chart: NatalChart, lang: Lang = "th") =>
  fullName(chart) || translator(lang)("เจ้าชะตา", "Your chart");

export function birthLine(chart: NatalChart, lang: Lang = "th"): string {
  const t = translator(lang);
  const { date, time, place } = chart.input;
  const clock = time ? t(`เวลา ${formatTime(time)} น.`, `at ${formatTime(time)},`) : t("ไม่ทราบเวลาเกิด", "(time unknown),");
  return `${formatDate(date, lang)} ${clock} ${place.label}`;
}

/** สรุปคำทำนายเป็นข้อความล้วน สำหรับวางใน LINE หรือโน้ต */
export function summaryText(chart: NatalChart, reading: Reading, url: string, mode: SystemMode, lang: Lang = "th"): string {
  const { t, n } = tools(lang);
  const section = (title: string, body: string) => `【${title}】\n${body}`;
  const header = [
    `✦ ${SITE_NAME} | ${SITE_TAGLINE[lang]}`,
    t(`${displayName(chart, lang)}\nเกิด ${birthLine(chart, lang)}`, `${displayName(chart, lang)}\nBorn ${birthLine(chart, lang)}`),
  ];
  const footer = t(`${DISCLAIMER[lang]}\nดูดวงของคุณได้ที่ ${url}`, `${DISCLAIMER[lang]}\nRead your own chart at ${url}`);

  if (mode === "western") {
    const w = reading.western;
    const { western } = chart;
    const rising = western.rising ? n.westernSign(western.rising.sign) : t("ยังไม่ทราบเวลาเกิด", "birth time unknown");
    return [
      ...header,
      t(`โหราศาสตร์สากล\nSun ${n.westernSign(western.sun.sign)} · Moon ${n.westernSign(western.moon.sign)} · Rising ${rising}\n“${w.overview.epithet}” ${w.overview.definition}`, `Western astrology\nSun ${n.westernSign(western.sun.sign)} · Moon ${n.westernSign(western.moon.sign)} · Rising ${rising}\n“${w.overview.epithet}” ${w.overview.definition}`),
      section(t("พื้นดวง", "Overview"), t(`${w.overview.summary}\nจุดแข็ง: ${w.overview.strengths.join(", ")}`, `${w.overview.summary}\nStrengths: ${w.overview.strengths.join(", ")}`)),
      section(t("การเงิน", "Money"), w.finance.summary),
      section(t("ความรัก", "Love"), w.love.summary),
      section(t("สุขภาพ", "Health"), w.health.summary),
      section(t("ครอบครัว", "Family"), w.family.summary),
      section(
        t("แผนที่ชีวิต", "Life map"),
        [
          w.timeline.summary,
          ...w.timeline.stages.map((s) => t(`• ${s.startAge}–${s.endAge} ปี ${s.label}`, `• Ages ${s.startAge}–${s.endAge}: ${s.label}`)),
        ].join("\n"),
      ),
      footer,
    ].join("\n\n");
  }

  if (mode === "chinese") {
    const c = reading.chinese;
    return [
      ...header,
      t(`โหราศาสตร์จีน (ซื่อจู่ปาจื้อ)\n${pillarsLine(chart, lang)}\n${dayMasterTitle(chart, lang)} ปี${n.animal(chart.bazi.year.branch)}\n“${c.overview.epithet}” ${c.overview.definition}`, `Chinese astrology (BaZi, Four Pillars)\n${pillarsLine(chart, lang)}\n${dayMasterTitle(chart, lang)}, Year of the ${n.animal(chart.bazi.year.branch)}\n“${c.overview.epithet}” ${c.overview.definition}`),
      section(t("พื้นดวง", "Overview"), t(`${c.overview.summary}\nจุดแข็ง: ${c.overview.strengths.join(", ")}`, `${c.overview.summary}\nStrengths: ${c.overview.strengths.join(", ")}`)),
      section(t("การเงิน", "Money"), c.finance.summary),
      section(t("ความรัก", "Love"), c.love.summary),
      section(t("สุขภาพ", "Health"), c.health.summary),
      section(t("ครอบครัว", "Family"), c.family.summary),
      section(
        t("แผนที่ชีวิต", "Life map"),
        [
          c.timeline.summary,
          ...(c.timeline.luck?.decades ?? []).map(
            (d) => t(`• วัยจร ${pillarHan(d.pillar)} อายุ ${Math.floor(d.startAge)}–${Math.floor(d.endAge)} ปี ${d.title}${d.status === "current" ? " (ปัจจุบัน)" : ""}`, `• Luck pillar ${pillarHan(d.pillar)}, ages ${Math.floor(d.startAge)}–${Math.floor(d.endAge)}: ${d.title}${d.status === "current" ? " (now)" : ""}`),
          ),
          ...c.timeline.years.map(
            (y) => t(`• พ.ศ. ${y.year + 543} ปี${n.animal(y.pillar.branch)} ${y.title}${y.status === "current" ? " (ปีนี้)" : ""}`, `• ${y.year}, Year of the ${n.animal(y.pillar.branch)}: ${y.title}${y.status === "current" ? " (this year)" : ""}`),
          ),
        ].join("\n"),
      ),
      footer,
    ].join("\n\n");
  }

  const { overview, timeline } = reading;
  return [
    ...header,
    t(`${lagnaTitle(chart, lang)} ธาตุ${n.element(chart.element)}\n“${overview.epithet}” ${overview.definition}`, `${lagnaTitle(chart, lang)}, ${n.element(chart.element)} element\n“${overview.epithet}” ${overview.definition}`),
    section(t("พื้นดวง", "Overview"), t(`${overview.summary}\nจุดแข็ง: ${overview.strengths.join(", ")}`, `${overview.summary}\nStrengths: ${overview.strengths.join(", ")}`)),
    section(
      t("ดาวจรตอนนี้", "Planets right now"),
      reading.transits.slow
        .map((m) => t(`• ${n.planet(m.planet)}จรภพ${n.house(m.house)}: ${m.text}`, `• ${n.planet(m.planet)} in your House of ${n.house(m.house)}: ${m.text}`))
        .join("\n"),
    ),
    section(t("การเงิน", "Money"), reading.finance.summary),
    section(t("ความรัก", "Love"), reading.love.summary),
    section(t("สุขภาพ", "Health"), reading.health.summary),
    section(t("ครอบครัว", "Family"), reading.family.summary),
    section(
      t("แผนที่ชีวิต", "Life map"),
      [
        timeline.summary,
        ...timeline.bands.map(
          (b) => t(`• ${b.label} ${trendLabel(b.trend, lang)} เรื่อง${b.topic}${b.status === "current" ? " (ปัจจุบัน)" : ""}`, `• ${b.label}: ${trendLabel(b.trend, lang)}, ${b.topic}${b.status === "current" ? " (now)" : ""}`),
        ),
      ].join("\n"),
    ),
    footer,
  ].join("\n\n");
}
