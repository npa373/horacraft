import {
  BAZI_ELEMENTS,
  BAZI_ELEMENT_NAMES,
  BRANCHES,
  STEMS,
  ageOn,
  annualPillar,
  baziYearOf,
  clashes,
  dateAtAge,
  elementOfGroup,
  groupOf,
  harmonyOf,
  mainStemOf,
  pillarHan,
  stemNature,
  tenGod,
  trineOf,
  type GodGroup,
  type NatalChart,
  type Pillar,
} from "@/lib/astrology";
import {
  ANNUAL_GROUP,
  CAREER_GROUP,
  CHILD_GROUP,
  CHINESE_ELEMENT,
  DAY_MASTER,
  DECADE_GROUP,
  DOMINANT_GROUP,
  GROUP_NAMES,
  PARENT_GROUP,
  PILLAR_STAGES,
  ROOT_GROUP,
  SPOUSE_GROUP,
  STAGE_GROUP,
  STRENGTH_TEXT,
  YEAR_ANIMAL,
} from "./corpus/chinese";
import { WESTERN_HEALTH_NOTE } from "./corpus/western";
import { formatAge } from "@/lib/format";
import type {
  ChineseDecade,
  ChineseReading,
  ChineseTimelineReading,
  ChineseYear,
  OverviewReading,
  ReadingBlock,
  ReadingContext,
  ThemeReading,
} from "./types";

/** จำนวนปีจรที่แสดง หนึ่งรอบก้านฟ้าพอดี */
const YEARS_AHEAD = 10;

const animal = (branch: number) => BRANCHES[branch].animal;
const stemGroup = (chart: NatalChart, stem: number) => groupOf(chart.bazi.dayMaster, STEMS[stem].element);
const branchGroup = (chart: NatalChart, branch: number) => stemGroup(chart, mainStemOf(branch));

/** เช่น "ก้านปี 壬 น้ำหยาง · 七殺 แรงกดดันและอำนาจ" */
function stemBasis(chart: NatalChart, label: string, stem: number): string {
  const god = tenGod(chart.bazi.dayMaster, stem);
  return `${label} ${STEMS[stem].han} ${stemNature(stem)} · ${god.han} ${god.thai}`;
}

function branchBasis(chart: NatalChart, label: string, branch: number): string {
  const god = tenGod(chart.bazi.dayMaster, mainStemOf(branch));
  return `${label} ${BRANCHES[branch].han} ${animal(branch)} ธาตุ${BRANCHES[branch].elementThai} · ${god.han} ${god.thai}`;
}

/** กลุ่มที่พบมากที่สุดในอักษรอื่นนอกจากตัวเจ้าชะตา เสมอกันให้กลุ่มของเสาเดือนก่อน */
function dominantGroup(chart: NatalChart): GodGroup {
  const { year, month, day, hour } = chart.bazi;
  const groups = [
    branchGroup(chart, month.branch),
    stemGroup(chart, month.stem),
    stemGroup(chart, year.stem),
    branchGroup(chart, year.branch),
    branchGroup(chart, day.branch),
    ...(hour ? [stemGroup(chart, hour.stem), branchGroup(chart, hour.branch)] : []),
  ];
  const count = (g: GodGroup) => groups.filter((x) => x === g).length;
  return groups.reduce((best, g) => (count(g) > count(best) ? g : best));
}

