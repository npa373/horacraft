import type { WesternStage, WesternEvent, WesternTimelineReading } from "@/lib/reading";

const STATUS_TEXT: Record<WesternStage["status"], string> = {
  current: "กำลังอยู่ในช่วงนี้",
  past: "ผ่านมาแล้ว",
  future: "ยังไม่ถึง",
};

const range = (start: number, end: number) => (end >= 120 ? `${start} ปีขึ้นไป` : `${start}–${end} ปี`);

function Status({ status }: { status: WesternStage["status"] }) {
  return (
    <span className={status === "current" ? "text-gold" : "text-mist"}>
      {status === "current" && "● "}
      {STATUS_TEXT[status]}
    </span>
  );
}

export function StageList({ stages }: { stages: readonly WesternStage[] }) {
  return (
    <ol className="mt-5 grid max-w-[42rem] gap-4">
      {stages.map((s) => (
        <li
          key={s.label}
          className={`border-l-2 pl-5 ${s.status === "current" ? "border-gold" : "border-line"} ${
            s.status === "past" ? "opacity-75" : ""
          }`}
        >
          <p className="text-[0.9375rem]">
            <span className="text-gold">{range(s.startAge, s.endAge)}</span> · <Status status={s.status} />
          </p>
          <p className="mt-1 font-serif text-xl">{s.label}</p>
          <p className="mt-1 leading-relaxed">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** แผนที่ชีวิตแบบสากล: ช่วงวัยและวัฏจักรดาวสำคัญ */
export function WesternTimeline({ timeline }: { timeline: WesternTimelineReading }) {
  return (
    <div>
      <p className="max-w-[42rem] text-mist">{timeline.summary}</p>

      <h3 className="mt-10 text-xl">ช่วงวัย</h3>
      <StageList stages={timeline.stages} />

      <h3 className="mt-14 text-xl">เหตุการณ์สำคัญตามวัฏจักรดาว</h3>
      <ol className="mt-5 grid max-w-[42rem] gap-4">
        {timeline.events.map((e: WesternEvent) => (
          <li key={`${e.kind}-${e.startAge}`} className={`${e.status === "past" ? "opacity-75" : ""}`}>
            <p className="text-[0.9375rem]">
              <span className="text-gold">ราวอายุ {range(e.startAge, e.endAge)}</span> · <Status status={e.status} />
            </p>
            <p className="mt-1 font-medium">{e.title}</p>
            <p className="mt-1 leading-relaxed text-mist">{e.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
