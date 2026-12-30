import { ELEMENTS, WESTERN_SIGNS, ageOn, type NatalChart } from "@/lib/astrology";
import {
  WESTERN_CYCLES,
  WESTERN_ELEMENT,
  WESTERN_HEALTH_NOTE,
  WESTERN_MOON,
  WESTERN_RISING,
  WESTERN_STAGES,
  WESTERN_SUN,
} from "./corpus/western";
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

const signName = (sign: number) => `${WESTERN_SIGNS[sign].gloss} (${WESTERN_SIGNS[sign].name})`;

const elementBasis = (chart: NatalChart) =>
  (Object.keys(chart.western.elementBalance) as (keyof typeof ELEMENTS)[])
    .map((e) => `ธาตุ${ELEMENTS[e].name} ${chart.western.elementBalance[e]}`)
    .join(" · ");

function readOverview(chart: NatalChart): OverviewReading {
  const { western } = chart;
  const sun = WESTERN_SUN[western.sun.sign];
  const element = WESTERN_ELEMENT[western.element];
  const name = signName(western.sun.sign);
  const blocks: ReadingBlock[] = [
    {
      heading: `ตัวตนแบบราศี${name}`,
      basis: `ดวงอาทิตย์ราศี${name} ${Math.floor(western.sun.degree)}°`,
      paragraphs: [sun.essence],
    },
    { heading: "เส้นทางการเติบโต", paragraphs: [sun.growth] },
    {
      heading: "โลกภายใน (ราศีจันทร์)",
      basis: `จันทร์ราศี${signName(western.moon.sign)}`,
      paragraphs: [WESTERN_MOON[western.moon.sign]],
    },
    western.rising
      ? {
          heading: "ภาพแรกที่คนเห็น (ราศีลัคนา)",
          basis: `ลัคนาราศี${signName(western.rising.sign)} ${Math.floor(western.rising.degree)}°`,
          paragraphs: [WESTERN_RISING[western.rising.sign]],
        }
      : {
          heading: "ภาพแรกที่คนเห็น (ราศีลัคนา)",
          basis: "ยังไม่ทราบเวลาเกิด",
          paragraphs: [
            "ลัคนาต้องใช้เวลาเกิดที่แน่นอนจึงคำนวณได้ เมื่อทราบเวลาแล้วกลับมากรอกใหม่ จะได้ภาพแรกที่คนเห็นคุณ",
          ],
        },
    {
      heading: `ธาตุประจำดวง: ธาตุ${ELEMENTS[western.element].name}`,
      basis: elementBasis(chart),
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
  chart: NatalChart,
  pick: (s: (typeof WESTERN_SUN)[number]) => string,
  pickElement: (e: (typeof WESTERN_ELEMENT)[keyof typeof WESTERN_ELEMENT]) => string,
  heading: string,
  extra: ReadingBlock[] = [],
  note?: string,
): ThemeReading {
  const sun = WESTERN_SUN[chart.western.sun.sign];
  const element = WESTERN_ELEMENT[chart.western.element];
  return {
    summary: `${pick(sun)} ${pickElement(element)}`,
    blocks: [
      {
        heading,
        basis: `ราศีอาทิตย์${signName(chart.western.sun.sign)} · ธาตุ${ELEMENTS[chart.western.element].name}`,
        paragraphs: [pick(sun), pickElement(element)],
      },
      ...extra,
    ],
    note,
  };
}

function readTimeline({ chart, today }: ReadingContext): WesternTimelineReading {
  const birth = chart.input.date;
  const age = Math.floor(Math.max(0, ageOn(birth, today)));
  const status = (start: number, end: number): WesternEvent["status"] =>
    age >= end ? "past" : age >= start ? "current" : "future";

  const stages: WesternStage[] = WESTERN_STAGES.map((s) => ({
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
      title: `${WESTERN_CYCLES.jupiter.title} รอบที่ ${n}`,
      startAge: at - 1,
      endAge: at + 1,
      text: WESTERN_CYCLES.jupiter.text,
      status: status(at - 1, at + 1),
    });
  }
  for (const [start, end] of [
    [28, 30],
    [57, 60],
  ] as const) {
    events.push({
      kind: "saturn",
      title: WESTERN_CYCLES.saturn.title,
      startAge: start,
      endAge: end,
      text: WESTERN_CYCLES.saturn.text,
      status: status(start, end),
    });
  }
  events.push({
    kind: "uranus",
    title: WESTERN_CYCLES.uranus.title,
    startAge: 40,
    endAge: 42,
    text: WESTERN_CYCLES.uranus.text,
    status: status(40, 42),
  });
  events.sort((a, b) => a.startAge - b.startAge);

  return {
    summary: `อ่านจากวัฏจักรดาวสำคัญที่โคจรกลับมาหรือตรงข้ามตำแหน่งเดิมตอนที่คุณเกิด อายุที่ระบุเป็นค่าประมาณจากคาบโคจรเฉลี่ย อาจคลาดได้ราวหนึ่งปี ตอนนี้คุณอายุ ${age} ปี`,
    age,
    stages,
    events,
  };
}

export function readWestern(context: ReadingContext): WesternReading {
  const { chart } = context;
  const moon = signName(chart.western.moon.sign);
  return {
    overview: readOverview(chart),
    finance: theme(chart, (s) => s.finance, (e) => e.finance, "พื้นฐานการเงิน"),
    love: theme(chart, (s) => s.love, (e) => e.love, "รูปแบบความรัก", [
      {
        heading: "ความต้องการทางใจ",
        basis: `ราศีจันทร์${moon}`,
        paragraphs: [WESTERN_MOON[chart.western.moon.sign]],
      },
    ]),
    health: theme(
      chart,
      (s) => s.health,
      (e) => e.health,
      "ร่างกายและความเครียด",
      [],
      WESTERN_HEALTH_NOTE,
    ),
    family: theme(chart, (s) => s.family, (e) => e.family, "บ้านและความสัมพันธ์"),
    timeline: readTimeline(context),
  };
}