function balanceBlock(chart: NatalChart): ReadingBlock {
  const { elementCount, favourable } = chart.bazi;
  const missing = BAZI_ELEMENTS.filter((e) => elementCount[e] === 0).map((e) => BAZI_ELEMENT_NAMES[e]);
  return {
    heading: "สมดุลห้าธาตุและธาตุที่ช่วยเสริม",
    basis: BAZI_ELEMENTS.map((e) => `${BAZI_ELEMENT_NAMES[e]} ${elementCount[e]}`).join(" · "),
    paragraphs: [
      missing.length
        ? `ในดวงของคุณไม่ปรากฏธาตุ${missing.join("และธาตุ")}บนอักษรหลัก เรื่องที่ธาตุนี้ดูแลจึงอาจต้องฝึกมากกว่าเรื่องอื่น แต่ธาตุที่ขาดไม่ได้แปลว่าเป็นธาตุที่ต้องเติมเสมอไป`
        : "ดวงของคุณมีครบทั้งห้าธาตุ จึงมีเครื่องมือให้หยิบใช้หลายแบบเมื่อเจอสถานการณ์ต่างกัน",
      "ธาตุที่ช่วยให้ดวงสมดุลขึ้นเมื่อดูจากกำลังของดิถี ลองเติมในชีวิตประจำวันด้วยวิธีง่ายๆ เหล่านี้",
    ],
    items: favourable.map((e) => CHINESE_ELEMENT[e].boost),
  };
}

function readOverview(chart: NatalChart): OverviewReading {
  const { bazi } = chart;
  const master = DAY_MASTER[bazi.dayMaster];
  const strength = STRENGTH_TEXT[bazi.strength];
  const group = dominantGroup(chart);
  return {
    epithet: master.epithet,
    definition: master.definition,
    strengths: master.strengths,
    cautions: master.cautions,
    summary: master.essence,
    blocks: [
      {
        heading: `ตัวตนแบบดิถี${stemNature(bazi.dayMaster)}`,
        basis: `ก้านวัน ${STEMS[bazi.dayMaster].han} (${STEMS[bazi.dayMaster].thai}) เปรียบเหมือน${master.image}`,
        paragraphs: [master.essence],
      },
      { heading: "เส้นทางการเติบโต", paragraphs: [master.growth] },
      {
        heading: `กำลังของดวง: ${strength.name}`,
        basis: `เกิดเดือน${animal(bazi.month.branch)} (${BRANCHES[bazi.month.branch].han}) ธาตุ${BRANCHES[bazi.month.branch].elementThai}`,
        paragraphs: [strength.nature],
      },
      { heading: `พลังเด่น: ${GROUP_NAMES[group]}`, paragraphs: [DOMINANT_GROUP[group]] },
      {
        heading: `นักษัตรปีเกิด: ปี${animal(bazi.year.branch)}`,
        basis: `เสาปี ${pillarHan(bazi.year)} ธาตุ${STEMS[bazi.year.stem].elementThai}`,
        paragraphs: [YEAR_ANIMAL[bazi.year.branch]],
      },
      balanceBlock(chart),
    ],
    name: null,
  };
}

function readFinance(chart: NatalChart): ThemeReading {
  const { bazi } = chart;
  const element = CHINESE_ELEMENT[STEMS[bazi.dayMaster].element];
  const career = CAREER_GROUP[branchGroup(chart, bazi.month.branch)];
  const wealth = elementOfGroup(bazi.dayMaster, "wealth");
  const count = bazi.elementCount[wealth];
  return {
    summary: `${element.finance} ${career}`,
    blocks: [
      {
        heading: "ธาตุทรัพย์ของคุณ",
        basis: `ธาตุทรัพย์คือธาตุ${BAZI_ELEMENT_NAMES[wealth]} พบ ${count} ตัวในดวง`,
        paragraphs: [
          element.finance,
          count === 0
            ? "ธาตุทรัพย์ไม่ปรากฏบนอักษรหลัก ไม่ได้แปลว่าไม่มีเงิน แต่หมายถึงเงินมักตามมาทีหลังจากฝีมือ ความรู้ หรือตำแหน่ง มากกว่าการวิ่งหาเงินโดยตรง"
            : count >= 3
              ? "ธาตุทรัพย์มีมาก โอกาสเข้ามาหลายทาง สิ่งที่ต้องฝึกคือการเลือก เพราะรับทุกโอกาสแล้วเงินมักไหลออกเร็วพอกับที่เข้ามา"
              : "ธาตุทรัพย์ปรากฏในดวงพอเหมาะ คุณมีสัญชาตญาณเรื่องเงินที่ใช้ได้ ความสม่ำเสมอจะทำให้มันโต",
        ],
      },
      {
        heading: "งานและช่องทางรายได้",
        basis: branchBasis(chart, "กิ่งเดือน", bazi.month.branch),
        paragraphs: [career],
      },
      {
        heading: "วิธีดูแลเงินตามกำลังของดวง",
        basis: STRENGTH_TEXT[bazi.strength].name,
        paragraphs: [STRENGTH_TEXT[bazi.strength].money],
      },
    ],
  };
}

