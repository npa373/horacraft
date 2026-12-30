import {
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
import { buildTimeline } from "./timeline";
import { readChinese } from "./chinese";
import { readTransits } from "./transits";
import { readWestern } from "./western";
import { kitOf, type Kit } from "./kit";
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
const selfName = (k: Kit, chart: NatalChart) => (chart.lagna.source === "ascendant" ? k.t("ลัคนา", "Ascendant") : k.t("ราศีเกิด", "birth sign"));

const HOUSE = { self: 0, wealth: 1, home: 3, illness: 5, partner: 6, change: 7, gain: 10 } as const;

const compact = (texts: string[]) => texts.filter((t) => t !== "");

/** เช่น "เจ้าเรือนจันทร์ สถิตภพลาภะ ราศีเมษ (อุจจ์)" */
function describeLord(k: Kit, lord: PlanetPosition): string {
  const dignity = lord.dignity === "none" ? "" : ` (${k.n.dignity(lord.dignity)})`;
  return k.t(`เจ้าเรือน${k.n.planet(lord.planet)} สถิตภพ${k.n.house(lord.house)} ราศี${k.n.sign(lord.sign)}${dignity}`, `Ruler ${k.n.planet(lord.planet)} in the House of ${k.n.house(lord.house)}, ${k.n.sign(lord.sign)}${dignity}`);
}

const houseBasis = (k: Kit, chart: NatalChart, house: number) =>
  k.t(`ภพ${k.n.house(house)}อยู่ราศี${k.n.sign(chart.houses[house].sign)}`, `House of ${k.n.house(house)} in ${k.n.sign(chart.houses[house].sign)}`);

/** ย่อหน้าดาวที่สถิตในภพ ถ้าไม่มีดาวให้บอกว่าอ่านจากเจ้าเรือน */
function occupants(
  k: Kit, chart: NatalChart,
  houses: number[],
  texts: Record<PlanetId, string>,
  heading: string,
): ReadingBlock {
  const found = houses.flatMap((h) => planetsInHouse(chart, h));
  const names = houses.map((h) => k.n.house(h)).join(k.t("และ", " and "));
  if (found.length === 0) {
    return {
      heading,
      basis: k.t(`ไม่มีดาวสถิตในภพ${names}`, `No planets in the House of ${names}`),
      paragraphs: [
        k.t("ภพที่ไม่มีดาวสถิตเป็นเรื่องปกติ หมายถึงเรื่องนี้ดำเนินไปตามเจ้าเรือนเป็นหลัก ไม่มีแรงหนุนหรือแรงกดจากดาวดวงอื่นมาแทรก คุณจึงกำหนดทิศทางได้เองมาก", "A house without planets is normal. It means this area follows its ruler, with no extra push or pressure from other planets, so you have a lot of room to set the direction yourself."),
      ],
    };
  }
  return {
    heading,
    basis: houses
      .map((h) => {
        const inside = planetsInHouse(chart, h);
        return inside.length
          ? k.t(`ภพ${k.n.house(h)}: ${inside.map((p) => k.n.planet(p.planet)).join(" ")}`, `${k.n.house(h)}: ${inside.map((p) => k.n.planet(p.planet)).join(", ")}`)
          : "";
      })
      .filter(Boolean)
      .join(" · "),
    paragraphs: [],
    items: found.map((p) => texts[p.planet]),
  };
}

function readElement(k: Kit, chart: NatalChart): ReadingBlock {
  const counts = chart.elementBalance;
  const ids = Object.keys(counts) as ElementId[];
  const top = ids.reduce((a, b) => (counts[b] > counts[a] ? b : a));
  const missing = ids.filter((e) => counts[e] === 0).map((e) => k.n.element(e));
  const mix =
    top === chart.element
      ? k.t(`ดาวส่วนใหญ่ในดวงก็อยู่ในธาตุ${k.n.element(top)}เช่นกัน ลักษณะของธาตุนี้จึงแสดงออกชัดเป็นพิเศษ`, `Most of the planets in your chart are also in ${k.n.element(top)}, so the traits of this element show especially clearly.`)
      : k.t(`ดาวส่วนใหญ่ในดวงอยู่ในธาตุ${k.n.element(top)} คุณจึงมีลักษณะของธาตุ${k.n.element(top)}เข้ามาผสมอยู่มาก`, `Most of the planets in your chart are in ${k.n.element(top)}, so you also carry many ${k.n.element(top)} traits.`);
  const lack = missing.length
    ? k.t(` ส่วนธาตุ${missing.join("และธาตุ")}ไม่มีดาวสถิต คนรอบตัวที่มีธาตุนี้เด่นมักช่วยเติมมุมที่คุณขาดได้ดี`, ` No planet sits in ${missing.join(" or ")}. People who are strong in ${missing.length > 1 ? "these elements" : "this element"} often fill in what you lack.`)
    : k.t(" ในดวงมีดาวครบทั้งสี่ธาตุ จึงปรับตัวกับคนและงานได้หลายแบบ", " Your chart has planets in all four elements, so you can adapt to many kinds of people and work.");
  return {
    heading: k.t(`ธาตุเจ้าเรือน: ธาตุ${k.n.element(chart.element)}`, `Your element: ${k.n.element(chart.element)}`),
    basis: k.t(`${chart.lagna.source === "ascendant" ? "ลัคนาราศี" : "ราศีเกิด"}${k.n.sign(chart.lagna.sign)}เป็นธาตุ${k.n.element(chart.element)}`, `${chart.lagna.source === "ascendant" ? "Ascendant in" : "Birth sign"} ${k.n.sign(chart.lagna.sign)}, ${/^[AE]/.test(k.n.element(chart.element)) ? "an" : "a"} ${k.n.element(chart.element)} sign`),
    paragraphs: [
      k.c.ELEMENT_TEXT[chart.element].nature,
      mix + lack,
      k.c.ELEMENT_TEXT[chart.element].balance,
    ],
  };
}

/** นักษัตรฤกษ์กำเนิดจากตำแหน่งจันทร์ */
function readMansion(k: Kit, chart: NatalChart): ReadingBlock {
  const mansion = lunarMansion(planetIn(chart, 2).longitude);
  const name = (index: number) => k.n.mansion(index);
  const paragraphs = [`${k.c.MANSION_TEXT[mansion.index]} ${k.c.MANSION_GROUP_TEXT[mansion.group]}`];
  let pada = k.t(` บาทที่ ${mansion.pada}`, `, quarter ${mansion.pada}`);
  if (!chart.input.time) {
    // จันทร์เดินราว 13° ต่อวัน จึงดูฤกษ์ตอนต้นวันและปลายวันด้วย
    pada = "";
    const at = (hours: number) => lunarMansion(siderealLongitude(2, chart.instant.utcMs + hours * 3_600_000)).index;
    const others = [...new Set([at(-12), at(12)])].filter((i) => i !== mansion.index).map(name);
    if (others.length) {
      paragraphs.push(k.t(`เพราะยังไม่ทราบเวลาเกิด ฤกษ์ของคุณอาจเป็นฤกษ์${others.join("หรือฤกษ์")}ได้ ที่แสดงไว้คือฤกษ์ตอนเที่ยงวัน`, `Because your birth time is unknown, your lunar mansion could also be ${others.join(" or ")}. The one shown is for noon.`));
    }
  }
  return {
    heading: k.t(`นักษัตรฤกษ์กำเนิด: ${name(mansion.index)}`, `Lunar mansion at birth: ${name(mansion.index)}`),
    basis: k.t(`ฤกษ์ที่ ${mansion.index + 1} จาก 27${pada} · หมวด${k.n.mansionGroup(mansion.group)}`, `Mansion ${mansion.index + 1} of 27${pada} · ${k.n.mansionGroup(mansion.group)} group`),
    paragraphs,
  };
}

export function readName(k: Kit, chart: NatalChart): NameReading | null {
  const { name } = chart;
  if (name.total === 0) return null;

  const badCount = name.counts.kalakini;
  const vowelsAreKalakini = chart.day.planet === 2;
  let kalakini: NameReading["kalakini"];
  if (badCount === 0) {
    kalakini = {
      level: "none",
      text: k.t("ชื่อและนามสกุลของคุณไม่มีอักษรกาลกิณีเลย ถือว่าเป็นมงคลตามหลักทักษา ใช้ได้อย่างสบายใจ", "Your name has no Misfortune (Kalakini) letters at all. Under the Thaksa tradition this is auspicious, so you can use it with an easy mind."),
    };
  } else if (vowelsAreKalakini) {
    kalakini = {
      level: "vowel",
      text: k.t("ผู้เกิดวันจันทร์มีสระเป็นกาลกิณี ซึ่งชื่อเกือบทุกชื่อย่อมมีสระอยู่ ตำราจึงมักให้น้ำหนักกับพยัญชนะและความหมายของชื่อมากกว่า ไม่ต้องกังวลกับข้อนี้จนเกินไป", "For people born on Monday, all vowels count as Misfortune letters, and almost every name has vowels. The tradition therefore gives more weight to consonants and to the meaning of the name, so there is no need to worry much about this."),
    };
  } else {
    const heavy = badCount / name.total > 0.2;
    const letters = name.kalakiniLetters.join(" ");
    kalakini = {
      level: heavy ? "heavy" : "light",
      text: heavy
        ? k.t(`มีอักษรกาลกิณี ${badCount} ตัว (${letters}) ซึ่งค่อนข้างเด่นในชื่อ ตามคติแล้วหมายถึงบางเรื่องอาจต้องใช้แรงมากกว่าปกติ หากอยากเสริมความสบายใจ อาจใช้ชื่อเล่น ลายเซ็น หรือชื่อในงานที่มีอักษรภูมิเดช ศรี หรือมนตรีควบคู่ไป ไม่จำเป็นต้องเปลี่ยนชื่อ`, `There ${badCount === 1 ? "is 1 Misfortune letter" : `are ${badCount} Misfortune letters`} (${letters}), which stand out in the name. Tradition reads this as some things taking more effort than usual. If you want extra peace of mind, you can pair it with a nickname, signature or work name that uses letters of Power, Fortune or Patron. You do not need to change your name.`)
        : k.t(`มีอักษรกาลกิณีเพียงเล็กน้อย ${badCount} ตัว (${letters}) เมื่อเทียบกับอักษรมงคลทั้งหมดแล้วมีน้ำหนักน้อย ถือเป็นเครื่องเตือนให้รอบคอบมากกว่าเป็นอุปสรรค`, `There ${badCount === 1 ? "is only 1 Misfortune letter" : `are only ${badCount} Misfortune letters`} (${letters}). Compared with all the auspicious letters this carries little weight, more a reminder to be careful than an obstacle.`),
    };
  }

  return {
    dominant: name.dominant.slice(0, 2).map((bhumi) => ({ bhumi, text: k.c.NAME_BHUMI[bhumi] })),
    initial: name.initial && !(vowelsAreKalakini && name.initial.bhumi === "kalakini")
      ? `“${name.initial.text}” ${k.c.NAME_INITIAL[name.initial.bhumi]}`
      : null,
    kalakini,
    scriptNote:
      name.script === "thai" || name.script === "none"
        ? null
        : k.t("ชื่อภาษาอังกฤษเทียบตามเสียงกับหมวดพยัญชนะไทย ผลจึงเป็นค่าประมาณ หากมีชื่อภาษาไทยจะอ่านได้แม่นกว่า", "Names in Latin letters are matched by sound to the Thai consonant groups, so the result is approximate. A name in Thai script gives a more accurate reading."),
  };
}

function readOverview(k: Kit, chart: NatalChart): OverviewReading {
  const { lagna } = chart;
  const text = k.c.LAGNA_TEXT[lagna.sign];
  const sign = k.n.sign(lagna.sign);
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
        heading: isAscendant ? k.t(`ตัวตนแบบลัคนาราศี${sign}`, `You as ${/^[AEIOU]/.test(sign) ? "an" : "a"} ${sign} Ascendant`) : k.t(`ตัวตนแบบราศีเกิด${sign}`, `You with ${sign} as your birth sign`),
        basis: isAscendant
          ? k.t(`ลัคนาสถิตราศี${sign} ${Math.floor(lagna.degree)}°`, `Ascendant in ${sign} ${Math.floor(lagna.degree)}°`)
          : k.t(`อาทิตย์สถิตราศี${sign} ${Math.floor(lagna.degree)}°`, `Sun in ${sign} ${Math.floor(lagna.degree)}°`),
        paragraphs: [text.essence],
      },
      {
        heading: k.t("เส้นทางการเติบโต", "Your path of growth"),
        paragraphs: [text.growth],
      },
      {
        heading: k.t("พลังชีวิตมุ่งไปทางไหน", "Where your life force is directed"),
        basis: describeLord(k, lord),
        paragraphs: [k.c.SELF_LORD_IN_HOUSE[lord.house], k.c.SELF_LORD_DIGNITY[lord.dignity]],
        items: inSelf.length
          ? inSelf.map((p) => k.t(`${k.n.planet(p.planet)}ร่วม${selfName(k, chart)}: ${k.c.PLANET_IN_SELF[p.planet]}`, `${k.n.planet(p.planet)} with your ${selfName(k, chart)}: ${k.c.PLANET_IN_SELF[p.planet]}`))
          : undefined,
      },
      {
        heading: k.t("โลกภายใน", "Your inner world"),
        basis: k.t(`จันทร์สถิตราศี${k.n.sign(moon.sign)}`, `Moon in ${k.n.sign(moon.sign)}`),
        paragraphs: [k.c.MOON_TEXT[moon.sign]],
      },
      readMansion(k, chart),
      {
        heading: k.t("นิสัยตามวันเกิด", "Character by day of birth"),
        basis: k.t(`เกิด${k.n.birthDay(chart.day)}ตามการนับวันแบบไทย`, `Born on ${k.n.birthDay(chart.day)} by the Thai way of counting days`),
        paragraphs: [k.c.BIRTH_DAY_TEXT[chart.day.planet]],
      },
      readElement(k, chart),
    ],
    name: readName(k, chart),
  };
}

