import {
  DIGNITY_NAMES,
  ELEMENTS,
  HOUSES,
  LUNAR_MANSIONS,
  MANSION_GROUPS,
  PLANETS,
  SIGNS,
  lordOfHouse,
  lunarMansion,
  mod,
  planetIn,
  planetsInHouse,
  siderealLongitude,
  type ElementId,
  type NatalChart,
  type PlanetId,
  type PlanetPosition,
} from "@/lib/astrology";
import {
  HOME_LORD_DIGNITY,
  HOME_LORD_IN_HOUSE,
  HOME_SIGN,
  PLANET_IN_HOME,
} from "./corpus/family";
import {
  INCOME_CHANNELS,
  PLANET_IN_WEALTH,
  WEALTH_LORD_DIGNITY,
  WEALTH_LORD_IN_HOUSE,
  WEALTH_SIGN,
} from "./corpus/finance";
import { DAY_STRESS, HEALTH_ELEMENT, HEALTH_SIGN, PLANET_IN_HEALTH } from "./corpus/health";
import {
  PARTNER_LORD_DIGNITY,
  PARTNER_LORD_IN_HOUSE,
  PARTNER_SIGN,
  PLANET_IN_PARTNER,
  VENUS_ELEMENT,
} from "./corpus/love";
import { NAME_BHUMI, NAME_INITIAL } from "./corpus/name";
import {
  BIRTH_DAY_TEXT,
  ELEMENT_TEXT,
  PLANET_IN_SELF,
  SELF_LORD_DIGNITY,
  SELF_LORD_IN_HOUSE,
} from "./corpus/overview";
import { LAGNA_TEXT, MOON_TEXT } from "./corpus/signs";
import { MANSION_GROUP_TEXT, MANSION_TEXT } from "./corpus/transits";
import { buildTimeline } from "./timeline";
import { readChinese } from "./chinese";
import { readTransits } from "./transits";
import { readWestern } from "./western";
import type {
  NameReading,
  OverviewReading,
  Reading,
  ReadingBlock,
  ReadingContext,
  ReadingProvider,
  ThemeReading,
} from "./types";

/** ไม่ทราบเวลาเกิดจึงไม่มีลัคนา เรียกจุดอ้างอิงของดวงว่าราศีเกิดแทน */
const selfName = (chart: NatalChart) => (chart.lagna.source === "ascendant" ? "ลัคนา" : "ราศีเกิด");

const HOUSE = { self: 0, wealth: 1, home: 3, illness: 5, partner: 6, change: 7, gain: 10 } as const;

const compact = (texts: string[]) => texts.filter((t) => t !== "");

/** เช่น "เจ้าเรือนจันทร์ สถิตภพลาภะ ราศีเมษ (อุจจ์)" */
function describeLord(lord: PlanetPosition): string {
  const dignity = lord.dignity === "none" ? "" : ` (${DIGNITY_NAMES[lord.dignity]})`;
  return `เจ้าเรือน${PLANETS[lord.planet].name} สถิตภพ${HOUSES[lord.house].name} ราศี${SIGNS[lord.sign].name}${dignity}`;
}

const houseBasis = (chart: NatalChart, house: number) =>
  `ภพ${HOUSES[house].name}อยู่ราศี${SIGNS[chart.houses[house].sign].name}`;

/** ย่อหน้าดาวที่สถิตในภพ ถ้าไม่มีดาวให้บอกว่าอ่านจากเจ้าเรือน */
function occupants(
  chart: NatalChart,
  houses: number[],
  texts: Record<PlanetId, string>,
  heading: string,
): ReadingBlock {
  const found = houses.flatMap((h) => planetsInHouse(chart, h));
  const names = houses.map((h) => HOUSES[h].name).join("และ");
  if (found.length === 0) {
    return {
      heading,
      basis: `ไม่มีดาวสถิตในภพ${names}`,
      paragraphs: [
        "ภพที่ไม่มีดาวสถิตเป็นเรื่องปกติ หมายถึงเรื่องนี้ดำเนินไปตามเจ้าเรือนเป็นหลัก ไม่มีแรงหนุนหรือแรงกดจากดาวดวงอื่นมาแทรก คุณจึงกำหนดทิศทางได้เองมาก",
      ],
    };
  }
  return {
    heading,
    basis: houses
      .map((h) => {
        const inside = planetsInHouse(chart, h);
        return inside.length
          ? `ภพ${HOUSES[h].name}: ${inside.map((p) => PLANETS[p.planet].name).join(" ")}`
          : "";
      })
      .filter(Boolean)
      .join(" · "),
    paragraphs: [],
    items: found.map((p) => texts[p.planet]),
  };
}