function readLove(chart: NatalChart): ThemeReading {
  const { bazi } = chart;
  const element = CHINESE_ELEMENT[STEMS[bazi.dayMaster].element];
  const spouse = SPOUSE_GROUP[branchGroup(chart, bazi.day.branch)];
  const own = bazi.year.branch;
  const trine = trineOf(own).map((b) => `ปี${animal(b)}`);
  const opposite = (own + 6) % 12;
  return {
    summary: `${element.love} ${spouse}`,
    blocks: [
      {
        heading: "รูปแบบความรัก",
        basis: `ดิถี${stemNature(bazi.dayMaster)}`,
        paragraphs: [element.love],
      },
      {
        heading: "เรือนคู่ครอง",
        basis: branchBasis(chart, "กิ่งวัน", bazi.day.branch),
        paragraphs: [spouse],
      },
      {
        heading: "นักษัตรที่เข้ากันง่าย",
        basis: `จากปี${animal(own)}ของคุณ`,
        paragraphs: [
          `นักษัตรที่มักเข้าใจกันง่ายคือ${trine.join("และ")} (สามประสาน 三合) และปี${animal(harmonyOf(own))} (คู่มิตร 六合)`,
          `ส่วนปี${animal(opposite)}เป็นคู่ปะทะ (六沖) หมายถึงจังหวะและวิธีคิดต่างกันมาก หลายคู่อยู่กันได้ดีเมื่อยอมรับความต่างนั้น นักษัตรปีเป็นเพียงหนึ่งในสี่เสา จึงไม่ควรใช้ตัดสินความรักทั้งเรื่อง`,
        ],
      },
    ],
  };
}

function readHealth(chart: NatalChart): ThemeReading {
  const { elementCount } = chart.bazi;
  const max = Math.max(...BAZI_ELEMENTS.map((e) => elementCount[e]));
  const min = Math.min(...BAZI_ELEMENTS.map((e) => elementCount[e]));
  const most = BAZI_ELEMENTS.filter((e) => elementCount[e] === max);
  const least = BAZI_ELEMENTS.filter((e) => elementCount[e] === min);
  const names = (list: typeof most) => list.map((e) => `ธาตุ${BAZI_ELEMENT_NAMES[e]}`).join("และ");
  const zones = (list: typeof most) => list.map((e) => CHINESE_ELEMENT[e].zone).join(" รวมถึง");
  return {
    summary: `ธาตุที่มีน้อยที่สุดในดวงคือ${names(least)} ตามตำราจีนจึงชวนให้ใส่ใจ${zones(least)}`,
    blocks: [
      {
        heading: "ธาตุที่มีน้อย ควรบำรุง",
        basis: `${names(least)} พบ ${min} ตัว`,
        paragraphs: [`ตำราจีนโยงธาตุนี้กับ${zones(least)} แนวทางดูแลที่ทำได้ทุกวันคือ`],
        items: least.map((e) => CHINESE_ELEMENT[e].care),
      },
      {
        heading: "ธาตุที่มีมาก ควรระบาย",
        basis: `${names(most)} พบ ${max} ตัว`,
        paragraphs: [`ธาตุที่มากเกินไปมักแสดงออกตอนเครียดหรือพักน้อย ส่วนที่เกี่ยวข้องคือ${zones(most)} สิ่งที่ช่วยได้คือ`],
        items: most.map((e) => CHINESE_ELEMENT[e].care),
      },
    ],
    note: WESTERN_HEALTH_NOTE,
  };
}

