import { WESTERN_SIGNS, ageOn, type ElementId, type NatalChart } from "@/lib/astrology";
import type { Corpus } from "./corpus";
import { kitOf, type Kit } from "./kit";
import type {
  OverviewReading,
  ReadingBlock,
  ReadingContext,
  ThemeReading,
  WesternEvent,
  WesternReading,
  WesternStage,
  WesternTimelineReading,
} from "./types";

const signName = (k: Kit, sign: number) =>
  k.lang === "en" ? k.n.westernSign(sign) : `${WESTERN_SIGNS[sign].gloss} (${WESTERN_SIGNS[sign].name})`;

const elementBasis = (k: Kit, chart: NatalChart) =>
  (Object.keys(chart.western.elementBalance) as ElementId[])
    .map((e) => k.t(`ธาตุ${k.n.element(e)} ${chart.western.elementBalance[e]}`, `${k.n.element(e)} ${chart.western.elementBalance[e]}`))
    .join(" · ");

function readOverview(k: Kit, chart: NatalChart): OverviewReading {
  const { western } = chart;
  const sun = k.c.WESTERN_SUN[western.sun.sign];
  const element = k.c.WESTERN_ELEMENT[western.element];
  const name = signName(k, western.sun.sign);
  const blocks: ReadingBlock[] = [
    {
      heading: k.t(`ตัวตนแบบราศี${name}`, `You as ${/^[AEIOU]/.test(name) ? "an" : "a"} ${name} Sun`),
      basis: k.t(`ดวงอาทิตย์ราศี${name} ${Math.floor(western.sun.degree)}°`, `Sun in ${name} ${Math.floor(western.sun.degree)}°`),
      paragraphs: [sun.essence],
    },
    { heading: k.t("เส้นทางการเติบโต", "Your path of growth"), paragraphs: [sun.growth] },
    {
      heading: k.t("โลกภายใน (ราศีจันทร์)", "Your inner world (Moon sign)"),
      basis: k.t(`จันทร์ราศี${signName(k, western.moon.sign)}`, `Moon in ${signName(k, western.moon.sign)}`),
      paragraphs: [k.c.WESTERN_MOON[western.moon.sign]],
    },
    western.rising
      ? {
          heading: k.t("ภาพแรกที่คนเห็น (ราศีลัคนา)", "The first impression you give (Rising sign)"),
          basis: k.t(`ลัคนาราศี${signName(k, western.rising.sign)} ${Math.floor(western.rising.degree)}°`, `${signName(k, western.rising.sign)} Rising ${Math.floor(western.rising.degree)}°`),
          paragraphs: [k.c.WESTERN_RISING[western.rising.sign]],
        }
      : {
          heading: k.t("ภาพแรกที่คนเห็น (ราศีลัคนา)", "The first impression you give (Rising sign)"),
          basis: k.t("ยังไม่ทราบเวลาเกิด", "Birth time unknown"),
          paragraphs: [
            k.t("ลัคนาต้องใช้เวลาเกิดที่แน่นอนจึงคำนวณได้ เมื่อทราบเวลาแล้วกลับมากรอกใหม่ จะได้ภาพแรกที่คนเห็นคุณ", "The Rising sign can only be worked out from an exact birth time. Once you know it, come back and enter it to see the first impression people have of you."),
          ],
        },
    {
      heading: k.t(`ธาตุประจำดวง: ธาตุ${k.n.element(western.element)}`, `Main element: ${k.n.element(western.element)}`),
      basis: elementBasis(k, chart),
      paragraphs: [element.nature, element.balance],
    },
  ];
  return {
    epithet: sun.epithet,
    definition: sun.definition,
    strengths: sun.strengths,
    cautions: sun.cautions,
    summary: sun.essence,
    blocks,
    name: null,
  };
}

