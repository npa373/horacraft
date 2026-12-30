import {
  BAZI_ELEMENTS,
  BAZI_ELEMENT_NAMES,
  BRANCHES,
  STEMS,
  stemNature,
  type NatalChart,
  type Pillar,
} from "@/lib/astrology";

/** ผังสี่เสาแปดอักษร ใช้แทนผังดวงราศีจักรในโหมดจีน */
export function FourPillarsPanel({ chart }: { chart: NatalChart }) {
  const { bazi } = chart;
  const columns: { label: string; pillar: Pillar | null }[] = [
    { label: "ปี", pillar: bazi.year },
    { label: "เดือน", pillar: bazi.month },
    { label: "วัน", pillar: bazi.day },
    { label: "ยาม", pillar: bazi.hour },
  ];
  const total = bazi.hour ? 8 : 6;

  return (
    <div className="border border-line bg-surface px-4 py-6 md:p-8">
      <h2 className="text-xl">สี่เสาแปดอักษร (四柱八字)</h2>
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
              <td key={c.label} className={`pt-4 pb-3 ${c.label === "วัน" ? "bg-gold/10" : ""}`}>
                <p lang="zh-Hant" className={`text-4xl leading-tight ${c.label === "วัน" ? "text-gold" : ""}`}>
                  {c.pillar ? STEMS[c.pillar.stem].han : "–"}
                </p>
                <p className="mt-1 text-[0.9375rem] text-mist">{c.pillar ? stemNature(c.pillar.stem) : "ไม่ทราบ"}</p>
              </td>
            ))}
          </tr>
          <tr className="border-b border-line">
            {columns.map((c) => (
              <td key={c.label} className={`pt-2 pb-4 ${c.label === "วัน" ? "bg-gold/10" : ""}`}>
                <p lang="zh-Hant" className="text-4xl leading-tight">
                  {c.pillar ? BRANCHES[c.pillar.branch].han : "–"}
                </p>
                <p className="mt-1 text-[0.9375rem] text-mist">
                  {c.pillar ? BRANCHES[c.pillar.branch].animal : "ไม่ทราบ"}
                </p>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="mt-4 text-[0.9375rem] leading-relaxed text-mist">
        ช่องที่เน้นคือเสาวัน ตัวอักษรบนของเสานี้ ({STEMS[bazi.dayMaster].han}) เรียกว่าดิถี ใช้แทนตัวคุณ
      </p>
      <ul className="mt-5 grid gap-2">
        {BAZI_ELEMENTS.map((e) => (
          <li key={e} className="flex items-center gap-4">
            <span className="w-10 text-[0.9375rem]">{BAZI_ELEMENT_NAMES[e]}</span>
            <span
              role="img"
              className="flex gap-1.5"
              aria-label={`ธาตุ${BAZI_ELEMENT_NAMES[e]} ${bazi.elementCount[e]} จาก ${total} อักษร`}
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