function readElement(chart: NatalChart): ReadingBlock {
  const counts = chart.elementBalance;
  const ids = Object.keys(counts) as ElementId[];
  const top = ids.reduce((a, b) => (counts[b] > counts[a] ? b : a));
  const missing = ids.filter((e) => counts[e] === 0).map((e) => ELEMENTS[e].name);
  const mix =
    top === chart.element
      ? `ดาวส่วนใหญ่ในดวงก็อยู่ในธาตุ${ELEMENTS[top].name}เช่นกัน ลักษณะของธาตุนี้จึงแสดงออกชัดเป็นพิเศษ`
      : `ดาวส่วนใหญ่ในดวงอยู่ในธาตุ${ELEMENTS[top].name} คุณจึงมีลักษณะของธาตุ${ELEMENTS[top].name}เข้ามาผสมอยู่มาก`;
  const lack = missing.length
    ? ` ส่วนธาตุ${missing.join("และธาตุ")}ไม่มีดาวสถิต คนรอบตัวที่มีธาตุนี้เด่นมักช่วยเติมมุมที่คุณขาดได้ดี`
    : " ในดวงมีดาวครบทั้งสี่ธาตุ จึงปรับตัวกับคนและงานได้หลายแบบ";
  return {
    heading: `ธาตุเจ้าเรือน: ธาตุ${ELEMENTS[chart.element].name}`,
    basis: `${chart.lagna.source === "ascendant" ? "ลัคนาราศี" : "ราศีเกิด"}${SIGNS[chart.lagna.sign].name}เป็นธาตุ${ELEMENTS[chart.element].name}`,
    paragraphs: [
      ELEMENT_TEXT[chart.element].nature,
      mix + lack,
      ELEMENT_TEXT[chart.element].balance,
    ],
  };
}

/** นักษัตรฤกษ์กำเนิดจากตำแหน่งจันทร์ */
function readMansion(chart: NatalChart): ReadingBlock {
  const mansion = lunarMansion(planetIn(chart, 2).longitude);
  const name = (index: number) => LUNAR_MANSIONS[index];
  const paragraphs = [`${MANSION_TEXT[mansion.index]} ${MANSION_GROUP_TEXT[mansion.group]}`];
  let pada = ` บาทที่ ${mansion.pada}`;
  if (!chart.input.time) {
    // จันทร์เดินราว 13° ต่อวัน จึงดูฤกษ์ตอนต้นวันและปลายวันด้วย
    pada = "";
    const at = (hours: number) => lunarMansion(siderealLongitude(2, chart.instant.utcMs + hours * 3_600_000)).index;
    const others = [...new Set([at(-12), at(12)])].filter((i) => i !== mansion.index).map(name);
    if (others.length) {
      paragraphs.push(`เพราะยังไม่ทราบเวลาเกิด ฤกษ์ของคุณอาจเป็นฤกษ์${others.join("หรือฤกษ์")}ได้ ที่แสดงไว้คือฤกษ์ตอนเที่ยงวัน`);
    }
  }
  return {
    heading: `นักษัตรฤกษ์กำเนิด: ${name(mansion.index)}`,
    basis: `ฤกษ์ที่ ${mansion.index + 1} จาก 27${pada} · หมวด${MANSION_GROUPS[mansion.group]}`,
    paragraphs,
  };
}

