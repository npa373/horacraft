import { dateAtAge, lifePeriods, type NatalChart } from "@/lib/astrology";
import { formatAge, formatDate, formatMonthYear, yearIn } from "@/lib/format";
import { trendLabel, type LifeBand, type TimelineReading, type Trend } from "@/lib/reading";
import { TREND_ICON } from "@/lib/trend-icon";
import { RhythmChart } from "./RhythmChart";
import { useLang } from "../Lang";

function TrendMark({ trend, className = "" }: { trend: Trend; className?: string }) {
  const { lang } = useLang();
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
      {trendLabel(trend, lang)}
    </span>
  );
}

function CurrentPanel({ timeline }: { timeline: TimelineReading }) {
  const { lang, t, n } = useLang();
  const c = timeline.current;
  return (
    <div className="rounded-md bg-surface px-5 py-6 md:px-8 md:py-8">
      <p className="text-mist">{t("ตอนนี้คุณอายุ ", "You are now ")}{c.age}{t(" ปี", " years old")}</p>
      <h3 className="mt-1 text-2xl">{c.title}</h3>
      <p className="mt-2 flex flex-wrap items-center gap-x-2">
        <TrendMark trend={c.trend} />
        <span>{t("จนถึง ", "until ")}{formatDate(c.subEnds, lang)}</span>
      </p>
      <dl className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
        <div>
          <dt className="text-[0.9375rem] text-mist">{t("ดาวเสวยอายุ", "Ruling planet")}</dt>
          <dd>
            {n.planet(c.planet)}{t(" ถึง ", " until ")}{formatDate(c.mainEnds, lang)}
          </dd>
        </div>
        <div>
          <dt className="text-[0.9375rem] text-mist">{t("ดาวแทรก", "Sub-period planet")}</dt>
          <dd>
            {n.planet(c.sub)}{t(" ถึง ", " until ")}{formatDate(c.subEnds, lang)}
          </dd>
        </div>
      </dl>
      <div className="mt-5 grid max-w-[42rem] gap-4">
        {c.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p className="text-mist">{t("จุดเปลี่ยนใหญ่ครั้งถัดไปคืออายุ ", "Your next big turning point is at age ")}{c.endAge}{t(" ปี (", " (")}{formatMonthYear(c.mainEnds, lang)}{t(") เมื่อดาว", "), when ")}{n.planet(c.nextPlanet)}{t("เข้าเสวยอายุ", " begins to rule.")}</p>
      </div>
    </div>
  );
}

function Band({ band, now }: { band: LifeBand; now: TimelineReading["current"] }) {
  const { lang, t, n } = useLang();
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
        {current && <p className="mb-1 font-medium text-gold">{t("คุณอยู่ตรงนี้ อายุ ", "You are here, age ")}{now.age}{t(" ปี", "")}</p>}
        <h3 className="text-2xl">
          {band.label} {band.stage}
        </h3>
        <p className="text-[0.9375rem] text-mist">{band.years}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
          <TrendMark trend={band.trend} />
          <span>
            {band.trend === "guard" ? t("ใส่ใจเรื่อง", "Look after: ") : t("เด่นเรื่อง", "Focus: ")}
            {band.topic}
          </span>
        </p>
        {current && now.trend !== band.trend && (
          <p className="mt-1 max-w-[42rem]">{t("ภาพรวมทั้งช่วงวัยเป็น", "Overall this stage is a ")}{trendLabel(band.trend, lang)}{t(" แม้ขณะนี้จะอยู่ใน", ", although your current sub-period is a ")}{trendLabel(now.trend, lang)}{t("ตามดาวแทรก", ".")}</p>
        )}
        <p className="mt-2 text-[0.9375rem] text-mist">{t("ดาวเสวยอายุ", "Ruling planets:")}{" "}
          {band.periods
            .map((p) => `${n.planet(p.planet)} ${p.startAge}–${p.endAge}`)
            .join(" · ")}
        </p>
        <div className="mt-4 grid max-w-[42rem] gap-4">
          {band.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p>
            <span className="font-medium text-gold">{band.closing.label}</span> {band.closing.text}
          </p>
          {band.turningPoints.map((p) => (
            <p key={p.age} className="flex gap-3 border-t border-line pt-4">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-1 size-5 shrink-0 fill-gold">
                <path d="M12 2 14.2 9.8 22 12 14.2 14.2 12 22 9.8 14.2 2 12 9.8 9.8Z" />
              </svg>
              <span>
                <span className="font-medium">{t("จุดเปลี่ยนอายุ ", "Turning point at age ")}{p.age}{t(" ปี (พ.ศ. ", " (")}{p.year})
                </span>{" "}{t("ดาว", "")}{n.planet(p.planet)}{t("เข้าเสวยอายุ เริ่ม", " begins to rule: ")}{p.title}
              </span>
            </p>
          ))}
        </div>
      </div>
    </li>
  );
}

function PeriodTable({ chart }: { chart: NatalChart }) {
  const { lang, t, n } = useLang();
  const birth = chart.input.date;
  const year = (age: number) => yearIn(lang, dateAtAge(birth, age));
  return (
    <details className="group border-y border-line">
      <summary className="flex min-h-14 py-2 items-center justify-between gap-4 hover:text-gold">{t("ตารางดาวเสวยอายุและดาวแทรกตลอด 108 ปี", "Table of ruling and sub-period planets over 108 years")}<svg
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
              {n.planet(main.planet)}{t("เสวย อายุ ", " rules, ages ")}{main.startAge}–{main.endAge}{t(" ปี (พ.ศ. ", " (")}{year(main.startAge)}–
              {year(main.endAge)})
            </caption>
            <thead className="text-mist">
              <tr className="border-b border-line">
                <th className="py-1.5 pr-3 font-normal">{t("ดาวแทรก", "Sub-period")}</th>
                <th className="py-1.5 pr-3 font-normal">{t("เริ่มอายุ", "Starts at age")}</th>
                <th className="py-1.5 pr-3 font-normal">{t("คู่ดาว", "Pairing")}</th>
              </tr>
            </thead>
            <tbody>
              {main.subs.map((s) => (
                <tr key={s.planet} className="border-b border-line">
                  <td className="py-1.5 pr-3">{n.planet(s.planet)}</td>
                  <td className="py-1.5 pr-3">{formatAge(s.startAge, lang)}</td>
                  <td className="py-1.5 text-mist">{n.relation(s.relation)}</td>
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
