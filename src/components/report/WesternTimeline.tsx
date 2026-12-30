import type { WesternStage, WesternEvent, WesternTimelineReading } from "@/lib/reading";
import { useLang } from "../Lang";
import { type Translate } from "@/lib/i18n";

const range = (t: Translate, start: number, end: number) =>
  end >= 120 ? t(`${start} ปีขึ้นไป`, `Age ${start} and over`) : t(`${start}–${end} ปี`, `Ages ${start}–${end}`);

function Status({ status }: { status: WesternStage["status"] }) {
  const { t } = useLang();
  const text = { current: t("กำลังอยู่ในช่วงนี้", "You are here now"), past: t("ผ่านมาแล้ว", "Past"), future: t("ยังไม่ถึง", "Ahead") }[status];
  return (
    <span className={status === "current" ? "text-gold" : "text-mist"}>
      {status === "current" && "● "}
      {text}
    </span>
  );
}

export function StageList({ stages }: { stages: readonly WesternStage[] }) {
  const { t } = useLang();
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
            <span className="text-gold">{range(t, s.startAge, s.endAge)}</span> · <Status status={s.status} />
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
  const { t } = useLang();
  return (
    <div>
      <p className="max-w-[42rem] text-mist">{timeline.summary}</p>

      <h3 className="mt-10 text-xl">{t("ช่วงวัย", "Life stages")}</h3>
      <StageList stages={timeline.stages} />

      <h3 className="mt-14 text-xl">{t("เหตุการณ์สำคัญตามวัฏจักรดาว", "Major events by planetary cycle")}</h3>
      <ol className="mt-5 grid max-w-[42rem] gap-4">
        {timeline.events.map((e: WesternEvent) => (
          <li key={`${e.kind}-${e.startAge}`} className={`${e.status === "past" ? "opacity-75" : ""}`}>
            <p className="text-[0.9375rem]">
              <span className="text-gold">{t("ราวอายุ ", "Around ")}{range(t, e.startAge, e.endAge)}</span> · <Status status={e.status} />
            </p>
            <p className="mt-1 font-medium">{e.title}</p>
            <p className="mt-1 leading-relaxed text-mist">{e.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
