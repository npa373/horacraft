import type { Lang } from "@/lib/i18n";
import * as chinese from "./chinese";
import * as family from "./family";
import * as finance from "./finance";
import * as health from "./health";
import * as love from "./love";
import * as name from "./name";
import * as overview from "./overview";
import * as signs from "./signs";
import * as timeline from "./timeline";
import * as transits from "./transits";
import * as western from "./western";
import * as chineseEn from "./en/chinese";
import * as familyEn from "./en/family";
import * as financeEn from "./en/finance";
import * as healthEn from "./en/health";
import * as loveEn from "./en/love";
import * as nameEn from "./en/name";
import * as overviewEn from "./en/overview";
import * as signsEn from "./en/signs";
import * as timelineEn from "./en/timeline";
import * as transitsEn from "./en/transits";
import * as westernEn from "./en/western";

const th = {
  ...chinese, ...family, ...finance, ...health, ...love, ...name,
  ...overview, ...signs, ...timeline, ...transits, ...western,
};

/** คลังคำทำนายหนึ่งภาษา ทุกภาษามีโครงสร้างเดียวกับภาษาไทย */
export type Corpus = typeof th;

const en: Corpus = {
  ...chineseEn, ...familyEn, ...financeEn, ...healthEn, ...loveEn, ...nameEn,
  ...overviewEn, ...signsEn, ...timelineEn, ...transitsEn, ...westernEn,
};

export const CORPUS: Record<Lang, Corpus> = { th, en };