export function readName(chart: NatalChart): NameReading | null {
  const { name } = chart;
  if (name.total === 0) return null;

  const badCount = name.counts.kalakini;
  const vowelsAreKalakini = chart.day.planet === 2;
  let kalakini: NameReading["kalakini"];
  if (badCount === 0) {
    kalakini = {
      level: "none",
      text: "ชื่อและนามสกุลของคุณไม่มีอักษรกาลกิณีเลย ถือว่าเป็นมงคลตามหลักทักษา ใช้ได้อย่างสบายใจ",
    };
  } else if (vowelsAreKalakini) {
    kalakini = {
      level: "vowel",
      text: "ผู้เกิดวันจันทร์มีสระเป็นกาลกิณี ซึ่งชื่อเกือบทุกชื่อย่อมมีสระอยู่ ตำราจึงมักให้น้ำหนักกับพยัญชนะและความหมายของชื่อมากกว่า ไม่ต้องกังวลกับข้อนี้จนเกินไป",
    };
  } else {
    const heavy = badCount / name.total > 0.2;
    const letters = name.kalakiniLetters.join(" ");
    kalakini = {
      level: heavy ? "heavy" : "light",
      text: heavy
        ? `มีอักษรกาลกิณี ${badCount} ตัว (${letters}) ซึ่งค่อนข้างเด่นในชื่อ ตามคติแล้วหมายถึงบางเรื่องอาจต้องใช้แรงมากกว่าปกติ หากอยากเสริมความสบายใจ อาจใช้ชื่อเล่น ลายเซ็น หรือชื่อในงานที่มีอักษรภูมิเดช ศรี หรือมนตรีควบคู่ไป ไม่จำเป็นต้องเปลี่ยนชื่อ`
        : `มีอักษรกาลกิณีเพียงเล็กน้อย ${badCount} ตัว (${letters}) เมื่อเทียบกับอักษรมงคลทั้งหมดแล้วมีน้ำหนักน้อย ถือเป็นเครื่องเตือนให้รอบคอบมากกว่าเป็นอุปสรรค`,
    };
  }

  return {
    dominant: name.dominant.slice(0, 2).map((bhumi) => ({ bhumi, text: NAME_BHUMI[bhumi] })),
    initial: name.initial && !(vowelsAreKalakini && name.initial.bhumi === "kalakini")
      ? `“${name.initial.text}” ${NAME_INITIAL[name.initial.bhumi]}`
      : null,
    kalakini,
    scriptNote:
      name.script === "thai" || name.script === "none"
        ? null
        : "ชื่อภาษาอังกฤษเทียบตามเสียงกับหมวดพยัญชนะไทย ผลจึงเป็นค่าประมาณ หากมีชื่อภาษาไทยจะอ่านได้แม่นกว่า",
  };
}

function readOverview(chart: NatalChart): OverviewReading {
  const { lagna } = chart;
  const text = LAGNA_TEXT[lagna.sign];
  const sign = SIGNS[lagna.sign].name;
  const lord = lordOfHouse(chart, HOUSE.self);
  const moon = planetIn(chart, 2);
  // ราศีอาทิตย์แทนลัคนา: อาทิตย์อยู่ภพตนุเสมอ จึงไม่ต้องกล่าวซ้ำ
  const inSelf = planetsInHouse(chart, HOUSE.self).filter(
    (p) => !(lagna.source === "sun" && p.planet === 1),
  );
  const isAscendant = lagna.source === "ascendant";

  return {
    epithet: text.epithet,
    definition: text.definition,
    strengths: text.strengths,
    cautions: text.cautions,
    summary: `${text.essence}`,
    blocks: [
      {
        heading: isAscendant ? `ตัวตนแบบลัคนาราศี${sign}` : `ตัวตนแบบราศีเกิด${sign}`,
        basis: isAscendant
          ? `ลัคนาสถิตราศี${sign} ${Math.floor(lagna.degree)}°`
          : `อาทิตย์สถิตราศี${sign} ${Math.floor(lagna.degree)}°`,
        paragraphs: [text.essence],
      },
      {
        heading: "เส้นทางการเติบโต",
        paragraphs: [text.growth],
      },
      {
        heading: "พลังชีวิตมุ่งไปทางไหน",
        basis: describeLord(lord),
        paragraphs: [SELF_LORD_IN_HOUSE[lord.house], SELF_LORD_DIGNITY[lord.dignity]],
        items: inSelf.length
          ? inSelf.map((p) => `${PLANETS[p.planet].name}ร่วม${selfName(chart)}: ${PLANET_IN_SELF[p.planet]}`)
          : undefined,
      },
      {
        heading: "โลกภายใน",
        basis: `จันทร์สถิตราศี${SIGNS[moon.sign].name}`,
        paragraphs: [MOON_TEXT[moon.sign]],
      },
      readMansion(chart),
      {
        heading: "นิสัยตามวันเกิด",
        basis: `เกิด${chart.day.label}ตามการนับวันแบบไทย`,
        paragraphs: [BIRTH_DAY_TEXT[chart.day.planet]],
      },
      readElement(chart),
    ],
    name: readName(chart),
  };
}

