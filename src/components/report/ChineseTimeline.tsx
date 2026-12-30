import { BRANCHES, pillarHan } from "@/lib/astrology";
import type { ChineseTimelineReading } from "@/lib/reading";
import { StageList } from "./WesternTimeline";

/** แผนที่ชีวิตแบบจีน: ช่วงวัยตามเสาทั้งสี่ และปีจรสิบปี */
export function ChineseTimeline({ timeline }: { timeline: ChineseTimelineReading }) {
  return (
    <div>
      <p className="max-w-[42rem] text-mist">{timeline.summary}</p>
      <h3 className="mt-10 text-xl">ช่วงวัยตามเสาทั้งสี่</h3>
      <StageList stages={timeline.stages} />

      <h3 className="mt-14 text-xl">ปีจรสิบปี</h3>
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
      <p className="mt-10 max-w-[42rem] text-[0.9375rem] leading-relaxed text-mist">
        ยังไม่ได้แสดงวัยจรสิบปี (大運) เพราะตำราใช้เพศกำเนิดกำหนดทิศทางการนับ ซึ่งแบบฟอร์มนี้ไม่ได้ถาม
      </p>
    </div>
  );
}
