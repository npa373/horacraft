import {
  PLANETS,
  RELATION_NAMES,
  dateAtAge,
  gregorianToBuddhistYear,
  lifePeriods,
  type NatalChart,
} from "@/lib/astrology";
import { formatAge, formatMonthYear, formatThaiDate } from "@/lib/format";
import { TREND_LABEL, type LifeBand, type TimelineReading, type Trend } from "@/lib/reading";
import { TREND_ICON } from "@/lib/trend-icon";
import { RhythmChart } from "./RhythmChart";

function TrendMark({ trend, className = "" }: { trend: Trend; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-medium ${className}`}>
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={`size-6 shrink-0 fill-none ${trend === "rise" ? "stroke-gold" : "stroke-ivory"}`}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={TREND_ICON[trend]} />
      </svg>
      {TREND_LABEL[trend]}
    </span>
  );
}

function CurrentPanel({ timeline }: { timeline: TimelineReading }) {
  const c = timeline.current;
  return (
    <div className="rounded-md bg-surface px-5 py-6 md:px-8 md:py-8">
      <p className="text-mist">ตอนนี้คุณอายุ {c.age} ปี</p>
      <h3 className="mt-1 text-2xl">{c.title}</h3>
      <p className="mt-2 flex flex-wrap items-center gap-x-2">
        <TrendMark trend={c.trend} />
        <span>จนถึง {formatThaiDate(c.subEnds)}</span>
      </p>
      <dl className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
        <div>
          <dt className="text-[0.9375rem] text-mist">ดาวเสวยอายุ</dt>
          <dd>
            {PLANETS[c.planet].name} ถึง {formatThaiDate(c.mainEnds)}
          </dd>
        </div>
        <div>
          <dt className="text-[0.9375rem] text-mist">ดาวแทรก</dt>
          <dd>
            {PLANETS[c.sub].name} ถึง {formatThaiDate(c.subEnds)}
          </dd>
        </div>
      </dl>
      <div className="mt-5 grid max-w-[42rem] gap-4">
        {c.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p className="text-mist">
          จุดเปลี่ยนใหญ่ครั้งถัดไปคืออายุ {c.endAge} ปี ({formatMonthYear(c.mainEnds)}) เมื่อดาว
          {PLANETS[c.nextPlanet].name}เข้าเสวยอายุ
        </p>
      </div>
    </div>
  );
}

function Band({ band, now }: { band: LifeBand; now: TimelineReading["current"] }) {
  const current = band.status === "current";
  return (
    <li className="relative pl-8 md:pl-10">
      {/* จุดบนเส้นเวลา */}
      <span
        aria-hidden="true"
        className={`absolute top-2.5 left-0 size-4 -translate-x-1/2 rounded-full border-2 ${
          current
            ? "border-gold bg-gold ring-4 ring-gold/25"
            : band.status === "past"
              ? "border-gold bg-midnight"
              : "border-[#6d778c] bg-midnight"
        }`}
      />
      <div className={current ? "-mx-3 rounded-md border border-gold/60 px-3 py-4 md:-mx-6 md:px-6 md:py-6" : ""}>
        {current && <p className="mb-1 font-medium text-gold">คุณอยู่ตรงนี้ อายุ {now.age} ปี</p>}
        <h3 className="text-2xl">
          {band.label} {band.stage}
        </h3>
        <p className="text-[0.9375rem] text-mist">{band.years}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
          <TrendMark trend={band.trend} />
          <span>
            {band.trend === "guard" ? "ใส่ใจเรื่อง" : "เด่นเรื่อง"}
            {band.topic}
          </span>
        </p>
        {current && now.trend !== band.trend && (
          <p className="mt-1 max-w-[42rem]">
            ภาพรวมทั้งช่วงวัยเป็น{TREND_LABEL[band.trend]} แม้ขณะนี้จะอยู่ใน{TREND_LABEL[now.trend]}ตามดาวแทรก
          </p>
        )}
        <p className="mt-2 text-[0.9375rem] text-mist">
          ดาวเสวยอายุ{" "}
          {band.periods
            .map((p) => `${PLANETS[p.planet].name} ${p.startAge}–${p.endAge}`)
            .join(" · ")}
        </p>
        <div className="mt-4 grid max-w-[42rem] gap-4">
          {band.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p>
            <span className="font-medium text-gold">{band.closing.label}</span> {band.closing.text}
          </p>
          {band.turningPoints.map((t) => (
            <p key={t.age} className="flex gap-3 border-t border-line pt-4">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-1 size-5 shrink-0 fill-gold">
                <path d="M12 2 14.2 9.8 22 12 14.2 14.2 12 22 9.8 14.2 2 12 9.8 9.8Z" />
              </svg>
              <span>
                <span className="font-medium">
                  จุดเปลี่ยนอายุ {t.age} ปี (พ.ศ. {t.year})
                </span>{" "}
                ดาว{PLANETS[t.planet].name}เข้าเสวยอายุ เริ่ม{t.title}
              </span>
            </p>
          ))}
        </div>
      </div>
    </li>
  );
}

function PeriodTable({ chart }: { chart: NatalChart }) {
  const birth = chart.input.date;
  const year = (age: number) => {
    const d = dateAtAge(birth, age);
    return gregorianToBuddhistYear(d.year, d.month);
  };
  return (
    <details className="group border-y border-line">
      <summary className="flex min-h-14 py-2 items-center justify-between gap-4 hover:text-gold">
        ตารางดาวเสวยอายุและดาวแทรกตลอด 108 ปี
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="size-4 shrink-0 fill-none stroke-gold transition-transform group-open:rotate-180"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3.5 6 8 10.5 12.5 6" />
        </svg>
      </summary>
      <div className="grid gap-8 pt-2 pb-8 md:grid-cols-2 md:gap-x-12">
        {lifePeriods(chart.day.planet).map((main) => (
          <table key={main.planet} className="w-full text-left text-[0.9375rem] tabular-nums">
            <caption className="pb-2 text-left font-medium text-gold">
              {PLANETS[main.planet].name}เสวย อายุ {main.startAge}–{main.endAge} ปี (พ.ศ. {year(main.startAge)}–
              {year(main.endAge)})
            </caption>
            <thead className="text-mist">
              <tr className="border-b border-line">
                <th className="py-1.5 font-normal">ดาวแทรก</th>
                <th className="py-1.5 font-normal">เริ่มอายุ</th>
                <th className="py-1.5 font-normal">คู่ดาว</th>
              </tr>
            </thead>
            <tbody>
              {main.subs.map((s) => (
                <tr key={s.planet} className="border-b border-line">
                  <td className="py-1.5">{PLANETS[s.planet].name}</td>
                  <td className="py-1.5">{formatAge(s.startAge)}</td>
                  <td className="py-1.5 text-mist">{RELATION_NAMES[s.relation]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
    </details>
  );
}

export function Timeline({ chart, timeline }: { chart: NatalChart; timeline: TimelineReading }) {
  return (
    <div className="grid gap-14">
      <CurrentPanel timeline={timeline} />
      <RhythmChart points={timeline.rhythm} age={timeline.current.age} />
      <ol className="ml-2 grid gap-12 border-l border-[#4a5468]">
        {timeline.bands.map((b) => (
          <Band key={b.label} band={b} now={timeline.current} />
        ))}
      </ol>
      <PeriodTable chart={chart} />
    </div>
  );
}