function readFamily(chart: NatalChart): ThemeReading {
  const { year, month, hour } = chart.bazi;
  const root = ROOT_GROUP[stemGroup(chart, year.stem)];
  const parent = PARENT_GROUP[stemGroup(chart, month.stem)];
  return {
    summary: `${root} ${parent}`,
    blocks: [
      { heading: "รากฐานและบรรพบุรุษ", basis: stemBasis(chart, "ก้านปี", year.stem), paragraphs: [root] },
      { heading: "พ่อแม่และพี่น้อง", basis: stemBasis(chart, "ก้านเดือน", month.stem), paragraphs: [parent] },
      hour
        ? {
            heading: "ลูกหลานและบั้นปลาย",
            basis: stemBasis(chart, "ก้านยาม", hour.stem),
            paragraphs: [CHILD_GROUP[stemGroup(chart, hour.stem)]],
          }
        : {
            heading: "ลูกหลานและบั้นปลาย",
            basis: "ยังไม่ทราบเวลาเกิด",
            paragraphs: ["เรื่องนี้อ่านจากเสายาม ซึ่งต้องใช้เวลาเกิด เมื่อทราบเวลาแล้วกลับมากรอกใหม่ได้"],
          },
    ],
  };
}

/** ความสัมพันธ์ของนักษัตรปีจรกับนักษัตรปีเกิดและเรือนคู่ */
function yearRelations(chart: NatalChart, branch: number): string[] {
  const own = chart.bazi.year.branch;
  const out: string[] = [];
  if (clashes(branch, own)) {
    out.push("ปีชงตรงกับปีเกิด มักมีการเปลี่ยนแปลงหรือเดินทาง วางแผนเผื่อไว้และเลี่ยงการตัดสินใจตอนรีบ");
  } else if (branch === own) {
    out.push("ปีนักษัตรเดียวกับปีเกิด เป็นปีครบรอบ เหมาะกับการทบทวนตัวเองมากกว่าการเสี่ยงใหญ่");
  } else if (branch === harmonyOf(own) || trineOf(own).includes(branch)) {
    out.push("นักษัตรปีนี้เป็นมิตรกับปีเกิด หาคนช่วยและความร่วมมือได้ง่ายขึ้น");
  }
  if (clashes(branch, chart.bazi.day.branch)) {
    out.push("ปะทะกับเรือนคู่ ให้เวลากับคนรักและเรื่องในบ้านมากกว่าปกติ");
  }
  return out;
}

/** จำนวนตัวอักษรของเสาที่เป็นธาตุเสริมดวง 0–2 */
const supportOf = (chart: NatalChart, p: Pillar) =>
  [p.stem, mainStemOf(p.branch)].filter((s) => chart.bazi.favourable.includes(STEMS[s].element)).length;

const SUPPORT_TEXT = ["ช่วงที่ต้องใช้แรงของตัวเอง", "มีแรงหนุนบางส่วน", "แรงหนุนเต็มทั้งก้านและกิ่ง"] as const;

function decadeRelations(chart: NatalChart, branch: number): string[] {
  const out: string[] = [];
  if (clashes(branch, chart.bazi.year.branch)) {
    out.push("กิ่งของวัยจรนี้ปะทะกับปีเกิด มักมีการย้ายที่ เปลี่ยนสภาพแวดล้อม หรือห่างจากรากเดิม");
  }
  if (clashes(branch, chart.bazi.month.branch)) {
    out.push("ปะทะกับเสาเดือน เรื่องงานหรือครอบครัวเดิมอาจต้องปรับรูปแบบใหม่");
  }
  if (clashes(branch, chart.bazi.day.branch)) {
    out.push("ปะทะกับเรือนคู่ ความสัมพันธ์ใกล้ตัวต้องการเวลาและการพูดคุยมากขึ้น");
  } else if (branch === harmonyOf(chart.bazi.day.branch)) {
    out.push("เป็นมิตรกับเรือนคู่ ความสัมพันธ์และความร่วมมือมักราบรื่นขึ้น");
  }
  return out;
}

