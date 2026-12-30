import Link from "next/link";
import { pillarHan } from "@/lib/astrology";
import { formatMonthYear } from "@/lib/format";
import type { ChineseDecade, ChineseTimelineReading } from "@/lib/reading";
import { Notice } from "./Blocks";
import { StageList } from "./WesternTimeline";
import { useLang } from "../Lang";

function Decade({ decade: d }: { decade: ChineseDecade }) {
  const { lang, t, n } = useLang();
  const current = d.status === "current";
  return (
    <li
      className={`border-l-2 pl-5 ${current ? "border-gold bg-surface py-5 pr-5" : "border-line"} ${
        d.status === "past" ? "opacity-75" : ""
      }`}
    >
      <p className="text-[0.9375rem] text-gold">{t("อายุ ", "Ages ")}{Math.floor(d.startAge)}–{Math.floor(d.endAge)}{t(" ปี", "")}{current && t(" · ● ปัจจุบัน", " · ● Now")}
      </p>
      <p className="mt-1 text-xl">
        <span lang="zh-Hant" className="mr-2 text-2xl">
          {pillarHan(d.pillar)}
        </span>
        <span className="font-serif">{d.title}</span>
      </p>
      <p className="mt-1 text-[0.9375rem] text-mist">
        {n.stemNature(d.pillar.stem)} · {n.animal(d.pillar.branch)} · {formatMonthYear(d.starts, lang)}{t(" ถึง", " to")}{" "}
        {formatMonthYear(d.ends, lang)}
      </p>
      <p className="mt-2 font-medium">{d.support}</p>
      <p className="mt-1 leading-relaxed">
        <span className="text-mist">{t("ห้าปีแรก", "First five years")}</span> {d.firstHalf}
      </p>
      <p className="mt-1 leading-relaxed">
        <span className="text-mist">{t("ห้าปีหลัง", "Last five years")}</span> {d.secondHalf}
      </p>
      {d.relations.map((r) => (
        <p key={r} className="mt-1 leading-relaxed text-mist">
          {r}
        </p>
      ))}
    </li>
  );
}

/** แผนที่ชีวิตแบบจีน: วัยจรสิบปี ปีจร และช่วงวัยตามเสาทั้งสี่ */
export function ChineseTimeline({ timeline, editHref }: { timeline: ChineseTimelineReading; editHref: string }) {
  const { lang, t, n } = useLang();
  const { luck } = timeline;
  return (
    <div>
      <p className="max-w-[42rem] text-mist">{timeline.summary}</p>

      <h3 className="mt-10 text-xl">{t("วัยจรสิบปี (大運)", "Ten-year luck pillars (大運)")}</h3>
      {luck ? (
        <>
          <p className="mt-2 max-w-[42rem] leading-relaxed">{luck.summary}</p>
          <ol className="mt-6 grid max-w-[42rem] gap-7">
            {luck.decades.map((d) => (
              <Decade key={d.startAge} decade={d} />
            ))}
          </ol>
        </>
      ) : (
        <div className="mt-4 max-w-[42rem]">
          <Notice>{t("ส่วนนี้ต้องใช้เพศกำเนิด เพราะตำราใช้กำหนดว่าวัยจรนับเดินหน้าหรือถอยหลัง", "This part needs the sex assigned at birth, because tradition uses it to decide whether luck pillars run forwards or backwards.")}{" "}
            <Link href={editHref} className="text-gold underline underline-offset-4 hover:text-ivory">{t("เพิ่มเพศกำเนิด", "Add sex at birth")}</Link>
          </Notice>
        </div>
      )}

      <h3 className="mt-14 text-xl">{t("ปีจรสิบปีข้างหน้า", "Annual pillars for the next ten years")}</h3>
      <ol className="mt-5 grid max-w-[42rem] gap-6">
        {timeline.years.map((y) => (
          <li key={y.year} className={`border-l-2 pl-5 ${y.status === "current" ? "border-gold" : "border-line"}`}>
            <p className="text-[0.9375rem] text-gold">
              {lang === "th" ? `พ.ศ. ${y.year + 543}` : y.year} · <span lang="zh-Hant">{pillarHan(y.pillar)}</span>{t(" ปี", " Year of the ")}{n.animal(y.pillar.branch)}
              {y.status === "current" && t(" · ● ปีนี้", " · ● This year")}
            </p>
            <p className="mt-1 font-serif text-xl">{y.title}</p>
            <p className="mt-1 leading-relaxed">{y.text}</p>
            {y.relations.map((r) => (
              <p key={r} className="mt-1 leading-relaxed text-mist">
                {r}
              </p>
            ))}
          </li>
        ))}
      </ol>

      <h3 className="mt-14 text-xl">{t("ช่วงวัยตามเสาทั้งสี่", "Life stages by the four pillars")}</h3>
      <StageList stages={timeline.stages} />
    </div>
  );
}