function readFinance(k: Kit, chart: NatalChart): ThemeReading {
  const text = k.c.WEALTH_SIGN[chart.houses[HOUSE.wealth].sign];
  const lord = lordOfHouse(chart, HOUSE.wealth);
  const gainSign = chart.houses[HOUSE.gain].sign;
  return {
    summary: `${text.foundation} ${k.c.WEALTH_LORD_IN_HOUSE[lord.house]}`,
    blocks: [
      {
        heading: k.t("พื้นฐานการเงิน", "Financial foundation"),
        basis: houseBasis(k, chart, HOUSE.wealth),
        paragraphs: compact([text.foundation, k.c.WEALTH_LORD_DIGNITY[lord.dignity]]),
      },
      { heading: k.t("สไตล์การใช้จ่าย", "Spending style"), paragraphs: [text.spending] },
      {
        heading: k.t("ช่องทางสร้างรายได้", "Ways to earn"),
        basis: k.t(`${describeLord(k, lord)} · ลาภะราศี${k.n.sign(gainSign)}`, `${describeLord(k, lord)} · House of Gains in ${k.n.sign(gainSign)}`),
        paragraphs: [
          k.c.WEALTH_LORD_IN_HOUSE[lord.house],
          k.t("สายงานหรือกิจการที่ภพลาภะในดวงของคุณส่งเสริมเป็นพิเศษ ได้แก่", "Fields and businesses that the House of Gains in your chart particularly supports:"),
        ],
        items: k.c.INCOME_CHANNELS[gainSign],
      },
      occupants(k, chart, [HOUSE.wealth, HOUSE.gain], k.c.PLANET_IN_WEALTH, k.t("ดาวที่มีผลต่อเงิน", "Planets that affect your money")),
      { heading: k.t("จุดรั่วไหล", "Where money leaks"), paragraphs: [text.leak] },
      { heading: k.t("แนวทางเก็บออม", "How to save"), paragraphs: [], items: text.saving },
    ],
  };
}

