import {
  BRANCHES,
  ELEMENTS,
  HOUSES,
  PLANETS,
  SIGNS,
  STEMS,
  WESTERN_SIGNS,
  pillarHan,
  planetIn,
  stemNature,
  type NatalChart,
} from "@/lib/astrology";
import { TREND_LABEL, type Reading, type SystemMode } from "@/lib/reading";
import { formatThaiDate } from "@/lib/format";
import { formatTime } from "@/lib/birth-params";
import { DISCLAIMER, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export function lagnaTitle(chart: NatalChart): string {
  const sign = SIGNS[chart.lagna.sign].name;
  return chart.lagna.source === "ascendant" ? `ลัคนาราศี${sign}` : `ราศีเกิด${sign}`;
}

/** ดวงอาทิตย์ตามราศีสากล เช่น "Gemini (คนคู่)" */
export const westernSignLabel = (sign: number) => `${WESTERN_SIGNS[sign].name} (${WESTERN_SIGNS[sign].gloss})`;

/** หัวข้อราศีอาทิตย์ในโหมดสากล เช่น "ราศีคนคู่ (Gemini)" */
export const westernSunTitle = (sign: number) => `ราศี${WESTERN_SIGNS[sign].gloss} (${WESTERN_SIGNS[sign].name})`;

/** หัวข้อดิถีในโหมดจีน เช่น "ดิถีไฟหยาง (丙)" */
export const dayMasterTitle = ({ bazi }: NatalChart) =>
  `ดิถี${stemNature(bazi.dayMaster)} (${STEMS[bazi.dayMaster].han})`;

/** เช่น "ปี 乙亥 · เดือน 辛巳 · วัน 丙午 · ยาม 壬辰" */
export const pillarsLine = ({ bazi }: NatalChart) =>
  [
    `ปี ${pillarHan(bazi.year)}`,
    `เดือน ${pillarHan(bazi.month)}`,
    `วัน ${pillarHan(bazi.day)}`,
    bazi.hour ? `ยาม ${pillarHan(bazi.hour)}` : "ไม่ทราบยาม",
  ].join(" · ");

/** หัวข้อหลักของรายงานและการ์ดตามโหมด */
export function modeTitle(chart: NatalChart, mode: SystemMode): string {
  if (mode === "western") return westernSunTitle(chart.western.sun.sign);
  return mode === "chinese" ? dayMasterTitle(chart) : lagnaTitle(chart);
}

export const thaiSunSign = (chart: NatalChart) => SIGNS[planetIn(chart, 1).sign].name;

/** ชื่อที่แสดงบนหัวรายงานและการ์ด ถ้าไม่ได้กรอกชื่อใช้คำว่า “เจ้าชะตา” */
export function fullName(chart: NatalChart): string {
  return [chart.input.firstName, chart.input.lastName].filter(Boolean).join(" ");
}

export const displayName = (chart: NatalChart) => fullName(chart) || "เจ้าชะตา";

export function birthLine(chart: NatalChart): string {
  const { date, time, place } = chart.input;
  const clock = time ? `เวลา ${formatTime(time)} น.` : "ไม่ทราบเวลาเกิด";
  return `${formatThaiDate(date)} ${clock} ${place.label}`;
}

/** สรุปคำทำนายเป็นข้อความล้วน สำหรับวางใน LINE หรือโน้ต */
export function summaryText(chart: NatalChart, reading: Reading, url: string, mode: SystemMode): string {
  const section = (title: string, body: string) => `【${title}】\n${body}`;
  const header = [
    `✦ ${SITE_NAME} | ${SITE_TAGLINE}`,
    `${displayName(chart)}\nเกิด ${birthLine(chart)}`,
  ];
  const footer = `${DISCLAIMER}\nดูดวงของคุณได้ที่ ${url}`;

  if (mode === "western") {
    const w = reading.western;
    const { western } = chart;
    const rising = western.rising ? westernSignLabel(western.rising.sign) : "ยังไม่ทราบเวลาเกิด";
    return [
      ...header,
      `โหราศาสตร์สากล\nSun ${westernSignLabel(western.sun.sign)} · Moon ${westernSignLabel(western.moon.sign)} · Rising ${rising}\n“${w.overview.epithet}” ${w.overview.definition}`,
      section("พื้นดวง", `${w.overview.summary}\nจุดแข็ง: ${w.overview.strengths.join(", ")}`),
      section("การเงิน", w.finance.summary),
      section("ความรัก", w.love.summary),
      section("สุขภาพ", w.health.summary),
      section("ครอบครัว", w.family.summary),
      section(
        "แผนที่ชีวิต",
        [
          w.timeline.summary,
          ...w.timeline.stages.map((s) => `• ${s.startAge}–${s.endAge} ปี ${s.label}`),
        ].join("\n"),
      ),
      footer,
    ].join("\n\n");
  }

  if (mode === "chinese") {
    const c = reading.chinese;
    return [
      ...header,
      `โหราศาสตร์จีน (ซื่อจู่ปาจื้อ)\n${pillarsLine(chart)}\n${dayMasterTitle(chart)} ปี${BRANCHES[chart.bazi.year.branch].animal}\n“${c.overview.epithet}” ${c.overview.definition}`,
      section("พื้นดวง", `${c.overview.summary}\nจุดแข็ง: ${c.overview.strengths.join(", ")}`),
      section("การเงิน", c.finance.summary),
      section("ความรัก", c.love.summary),
      section("สุขภาพ", c.health.summary),
      section("ครอบครัว", c.family.summary),
      section(
        "แผนที่ชีวิต",
        [
          c.timeline.summary,
          ...(c.timeline.luck?.decades ?? []).map(
            (d) => `• วัยจร ${pillarHan(d.pillar)} อายุ ${Math.floor(d.startAge)}–${Math.floor(d.endAge)} ปี ${d.title}${d.status === "current" ? " (ปัจจุบัน)" : ""}`,
          ),
          ...c.timeline.years.map(
            (y) => `• พ.ศ. ${y.year + 543} ปี${BRANCHES[y.pillar.branch].animal} ${y.title}${y.status === "current" ? " (ปีนี้)" : ""}`,
          ),
        ].join("\n"),
      ),
      footer,
    ].join("\n\n");
  }

  const { overview, timeline } = reading;
  return [
    ...header,
    `${lagnaTitle(chart)} ธาตุ${ELEMENTS[chart.element].name}\n“${overview.epithet}” ${overview.definition}`,
    section("พื้นดวง", `${overview.summary}\nจุดแข็ง: ${overview.strengths.join(", ")}`),
    section(
      "ดาวจรตอนนี้",
      reading.transits.slow
        .map((t) => `• ${PLANETS[t.planet].name}จรภพ${HOUSES[t.house].name}: ${t.text}`)
        .join("\n"),
    ),
    section("การเงิน", reading.finance.summary),
    section("ความรัก", reading.love.summary),
    section("สุขภาพ", reading.health.summary),
    section("ครอบครัว", reading.family.summary),
    section(
      "แผนที่ชีวิต",
      [
        timeline.summary,
        ...timeline.bands.map(
          (b) => `• ${b.label} ${TREND_LABEL[b.trend]} เรื่อง${b.topic}${b.status === "current" ? " (ปัจจุบัน)" : ""}`,
        ),
      ].join("\n"),
    ),
    footer,
  ].join("\n\n");
}