function theme(
  k: Kit, chart: NatalChart,
  pick: (s: Corpus["WESTERN_SUN"][number]) => string,
  pickElement: (e: Corpus["WESTERN_ELEMENT"][ElementId]) => string,
  heading: string,
  extra: ReadingBlock[] = [],
  note?: string,
): ThemeReading {
  const sun = k.c.WESTERN_SUN[chart.western.sun.sign];
  const element = k.c.WESTERN_ELEMENT[chart.western.element];
  return {
    summary: `${pick(sun)} ${pickElement(element)}`,
    blocks: [
      {
        heading,
        basis: k.t(`ราศีอาทิตย์${signName(k, chart.western.sun.sign)} · ธาตุ${k.n.element(chart.western.element)}`, `Sun in ${signName(k, chart.western.sun.sign)} · ${k.n.element(chart.western.element)}`),
        paragraphs: [pick(sun), pickElement(element)],
      },
      ...extra,
    ],
    note,
  };
}

function readTimeline(k: Kit, { chart, today }: ReadingContext): WesternTimelineReading {
  const birth = chart.input.date;
  const age = Math.floor(Math.max(0, ageOn(birth, today)));
  const status = (start: number, end: number): WesternEvent["status"] =>
    age >= end ? "past" : age >= start ? "current" : "future";

  const stages: WesternStage[] = k.c.WESTERN_STAGES.map((s) => ({
    label: s.label,
    startAge: s.from,
    endAge: s.to,
    text: s.text,
    status: status(s.from, s.to),
  }));

  const events: WesternEvent[] = [];
  for (let n = 1; n * 12 <= 84; n++) {
    const at = n * 12;
    events.push({
      kind: "jupiter",
      title: k.t(`${k.c.WESTERN_CYCLES.jupiter.title} รอบที่ ${n}`, `${k.c.WESTERN_CYCLES.jupiter.title} no. ${n}`),
      startAge: at - 1,
      endAge: at + 1,
      text: k.c.WESTERN_CYCLES.jupiter.text,
      status: status(at - 1, at + 1),
    });
  }
  for (const [start, end] of [
    [28, 30],
    [57, 60],
  ] as const) {
    events.push({
      kind: "saturn",
      title: k.c.WESTERN_CYCLES.saturn.title,
      startAge: start,
      endAge: end,
      text: k.c.WESTERN_CYCLES.saturn.text,
      status: status(start, end),
    });
  }
  events.push({
    kind: "uranus",
    title: k.c.WESTERN_CYCLES.uranus.title,
    startAge: 40,
    endAge: 42,
    text: k.c.WESTERN_CYCLES.uranus.text,
    status: status(40, 42),
  });
  events.sort((a, b) => a.startAge - b.startAge);

  return {
    summary: k.t(`อ่านจากวัฏจักรดาวสำคัญที่โคจรกลับมาหรือตรงข้ามตำแหน่งเดิมตอนที่คุณเกิด อายุที่ระบุเป็นค่าประมาณจากคาบโคจรเฉลี่ย อาจคลาดได้ราวหนึ่งปี ตอนนี้คุณอายุ ${age} ปี`, `Read from major planetary cycles that return to, or stand opposite, their position at your birth. The ages are estimates from average orbital periods and may be off by about a year. You are ${age} now.`),
    age,
    stages,
    events,
  };
}

export function readWestern(context: ReadingContext): WesternReading {
  const { chart } = context;
  const k = kitOf(context.lang);
  const moon = signName(k, chart.western.moon.sign);
  return {
    overview: readOverview(k, chart),
    finance: theme(k, chart, (s) => s.finance, (e) => e.finance, k.t("พื้นฐานการเงิน", "Financial foundation")),
    love: theme(k, chart, (s) => s.love, (e) => e.love, k.t("รูปแบบความรัก", "Your pattern in love"), [
      {
        heading: k.t("ความต้องการทางใจ", "Emotional needs"),
        basis: k.t(`ราศีจันทร์${moon}`, `Moon in ${moon}`),
        paragraphs: [k.c.WESTERN_MOON[chart.western.moon.sign]],
      },
    ]),
    health: theme(
      k, chart,
      (s) => s.health,
      (e) => e.health,
      k.t("ร่างกายและความเครียด", "Body and stress"),
      [],
      k.c.WESTERN_HEALTH_NOTE,
    ),
    family: theme(k, chart, (s) => s.family, (e) => e.family, k.t("บ้านและความสัมพันธ์", "Home and relationships")),
    timeline: readTimeline(k, context),
  };
}