function readLuck({ chart, today }: ReadingContext): ChineseTimelineReading["luck"] {
  if (!chart.luck) return null;
  const birth = chart.input.date;
  const age = ageOn(birth, today);
  const decades: ChineseDecade[] = chart.luck.pillars.map(({ pillar, startAge, endAge }) => ({
    pillar,
    startAge,
    endAge,
    starts: dateAtAge(birth, startAge),
    ends: dateAtAge(birth, endAge),
    title: DECADE_GROUP[stemGroup(chart, pillar.stem)].title,
    support: SUPPORT_TEXT[supportOf(chart, pillar)],
    firstHalf: DECADE_GROUP[stemGroup(chart, pillar.stem)].first,
    secondHalf: DECADE_GROUP[branchGroup(chart, pillar.branch)].second,
    relations: decadeRelations(chart, pillar.branch),
    status: age >= endAge ? "past" : age >= startAge ? "current" : "future",
  }));
  const current = decades.find((d) => d.status === "current");
  return {
    summary: [
      `วัยจรแรกเริ่มเมื่ออายุ ${formatAge(chart.luck.startAge)} และเปลี่ยนทุกสิบปี`,
      current
        ? `ตอนนี้คุณอยู่ในวัยจร ${pillarHan(current.pillar)} ${current.title}`
        : age < chart.luck.startAge
          ? "ตอนนี้ยังไม่ถึงวัยจรแรก ช่วงนี้อ่านจากเสาเดือน"
          : "",
      chart.input.time ? "" : "เมื่อไม่ทราบเวลาเกิด อายุเริ่มอาจคลาดได้ราวสองเดือน",
    ]
      .filter(Boolean)
      .join(" "),
    decades,
  };
}

function readTimeline(context: ReadingContext): ChineseTimelineReading {
  const { chart, today } = context;
  const { bazi } = chart;
  const age = Math.floor(Math.max(0, ageOn(chart.input.date, today)));
  const stages = PILLAR_STAGES.map((s) => {
    const pillar = bazi[s.key];
    // เสาวันใช้กิ่ง เพราะก้านวันคือตัวเจ้าชะตาเอง
    const text = !pillar
      ? "ช่วงนี้อ่านจากเสายาม ซึ่งต้องใช้เวลาเกิด"
      : STAGE_GROUP[s.key === "day" ? branchGroup(chart, pillar.branch) : stemGroup(chart, pillar.stem)];
    return {
      label: pillar ? `${s.label} (${pillarHan(pillar)})` : s.label,
      startAge: s.from,
      endAge: s.to,
      text,
      status: age >= s.to ? ("past" as const) : age >= s.from ? ("current" as const) : ("future" as const),
    };
  });

  const first = baziYearOf(today);
  const years: ChineseYear[] = Array.from({ length: YEARS_AHEAD }, (_, i) => {
    const pillar = annualPillar(first + i);
    const { title, text } = ANNUAL_GROUP[stemGroup(chart, pillar.stem)];
    const helps = bazi.favourable.includes(STEMS[pillar.stem].element);
    return {
      year: first + i,
      pillar,
      title,
      text: helps ? `${text} ธาตุ${STEMS[pillar.stem].elementThai}ของปีนี้เป็นธาตุที่ช่วยเสริมดวงคุณ` : text,
      relations: yearRelations(chart, pillar.branch),
      status: i === 0 ? "current" : "future",
    };
  });

  return {
    summary: `อ่านจากวัยจรสิบปี ปีจร และช่วงวัยของเสาทั้งสี่ ปีแบบจีนเริ่มที่สารทลี่ชุน (立春) ราว 4 กุมภาพันธ์ ตอนนี้คุณอายุ ${age} ปี`,
    age,
    luck: readLuck(context),
    stages,
    years,
  };
}

export function readChinese(context: ReadingContext): ChineseReading {
  const { chart } = context;
  return {
    overview: readOverview(chart),
    finance: readFinance(chart),
    love: readLove(chart),
    health: readHealth(chart),
    family: readFamily(chart),
    timeline: readTimeline(context),
  };
}
