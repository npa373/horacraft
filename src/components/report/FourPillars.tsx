import {
  BAZI_ELEMENTS,
  BRANCHES,
  STEMS,
  type NatalChart,
  type Pillar,
} from "@/lib/astrology";
import { useLang } from "../Lang";

/** ผังสี่เสาแปดอักษร ใช้แทนผังดวงราศีจักรในโหมดจีน */
export function FourPillarsPanel({ chart }: { chart: NatalChart }) {
  const { t, n } = useLang();
  const { bazi } = chart;
  const columns: { label: string; pillar: Pillar | null; isDay?: boolean }[] = [
    { label: t("ปี", "Year"), pillar: bazi.year },
    { label: t("เดือน", "Month"), pillar: bazi.month },
    { label: t("วัน", "Day"), pillar: bazi.day, isDay: true },
    { label: t("ยาม", "Hour"), pillar: bazi.hour },
  ];
  const total = bazi.hour ? 8 : 6;

  return (
    <div className="border border-line bg-surface px-4 py-6 md:p-8">
      <h2 className="text-xl">{t("สี่เสาแปดอักษร (四柱八字)", "Four Pillars, eight characters (四柱八字)")}</h2>
      <table className="mt-4 w-full table-fixed text-center">
        <thead className="text-[0.9375rem] text-mist">
          <tr className="border-b border-line">
            {columns.map((c) => (
              <th key={c.label} scope="col" className="pb-2 font-normal">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {columns.map((c) => (
              <td key={c.label} className={`pt-4 pb-3 ${c.isDay ? "bg-gold/10" : ""}`}>
                <p lang="zh-Hant" className={`text-4xl leading-tight ${c.isDay ? "text-gold" : ""}`}>
                  {c.pillar ? STEMS[c.pillar.stem].han : "–"}
                </p>
                <p className="mt-1 text-[0.9375rem] text-mist">{c.pillar ? n.stemNature(c.pillar.stem) : t("ไม่ทราบ", "Unknown")}</p>
              </td>
            ))}
          </tr>
          <tr className="border-b border-line">
            {columns.map((c) => (
              <td key={c.label} className={`pt-2 pb-4 ${c.isDay ? "bg-gold/10" : ""}`}>
                <p lang="zh-Hant" className="text-4xl leading-tight">
                  {c.pillar ? BRANCHES[c.pillar.branch].han : "–"}
                </p>
                <p className="mt-1 text-[0.9375rem] text-mist">
                  {c.pillar ? n.animal(c.pillar.branch) : t("ไม่ทราบ", "Unknown")}
                </p>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="mt-4 text-[0.9375rem] leading-relaxed text-mist">{t("ช่องที่เน้นคือเสาวัน ตัวอักษรบนของเสานี้ (", "The highlighted column is the day pillar. Its upper character (")}{STEMS[bazi.dayMaster].han}{t(") เรียกว่าดิถี ใช้แทนตัวคุณ", ") is called the day master and stands for you.")}</p>
      <ul className="mt-5 grid gap-2">
        {BAZI_ELEMENTS.map((e) => (
          <li key={e} className="flex items-center gap-4">
            <span className="w-12 text-[0.9375rem]">{n.baziElement(e)}</span>
            <span
              role="img"
              className="flex gap-1.5"
              aria-label={t(`ธาตุ${n.baziElement(e)} ${bazi.elementCount[e]} จาก ${total} อักษร`, `${n.baziElement(e)} ${bazi.elementCount[e]} of ${total} characters`)}
            >
              {Array.from({ length: total }, (_, i) => (
                <span
                  key={i}
                  className={`size-3 rounded-full border ${
                    i < bazi.elementCount[e] ? "border-gold bg-gold" : "border-line"
                  }`}
                />
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