function readFinance(chart: NatalChart): ThemeReading {
  const text = WEALTH_SIGN[chart.houses[HOUSE.wealth].sign];
  const lord = lordOfHouse(chart, HOUSE.wealth);
  const gainSign = chart.houses[HOUSE.gain].sign;
  return {
    summary: `${text.foundation} ${WEALTH_LORD_IN_HOUSE[lord.house]}`,
    blocks: [
      {
        heading: "พื้นฐานการเงิน",
        basis: houseBasis(chart, HOUSE.wealth),
        paragraphs: compact([text.foundation, WEALTH_LORD_DIGNITY[lord.dignity]]),
      },
      { heading: "สไตล์การใช้จ่าย", paragraphs: [text.spending] },
      {
        heading: "ช่องทางสร้างรายได้",
        basis: `${describeLord(lord)} · ลาภะราศี${SIGNS[gainSign].name}`,
        paragraphs: [
          WEALTH_LORD_IN_HOUSE[lord.house],
          "สายงานหรือกิจการที่ภพลาภะในดวงของคุณส่งเสริมเป็นพิเศษ ได้แก่",
        ],
        items: INCOME_CHANNELS[gainSign],
      },
      occupants(chart, [HOUSE.wealth, HOUSE.gain], PLANET_IN_WEALTH, "ดาวที่มีผลต่อเงิน"),
      { heading: "จุดรั่วไหล", paragraphs: [text.leak] },
      { heading: "แนวทางเก็บออม", paragraphs: [], items: text.saving },
    ],
  };
}

function readLove(chart: NatalChart): ThemeReading {
  const text = PARTNER_SIGN[chart.houses[HOUSE.partner].sign];
  const lord = lordOfHouse(chart, HOUSE.partner);
  const venus = planetIn(chart, 6);
  const compatible = [4, 8, 2, 10].map((step) => SIGNS[mod(chart.lagna.sign + step, 12)].name);
  return {
    summary: `${text.pattern} คู่ที่ส่งเสริมกันคือ${text.partner}`,
    blocks: [
      {
        heading: "รูปแบบความรัก",
        basis: houseBasis(chart, HOUSE.partner),
        paragraphs: [text.pattern],
      },
      {
        heading: "ภาษารักของคุณ",
        basis: `ศุกร์สถิตราศี${SIGNS[venus.sign].name} ธาตุ${ELEMENTS[SIGNS[venus.sign].element].name}`,
        paragraphs: [VENUS_ELEMENT[SIGNS[venus.sign].element]],
      },
      {
        heading: "คู่ที่ส่งเสริมกัน",
        basis: describeLord(lord),
        paragraphs: compact([
          `ดวงของคุณเข้ากันได้ดีกับ${text.partner}`,
          PARTNER_LORD_IN_HOUSE[lord.house],
          PARTNER_LORD_DIGNITY[lord.dignity],
          `${selfName(chart)}ที่มักเข้าใจกันง่ายคือราศี${compatible[0]}และ${compatible[1]} (ตรีโกณ) รองลงมาคือราศี${compatible[2]}และ${compatible[3]} (โยค) ทั้งนี้ความเข้าใจและการดูแลกันมีน้ำหนักกว่าราศีเสมอ`,
        ]),
      },
      occupants(chart, [HOUSE.partner], PLANET_IN_PARTNER, "ดาวในเรือนคู่ครอง"),
      { heading: "ข้อควรระวังในการคบหา", paragraphs: [text.caution] },
    ],
  };
}

