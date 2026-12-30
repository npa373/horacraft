import { ELEMENTS, SIGNS, WESTERN_SIGNS, type NatalChart } from "@/lib/astrology";
import { LOGO } from "@/lib/logo";
import { TREND_LABEL, type Reading, type SystemMode } from "@/lib/reading";
import { TREND_ICON } from "@/lib/trend-icon";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import { WHEEL, longitudeAngle, placeMarks, polar, sectorPath, signAngle } from "@/lib/wheel";
import { displayName, lagnaTitle } from "./summary";

/** ขนาด IG Story / LINE VOOM */
export const CARD = { width: 1080, height: 1920 } as const;

const COLOR = {
  midnight: "#0B1120",
  gold: "#D4AF37",
  ivory: "#F8F6F0",
  mist: "#B7BAC3",
  line: "#6D778C",
} as const;

/** ตัดบรรทัดภาษาไทยตามขอบเขตคำ */
export function wrapThai(
  text: string,
  maxWidth: number,
  measure: (s: string) => number,
): string[] {
  // ถ้าทุกวรรคสั้นพอ ตัดที่ช่องไฟระหว่างวรรค อ่านลื่นกว่าตัดกลางวรรค
  const phrases = text.split(" ");
  if (measure(text) > maxWidth && phrases.length === 2 && phrases.every((p) => measure(p) <= maxWidth)) {
    return phrases;
  }

  const words =
    typeof Intl.Segmenter === "function"
      ? Array.from(new Intl.Segmenter("th", { granularity: "word" }).segment(text), (s) => s.segment)
      : text.split(/(?<= )/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (line && measure(line + word) > maxWidth) {
      lines.push(line.trimEnd());
      line = word.trimStart();
    } else {
      line += word;
    }
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

/**
 * ชื่อฟอนต์ตัวจริงที่ next/font สร้างไว้ ตัดฟอนต์สำรองออก เพราะฟอนต์สำรองอ้าง local("Arial")
 * ซึ่งไม่มีในหลายเครื่อง (เช่น Android) และทำให้ document.fonts.load ล้มทั้งชุด
 */
const readFont = (variable: string, fallback: string) => {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable);
  const family = value.split(",")[0].trim();
  return family ? `${family}, ${fallback}` : fallback;
};

function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const { orbit, star } = LOGO;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / LOGO.size, size / LOGO.size);
  ctx.strokeStyle = COLOR.gold;
  ctx.lineWidth = LOGO.stroke;
  ctx.lineCap = "round";
  ctx.stroke(new Path2D(LOGO.letter));
  ctx.beginPath();
  ctx.arc(orbit.cx, orbit.cy, orbit.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(star.cx, star.cy, star.r, 0, Math.PI * 2);
  ctx.fillStyle = COLOR.gold;
  ctx.fill();
  ctx.strokeStyle = COLOR.midnight;
  ctx.stroke();
  ctx.restore();
}

