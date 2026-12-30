import { ELEMENTS, SIGNS, type NatalChart } from "@/lib/astrology";
import { TREND_LABEL, type Reading } from "@/lib/reading";
import { formatThaiDate } from "@/lib/format";
import { formatTime } from "@/lib/birth-params";
import { DISCLAIMER, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export function lagnaTitle(chart: NatalChart): string {
  const sign = SIGNS[chart.lagna.sign].name;
  return chart.lagna.source === "ascendant" ? `ลัคนาราศี${sign}` : `ราศีเกิด${sign}`;
}

export function fullName(chart: NatalChart): string {
  return [chart.input.firstName, chart.input.lastName].filter(Boolean).join(" ");
}

export function birthLine(chart: NatalChart): string {
  const { date, time, place } = chart.input;
  const clock = time ? `เวลา ${formatTime(time)} น.` : "ไม่ทราบเวลาเกิด";
  return `${formatThaiDate(date)} ${clock} ${place.label}`;
}

/** สรุปคำทำนายเป็นข้อความล้วน สำหรับวางใน LINE หรือโน้ต */
export function summaryText(chart: NatalChart, reading: Reading, url: string): string {
  const { overview, timeline } = reading;
  const section = (title: string, body: string) => `【${title}】\n${body}`;
  return [
    `✦ ${SITE_NAME} | ${SITE_TAGLINE}`,
    `${fullName(chart)}\nเกิด ${birthLine(chart)}`,
    `${lagnaTitle(chart)} ธาตุ${ELEMENTS[chart.element].name}\n“${overview.epithet}” ${overview.definition}`,
    section("พื้นดวง", `${overview.summary}\nจุดแข็ง: ${overview.strengths.join(", ")}`),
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
    `${DISCLAIMER}\nดูดวงของคุณได้ที่ ${url}`,
  ].join("\n\n");
}