function readLove(k: Kit, chart: NatalChart): ThemeReading {
  const text = k.c.PARTNER_SIGN[chart.houses[HOUSE.partner].sign];
  const lord = lordOfHouse(chart, HOUSE.partner);
  const venus = planetIn(chart, 6);
  const compatible = [4, 8, 2, 10].map((step) => k.n.sign(mod(chart.lagna.sign + step, 12)));
  return {
    summary: k.t(`${text.pattern} คู่ที่ส่งเสริมกันคือ${text.partner}`, `${text.pattern} A partner who suits you: ${text.partner}.`),
    blocks: [
      {
        heading: k.t("รูปแบบความรัก", "Your pattern in love"),
        basis: houseBasis(k, chart, HOUSE.partner),
        paragraphs: [text.pattern],
      },
      {
        heading: k.t("ภาษารักของคุณ", "Your love language"),
        basis: k.t(`ศุกร์สถิตราศี${k.n.sign(venus.sign)} ธาตุ${k.n.element(SIGNS[venus.sign].element)}`, `Venus in ${k.n.sign(venus.sign)}, ${k.n.element(SIGNS[venus.sign].element)}`),
        paragraphs: [k.c.VENUS_ELEMENT[SIGNS[venus.sign].element]],
      },
      {
        heading: k.t("คู่ที่ส่งเสริมกัน", "A partner who suits you"),
        basis: describeLord(k, lord),
        paragraphs: compact([
          k.t(`ดวงของคุณเข้ากันได้ดีกับ${text.partner}`, `Your chart goes well with ${text.partner}.`),
          k.c.PARTNER_LORD_IN_HOUSE[lord.house],
          k.c.PARTNER_LORD_DIGNITY[lord.dignity],
          k.t(`${selfName(k, chart)}ที่มักเข้าใจกันง่ายคือราศี${compatible[0]}และ${compatible[1]} (ตรีโกณ) รองลงมาคือราศี${compatible[2]}และ${compatible[3]} (โยค) ทั้งนี้ความเข้าใจและการดูแลกันมีน้ำหนักกว่าราศีเสมอ`, `People whose ${selfName(k, chart)} is ${compatible[0]} or ${compatible[1]} (trine) usually understand you easily, followed by ${compatible[2]} and ${compatible[3]} (sextile). Even so, understanding and caring for each other always count for more than signs.`),
        ]),
      },
      occupants(k, chart, [HOUSE.partner], k.c.PLANET_IN_PARTNER, k.t("ดาวในเรือนคู่ครอง", "Planets in your partnership house")),
      { heading: k.t("ข้อควรระวังในการคบหา", "What to watch for in relationships"), paragraphs: [text.caution] },
    ],
  };
}

