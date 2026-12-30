import {
  BAZI_ELEMENTS,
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
  tenGod,
  trineOf,
  type GodGroup,
  type NatalChart,
  type Pillar,
} from "@/lib/astrology";
import { formatAge } from "@/lib/format";
import { kitOf, type Kit } from "./kit";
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

const stemGroup = (chart: NatalChart, stem: number) => groupOf(chart.bazi.dayMaster, STEMS[stem].element);
const branchGroup = (chart: NatalChart, branch: number) => stemGroup(chart, mainStemOf(branch));

/** เช่น "ก้านปี 壬 น้ำหยาง · 七殺 แรงกดดันและอำนาจ" */
function stemBasis(k: Kit, chart: NatalChart, label: string, stem: number): string {
  const god = tenGod(chart.bazi.dayMaster, stem);
  return `${label} ${STEMS[stem].han} ${k.n.stemNature(stem)} · ${god.han} ${k.n.god(chart.bazi.dayMaster, stem)}`;
}

function branchBasis(k: Kit, chart: NatalChart, label: string, branch: number): string {
  const god = tenGod(chart.bazi.dayMaster, mainStemOf(branch));
  return k.t(`${label} ${BRANCHES[branch].han} ${k.n.animal(branch)} ธาตุ${k.n.baziElement(BRANCHES[branch].element)} · ${god.han} ${k.n.god(chart.bazi.dayMaster, mainStemOf(branch))}`, `${label} ${BRANCHES[branch].han} ${k.n.animal(branch)}, ${k.n.baziElement(BRANCHES[branch].element)} · ${god.han} ${k.n.god(chart.bazi.dayMaster, mainStemOf(branch))}`);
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

function balanceBlock(k: Kit, chart: NatalChart): ReadingBlock {
  const { elementCount, favourable } = chart.bazi;
  const missing = BAZI_ELEMENTS.filter((e) => elementCount[e] === 0).map((e) => k.n.baziElement(e));
  return {
    heading: k.t("สมดุลห้าธาตุและธาตุที่ช่วยเสริม", "Five-element balance and helpful elements"),
    basis: BAZI_ELEMENTS.map((e) => `${k.n.baziElement(e)} ${elementCount[e]}`).join(" · "),
    paragraphs: [
      missing.length
        ? k.t(`ในดวงของคุณไม่ปรากฏธาตุ${missing.join("และธาตุ")}บนอักษรหลัก เรื่องที่ธาตุนี้ดูแลจึงอาจต้องฝึกมากกว่าเรื่องอื่น แต่ธาตุที่ขาดไม่ได้แปลว่าเป็นธาตุที่ต้องเติมเสมอไป`, `${missing.join(" and ")} ${missing.length > 1 ? "do" : "does"} not appear among the main characters of your chart, so the matters ${missing.length > 1 ? "they govern" : "it governs"} may need more practice than others. A missing element is not always one you need to add, though.`)
        : k.t("ดวงของคุณมีครบทั้งห้าธาตุ จึงมีเครื่องมือให้หยิบใช้หลายแบบเมื่อเจอสถานการณ์ต่างกัน", "Your chart has all five elements, so you have many tools to draw on in different situations."),
      k.t("ธาตุที่ช่วยให้ดวงสมดุลขึ้นเมื่อดูจากกำลังของดิถี ลองเติมในชีวิตประจำวันด้วยวิธีง่ายๆ เหล่านี้", "These elements help balance your chart, judging by the strength of your day master. Try adding them to daily life in these simple ways:"),
    ],
    items: favourable.map((e) => k.c.CHINESE_ELEMENT[e].boost),
  };
}

function readOverview(k: Kit, chart: NatalChart): OverviewReading {
  const { bazi } = chart;
  const master = k.c.DAY_MASTER[bazi.dayMaster];
  const strength = k.c.STRENGTH_TEXT[bazi.strength];
  const group = dominantGroup(chart);
  return {
    epithet: master.epithet,
    definition: master.definition,
    strengths: master.strengths,
    cautions: master.cautions,
    summary: master.essence,
    blocks: [
      {
        heading: k.t(`ตัวตนแบบดิถี${k.n.stemNature(bazi.dayMaster)}`, `You as a ${k.n.stemNature(bazi.dayMaster)} day master`),
        basis: k.t(`ก้านวัน ${STEMS[bazi.dayMaster].han} (${k.n.stem(bazi.dayMaster)}) เปรียบเหมือน${master.image}`, `Day stem ${STEMS[bazi.dayMaster].han} (${k.n.stem(bazi.dayMaster)}), like ${master.image}`),
        paragraphs: [master.essence],
      },
      { heading: k.t("เส้นทางการเติบโต", "Your path of growth"), paragraphs: [master.growth] },
      {
        heading: k.t(`กำลังของดวง: ${strength.name}`, `Chart strength: ${strength.name}`),
        basis: k.t(`เกิดเดือน${k.n.animal(bazi.month.branch)} (${BRANCHES[bazi.month.branch].han}) ธาตุ${k.n.baziElement(BRANCHES[bazi.month.branch].element)}`, `Born in the ${k.n.animal(bazi.month.branch)} month (${BRANCHES[bazi.month.branch].han}), ${k.n.baziElement(BRANCHES[bazi.month.branch].element)}`),
        paragraphs: [strength.nature],
      },
      { heading: k.t(`พลังเด่น: ${k.c.GROUP_NAMES[group]}`, `Main strength: ${k.c.GROUP_NAMES[group]}`), paragraphs: [k.c.DOMINANT_GROUP[group]] },
      {
        heading: k.t(`นักษัตรปีเกิด: ปี${k.n.animal(bazi.year.branch)}`, `Birth year animal: ${k.n.animal(bazi.year.branch)}`),
        basis: k.t(`เสาปี ${pillarHan(bazi.year)} ธาตุ${k.n.baziElement(STEMS[bazi.year.stem].element)}`, `Year pillar ${pillarHan(bazi.year)}, ${k.n.baziElement(STEMS[bazi.year.stem].element)}`),
        paragraphs: [k.c.YEAR_ANIMAL[bazi.year.branch]],
      },
      balanceBlock(k, chart),
    ],
    name: null,
  };
}

function readFinance(k: Kit, chart: NatalChart): ThemeReading {
  const { bazi } = chart;
  const element = k.c.CHINESE_ELEMENT[STEMS[bazi.dayMaster].element];
  const career = k.c.CAREER_GROUP[branchGroup(chart, bazi.month.branch)];
  const wealth = elementOfGroup(bazi.dayMaster, "wealth");
  const count = bazi.elementCount[wealth];
  return {
    summary: `${element.finance} ${career}`,
    blocks: [
      {
        heading: k.t("ธาตุทรัพย์ของคุณ", "Your wealth element"),
        basis: k.t(`ธาตุทรัพย์คือธาตุ${k.n.baziElement(wealth)} พบ ${count} ตัวในดวง`, `Your wealth element is ${k.n.baziElement(wealth)}, found ${count === 1 ? "once" : `${count} times`} in the chart`),
        paragraphs: [
          element.finance,
          count === 0
            ? k.t("ธาตุทรัพย์ไม่ปรากฏบนอักษรหลัก ไม่ได้แปลว่าไม่มีเงิน แต่หมายถึงเงินมักตามมาทีหลังจากฝีมือ ความรู้ หรือตำแหน่ง มากกว่าการวิ่งหาเงินโดยตรง", "Your wealth element does not appear among the main characters. This does not mean you have no money. It means money tends to follow from skill, knowledge or position more than from chasing it directly.")
            : count >= 3
              ? k.t("ธาตุทรัพย์มีมาก โอกาสเข้ามาหลายทาง สิ่งที่ต้องฝึกคือการเลือก เพราะรับทุกโอกาสแล้วเงินมักไหลออกเร็วพอกับที่เข้ามา", "Your wealth element is plentiful and opportunities come from many directions. What to practise is choosing, because if you accept every chance, money tends to flow out as fast as it comes in.")
              : k.t("ธาตุทรัพย์ปรากฏในดวงพอเหมาะ คุณมีสัญชาตญาณเรื่องเงินที่ใช้ได้ ความสม่ำเสมอจะทำให้มันโต", "Your wealth element appears in a fair amount. You have usable instincts about money, and consistency will make it grow."),
        ],
      },
      {
        heading: k.t("งานและช่องทางรายได้", "Work and ways to earn"),
        basis: branchBasis(k, chart, k.t("กิ่งเดือน", "Month branch"), bazi.month.branch),
        paragraphs: [career],
      },
      {
        heading: k.t("วิธีดูแลเงินตามกำลังของดวง", "Handling money according to your chart's strength"),
        basis: k.c.STRENGTH_TEXT[bazi.strength].name,
        paragraphs: [k.c.STRENGTH_TEXT[bazi.strength].money],
      },
    ],
  };
}

function readLove(k: Kit, chart: NatalChart): ThemeReading {
  const { bazi } = chart;
  const element = k.c.CHINESE_ELEMENT[STEMS[bazi.dayMaster].element];
  const spouse = k.c.SPOUSE_GROUP[branchGroup(chart, bazi.day.branch)];
  const own = bazi.year.branch;
  const trine = trineOf(own).map((b) => k.t(`ปี${k.n.animal(b)}`, `${k.n.animal(b)}`));
  const opposite = (own + 6) % 12;
  return {
    summary: `${element.love} ${spouse}`,
    blocks: [
      {
        heading: k.t("รูปแบบความรัก", "Your pattern in love"),
        basis: k.t(`ดิถี${k.n.stemNature(bazi.dayMaster)}`, `${k.n.stemNature(bazi.dayMaster)} day master`),
        paragraphs: [element.love],
      },
      {
        heading: k.t("เรือนคู่ครอง", "Your partner palace"),
        basis: branchBasis(k, chart, k.t("กิ่งวัน", "Day branch"), bazi.day.branch),
        paragraphs: [spouse],
      },
      {
        heading: k.t("นักษัตรที่เข้ากันง่าย", "Animals that get along easily with you"),
        basis: k.t(`จากปี${k.n.animal(own)}ของคุณ`, `Counted from your ${k.n.animal(own)} year`),
        paragraphs: [
          k.t(`นักษัตรที่มักเข้าใจกันง่ายคือ${trine.join("และ")} (สามประสาน 三合) และปี${k.n.animal(harmonyOf(own))} (คู่มิตร 六合)`, `The animals that usually understand you easily are ${trine.join(" and ")} (three harmonies 三合) and ${k.n.animal(harmonyOf(own))} (six harmonies 六合).`),
          k.t(`ส่วนปี${k.n.animal(opposite)}เป็นคู่ปะทะ (六沖) หมายถึงจังหวะและวิธีคิดต่างกันมาก หลายคู่อยู่กันได้ดีเมื่อยอมรับความต่างนั้น นักษัตรปีเป็นเพียงหนึ่งในสี่เสา จึงไม่ควรใช้ตัดสินความรักทั้งเรื่อง`, `${k.n.animal(opposite)} is your clash animal (六沖), meaning a very different pace and way of thinking. Many such couples do well once they accept the difference. The year animal is only one of four pillars, so do not judge a whole relationship by it.`),
        ],
      },
    ],
  };
}

function readHealth(k: Kit, chart: NatalChart): ThemeReading {
  const { elementCount } = chart.bazi;
  const max = Math.max(...BAZI_ELEMENTS.map((e) => elementCount[e]));
  const min = Math.min(...BAZI_ELEMENTS.map((e) => elementCount[e]));
  const most = BAZI_ELEMENTS.filter((e) => elementCount[e] === max);
  const least = BAZI_ELEMENTS.filter((e) => elementCount[e] === min);
  const names = (list: typeof most) => list.map((e) => k.t(`ธาตุ${k.n.baziElement(e)}`, `${k.n.baziElement(e)}`)).join(k.t("และ", " and "));
  const zones = (list: typeof most) => list.map((e) => k.c.CHINESE_ELEMENT[e].zone).join(k.t(" รวมถึง", " as well as "));
  return {
    summary: k.t(`ธาตุที่มีน้อยที่สุดในดวงคือ${names(least)} ตามตำราจีนจึงชวนให้ใส่ใจ${zones(least)}`, `The scarcest ${least.length > 1 ? "elements in your chart are" : "element in your chart is"} ${names(least)}. Chinese tradition therefore suggests looking after ${zones(least)}.`),
    blocks: [
      {
        heading: k.t("ธาตุที่มีน้อย ควรบำรุง", "Scarce elements to nourish"),
        basis: k.t(`${names(least)} พบ ${min} ตัว`, `${names(least)}, ${least.length > 1 ? "each " : ""}found ${min === 1 ? "once" : `${min} times`}`),
        paragraphs: [k.t(`ตำราจีนโยงธาตุนี้กับ${zones(least)} แนวทางดูแลที่ทำได้ทุกวันคือ`, `Chinese tradition links ${least.length > 1 ? "these elements" : "this element"} with ${zones(least)}. Ways to care for yourself every day:`)],
        items: least.map((e) => k.c.CHINESE_ELEMENT[e].care),
      },
      {
        heading: k.t("ธาตุที่มีมาก ควรระบาย", "Abundant elements to release"),
        basis: k.t(`${names(most)} พบ ${max} ตัว`, `${names(most)}, ${most.length > 1 ? "each " : ""}found ${max === 1 ? "once" : `${max} times`}`),
        paragraphs: [k.t(`ธาตุที่มากเกินไปมักแสดงออกตอนเครียดหรือพักน้อย ส่วนที่เกี่ยวข้องคือ${zones(most)} สิ่งที่ช่วยได้คือ`, `An element in excess tends to show when you are stressed or short of rest. The areas involved are ${zones(most)}. What helps:`)],
        items: most.map((e) => k.c.CHINESE_ELEMENT[e].care),
      },
    ],
    note: k.c.WESTERN_HEALTH_NOTE,
  };
}

function readFamily(k: Kit, chart: NatalChart): ThemeReading {
  const { year, month, hour } = chart.bazi;
  const root = k.c.ROOT_GROUP[stemGroup(chart, year.stem)];
  const parent = k.c.PARENT_GROUP[stemGroup(chart, month.stem)];
  return {
    summary: `${root} ${parent}`,
    blocks: [
      { heading: k.t("รากฐานและบรรพบุรุษ", "Roots and ancestors"), basis: stemBasis(k, chart, k.t("ก้านปี", "Year stem"), year.stem), paragraphs: [root] },
      { heading: k.t("พ่อแม่และพี่น้อง", "Parents and siblings"), basis: stemBasis(k, chart, k.t("ก้านเดือน", "Month stem"), month.stem), paragraphs: [parent] },
      hour
        ? {
            heading: k.t("ลูกหลานและบั้นปลาย", "Children and later life"),
            basis: stemBasis(k, chart, k.t("ก้านยาม", "Hour stem"), hour.stem),
            paragraphs: [k.c.CHILD_GROUP[stemGroup(chart, hour.stem)]],
          }
        : {
            heading: k.t("ลูกหลานและบั้นปลาย", "Children and later life"),
            basis: k.t("ยังไม่ทราบเวลาเกิด", "Birth time unknown"),
            paragraphs: [k.t("เรื่องนี้อ่านจากเสายาม ซึ่งต้องใช้เวลาเกิด เมื่อทราบเวลาแล้วกลับมากรอกใหม่ได้", "This is read from the hour pillar, which needs a birth time. Once you know it, come back and enter it.")],
          },
    ],
  };
}

/** ความสัมพันธ์ของนักษัตรปีจรกับนักษัตรปีเกิดและเรือนคู่ */
function yearRelations(k: Kit, chart: NatalChart, branch: number): string[] {
  const own = chart.bazi.year.branch;
  const out: string[] = [];
  if (clashes(branch, own)) {
    out.push(k.t("ปีชงตรงกับปีเกิด มักมีการเปลี่ยนแปลงหรือเดินทาง วางแผนเผื่อไว้และเลี่ยงการตัดสินใจตอนรีบ", "This year's animal clashes with your birth year. Change or travel is common, so plan for it and avoid deciding in a hurry."));
  } else if (branch === own) {
    out.push(k.t("ปีนักษัตรเดียวกับปีเกิด เป็นปีครบรอบ เหมาะกับการทบทวนตัวเองมากกว่าการเสี่ยงใหญ่", "This year has the same animal as your birth year. It completes a cycle and suits self-review more than big risks."));
  } else if (branch === harmonyOf(own) || trineOf(own).includes(branch)) {
    out.push(k.t("นักษัตรปีนี้เป็นมิตรกับปีเกิด หาคนช่วยและความร่วมมือได้ง่ายขึ้น", "This year's animal is friendly with your birth year, so help and cooperation are easier to find."));
  }
  if (clashes(branch, chart.bazi.day.branch)) {
    out.push(k.t("ปะทะกับเรือนคู่ ให้เวลากับคนรักและเรื่องในบ้านมากกว่าปกติ", "It clashes with your partner palace. Give more time than usual to your partner and matters at home."));
  }
  return out;
}

/** จำนวนตัวอักษรของเสาที่เป็นธาตุเสริมดวง 0–2 */
const supportOf = (chart: NatalChart, p: Pillar) =>
  [p.stem, mainStemOf(p.branch)].filter((s) => chart.bazi.favourable.includes(STEMS[s].element)).length;

const supportText = (k: Kit, support: number) =>
  [k.t("ช่วงที่ต้องใช้แรงของตัวเอง", "A stretch that relies on your own effort"), k.t("มีแรงหนุนบางส่วน", "Some support"), k.t("แรงหนุนเต็มทั้งก้านและกิ่ง", "Full support from both stem and branch")][support];

function decadeRelations(k: Kit, chart: NatalChart, branch: number): string[] {
  const out: string[] = [];
  if (clashes(branch, chart.bazi.year.branch)) {
    out.push(k.t("กิ่งของวัยจรนี้ปะทะกับปีเกิด มักมีการย้ายที่ เปลี่ยนสภาพแวดล้อม หรือห่างจากรากเดิม", "The branch of this pillar clashes with your birth year. Moving, a change of surroundings or distance from your roots is common."));
  }
  if (clashes(branch, chart.bazi.month.branch)) {
    out.push(k.t("ปะทะกับเสาเดือน เรื่องงานหรือครอบครัวเดิมอาจต้องปรับรูปแบบใหม่", "It clashes with your month pillar. Work or your original family may need a new arrangement."));
  }
  if (clashes(branch, chart.bazi.day.branch)) {
    out.push(k.t("ปะทะกับเรือนคู่ ความสัมพันธ์ใกล้ตัวต้องการเวลาและการพูดคุยมากขึ้น", "It clashes with your partner palace. Close relationships need more time and conversation."));
  } else if (branch === harmonyOf(chart.bazi.day.branch)) {
    out.push(k.t("เป็นมิตรกับเรือนคู่ ความสัมพันธ์และความร่วมมือมักราบรื่นขึ้น", "It is friendly with your partner palace. Relationships and cooperation tend to go more smoothly."));
  }
  return out;
}

function readLuck(k: Kit, { chart, today }: ReadingContext): ChineseTimelineReading["luck"] {
  if (!chart.luck) return null;
  const birth = chart.input.date;
  const age = ageOn(birth, today);
  const decades: ChineseDecade[] = chart.luck.pillars.map(({ pillar, startAge, endAge }) => ({
    pillar,
    startAge,
    endAge,
    starts: dateAtAge(birth, startAge),
    ends: dateAtAge(birth, endAge),
    title: k.c.DECADE_GROUP[stemGroup(chart, pillar.stem)].title,
    support: supportText(k, supportOf(chart, pillar)),
    firstHalf: k.c.DECADE_GROUP[stemGroup(chart, pillar.stem)].first,
    secondHalf: k.c.DECADE_GROUP[branchGroup(chart, pillar.branch)].second,
    relations: decadeRelations(k, chart, pillar.branch),
    status: age >= endAge ? "past" : age >= startAge ? "current" : "future",
  }));
  const current = decades.find((d) => d.status === "current");
  return {
    summary: [
      k.t(`วัยจรแรกเริ่มเมื่ออายุ ${formatAge(chart.luck.startAge, k.lang)} และเปลี่ยนทุกสิบปี`, `Your first luck pillar begins at ${formatAge(chart.luck.startAge, k.lang)} and changes every ten years.`),
      current
        ? k.t(`ตอนนี้คุณอยู่ในวัยจร ${pillarHan(current.pillar)} ${current.title}`, `You are now in the ${pillarHan(current.pillar)} luck pillar: ${current.title.replace(/^A/, "a")}.`)
        : age < chart.luck.startAge
          ? k.t("ตอนนี้ยังไม่ถึงวัยจรแรก ช่วงนี้อ่านจากเสาเดือน", "You have not reached your first luck pillar yet. This time is read from the month pillar.")
          : "",
      chart.input.time ? "" : k.t("เมื่อไม่ทราบเวลาเกิด อายุเริ่มอาจคลาดได้ราวสองเดือน", "With an unknown birth time, the starting age may be off by about two months."),
    ]
      .filter(Boolean)
      .join(" "),
    decades,
  };
}

function readTimeline(k: Kit, context: ReadingContext): ChineseTimelineReading {
  const { chart, today } = context;
  const { bazi } = chart;
  const age = Math.floor(Math.max(0, ageOn(chart.input.date, today)));
  const stages = k.c.PILLAR_STAGES.map((s) => {
    const pillar = bazi[s.key];
    // เสาวันใช้กิ่ง เพราะก้านวันคือตัวเจ้าชะตาเอง
    const text = !pillar
      ? k.t("ช่วงนี้อ่านจากเสายาม ซึ่งต้องใช้เวลาเกิด", "This stage is read from the hour pillar, which needs a birth time.")
      : k.c.STAGE_GROUP[s.key === "day" ? branchGroup(chart, pillar.branch) : stemGroup(chart, pillar.stem)];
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
    const { title, text } = k.c.ANNUAL_GROUP[stemGroup(chart, pillar.stem)];
    const helps = bazi.favourable.includes(STEMS[pillar.stem].element);
    return {
      year: first + i,
      pillar,
      title,
      text: helps ? k.t(`${text} ธาตุ${k.n.baziElement(STEMS[pillar.stem].element)}ของปีนี้เป็นธาตุที่ช่วยเสริมดวงคุณ`, `${text} This year's ${k.n.baziElement(STEMS[pillar.stem].element)} is an element that helps your chart.`) : text,
      relations: yearRelations(k, chart, pillar.branch),
      status: i === 0 ? "current" : "future",
    };
  });

  return {
    summary: k.t(`อ่านจากวัยจรสิบปี ปีจร และช่วงวัยของเสาทั้งสี่ ปีแบบจีนเริ่มที่สารทลี่ชุน (立春) ราว 4 กุมภาพันธ์ ตอนนี้คุณอายุ ${age} ปี`, `Read from ten-year luck pillars, annual pillars and the life stages of the four pillars. The Chinese solar year begins at Lichun (立春), around 4 February. You are ${age} now.`),
    age,
    luck: readLuck(k, context),
    stages,
    years,
  };
}

export function readChinese(context: ReadingContext): ChineseReading {
  const { chart } = context;
  const k = kitOf(context.lang);
  return {
    overview: readOverview(k, chart),
    finance: readFinance(k, chart),
    love: readLove(k, chart),
    health: readHealth(k, chart),
    family: readFamily(k, chart),
    timeline: readTimeline(k, context),
  };
}
