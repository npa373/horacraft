import Link from "next/link";
import { BRANCHES, pillarHan, stemNature } from "@/lib/astrology";
import { formatMonthYear } from "@/lib/format";
import type { ChineseDecade, ChineseTimelineReading } from "@/lib/reading";
import { Notice } from "./Blocks";
import { StageList } from "./WesternTimeline";

function Decade({ decade: d }: { decade: ChineseDecade }) {
  const current = d.status === "current";
  return (
    <li
      className={`border-l-2 pl-5 ${current ? "border-gold bg-surface py-5 pr-5" : "border-line"} ${
        d.status === "past" ? "opacity-75" : ""
      }`}
    >
      <p className="text-[0.9375rem] text-gold">
        อายุ {Math.floor(d.startAge)}–{Math.floor(d.endAge)} ปี
        {current && " · ● ปัจจุบัน"}
      </p>
      <p className="mt-1 text-xl">
        <span lang="zh-Hant" className="mr-2 text-2xl">
          {pillarHan(d.pillar)}
        </span>
        <span className="font-serif">{d.title}</span>
      </p>
      <p className="mt-1 text-[0.9375rem] text-mist">
        {stemNature(d.pillar.stem)} · {BRANCHES[d.pillar.branch].animal} · {formatMonthYear(d.starts)} ถึง{" "}
        {formatMonthYear(d.ends)}
      </p>
      <p className="mt-2 font-medium">{d.support}</p>
      <p className="mt-1 leading-relaxed">
        <span className="text-mist">ห้าปีแรก</span> {d.firstHalf}
      </p>
      <p className="mt-1 leading-relaxed">
        <span className="text-mist">ห้าปีหลัง</span> {d.secondHalf}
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
  const { luck } = timeline;
  return (
    <div>
      <p className="max-w-[42rem] text-mist">{timeline.summary}</p>

      <h3 className="mt-10 text-xl">วัยจรสิบปี (大運)</h3>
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
          <Notice>
            ส่วนนี้ต้องใช้เพศกำเนิด เพราะตำราใช้กำหนดว่าวัยจรนับเดินหน้าหรือถอยหลัง{" "}
            <Link href={editHref} className="text-gold underline underline-offset-4 hover:text-ivory">
              เพิ่มเพศกำเนิด
            </Link>
          </Notice>
        </div>
      )}

      <h3 className="mt-14 text-xl">ปีจรสิบปีข้างหน้า</h3>
      <ol className="mt-5 grid max-w-[42rem] gap-6">
        {timeline.years.map((y) => (
          <li key={y.year} className={`border-l-2 pl-5 ${y.status === "current" ? "border-gold" : "border-line"}`}>
            <p className="text-[0.9375rem] text-gold">
              พ.ศ. {y.year + 543} · <span lang="zh-Hant">{pillarHan(y.pillar)}</span> ปี{BRANCHES[y.pillar.branch].animal}
              {y.status === "current" && " · ● ปีนี้"}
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

      <h3 className="mt-14 text-xl">ช่วงวัยตามเสาทั้งสี่</h3>
      <StageList stages={timeline.stages} />
    </div>
  );
}