function readHealth(k: Kit, chart: NatalChart): ThemeReading {
  const element = k.c.HEALTH_ELEMENT[chart.element];
  const sign = k.c.HEALTH_SIGN[chart.houses[HOUSE.illness].sign];
  return {
    summary: k.t(`${element.weak} บริเวณที่ควรใส่ใจคือ${sign.zone}`, `${element.weak} Areas to look after: ${sign.zone}.`),
    blocks: [
      {
        heading: k.t(`จุดอ่อนตามธาตุ${k.n.element(chart.element)}`, `Weak points of the ${k.n.element(chart.element)} element`),
        basis: k.t(`ธาตุเจ้าเรือน${k.n.element(chart.element)} · ${houseBasis(k, chart, HOUSE.illness)}`, `${k.n.element(chart.element)} element · ${houseBasis(k, chart, HOUSE.illness)}`),
        paragraphs: [element.weak, k.t(`บริเวณของร่างกายที่ดวงชวนให้ใส่ใจเพิ่มคือ${sign.zone}`, `Your chart also suggests paying extra attention to ${sign.zone}.`)],
      },
      { heading: k.t("สัญญาณที่ควรสังเกต", "Signs to notice"), paragraphs: [], items: element.signals },
      {
        heading: k.t("ความเครียดของคุณมาในรูปแบบไหน", "How stress shows up for you"),
        basis: k.t(`เกิด${k.n.birthDay(chart.day)}`, `Born on ${k.n.birthDay(chart.day)}`),
        paragraphs: [k.c.DAY_STRESS[chart.day.planet], sign.stress],
      },
      occupants(k, chart, [HOUSE.illness, HOUSE.change], k.c.PLANET_IN_HEALTH, k.t("ดาวที่เตือนเรื่องสุขภาพ", "Planets with a word on health")),
      { heading: k.t("แนวทางดูแลตัวเอง", "How to look after yourself"), paragraphs: [], items: element.care },
    ],
    note: k.t("เนื้อหาส่วนนี้เป็นมุมมองทางโหราศาสตร์ ไม่ใช่คำวินิจฉัยทางการแพทย์ หากมีอาการผิดปกติหรือไม่สบายใจเรื่องสุขภาพกายและใจ ควรปรึกษาแพทย์หรือผู้เชี่ยวชาญ", "This section is an astrological view, not a medical diagnosis. If you have unusual symptoms or are worried about your physical or mental health, please see a doctor or specialist."),
  };
}