function drawWheel(
  ctx: CanvasRenderingContext2D,
  chart: NatalChart,
  box: { x: number; y: number; size: number },
  fonts: { sans: string; serif: string },
) {
  const { center, outer, signInner, hub, size } = WHEEL;
  const { sign, degree } = chart.lagna;
  ctx.save();
  ctx.translate(box.x, box.y);
  ctx.scale(box.size / size, box.size / size);

  ctx.fillStyle = "rgba(212, 175, 55, 0.12)";
  ctx.fill(new Path2D(sectorPath(sign, hub, outer)));

  const line = (r1: number, r2: number, angle: number) => {
    const a = polar(r1, angle);
    const b = polar(r2, angle);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  };
  ctx.strokeStyle = COLOR.line;
  ctx.lineWidth = 0.9;
  for (let i = 0; i < 12; i++) line(hub, outer, signAngle(i) - 15);
  for (let deg = 0; deg < 360; deg += 5) line(outer, outer + (deg % 30 === 0 ? 8 : 4), longitudeAngle(deg));

  ctx.strokeStyle = COLOR.gold;
  ctx.lineWidth = 1.25;
  for (const r of [outer, signInner, hub]) {
    ctx.beginPath();
    ctx.arc(center, center, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (chart.lagna.source === "ascendant") {
    ctx.lineWidth = 3;
    line(outer - 1, outer + 11, longitudeAngle(sign * 30 + degree));
  }

  ctx.textAlign = "center";
  SIGNS.forEach((s, i) => {
    const pos = polar((outer + signInner) / 2, signAngle(i));
    ctx.font = `${i === sign ? 600 : 400} 13px ${fonts.sans}`;
    ctx.fillStyle = i === sign ? COLOR.gold : COLOR.mist;
    ctx.fillText(s.short, pos.x, pos.y + 4.5);
  });
  for (const m of placeMarks(chart.planets, chart.lagna.source === "ascendant" ? chart.lagna : null)) {
    ctx.font = `${m.isLagna ? 700 : 500} 21px ${fonts.serif}`;
    ctx.fillStyle = m.isLagna ? COLOR.gold : COLOR.ivory;
    ctx.fillText(m.label, m.x, m.y + 7);
  }
  ctx.font = `500 24px ${fonts.serif}`;
  ctx.fillStyle = COLOR.gold;
  ctx.fillText(SIGNS[sign].name, center, center + 2);
  ctx.font = `400 14px ${fonts.sans}`;
  ctx.fillStyle = COLOR.mist;
  ctx.fillText(`ธาตุ${ELEMENTS[chart.element].name}`, center, center + 25);
  ctx.restore();
}

export async function renderCard(
  chart: NatalChart,
  reading: Reading,
  host: string,
  mode: SystemMode,
): Promise<Blob> {
  const fonts = {
    sans: readFont("--font-plex-thai", "sans-serif"),
    serif: readFont("--font-noto-serif-thai", "serif"),
  };
  const band = reading.timeline.bands.find((b) => b.status === "current") ?? reading.timeline.bands[5];
  const age = reading.timeline.current.age;
  const title = lagnaTitle(chart);
  const { epithet, definition } = mode === "western" ? reading.western.overview : reading.overview;
  const { western } = chart;
  const westernLine = `Sun ${WESTERN_SIGNS[western.sun.sign].name} · Moon ${WESTERN_SIGNS[western.moon.sign].name} · Rising ${western.rising ? WESTERN_SIGNS[western.rising.sign].name : "–"}`;
  const topic = `${band.trend === "guard" ? "ใส่ใจเรื่อง" : "เด่นเรื่อง"}${band.topic}`;

  const sample = `${title}${epithet}${definition}${topic}${displayName(chart)}ล๐๑๒๓๔๕๖๗๘๙${SITE_NAME}ราศีสากล${westernLine}`;
  await Promise.all(
    [`500 40px ${fonts.serif}`, `600 40px ${fonts.serif}`, `700 40px ${fonts.serif}`,
     `400 40px ${fonts.sans}`, `500 40px ${fonts.sans}`, `600 40px ${fonts.sans}`]
      .map((f) => document.fonts.load(f, sample)),
  );

  const canvas = document.createElement("canvas");
  canvas.width = CARD.width;
  canvas.height = CARD.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas-unavailable");
  const middle = CARD.width / 2;

  ctx.fillStyle = COLOR.midnight;
  ctx.fillRect(0, 0, CARD.width, CARD.height);

  // หัวการ์ด: โลโก้และชื่อแบรนด์จัดกึ่งกลางเป็นก้อนเดียว
  ctx.font = `500 50px ${fonts.serif}`;
  const brandWidth = 84 + 22 + ctx.measureText(SITE_NAME).width;
  const brandX = middle - brandWidth / 2;
  drawLogo(ctx, brandX, 158, 84);
  ctx.fillStyle = COLOR.ivory;
  ctx.textAlign = "left";
  ctx.fillText(SITE_NAME, brandX + 106, 217);

  drawWheel(ctx, chart, { x: middle - 340, y: 282, size: 680 }, fonts);

  const text = (value: string, y: number, font: string, color: string) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.fillText(value, middle, y, CARD.width - 120);
  };

  // สองระบบบนการ์ดใบเดียว: ไทยอยู่กับหัวข้อ ส่วนสากลอยู่บรรทัดล่างของผังดวง
  text(`ราศีสากล · ${westernLine}`, 1010, `500 32px ${fonts.sans}`, COLOR.gold);
  text(displayName(chart), 1070, `400 40px ${fonts.sans}`, COLOR.mist);
  text(title, 1168, `600 84px ${fonts.serif}`, COLOR.ivory);
  text(epithet, 1248, `500 48px ${fonts.serif}`, COLOR.gold);

  ctx.font = `400 38px ${fonts.sans}`;
  const lines = wrapThai(definition, 820, (s) => ctx.measureText(s).width);
  lines.forEach((l, i) => text(l, 1326 + i * 60, `400 38px ${fonts.sans}`, COLOR.ivory));

  const divider = 1326 + lines.length * 60 + 4;
  ctx.strokeStyle = COLOR.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(middle - 60, divider);
  ctx.lineTo(middle + 60, divider);
  ctx.stroke();

  text(`อายุ ${age} ปี อยู่ใน${band.stage} (${band.label})`, divider + 70, `400 34px ${fonts.sans}`, COLOR.mist);

  ctx.font = `600 50px ${fonts.serif}`;
  const trend = TREND_LABEL[band.trend];
  const trendWidth = 56 + 18 + ctx.measureText(trend).width;
  const trendX = middle - trendWidth / 2;
  ctx.save();
  ctx.translate(trendX, divider + 96);
  ctx.scale(56 / 24, 56 / 24);
  ctx.strokeStyle = COLOR.gold;
  ctx.lineWidth = 1.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D(TREND_ICON[band.trend]));
  ctx.restore();
  ctx.fillStyle = COLOR.ivory;
  ctx.textAlign = "left";
  ctx.fillText(trend, trendX + 74, divider + 142);

  text(topic, divider + 208, `400 38px ${fonts.sans}`, COLOR.ivory);

  text(SITE_TAGLINE, 1796, `400 30px ${fonts.sans}`, COLOR.mist);
  text(host, 1842, `500 30px ${fonts.sans}`, COLOR.gold);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("png-failed"))), "image/png"),
  );
}