function readHealth(chart: NatalChart): ThemeReading {
  const element = HEALTH_ELEMENT[chart.element];
  const sign = HEALTH_SIGN[chart.houses[HOUSE.illness].sign];
  return {
    summary: `${element.weak} บริเวณที่ควรใส่ใจคือ${sign.zone}`,
    blocks: [
      {
        heading: `จุดอ่อนตามธาตุ${ELEMENTS[chart.element].name}`,
        basis: `ธาตุเจ้าเรือน${ELEMENTS[chart.element].name} · ${houseBasis(chart, HOUSE.illness)}`,
        paragraphs: [element.weak, `บริเวณของร่างกายที่ดวงชวนให้ใส่ใจเพิ่มคือ${sign.zone}`],
      },
      { heading: "สัญญาณที่ควรสังเกต", paragraphs: [], items: element.signals },
      {
        heading: "ความเครียดของคุณมาในรูปแบบไหน",
        basis: `เกิด${chart.day.label}`,
        paragraphs: [DAY_STRESS[chart.day.planet], sign.stress],
      },
      occupants(chart, [HOUSE.illness, HOUSE.change], PLANET_IN_HEALTH, "ดาวที่เตือนเรื่องสุขภาพ"),
      { heading: "แนวทางดูแลตัวเอง", paragraphs: [], items: element.care },
    ],
    note: "เนื้อหาส่วนนี้เป็นมุมมองทางโหราศาสตร์ ไม่ใช่คำวินิจฉัยทางการแพทย์ หากมีอาการผิดปกติหรือไม่สบายใจเรื่องสุขภาพกายและใจ ควรปรึกษาแพทย์หรือผู้เชี่ยวชาญ",
  };
}

function readFamily(chart: NatalChart): ThemeReading {
  const text = HOME_SIGN[chart.houses[HOUSE.home].sign];
  const lord = lordOfHouse(chart, HOUSE.home);
  return {
    summary: `${text.bond} ${HOME_LORD_IN_HOUSE[lord.house]}`,
    blocks: [
      {
        heading: "ความสัมพันธ์กับคนในบ้าน",
        basis: houseBasis(chart, HOUSE.home),
        paragraphs: [text.bond],
      },
      {
        heading: "รากฐานความมั่นคง",
        basis: describeLord(lord),
        paragraphs: compact([HOME_LORD_IN_HOUSE[lord.house], HOME_LORD_DIGNITY[lord.dignity]]),
      },
      occupants(chart, [HOUSE.home], PLANET_IN_HOME, "ดาวในเรือนครอบครัว"),
      { heading: "บ้านและที่อยู่อาศัย", paragraphs: [text.home] },
      { heading: "สิ่งที่ทำได้ทันที", paragraphs: [], items: text.practice },
    ],
  };
}

export function buildRuleBasedReading(context: ReadingContext): Reading {
  const { chart } = context;
  return {
    overview: readOverview(chart),
    finance: readFinance(chart),
    love: readLove(chart),
    health: readHealth(chart),
    family: readFamily(chart),
    timeline: buildTimeline(context),
    transits: readTransits(context),
    western: readWestern(context),
    chinese: readChinese(context),
  };
}

export const ruleBasedProvider: ReadingProvider = {
  id: "rule-based",
  generate: async (context) => buildRuleBasedReading(context),
};