function readFamily(k: Kit, chart: NatalChart): ThemeReading {
  const text = k.c.HOME_SIGN[chart.houses[HOUSE.home].sign];
  const lord = lordOfHouse(chart, HOUSE.home);
  return {
    summary: `${text.bond} ${k.c.HOME_LORD_IN_HOUSE[lord.house]}`,
    blocks: [
      {
        heading: k.t("ความสัมพันธ์กับคนในบ้าน", "Relationships at home"),
        basis: houseBasis(k, chart, HOUSE.home),
        paragraphs: [text.bond],
      },
      {
        heading: k.t("รากฐานความมั่นคง", "Foundations of security"),
        basis: describeLord(k, lord),
        paragraphs: compact([k.c.HOME_LORD_IN_HOUSE[lord.house], k.c.HOME_LORD_DIGNITY[lord.dignity]]),
      },
      occupants(k, chart, [HOUSE.home], k.c.PLANET_IN_HOME, k.t("ดาวในเรือนครอบครัว", "Planets in your family house")),
      { heading: k.t("บ้านและที่อยู่อาศัย", "Home and where you live"), paragraphs: [text.home] },
      { heading: k.t("สิ่งที่ทำได้ทันที", "What you can do right away"), paragraphs: [], items: text.practice },
    ],
  };
}

export function buildRuleBasedReading(context: ReadingContext): Reading {
  const { chart } = context;
  const k = kitOf(context.lang);
  return {
    overview: readOverview(k, chart),
    finance: readFinance(k, chart),
    love: readLove(k, chart),
    health: readHealth(k, chart),
    family: readFamily(k, chart),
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
