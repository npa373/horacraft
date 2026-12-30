import { translator, type Lang, type Translate } from "@/lib/i18n";
import { namesOf, type Names } from "@/lib/i18n/names";
import { CORPUS, type Corpus } from "./corpus";

/** เครื่องมือประจำภาษาที่ใช้ประกอบคำทำนาย */
export interface Kit {
  lang: Lang;
  t: Translate;
  /** ชื่อดาว ราศี ภพ */
  n: Names;
  /** คลังคำทำนาย */
  c: Corpus;
}

const kit = (lang: Lang): Kit => ({ lang, t: translator(lang), n: namesOf(lang), c: CORPUS[lang] });
const KITS: Record<Lang, Kit> = { th: kit("th"), en: kit("en") };

export const kitOf = (lang: Lang = "th"): Kit => KITS[lang];
